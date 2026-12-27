import { describe, expect, it } from 'vitest'
import type { SeanceRealisee } from '../donnees/modele.ts'
import { nouveauCycleVide } from './plan/Plan.outils.ts'
import { nouvelleSeanceVide } from './plan/VuePhase.outils.ts'
import { chargesParSemaine, debriefsDesJours, etendueDeLaFrise, groupesParSemaine, libelleMode } from './Progression.outils.ts'

// Semaine du lundi 2026-11-16 au dimanche 2026-11-22.
const faite = (id: string, date: string, extra: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id, versionFormat: 1, creeLe: `${date}T18:00:00.000Z`, modifieLe: `${date}T18:00:00.000Z`, date, mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 5, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...extra,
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
  it('seuls les jours faits répondent, par leur débrief ; une séance pas faite se renseigne dans le Plan (H48)', () => {
    const debriefs = debriefsDesJours([{ cycle: { ...cycle, etat: 'valide' }, phases, seances }], realisees, '2026-11-19')
    expect(Object.fromEntries(debriefs)).toEqual({ '2026-11-16': 'ra', '2026-11-13': 'libre' })
  })
  it('une case remplacée ouvre le débrief de la séance libre', () => {
    const libre = faite('mer', '2026-11-18', { mode: 'libre' })
    const debriefs = debriefsDesJours([{ cycle: { ...cycle, etat: 'valide' }, phases, seances }], [libre], '2026-11-19')
    expect(debriefs.get('2026-11-17')).toBe('mer')
    expect(debriefs.has('2026-11-18')).toBe(false)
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
