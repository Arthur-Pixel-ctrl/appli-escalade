import { describe, expect, it } from 'vitest'
import type { SeanceRealisee } from '../../donnees/modele.ts'
import { ARKOSE, MROC } from '../../donnees/salles.ts'
import { graphiqueDesBlocs, libellePeriode, nombresCase, sallesAvecBlocs } from './blocs.outils.ts'

/** « 3V » = trois violets enchaînés, « 1r » = un rouge pas encore enchaîné. */
const NOMS: Record<string, string> = { j: 'Jaune', v: 'Vert', b: 'Bleu', p: 'Violet', r: 'Rouge' }
const seance = (date: string, blocs: string, plus: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id: `${date}-${blocs}`, versionFormat: 1, creeLe: `${date}T18:00:00Z`, modifieLe: `${date}T18:00:00Z`, date, mode: 'libre', nom: 'Séance libre',
  durete: 'legere', dureeMin: 60, effortPercu: 5, peau: 3, douleur: false, etapes: [], objectifs: [],
  blocs: blocs.split(' ').filter(Boolean).flatMap((mot) => Array.from({ length: Number(mot[0]) }, () => ({
    couleur: NOMS[mot[1].toLowerCase()], essais: 2, objectif: 0, resultat: mot[1] === mot[1].toUpperCase() ? 'enchaine' as const : 'non_enchaine' as const,
  }))), ...plus,
})
const calculer = (seances: SeanceRealisee[], pas: 'semaine' | 'mois' = 'semaine', aujourdhui = '2026-12-27') => graphiqueDesBlocs(seances, MROC, MROC.id, pas, aujourdhui)
const ligne = (g: ReturnType<typeof calculer>, couleur: string) => g.lignes.find((l) => l.couleur === couleur)!

describe('graphiqueDesBlocs', () => {
  it('additionne les blocs d’une même semaine, la couleur la plus dure en haut', () => {
    const g = calculer([seance('2026-12-22', '2B 1p'), seance('2026-12-26', '1B 2P')])
    expect(g.periodes.map((p) => p.du)).toEqual(['2026-12-21'])
    expect(g.lignes.map((l) => l.couleur)).toEqual(['Violet', 'Bleu'])
    expect(ligne(g, 'Violet').cases[0]).toEqual({ enchaines: 2, pasEncore: 1, nonNote: false })
    expect(g.max).toBe(3)
  })
  it('garde les semaines sans séance : le temps ne se resserre pas', () => {
    const g = calculer([seance('2026-12-01', '1B'), seance('2026-12-22', '1B')])
    expect(g.periodes).toHaveLength(4)
    expect(ligne(g, 'Bleu').cases.map((c) => c.enchaines)).toEqual([1, 0, 0, 1])
  })
  it('à partir du violet, un jaune ou un vert absent est « pas noté », pas zéro ; un bleu absent reste « aucun »', () => {
    const g = calculer([seance('2026-12-08', '2J 2V 2B'), seance('2026-12-15', '3P'), seance('2026-12-22', '1P')])
    expect(['Jaune', 'Vert', 'Bleu'].map((c) => ligne(g, c).cases[2].nonNote)).toEqual([true, true, false])
    expect(nombresCase(ligne(g, 'Jaune').cases[2])).toBe('pas noté')
    expect(nombresCase(ligne(g, 'Bleu').cases[2])).toBe('aucun')
  })
  it('deux violets par chance ne changent pas le niveau, et une semaine sans aucun bloc noté n’est jamais « pas noté »', () => {
    expect(ligne(calculer([seance('2026-12-15', '2J 2P'), seance('2026-12-22', '1P 1b')], 'semaine', '2026-12-23'), 'Jaune').cases[0].nonNote).toBe(false)
    const g = calculer([seance('2026-12-08', '2J 4P'), seance('2026-12-22', '1P')])
    expect(ligne(g, 'Jaune').cases.map((c) => c.nonNote)).toEqual([false, false, true])
  })
  it('ne mélange pas deux salles : le violet n’y a pas la même difficulté', () => {
    const seances = [seance('2026-12-22', '1P'), seance('2026-12-23', '5B', { salleId: ARKOSE.id }), seance('2026-12-24', '1P', { salleId: MROC.id })]
    expect(sallesAvecBlocs(seances, MROC.id)).toEqual([MROC.id, ARKOSE.id])
    expect(calculer(seances).lignes.map((l) => [l.couleur, l.cases[0].enchaines])).toEqual([['Violet', 2]])
  })
  it('par mois, d’un 1er à l’autre, année comprise', () => {
    const g = calculer([seance('2026-11-30', '1B'), seance('2027-01-01', '2B')], 'mois', '2027-02-03')
    expect(g.periodes.map((p) => p.du)).toEqual(['2026-11-01', '2026-12-01', '2027-01-01', '2027-02-01'])
    expect(ligne(g, 'Bleu').cases.map((c) => c.enchaines)).toEqual([1, 0, 2, 0])
  })
  it('dit la couleur la plus dure enchaînée et sa première fois ; un essai ne compte pas', () => {
    expect(calculer([seance('2026-12-01', '1P 1r'), seance('2026-12-22', '2P')]).plusDure).toEqual({ couleur: 'Violet', le: '2026-12-01' })
    expect(calculer([seance('2026-12-22', '1r')]).plusDure).toBeUndefined()
  })
  it('sans bloc, ou avec des séances supprimées, il n’y a rien à dessiner', () => {
    expect(calculer([seance('2026-12-22', ''), seance('2026-12-22', '3B', { supprimeLe: 'x' })]).periodes).toEqual([])
  })
  it('chaque période se lit en mots', () => {
    expect(libellePeriode(calculer([seance('2026-12-22', '2P 1p 1r')]), 0, 'semaine')).toBe('Semaine du 21 décembre, rouge : 1 essayé, violet : 2 enchaînés sur 3')
  })
})
