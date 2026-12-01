import { describe, expect, it } from 'vitest'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { groupesParSemaine, libelleMode, phraseResume, resumeDeLaSemaine } from './Progression.outils.ts'

// Semaine du lundi 2026-11-16 au dimanche 2026-11-22.
const prevue = (id: string, date: string, extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee =>
  ({ ...EXEMPLE_SEANCE_PLANIFIEE, id, date, ...extra })
const faite = (id: string, date: string, extra: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id, versionFormat: 1, creeLe: `${date}T18:00:00.000Z`, modifieLe: `${date}T18:00:00.000Z`, date, mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 5, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...extra,
})

describe('resumeDeLaSemaine', () => {
  const plan = [prevue('a', '2026-11-16'), prevue('b', '2026-11-18'), prevue('c', '2026-11-20'), prevue('d', '2026-11-22')]

  it('compte les faites de la semaine, les prévues et la charge', () => {
    const r = resumeDeLaSemaine(plan, [faite('r1', '2026-11-16'), faite('r2', '2026-11-17', { effortPercu: 7, dureeMin: 90 })], '2026-11-18')
    expect(r).toEqual({ faites: 2, prevues: 4, charge: 5 * 60 + 7 * 90 })
  })
  it('ne compte pas les séances sautées dans les prévues', () => {
    const r = resumeDeLaSemaine([...plan, prevue('e', '2026-11-19', { sauteeLe: 'x' })], [], '2026-11-18')
    expect(r.prevues).toBe(4)
  })
  it('ignore une séance de la semaine d’avant ou d’après (le dimanche compte, le lundi suivant non)', () => {
    const realisees = [faite('avant', '2026-11-15'), faite('dimanche', '2026-11-22'), faite('apres', '2026-11-23')]
    expect(resumeDeLaSemaine(plan, realisees, '2026-11-18').faites).toBe(1)
    expect(resumeDeLaSemaine([...plan, prevue('x', '2026-11-15'), prevue('y', '2026-11-23')], [], '2026-11-18').prevues).toBe(4)
  })
  it('ignore les séances supprimées', () => {
    const r = resumeDeLaSemaine([...plan, prevue('s', '2026-11-19', { supprimeLe: 'x' })], [faite('r', '2026-11-17', { supprimeLe: 'x' })], '2026-11-18')
    expect(r).toEqual({ faites: 0, prevues: 4, charge: 0 })
  })
  it('compte une séance hors plan, et sans plan il n’y a pas de prévues', () => {
    expect(resumeDeLaSemaine(null, [faite('libre', '2026-11-17', { mode: 'libre' })], '2026-11-18')).toEqual({ faites: 1, prevues: null, charge: 300 })
  })
})

// Intl met une espace insécable fine dans « 1 240 » : on la remplace par une espace simple pour lire le test.
const simple = (t: string) => t.replace(/[\u202f\u00a0]/g, ' ')

describe('phraseResume', () => {
  it('pluriel', () => {
    expect(simple(phraseResume({ faites: 2, prevues: 4, charge: 1240 }))).toBe('Cette semaine : 2 séances faites sur 4 prévues · charge 1 240')
  })
  it('singulier', () => {
    expect(simple(phraseResume({ faites: 1, prevues: 1, charge: 300 }))).toBe('Cette semaine : 1 séance faite sur 1 prévue · charge 300')
  })
  it('aucune séance faite', () => {
    expect(simple(phraseResume({ faites: 0, prevues: 3, charge: 0 }))).toBe('Cette semaine : aucune séance faite sur 3 prévues')
  })
  it('sans plan', () => {
    expect(simple(phraseResume({ faites: 2, prevues: null, charge: 1240 }))).toBe('Cette semaine : 2 séances · charge 1 240')
    expect(simple(phraseResume({ faites: 1, prevues: null, charge: 300 }))).toBe('Cette semaine : 1 séance · charge 300')
    expect(simple(phraseResume({ faites: 0, prevues: null, charge: 0 }))).toBe('Cette semaine : aucune séance')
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

describe('libelleMode', () => {
  it('seul, en groupe, libre', () => {
    expect(libelleMode({ mode: 'solo' })).toBe('seul')
    expect(libelleMode({ mode: 'groupe' })).toBe('en groupe')
    expect(libelleMode({ mode: 'libre' })).toBe('libre')
  })
})
