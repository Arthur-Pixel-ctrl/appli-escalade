import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { dateDuPlanConnu, prochaineAVenir, seanceManquee, sousTitreSolo, vueDuJour } from './Aujourdhui.outils.ts'

// Semaine du lundi 2026-11-16 au dimanche 2026-11-22 (semaine 1 de la phase 1).
const seance = (id: string, date: string, extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee =>
  ({ ...EXEMPLE_SEANCE_PLANIFIEE, id, date, ...extra })
const realisee = (seancePlanifieeId: string, extra: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id: `r-${seancePlanifieeId}`, versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 7, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], seancePlanifieeId, ...extra,
})

describe('vueDuJour', () => {
  it('une séance libre faite le jour même remplace tout de suite la séance prévue', () => {
    const libre = realisee('x', { id: 'libre', date: '2026-11-17', mode: 'libre' })
    delete libre.seancePlanifieeId
    expect(vueDuJour([seance('mar', '2026-11-17')], [libre], '2026-11-17'))
      .toMatchObject({ type: 'remplacee', seance: { id: 'mar' }, realisee: { id: 'libre' } })
  })
  const lundi = seance('lun', '2026-11-16')
  const mardi = seance('mar', '2026-11-17')
  it('une séance à faire aujourd’hui', () => {
    expect(vueDuJour([lundi, mardi], [], '2026-11-17')).toMatchObject({ type: 'seance', seance: { id: 'mar' } })
  })
  it('une séance déjà faite', () => {
    expect(vueDuJour([mardi], [realisee('mar')], '2026-11-17')).toMatchObject({ type: 'faite', realisee: { id: 'r-mar' } })
  })
  it('un jour sans séance : repos', () => {
    expect(vueDuJour([lundi, mardi], [], '2026-11-18')).toEqual({ type: 'repos', sautee: false })
  })
  it('une séance sautée aujourd’hui : repos, et on le dit', () => {
    expect(vueDuJour([seance('s', '2026-11-18', { sauteeLe: 'x' })], [], '2026-11-18')).toEqual({ type: 'repos', sautee: true })
  })
})

describe('séance pas faite (rien à rattraper)', () => {
  it('la séance de lundi, vue le mardi', () => {
    expect(seanceManquee([seance('lun', '2026-11-16')], [], '2026-11-17')).toMatchObject({ jour: 'lundi', seance: { id: 'lun' } })
  })
  it('rien si elle est faite, sautée, ou vieille de plus d’une semaine', () => {
    expect(seanceManquee([seance('lun', '2026-11-16')], [realisee('lun')], '2026-11-17')).toBeUndefined()
    expect(seanceManquee([seance('lun', '2026-11-16', { sauteeLe: 'x' })], [], '2026-11-17')).toBeUndefined()
    expect(seanceManquee([seance('lun', '2026-11-16')], [], '2026-11-30')).toBeUndefined()
  })
  it('rien pour une séance remplacée par une séance libre (H13)', () => {
    const libre = realisee('libre', { id: 'libre', seancePlanifieeId: undefined, date: '2026-11-16', mode: 'libre' })
    delete libre.seancePlanifieeId
    expect(seanceManquee([seance('lun', '2026-11-16')], [libre], '2026-11-17')).toBeUndefined()
  })
})

describe('la semaine et la suite', () => {
  const seances = [seance('lun', '2026-11-16'), seance('mar', '2026-11-17'), seance('jeu', '2026-11-19'), seance('sam', '2026-11-21', { sauteeLe: 'x' })]
  const faites = [realisee('lun')]
  it('la prochaine séance est après aujourd’hui, ni faite ni sautée', () => {
    expect(prochaineAVenir(seances, faites, '2026-11-17')?.id).toBe('jeu')
    expect(prochaineAVenir(seances, faites, '2026-11-20')).toBeUndefined()
  })
})

describe('boutons de lancement', () => {
  it('sous-titres par niveau', () => {
    expect(sousTitreSolo('detaille')).toBe('Séance guidée, chrono intégré')
    expect(sousTitreSolo('grandes_lignes')).toBe('Grandes lignes, chrono libre')
    expect(sousTitreSolo('simple')).toBe('Recommandation, chrono libre')
  })
})

it('la date du plan connu est la dernière modification', () => {
  expect(dateDuPlanConnu(EXEMPLE_CYCLE, [seance('a', '2026-11-17', { modifieLe: '2026-12-01T10:00:00.000Z' })])).toBe('2026-12-01T10:00:00.000Z')
})
