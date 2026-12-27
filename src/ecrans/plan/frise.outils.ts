// Fonctions pures de la frise du plan : un calendrier sur une seule ligne, une colonne par semaine, une case par jour.
// Rien n'est stocké : tout se calcule depuis les cycles, leurs séances et ce qui a été fait (R-8).
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { ajouterJours, finCycle, remplacements, statutSeance } from '../../donnees/plan.ts'
import { joursEntre } from '../../regles/base.ts'
import { en1er } from './Plan.outils.ts'
import { ETIQUETTES_STATUT, type LigneJour } from './seances.outils.ts'

/** Un cycle avec son contenu, tel que la frise le montre. */
export interface PlanDeCycle {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
}

/** Au-delà, la frise deviendrait un long vide : le cycle suivant se retrouve par « Mes cycles ». */
const SEMAINES_VIDES_MAX = 8
/** De chaque côté du cycle montré : assez pour voir d'où l'on vient et où l'on va. */
const VOISINS_MAX = 2

/**
 * Les cycles de la frise, dans l'ordre des dates : le cycle montré, puis ses voisins qui ne le chevauchent pas.
 * Deux cycles sur les mêmes semaines : le validé passe avant le brouillon, puis le plus récemment modifié.
 */
export function cyclesDeLaFrise(montre: Cycle, tous: Cycle[]): Cycle[] {
  const retenus = cyclesSansChevauchement(montre, tous)

  // On part du cycle montré et on s'arrête au premier trop grand vide, de chaque côté.
  const place = retenus.indexOf(montre)
  const proches = (a: Cycle, b: Cycle) => joursEntre(finCycle(a), b.debut) - 1 <= SEMAINES_VIDES_MAX * 7
  let debut = place
  while (debut > 0 && place - debut < VOISINS_MAX && proches(retenus[debut - 1], retenus[debut])) debut--
  let fin = place
  while (fin < retenus.length - 1 && fin - place < VOISINS_MAX && proches(retenus[fin], retenus[fin + 1])) fin++
  return retenus.slice(debut, fin + 1)
}

/** Tous les cycles, sans limite de distance : la frise de Progression remonte tout l'historique (H46). */
export function cyclesSansChevauchement(montre: Cycle, tous: Cycle[]): Cycle[] {
  const retenus = [montre]
  const candidats = tous
    .filter((c) => c.id !== montre.id && !c.supprimeLe && !c.abandonneLe)
    .sort((a, b) => (a.etat !== b.etat ? (a.etat === 'valide' ? -1 : 1) : b.modifieLe.localeCompare(a.modifieLe)))
  for (const c of candidats) {
    if (retenus.every((r) => finCycle(c) < r.debut || finCycle(r) < c.debut)) retenus.push(c)
  }
  return retenus.sort((a, b) => a.debut.localeCompare(b.debut))
}

/** Une semaine de la frise. Entre deux cycles, `cycleId` et `numero` sont absents : la semaine est hors plan. */
export interface ColonneFrise {
  lundi: DateISO
  cycleId?: string
  numero?: number // 1 à 12 dans son cycle
}

/** Du premier lundi montré au dernier dimanche : plus large que les cycles, pour voir l'avant et l'après. */
export interface Etendue { du: DateISO; au: DateISO }

/** Toutes les semaines, du début du premier cycle à la fin du dernier (ou de l'étendue donnée), sans trou : c'est un vrai calendrier. */
export function colonnesDeLaFrise(cycles: Cycle[], etendue?: Etendue): ColonneFrise[] {
  if (cycles.length === 0 && !etendue) return []
  const debut = etendue?.du ?? cycles[0].debut
  const fin = etendue?.au ?? finCycle(cycles[cycles.length - 1])
  const nb = Math.round((joursEntre(debut, fin) + 1) / 7)
  return Array.from({ length: nb }, (_, i) => {
    const lundi = ajouterJours(debut, i * 7)
    const cycle = cycles.find((c) => c.debut <= lundi && lundi <= finCycle(c))
    return cycle ? { lundi, cycleId: cycle.id, numero: joursEntre(cycle.debut, lundi) / 7 + 1 } : { lundi }
  })
}

/** Un lundi avant tous les cycles : le point de départ du tour des couleurs. */
const ORIGINE_COULEURS = '2023-12-18'
const COULEURS_DE_CYCLE = 4 // `--cycle-1` à `--cycle-4`, dans `index.css`

/** La couleur d'un cycle (1 à 4) vient de sa date : la même partout, et toujours différente de celle du cycle voisin. */
export const couleurDuCycle = (cycle: Pick<Cycle, 'debut' | 'nbSemaines'>): number =>
  Math.floor(joursEntre(ORIGINE_COULEURS, cycle.debut) / (cycle.nbSemaines * 7)) % COULEURS_DE_CYCLE + 1

const nomMois = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const LARGEUR_NOM = 3 // colonnes qu'occupe « janv. »
const LARGEUR_NOM_ET_ANNEE = 5 // colonnes qu'occupe « janv. 2027 »

/** Les noms des mois au-dessus de la frise : chacun sur la semaine qui contient le 1er. L'année n'est dite qu'en janvier. */
export function moisDeLaFrise(colonnes: ColonneFrise[]): { colonne: number; nom: string }[] {
  const debuts = colonnes.flatMap(({ lundi }, colonne) => {
    // Le mois du dimanche : si le 1er tombe dans la semaine, c'est celui du nouveau mois.
    const dimanche = ajouterJours(lundi, 6)
    return colonne === 0 || Number(dimanche.slice(8, 10)) <= 7 ? [{ colonne, mois: colonne === 0 ? lundi : dimanche }] : []
  })
  return debuts.flatMap(({ colonne, mois }, i) => {
    const place = (debuts[i + 1]?.colonne ?? Infinity) - colonne
    if (place < LARGEUR_NOM) return [] // presque pas de place avant le mois suivant : on ne dit que lui
    const annee = mois.slice(5, 7) === '01' && place >= LARGEUR_NOM_ET_ANNEE ? ` ${mois.slice(0, 4)}` : ''
    return [{ colonne, nom: `${nomMois.format(new Date(Number(mois.slice(0, 4)), Number(mois.slice(5, 7)) - 1, 1))}${annee}` }]
  })
}

/** Un mois sur deux a des cases de repos un peu plus foncées : on voit le changement de mois, au jour près, sans trait. */
export const moisFonce = (date: DateISO): boolean => Number(date.slice(5, 7)) % 2 === 1

/** Les séances de chaque jour, tous cycles confondus, avec leur statut calculé. */
export function seancesParJour(plans: PlanDeCycle[], realisees: SeanceRealisee[], aujourdhui: DateISO): Map<DateISO, LigneJour[]> {
  const parJour = new Map<DateISO, LigneJour[]>()
  for (const { seances } of plans) {
    for (const seance of seances) {
      const ligne = { seance, statut: statutSeance(seance, realisees, aujourdhui, seances) }
      parJour.set(seance.date, [...(parJour.get(seance.date) ?? []), ligne])
    }
  }
  return parJour
}

/** La séance qu'une case montre quand le jour en a deux : la première qui reste à faire, sinon la première. */
export const ligneDeLaCase = (lignes: LigneJour[]): LigneJour | undefined =>
  lignes.find((l) => l.statut === 'aujourdhui' || l.statut === 'a_venir') ?? lignes[0]

/**
 * Les jours sans séance prévue où l'on a quand même grimpé : une séance réalisée hors plan.
 * Une séance libre qui remplace une séance prévue est déjà montrée par la case « remplacée » : pas deux fois.
 * Une séance faite pour un cycle supprimé depuis (H37) n'a plus de case : son jour la montre quand même.
 */
export function seancesLibresParJour(plans: PlanDeCycle[], realisees: SeanceRealisee[], aujourdhui: DateISO): Map<DateISO, SeanceRealisee> {
  const prevus = new Set(plans.flatMap((p) => p.seances.map((s) => s.date)))
  const idsPrevues = new Set(plans.flatMap((p) => p.seances.map((s) => s.id)))
  const remplacantes = new Set(plans.flatMap((p) => [...remplacements(p.seances, realisees, aujourdhui).values()].map((r) => r.id)))
  return new Map(realisees
    .filter((r) => !r.supprimeLe && (r.seancePlanifieeId === undefined || !idsPrevues.has(r.seancePlanifieeId)) && !prevus.has(r.date) && !remplacantes.has(r.id))
    .map((r) => [r.date, r]))
}

/** Ce que la fenêtre montre : une séance, ou un jour de repos. */
export type Ouverture = { seanceId: string } | { date: DateISO }

/** La séance d'avant et celle d'après, dans l'ordre des dates : « ‹ » et « › » de la fenêtre. */
export function voisines(parJour: Map<DateISO, LigneJour[]>, ouverture: Ouverture): { avant?: LigneJour; apres?: LigneJour } {
  const lignes = [...parJour.keys()].sort().flatMap((date) => parJour.get(date)!)
  if ('seanceId' in ouverture) {
    const place = lignes.findIndex((l) => l.seance.id === ouverture.seanceId)
    return place < 0 ? {} : { avant: lignes[place - 1], apres: lignes[place + 1] }
  }
  const { date } = ouverture
  return { avant: lignes.filter((l) => l.seance.date < date).at(-1), apres: lignes.find((l) => l.seance.date > date) }
}

const jourLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
export function jourEnLettres(date: DateISO): string {
  const [a, m, j] = date.split('-').map(Number)
  return en1er(jourLong.format(new Date(a, m - 1, j)))
}

/** Ce qu'un lecteur d'écran dit d'une case : la couleur seule ne lui dirait rien. */
export function libelleCase(date: DateISO, lignes: LigneJour[], aujourdhui: DateISO, libre = false): string {
  const jour = `${jourEnLettres(date)}${date === aujourdhui ? ', aujourd’hui' : ''}`
  if (lignes.length === 0) return `${jour}, ${libre ? 'Séance libre, faite' : 'repos'}`
  return `${jour}, ${lignes.map(({ seance, statut }) => (
    statut === 'aujourdhui' ? seance.solo.nom : `${seance.solo.nom}, ${ETIQUETTES_STATUT[statut].toLowerCase()}`
  )).join(', puis ')}`
}
