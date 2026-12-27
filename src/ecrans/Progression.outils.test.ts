import { describe, expect, it } from 'vitest'
import type { SeanceRealisee } from '../donnees/modele.ts'
import { nouveauCycleVide } from './plan/Plan.outils.ts'
import { nouvelleSeanceVide } from './plan/VuePhase.outils.ts'
import { actionsDesJours, chargesParSemaine, etendueDeLaFrise, groupesParSemaine, libelleMode, phraseRegularite, phraseResume, resumeDeLaSemaine, semainesDAffilee } from './Progression.outils.ts'

// Semaine du lundi 2026-11-16 au dimanche 2026-11-22.
const faite = (id: string, date: string, extra: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id, versionFormat: 1, creeLe: `${date}T18:00:00.000Z`, modifieLe: `${date}T18:00:00.000Z`, date, mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 5, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...extra,
})

describe('resumeDeLaSemaine', () => {
  it('compte les séances faites de la semaine et la charge, sans ratio sur le prévu (H13)', () => {
    const r = resumeDeLaSemaine([faite('r1', '2026-11-16'), faite('r2', '2026-11-17', { effortPercu: 7, dureeMin: 90 })], '2026-11-18')
    expect(r).toEqual({ faites: 2, charge: 5 * 60 + 7 * 90, affilee: 1 })
  })
  it('ignore une séance de la semaine d’avant ou d’après (le dimanche compte, le lundi suivant non)', () => {
    const realisees = [faite('avant', '2026-11-15'), faite('dimanche', '2026-11-22'), faite('apres', '2026-11-23')]
    expect(resumeDeLaSemaine(realisees, '2026-11-18').faites).toBe(1)
  })
  it('ignore les séances supprimées', () => {
    expect(resumeDeLaSemaine([faite('r', '2026-11-17', { supprimeLe: 'x' })], '2026-11-18')).toEqual({ faites: 0, charge: 0, affilee: 0 })
  })
  it('compte une séance hors plan', () => {
    expect(resumeDeLaSemaine([faite('libre', '2026-11-17', { mode: 'libre' })], '2026-11-18')).toMatchObject({ faites: 1, charge: 300 })
  })
})

describe('semainesDAffilee', () => {
  // Semaines du 2, du 9 et du 16 novembre ; on est le mercredi 18.
  it('compte la semaine en cours et celles d’avant tant qu’elles ont une séance', () => {
    const rs = [faite('a', '2026-11-03'), faite('b', '2026-11-12'), faite('c', '2026-11-16')]
    expect(semainesDAffilee(rs, '2026-11-18')).toBe(3)
  })
  it('une semaine en cours encore vide ne casse pas la série', () => {
    expect(semainesDAffilee([faite('a', '2026-11-03'), faite('b', '2026-11-12')], '2026-11-18')).toBe(2)
  })
  it('une séance hors plan compte', () => {
    expect(semainesDAffilee([faite('a', '2026-11-12', { mode: 'libre' }), faite('b', '2026-11-17', { mode: 'libre' })], '2026-11-18')).toBe(2)
  })
  it('un trou d’une semaine arrête le compte', () => {
    expect(semainesDAffilee([faite('a', '2026-11-03'), faite('c', '2026-11-16')], '2026-11-18')).toBe(1)
  })
  it('les séances supprimées et les dates futures ne comptent pas', () => {
    expect(semainesDAffilee([faite('a', '2026-11-12', { supprimeLe: 'x' }), faite('c', '2026-11-16')], '2026-11-18')).toBe(1)
    expect(semainesDAffilee([faite('f', '2026-11-25')], '2026-11-18')).toBe(0)
    expect(semainesDAffilee([], '2026-11-18')).toBe(0)
  })
})

// Intl met une espace insécable fine dans « 1 240 » : on la remplace par une espace simple pour lire le test.
const simple = (t: string) => t.replace(/[\u202f\u00a0]/g, ' ')

describe('phraseResume et phraseRegularite', () => {
  it('pluriel, singulier, aucune séance', () => {
    expect(simple(phraseResume({ faites: 2, charge: 1240 }))).toBe('Cette semaine : 2 séances · charge 1 240')
    expect(simple(phraseResume({ faites: 1, charge: 300 }))).toBe('Cette semaine : 1 séance · charge 300')
    expect(simple(phraseResume({ faites: 0, charge: 0 }))).toBe('Cette semaine : aucune séance')
  })
  it('la régularité à partir de 2 semaines, rien en dessous', () => {
    expect(phraseRegularite({ affilee: 3 })).toBe('3 semaines d’affilée avec au moins une séance')
    expect(phraseRegularite({ affilee: 2 })).toBe('2 semaines d’affilée avec au moins une séance')
    expect(phraseRegularite({ affilee: 1 })).toBeNull()
    expect(phraseRegularite({ affilee: 0 })).toBeNull()
  })
})

describe('groupesParSemaine', () => {
  it('range une séance du lundi enregistrée le mercredi au lundi, et non à la semaine suivante', () => {
    const renseignee = faite('lun', '2026-11-16', { creeLe: '2026-11-18T20:00:00.000Z' })
    const groupes = groupesParSemaine([renseignee, faite('autre', '2026-11-12')])
    expect(groupes.map((g) => g.lundi)).toEqual(['2026-11-16', '2026-11-09'])
    expect(groupes[0].seances.map((s) => s.id)).toEqual(['lun'])
  })
  it('trie par date de séance, puis par heure d’enregistrement, et additionne la charge', () => {
    const a = faite('a', '2026-11-17', { creeLe: '2026-11-17T10:00:00.000Z' })
    const b = faite('b', '2026-11-17', { creeLe: '2026-11-17T12:00:00.000Z' })
    // Enregistrée plus tard, mais faite plus tôt : elle passe après.
    const c = faite('c', '2026-11-16', { creeLe: '2026-11-19T09:00:00.000Z', effortPercu: 2, dureeMin: 50 })
    const [groupe] = groupesParSemaine([c, a, b])
    expect(groupe.seances.map((s) => s.id)).toEqual(['b', 'a', 'c'])
    expect(groupe.charge).toBe(300 + 300 + 100)
  })
  it('ignore les séances supprimées', () => {
    expect(groupesParSemaine([faite('x', '2026-11-17', { supprimeLe: 'y' })])).toEqual([])
  })
})

describe('la frise de Progression', () => {
  const { cycle, phases } = nouveauCycleVide(
    { nom: 'Hiver', debut: '2026-11-16', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => crypto.randomUUID())
  // Lundi 16 (faite), mardi 17 (pas faite), jeudi 19 (aujourd'hui), samedi 21 (à venir).
  const seances = ([['a', 0], ['b', 1], ['c', 3], ['d', 5]] as const).map(([id, jour]) => nouvelleSeanceVide(cycle, phases[0], 1, jour, 'm', id))
  const realisees = [faite('ra', '2026-11-16', { seancePlanifieeId: 'a' }), faite('libre', '2026-11-13', { mode: 'libre' })]

  it('une barre par semaine : la charge de la semaine, par son lundi', () => {
    expect([...chargesParSemaine(realisees)]).toEqual([['2026-11-16', 300], ['2026-11-09', 300]])
  })
  it('les jours passés avec une séance répondent : débrief si elle est faite, « Renseigner » sinon', () => {
    const actions = actionsDesJours([{ cycle: { ...cycle, etat: 'valide' }, phases, seances }], realisees, '2026-11-19')
    expect(Object.fromEntries(actions)).toEqual({
      '2026-11-16': { debrief: 'ra' }, '2026-11-17': { renseigner: 'b' }, '2026-11-19': { renseigner: 'c' }, '2026-11-13': { debrief: 'libre' },
    })
  })
  it('une case remplacée ouvre le débrief de la séance libre ; un brouillon ne demande rien', () => {
    const libre = faite('mer', '2026-11-18', { mode: 'libre' })
    const actions = actionsDesJours([{ cycle: { ...cycle, etat: 'valide' }, phases, seances }], [libre], '2026-11-19')
    expect(actions.get('2026-11-17')).toEqual({ debrief: 'mer' })
    expect(actions.has('2026-11-18')).toBe(false)
    expect(actionsDesJours([{ cycle, phases, seances }], [], '2026-11-19').size).toBe(0)
  })
})

describe('libelleMode', () => {
  it('seul ou en groupe', () => {
    expect(libelleMode({ mode: 'solo' })).toBe('seul')
    expect(libelleMode({ mode: 'groupe' })).toBe('en groupe')
    expect(libelleMode({ mode: 'libre' })).toBe('seul')
  })
})

describe('etendueDeLaFrise (H46)', () => {
  const { cycle, phases } = nouveauCycleVide(
    { nom: 'Hiver', debut: '2026-12-14', seancesParSemaine: 3, accents: ['doigts', null, null], niveauDetail: 'detaille' }, 'm', () => 'id')
  const plans = [{ cycle, phases, seances: [] }]
  it('de la première séance faite à six semaines après le dernier cycle', () => {
    expect(etendueDeLaFrise(plans, [faite('a', '2026-10-07')], '2026-12-27')).toEqual({ du: '2026-10-05', au: '2027-04-18' })
  })
  it('sans séance avant, le cycle est le début ; sans cycle, aujourd’hui est la fin', () => {
    expect(etendueDeLaFrise(plans, [], '2026-12-27')?.du).toBe('2026-12-14')
    expect(etendueDeLaFrise([], [faite('a', '2026-12-22')], '2026-12-27')).toEqual({ du: '2026-12-21', au: '2027-02-07' })
  })
  it('deux ans au plus en arrière ; rien sans cycle ni séance', () => {
    expect(etendueDeLaFrise(plans, [faite('a', '2020-01-01')], '2026-12-27')?.du).toBe('2026-12-14')
    expect(etendueDeLaFrise([], [], '2026-12-27')).toBeNull()
  })
})
