// Fonctions pures de la vue Semaine à toutes les largeurs : les 7 jours, la mention, et ce qu'on peut faire d'une séance.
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
import { ETIQUETTES_ACCENT, dateCourte } from './Plan.outils.ts'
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
  const debut = lundi.slice(5, 7) === dimanche.slice(5, 7) ? String(Number(lundi.slice(8, 10))) : dateCourte(lundi)
  return `${debut} au ${dateCourte(dimanche)}`
}

/** « Phase 2 · puissance · semaine allégée » : la mention sous le titre de la semaine. */
export function mentionSemaine(phases: PhaseCycle[], numero: number): string {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return ''
  const accent = phase.accent ? ` · ${ETIQUETTES_ACCENT[phase.accent].toLowerCase()}` : ''
  const type = phase.semaines.find((s) => s.numero === semaine)?.type
  const suite = type === 'allegee' ? ' · semaine allégée' : type === 'affutage' ? ' · affûtage' : type === 'transition' ? ' · transition' : ''
  return `Phase ${ordre}${accent}${suite}`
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
 * Une séance pas faite ou remplacée ne se déplace ni ne se saute jamais : rien à rattraper (A3-6). Elle se renseigne
 * si elle a été faite sans l'app (une séance remplacée aussi : la séance libre a pu être autre chose).
 * Remplacée le jour même, elle peut encore être lancée : on a le droit de faire les deux.
 */
export function actionsDeSeance(statut: StatutSeance, s: SeancePlanifiee, aujourdhui: DateISO, brouillon = false): ActionsPossibles {
  // Le dernier jour de la semaine n'a plus de jour libre : « Déplacer » disparaît plutôt que d'ouvrir une feuille vide.
  const deplacable = joursPossibles(s, aujourdhui).length > 0
  const aVenir = statut === 'aujourdhui' || statut === 'a_venir'
  // (consolidation 02/12, audit phase 4 bis, M-4) une séance de brouillon se prépare (on peut la déplacer), elle ne se fait pas.
  if (brouillon) {
    return { lancer: false, deplacer: aVenir && deplacable, sauter: false, annulerSaut: false, revoirDebrief: statut === 'faite', renseigner: false }
  }
  return {
    lancer: aVenir || (statut === 'remplacee' && s.date === aujourdhui),
    deplacer: aVenir && deplacable,
    sauter: aVenir,
    annulerSaut: statut === 'sautee' && s.date >= aujourdhui,
    revoirDebrief: statut === 'faite',
    renseigner: statut === 'manquee' || statut === 'remplacee',
  }
}

/** Dite à la place du lancement d'une séance de brouillon. */
export const PHRASE_SEANCE_BROUILLON = 'Cycle en brouillon : valide-le pour faire cette séance.'

// ——— Ajouter une séance : jamais sur un jour passé ———
// (consolidation 02/12, audit phase 4 bis, I-2) On ne pose jamais une séance sur un jour passé : elle y naîtrait « Pas faite »,
// ne se déplacerait plus (A3-6) et fausserait le carrefour. Une séance faite sans l'app se renseigne (U-02).

export type SansJourLibre = 'semaine_passee' | 'pas_de_jour_libre'

/** Le premier jour, du lundi au dimanche, qui est aujourd'hui ou après et sans séance ; sinon la raison. */
export function premierJourLibre(
  jours: readonly { date: DateISO; nbSeances: number }[], aujourdhui: DateISO,
): { index: number } | { raison: SansJourLibre } {
  const index = jours.findIndex((j) => j.date >= aujourdhui && j.nbSeances === 0)
  if (index >= 0) return { index }
  const dernier = jours[jours.length - 1]
  return { raison: dernier !== undefined && dernier.date < aujourdhui ? 'semaine_passee' : 'pas_de_jour_libre' }
}

export const PHRASES_SANS_JOUR_LIBRE: Record<SansJourLibre, string> = {
  semaine_passee: 'Semaine passée : on n’y ajoute plus de séance.',
  pas_de_jour_libre: 'Tous les jours restants de la semaine ont une séance.',
}

/** Un jour de repos passé montre « Repos » seul : pas de bouton d'ajout. */
export const peutAjouterCeJour = (date: DateISO, aujourdhui: DateISO): boolean => date >= aujourdhui

// ——— Les mots des actions (mêmes à toutes les largeurs) ———

/** « jeudi 4 » : le jour d'un bouton de la feuille « Déplacer ». */
export const libelleDuJour = (date: DateISO) => `${nomDuJour(date)} ${Number(date.slice(8, 10))}`

export const phraseSeanceDeplacee = (date: DateISO) => `Séance déplacée à ${libelleDuJour(date)}.`

// ——— Ajouter une séance (mêmes phrases dans la vue large et dans la liste étroite) ———

/** Pas de second point quand la date courte (« 2 déc. ») en porte déjà un. */
export const finDePhrase = (texte: string) => (texte.endsWith('.') ? texte : `${texte}.`)

export const phraseSeanceAjoutee = (nomDuJour: string) => finDePhrase(`Séance ajoutée : ${nomDuJour}`)

export const phraseSeanceTypeAjoutee = (libelle: string, nomDuJour: string) =>
  finDePhrase(`Séance type ajoutée : « ${libelle} », ${nomDuJour}`)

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
