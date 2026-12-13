import { describe, expect, it } from 'vitest'
import type { Cycle } from '../../donnees/modele.ts'
import { groupesDeCycles, montreMesCyclesEnTete, phraseDatesCycle, phraseNombreDeCycles } from './MesCycles.outils.ts'

const AUJOURDHUI = '2026-12-14'
const cycle = (id: string, extra: Partial<Cycle>): Cycle => ({
  id, versionFormat: 1, creeLe: '2026-11-01T10:00:00.000Z', modifieLe: '2026-11-01T10:00:00.000Z', nom: id,
  debut: '2026-11-30', nbSemaines: 12, seancesParSemaine: 3, etat: 'brouillon', avertissementsGardes: [], ...extra,
})
const ids = (g: { lignes: { cycle: Cycle }[] }) => g.lignes.map((l) => l.cycle.id)

describe('groupesDeCycles', () => {
  const enCours = cycle('en-cours', { etat: 'valide', debut: '2026-11-30' }) // fini le 2027-02-21
  const brouillonVieux = cycle('brouillon-vieux', { modifieLe: '2026-12-01T10:00:00.000Z', debut: '2027-03-01' })
  const brouillonRecent = cycle('brouillon-recent', { modifieLe: '2026-12-10T10:00:00.000Z', debut: '2027-03-01' })
  const aVenirLoin = cycle('a-venir-loin', { etat: 'valide', debut: '2027-06-07' })
  const aVenirProche = cycle('a-venir-proche', { etat: 'valide', debut: '2027-03-01' })
  const termineAncien = cycle('termine-ancien', { etat: 'valide', debut: '2026-01-05' }) // fini le 2026-03-29
  const termineRecent = cycle('termine-recent', { etat: 'valide', debut: '2026-06-01' }) // fini le 2026-08-23
  const arrete = cycle('arrete', { etat: 'valide', debut: '2026-10-05', abandonneLe: '2026-11-03' })
  const supprime = cycle('supprime', { supprimeLe: '2026-12-02T10:00:00.000Z' })
  const tous = [termineAncien, brouillonVieux, aVenirLoin, supprime, enCours, brouillonRecent, arrete, aVenirProche, termineRecent]

  it('les quatre groupes dans l’ordre, chacun avec ses cycles, sans le cycle supprimé', () => {
    const groupes = groupesDeCycles(tous, AUJOURDHUI)
    expect(groupes.map((g) => g.titre)).toEqual(['En cours', 'Brouillons', 'À venir', 'Terminés'])
    expect(ids(groupes[0])).toEqual(['en-cours'])
    expect(ids(groupes[3])).not.toContain('supprime')
    expect(groupes.flatMap(ids)).not.toContain('supprime')
  })
  it('brouillons : le plus récemment modifié d’abord', () => {
    expect(ids(groupesDeCycles(tous, AUJOURDHUI)[1])).toEqual(['brouillon-recent', 'brouillon-vieux'])
  })
  it('à venir : le plus proche d’abord', () => {
    expect(ids(groupesDeCycles(tous, AUJOURDHUI)[2])).toEqual(['a-venir-proche', 'a-venir-loin'])
  })
  it('terminés : validés et finis ou arrêtés, le plus récent d’abord', () => {
    expect(ids(groupesDeCycles(tous, AUJOURDHUI)[3])).toEqual(['arrete', 'termine-recent', 'termine-ancien'])
  })
  it('un groupe vide est absent', () => {
    const groupes = groupesDeCycles([brouillonRecent], AUJOURDHUI)
    expect(groupes.map((g) => g.cle)).toEqual(['brouillons'])
    expect(groupesDeCycles([], AUJOURDHUI)).toEqual([])
    expect(groupesDeCycles([supprime], AUJOURDHUI)).toEqual([])
  })
  it('« Affiché » sur le seul cycle montré', () => {
    const lignes = groupesDeCycles(tous, AUJOURDHUI, 'brouillon-vieux').flatMap((g) => g.lignes)
    expect(lignes.filter((l) => l.affiche).map((l) => l.cycle.id)).toEqual(['brouillon-vieux'])
    expect(groupesDeCycles(tous, AUJOURDHUI).flatMap((g) => g.lignes).some((l) => l.affiche)).toBe(false)
  })
  it('un brouillon dont les dates sont passées reste un brouillon ; un cycle arrêté est terminé même s’il est en cours', () => {
    const vieuxBrouillon = cycle('vieux', { debut: '2026-01-05' })
    const arreteEnCours = cycle('arrete-en-cours', { etat: 'valide', debut: '2026-12-07', abandonneLe: '2026-12-10' })
    const groupes = groupesDeCycles([vieuxBrouillon, arreteEnCours], AUJOURDHUI)
    expect(groupes.map((g) => `${g.cle}:${ids(g)}`)).toEqual(['brouillons:vieux', 'termines:arrete-en-cours'])
  })
})

describe('phrases de « Mes cycles »', () => {
  it('les dates, avec « arrêté le » pour un cycle arrêté', () => {
    expect(phraseDatesCycle(cycle('a', { debut: '2026-12-14' }))).toBe('14 déc. → 7 mars')
    expect(phraseDatesCycle(cycle('a', { debut: '2026-12-14', abandonneLe: '2027-02-03' }))).toBe('14 déc. → 7 mars · arrêté le 3 févr.')
  })
  it('le nombre de cycles', () => {
    expect(phraseNombreDeCycles(1)).toBe('1 cycle')
    expect(phraseNombreDeCycles(3)).toBe('3 cycles')
  })
  it('« · Mes cycles » dans l’en-tête à partir de trois cycles', () => {
    expect([1, 2, 3, 4].map(montreMesCyclesEnTete)).toEqual([false, false, true, true])
  })
})
