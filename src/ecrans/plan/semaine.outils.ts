// Fonctions pures d’une semaine : les 7 jours, la mention, et ce qu'on peut faire d'une séance.
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { jourLocal, lireProfil } from '../../donnees/base.ts'
import type { ContexteFiltre } from '../../donnees/bibliotheque/filtres.ts'
import { douleursOuvertes } from '../../donnees/douleurs.ts'
import type { DouleurDeclaree, ExercicePerso, SallePerso } from '../../donnees/modele.ts'
import { ajouterJours, debutSemaine, joursPossibles, lireExercicesPerso, lireSallesPerso, type StatutSeance } from '../../donnees/plan.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { lireTous } from '../../donnees/stockage.ts'
import { profilVersVerif, type DouleurVerif, type ZoneDouleur } from '../../regles/index.ts'
import { nomDuJour } from './avertissementsPlan.ts'
import { dateCourte, en1er } from './Plan.outils.ts'
import { lundiDe } from '../../donnees/debrief.ts'
import { seancesDeLaSemaine, type LigneJour } from './seances.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

export interface JourDeLaSemaine {
  date: DateISO
  /** « lun. » : trois lettres. */
  nom: string
  lignes: LigneJour[]
}

/** Les 7 jours de la semaine `numero` du cycle (1 à 12), avec les séances de chaque jour et leur statut. */
export function joursDeLaSemaineOuverte(
  cycle: Cycle, phases: PhaseCycle[], seances: SeancePlanifiee[], realisees: SeanceRealisee[], numero: number, aujourdhui: DateISO,
): JourDeLaSemaine[] {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return []
  const lundi = debutSemaine(cycle, phase, semaine)
  const lignes = seancesDeLaSemaine(numero, phases, seances, realisees, aujourdhui)
  return JOURS.map((nom, i) => {
    const date = ajouterJours(lundi, i)
    return { date, nom: `${nom.slice(0, 3)}.`, lignes: lignes.filter((l) => l.seance.date === date) }
  })
}

/** La suite de « semaine de … » sous le titre de la semaine. */
export const PHRASES_TYPE_SEMAINE: Record<'charge' | 'allegee' | 'affutage' | 'transition', string> = {
  charge: 'semaine de charge', allegee: 'semaine allégée', affutage: 'semaine d’affûtage', transition: 'semaine de transition',
}

/** « 14 au 20 déc. » : le mois n'est dit qu'une fois quand la semaine ne change pas de mois. */
export function intervalleDeLaSemaine(lundi: DateISO): string {
  const dimanche = ajouterJours(lundi, 6)
  const debut = lundi.slice(5, 7) === dimanche.slice(5, 7) ? en1er(String(Number(lundi.slice(8, 10)))) : dateCourte(lundi)
  return `${debut} au ${dateCourte(dimanche)}`
}

export interface ActionsPossibles {
  lancer: boolean
  deplacer: boolean
  sauter: boolean
  annulerSaut: boolean
  revoirDebrief: boolean
  renseigner: boolean
}

/**
 * Ce qu'on propose pour une séance selon son statut (organisation-par-usage.md § 7.7), à toutes les largeurs.
 * Une séance passée (pas faite, remplacée) ne se déplace ni ne se saute : rien à rattraper (A3-6). Elle se renseigne
 * si elle a été faite sans l'app (une séance remplacée aussi : la séance libre a pu être autre chose), comme celle du jour (H48).
 * Remplacée le jour même, elle reste à venir : on peut la faire, la déplacer ou la sauter.
 */
export function actionsDeSeance(statut: StatutSeance, s: SeancePlanifiee, aujourdhui: DateISO, brouillon = false): ActionsPossibles {
  // Le dernier jour de la phase n'a plus de jour libre : « Déplacer » disparaît plutôt que d'ouvrir une feuille vide.
  const deplacable = joursPossibles(s, aujourdhui).length > 0
  const aVenir = statut === 'aujourdhui' || statut === 'a_venir' || (statut === 'remplacee' && s.date === aujourdhui)
  // (consolidation 02/12, audit phase 4 bis, M-4) une séance de brouillon se prépare (on peut la déplacer), elle ne se fait pas.
  if (brouillon) {
    return { lancer: false, deplacer: aVenir && deplacable, sauter: false, annulerSaut: false, revoirDebrief: statut === 'faite', renseigner: false }
  }
  return {
    lancer: aVenir,
    deplacer: aVenir && deplacable,
    sauter: aVenir,
    annulerSaut: statut === 'sautee' && s.date >= aujourdhui,
    revoirDebrief: statut === 'faite',
    renseigner: statut === 'manquee' || statut === 'remplacee' || statut === 'aujourdhui',
  }
}

/** Dite à la place du lancement d'une séance de brouillon. */
export const PHRASE_SEANCE_BROUILLON = 'Cycle en brouillon : valide-le pour faire cette séance.'

// ——— Ajouter une séance : jamais sur un jour passé ———
// (consolidation 02/12, audit phase 4 bis, I-2) On ne pose jamais une séance sur un jour passé : elle y naîtrait « Pas faite »,
// ne se déplacerait plus (A3-6) et fausserait le carrefour. Une séance faite sans l'app se renseigne (U-02).

/** Un jour de repos passé montre « Repos » seul : pas de bouton d'ajout. */
export const peutAjouterCeJour = (date: DateISO, aujourdhui: DateISO): boolean => date >= aujourdhui

// ——— Les mots des actions (mêmes à toutes les largeurs) ———

/** « jeudi 4 », « vendredi 1er » : un jour de la semaine en cours. */
export const libelleDuJour = (date: DateISO) => en1er(`${nomDuJour(date)} ${Number(date.slice(8, 10))}`)

/** « lun. 4 janv. » : un jour d’une autre semaine, le mois est dit. */
export const libelleDuJourLoin = (date: DateISO) => `${nomDuJour(date).slice(0, 3)}. ${dateCourte(date)}`

/** Le mois n’est dit que si la séance sort de sa semaine. */
export const phraseSeanceDeplacee = (date: DateISO, avant: DateISO) =>
  finDePhrase(`Séance déplacée à ${lundiDe(date) === lundiDe(avant) ? libelleDuJour(date) : libelleDuJourLoin(date)}`)

// ——— Ajouter une séance (mêmes phrases dans la vue large et dans la liste étroite) ———

/** Pas de second point quand la date courte (« 2 déc. ») en porte déjà un. */
export const finDePhrase = (texte: string) => (texte.endsWith('.') ? texte : `${texte}.`)

export const phraseSeanceAjoutee = (nomDuJour: string) => finDePhrase(`Séance ajoutée : ${nomDuJour}`)

// ——— Ce qu'il faut lire pour proposer les séances types ———

export interface ContexteSemaine {
  persos: ExercicePerso[]
  sallesPerso: SallePerso[]
  filtre: ContexteFiltre
  salleId: string | undefined
  zones: ZoneDouleur[]
}

/** Seule fonction de ce fichier qui lit la base : profil, exercices et salles perso, douleurs ouvertes. */
export async function lireContexte(): Promise<ContexteSemaine> {
  const [profil, persos, douleurs, sallesPerso] = await Promise.all([
    lireProfil(), lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs'), lireSallesPerso(),
  ])
  const vues: DouleurVerif[] = douleurs.filter((d) => !d.supprimeLe).map((d) => ({
    date: d.date, zone: d.zone, niveau: d.niveau, signes: [...d.signes], ...(d.resolueLe !== undefined ? { resolueLe: d.resolueLe } : {}),
  }))
  const verif = profilVersVerif(profil ?? PROFIL_VIDE)
  const aujourdhui = jourLocal()
  // Mêmes zones que le moteur : les douleurs déclarées ouvertes aujourd'hui (décision G2).
  const zones = [...new Set<ZoneDouleur>(douleursOuvertes(douleurs, aujourdhui).map((d) => d.zone))]
  return { persos, sallesPerso, filtre: { profil: verif, douleurs: vues, aujourdhui }, salleId: profil?.salleHabituelleId, zones }
}
