// Les jours de séance d'une semaine : lesquels proposer, et lesquels se suivent. Fonctions pures.
// Source : docs/specs/niveaux-de-detail.md § 2.4, point 2 (décision H36).
import type { JourSemaine } from './profil.ts'

export const ORDRE_JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

export type NombreSeances = 2 | 3 | 4 | 5

/**
 * Les jours conseillés (H36) : une séance un jour sur deux à partir du lundi, premier jour du cycle.
 * À 5 séances ce n'est plus possible : deux jours, un repos, trois jours, un repos.
 */
export const JOURS_CONSEILLES: Record<NombreSeances, JourSemaine[]> = {
  2: ['lundi', 'jeudi'],
  3: ['lundi', 'mercredi', 'vendredi'],
  4: ['lundi', 'mercredi', 'vendredi', 'dimanche'],
  5: ['lundi', 'mardi', 'jeudi', 'vendredi', 'samedi'],
}

/** Un nombre de séances ramené entre 2 et 5, ce que le générateur sait composer. */
export const bornerSeances = (n: number): NombreSeances => Math.min(5, Math.max(2, Math.round(n))) as NombreSeances

/** Les jours sans doublon, dans l'ordre de la semaine. */
export const trierJours = (jours: JourSemaine[]): JourSemaine[] => ORDRE_JOURS.filter((j) => jours.includes(j))

/** Le nombre de jours entre chaque séance et la suivante, la dernière étant suivie par la première de la semaine d'après. */
function ecarts(jours: JourSemaine[]): number[] {
  const rangs = trierJours(jours).map((j) => ORDRE_JOURS.indexOf(j))
  return rangs.map((r, i) => (i + 1 < rangs.length ? rangs[i + 1] - r : rangs[0] + 7 - r))
}

/** Toutes les façons de prendre n jours dans une liste, dans l'ordre de la semaine. */
function combinaisons(jours: JourSemaine[], n: number): JourSemaine[][] {
  if (n === 0) return [[]]
  return jours.flatMap((j, i) => combinaisons(jours.slice(i + 1), n - 1).map((reste) => [j, ...reste]))
}

/**
 * Les n jours à proposer parmi ceux possibles (aucun = tous) : les jours conseillés s'ils y sont, sinon les mieux
 * espacés, au plus tôt dans la semaine. Pas assez de jours possibles : on les rend tous.
 */
export function joursProposes(possibles: JourSemaine[], n: NombreSeances): JourSemaine[] {
  const libres = possibles.length === 0 ? ORDRE_JOURS : trierJours(possibles)
  if (JOURS_CONSEILLES[n].every((j) => libres.includes(j))) return JOURS_CONSEILLES[n]
  if (libres.length <= n) return libres
  // La somme des carrés des écarts est la plus petite quand les séances sont régulièrement réparties.
  const irregularite = (jours: JourSemaine[]) => ecarts(jours).reduce((total, e) => total + e * e, 0)
  return combinaisons(libres, n).reduce((mieux, essai) => (irregularite(essai) < irregularite(mieux) ? essai : mieux))
}

/** Vrai si deux séances tombent deux jours de suite, du dimanche au lundi compris. */
export const joursQuiSeSuivent = (jours: JourSemaine[]): boolean => jours.length > 1 && ecarts(jours).includes(1)
