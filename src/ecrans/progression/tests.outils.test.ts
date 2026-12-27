import { describe, expect, it } from 'vitest'
import type { Cycle, ResultatTest } from '../../donnees/modele.ts'
import { bilansFaits, comparerBilans, courbeDuTest, phraseProgres } from './tests.outils.ts'

const cycle = (id: string, debut: string): Cycle => ({
  id, nom: id, debut, versionFormat: 1, creeLe: '2026-01-01T10:00:00Z', modifieLe: '2026-01-01T10:00:00Z',
  nbSemaines: 12, seancesParSemaine: 3, etat: 'valide', avertissementsGardes: [],
})
const resultat = (testId: string, date: string, valeur: number, note?: string): ResultatTest => ({
  id: `${testId}-${date}`, versionFormat: 1, creeLe: `${date}T10:00:00Z`, modifieLe: `${date}T10:00:00Z`, testId, date, valeur, ...(note ? { note } : {}),
})
const cycles = [cycle('Printemps', '2026-04-06'), cycle('Été', '2026-06-29'), cycle('Automne', '2026-09-21')]
const pied = 'test-mobilite-montee-de-pied', ecart = 'test-mobilite-ecart-debout', bloc = 'bloc-repere-1'
const resultats = [
  resultat(pied, '2026-04-04', 84), resultat(pied, '2026-06-27', 87), resultat(pied, '2026-09-19', 87),
  resultat(ecart, '2026-04-04', 52), resultat(ecart, '2026-09-19', 45),
  resultat(bloc, '2026-06-27', 6, 'Dévers, 6C'), resultat(bloc, '2026-09-19', 3, 'Dalle, 7A'),
]
const bilans = bilansFaits(cycles, resultats, '2026-10-01')

describe('« Tes tests »', () => {
  it('un bilan par changement de cycle, seulement ceux où un test a été fait', () => {
    expect(bilans.map((b) => b.date)).toEqual(['2026-04-04', '2026-06-27', '2026-09-19'])
  })
  it('compare avec le bilan d’avant, ou un plus ancien si le test n’y était pas', () => {
    const lignes = comparerBilans(bilans, 2)
    expect(lignes.map((l) => [l.test.id, l.avant?.valeur, l.apres.valeur, l.ecart?.signe])).toEqual([
      [pied, 87, 87, 'stable'], [ecart, 52, 45, '−7'], [bloc, undefined, 3, undefined], // un autre bloc : rien à comparer
    ])
  })
  it('l’échelle d’une ligne ne bouge pas d’un bilan à l’autre', () => {
    expect([0, 1, 2].map((i) => comparerBilans(bilans, i)[0].max)).toEqual([87, 87, 87])
  })
  it('un écart qui baisse est un progrès ; sans progrès, on ne dit rien (H13)', () => {
    expect(phraseProgres(comparerBilans(bilans, 2))).toBe('1 test sur 2 en progrès')
    expect(phraseProgres(comparerBilans(bilans, 0))).toBeNull()
  })
  it('la courbe place chaque résultat à sa date et à sa valeur', () => {
    const points = courbeDuTest(resultats, pied)
    expect(points.map((p) => p.y)).toEqual([0, 100, 100])
    expect(points[1].x).toBe(50) // 84 jours sur 168
    expect(points.every((p) => p.ecrit)).toBe(true)
  })
  it('deux résultats trop proches : seul le dernier est écrit', () => {
    const points = courbeDuTest([...resultats, resultat(pied, '2026-09-15', 80)], pied)
    expect(points.map((p) => p.ecrit)).toEqual([true, true, false, true])
  })
})
