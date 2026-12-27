// Le graphique « Tes tests » : tous les tests d'un bilan, à côté du bilan d'avant. Fonctions pures (R-8).
import type { Cycle, DateISO, ResultatTest } from '../../donnees/modele.ts'
import { resultatDansFenetre, TESTS_REPERES, type TestRepere } from '../Bilan.outils.ts'
import { colonnesDesBilans, comparables, ecartAvec, type Colonne, type Ecart } from '../bilan/tableau.outils.ts'

/** Un bilan où au moins un test a été fait. */
export interface BilanFait { colonne: Colonne; date: DateISO; resultats: Map<string, ResultatTest> }

/** Les bilans faits, du plus ancien au plus récent. Les mêmes que les colonnes de « Mes tests ». */
export function bilansFaits(cycles: Cycle[], resultats: ResultatTest[], aujourdhui: DateISO): BilanFait[] {
  return colonnesDesBilans(cycles, aujourdhui).flatMap((colonne) => {
    const siens = new Map(TESTS_REPERES.flatMap((t) => {
      const r = resultatDansFenetre(resultats, t.id, colonne)
      return r ? [[t.id, r] as const] : []
    }))
    const date = [...siens.values()].map((r) => r.date).sort().at(-1)
    return date ? [{ colonne, date, resultats: siens }] : []
  })
}

export interface LigneComparee {
  test: TestRepere
  apres: ResultatTest
  avant?: ResultatTest // le bilan d'avant, ou un plus ancien si le test n'y était pas
  ecart: Ecart | null
  /** Le plus grand résultat de tous les bilans : l'échelle de la ligne ne bouge pas quand on change de bilan. */
  max: number
}

/** Les tests du bilan `index`, dans l'ordre de passage, chacun avec son résultat d'avant. */
export function comparerBilans(bilans: BilanFait[], index: number): LigneComparee[] {
  return TESTS_REPERES.flatMap((test): LigneComparee[] => {
    const apres = bilans[index]?.resultats.get(test.id)
    if (!apres) return []
    const precedent = bilans.slice(0, index).reverse().find((b) => b.resultats.has(test.id))?.resultats.get(test.id)
    const avant = precedent && comparables(precedent, apres) ? precedent : undefined // un autre bloc repère ne se compare pas
    const max = Math.max(...bilans.map((b) => b.resultats.get(test.id)?.valeur ?? 0))
    return [{ test, apres, ...(avant ? { avant } : {}), ecart: ecartAvec(test, avant, apres), max }]
  })
}

/** « 6 tests sur 9 en progrès » ; null quand rien ne se compare encore. */
export function phraseProgres(lignes: LigneComparee[]): string | null {
  const compares = lignes.filter((l) => l.ecart)
  if (compares.length === 0) return null
  const progres = compares.filter((l) => l.ecart!.progres).length
  if (progres === 0) return null // un bilan stable n'est jamais dit comme un échec (H13)
  return `${progres} ${progres > 1 ? 'tests' : 'test'} sur ${compares.length} en progrès`
}

export interface PointCourbe { resultat: ResultatTest; x: number; y: number; ecrit: boolean }

/** Entre deux valeurs écrites, il faut cette part de la largeur : sinon elles se chevauchent. */
const ECART_ENTRE_VALEURS = 16

/**
 * La courbe d'un test : tous ses résultats, bilans ou non, placés à leur date (x) et à leur valeur (y), en %.
 * Les valeurs s'écrivent en partant de la dernière, tant qu'il y a la place.
 */
export function courbeDuTest(resultats: ResultatTest[], testId: string): PointCourbe[] {
  const siens = resultats.filter((r) => !r.supprimeLe && r.testId === testId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.creeLe.localeCompare(b.creeLe))
  if (siens.length === 0) return []
  const jours = siens.map((r) => Date.parse(r.date))
  const valeurs = siens.map((r) => r.valeur)
  const part = (v: number, [min, max]: [number, number]) => (max === min ? 50 : ((v - min) / (max - min)) * 100)
  const temps: [number, number] = [jours[0], jours[jours.length - 1]]
  const hauteurs: [number, number] = [Math.min(...valeurs), Math.max(...valeurs)]
  const points = siens.map((resultat, i): PointCourbe => ({ resultat, x: part(jours[i], temps), y: part(valeurs[i], hauteurs), ecrit: false }))
  let dernierEcrit = Infinity
  for (const p of [...points].reverse()) {
    if (dernierEcrit - p.x >= ECART_ENTRE_VALEURS) { p.ecrit = true; dernierEcrit = p.x }
  }
  return points
}
