// Calculs de l'accueil carrefour (U-01) : quel état montrer, quels arrêts de la semaine ajouter, que dire de « Mon plan ».
// Fonctions pures : la date et l'état de la synchronisation arrivent en paramètres, rien n'est stocké (R-8).
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { cycleTermine, estUnBilan, finCycle } from '../donnees/plan.ts'
import { resumeSeanceEnCours, type SeanceEnCours } from '../donnees/seanceEnCours.ts'
import { majuscule, vueDuJour } from './Aujourdhui.outils.ts'
import { cycleAMontrer, en1er } from './plan/Plan.outils.ts'

export type EtatAccueil =
  | { type: 'seance'; seance: SeancePlanifiee }
  | { type: 'faite'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'remplacee'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'repos'; sautee: boolean }
  /** Une séance libre faite un jour où la séance prévue est sautée. */
  | { type: 'libre'; realisee: SeanceRealisee }
  | { type: 'brouillon'; cycle: Cycle }
  | { type: 'a_venir'; cycle: Cycle }
  | { type: 'termine'; cycle: Cycle; fin: DateISO }
  | { type: 'aucun' }
  | { type: 'reception' }

export interface DonneesAccueil {
  cycles: Cycle[]
  /** Le plan du cycle validé qui couvre aujourd'hui, ou null s'il n'y en a pas. */
  plan: { cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] } | null
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  synchroEnCours: boolean
}

/** L'état de l'accueil, dans l'ordre de décision d'OU § 5.2. */
export function etatAccueil(e: DonneesAccueil): EtatAccueil {
  // 1. Un cycle validé couvre aujourd'hui : on suit la séance du jour (à faire, faite ou repos).
  if (e.plan) {
    const vue = vueDuJour(e.plan.seances, e.realisees, e.aujourdhui)
    if (vue.type !== 'repos' || !vue.sautee) return vue
    const libre = e.realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === undefined && r.date === e.aujourdhui && !estUnBilan(r))
    return libre ? { type: 'libre', realisee: libre } : vue
  }

  // 2. Aucun cycle et la synchronisation tourne : le plan est peut-être en route, on ne dit pas « pas de plan ».
  if (!e.cycles.some((c) => !c.supprimeLe) && e.synchroEnCours) return { type: 'reception' }

  // 3. Sinon, on parle du cycle que l'utilisateur voit dans son plan.
  const c = cycleAMontrer(e.cycles, e.aujourdhui)
  if (!c) return { type: 'aucun' }
  if (c.etat === 'brouillon') return { type: 'brouillon', cycle: c }
  if (c.debut > e.aujourdhui) return { type: 'a_venir', cycle: c }
  if (cycleTermine(c, e.aujourdhui)) return { type: 'termine', cycle: c, fin: finCycle(c) }
  // Un cycle validé qui couvre aujourd'hui donne un plan en cours : ce cas ne se présente pas.
  return { type: 'aucun' }
}

const FORMAT_JOUR_MOIS = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

/** « 3 décembre ». On construit la date en heure locale : « 2026-12-03 » lu en UTC pourrait tomber la veille. */
export function jourMois(date: DateISO): string {
  const [a, m, j] = date.split('-').map(Number)
  return en1er(FORMAT_JOUR_MOIS.format(new Date(a, m - 1, j)))
}

/** Ce que montre la fiche « Séance pas terminée » (R-2, R-3). */
export interface FicheSeanceGardee {
  nom: string
  quand: string
  avancement: string
  /** Une séance déjà aux trois questions ne se « reprend » pas : on propose seulement de la terminer ou de l'abandonner (R-3). */
  peutReprendre: boolean
}

export function ficheSeanceGardee(s: SeanceEnCours, maintenantMs: number): FicheSeanceGardee {
  return { ...resumeSeanceEnCours(s, maintenantMs), peutReprendre: s.vue !== 'questions' }
}

/** Les mots de l'accueil (OU § 5.2 et § 5.4), partagés par l'écran et les tests. Les `{date}` se remplissent avec `jourMois`. */
export const TEXTES_ACCUEIL = {
  invitationCompte: 'Crée ton compte pour retrouver ton plan sur tous tes appareils',
  // H13 : une séance pas faite n'est pas un échec ; on ne parle ni de « manquée » ni de rattrapage.
  seanceManquee: (jour: string) => `${majuscule(jour)}, ta séance n’a pas eu lieu. Rien à rattraper : la suite du plan t’attend.`,
  jeLAiFaite: 'Je l’ai faite : la renseigner',
  // Une séance gardée trop ancienne pour être rouverte d'office (H10, R-2) ; la phrase de D-5 si elle était illisible.
  seanceGardee: {
    titre: 'Séance pas terminée',
    ligne: (nom: string, quand: string) => `${nom} · commencée ${quand}`,
    terminer: 'Terminer et l’enregistrer',
    reprendre: 'La reprendre',
    abandonner: 'L’abandonner',
    confirmation: { titre: 'Abandonner cette séance ?', texte: 'Rien ne sera enregistré.', action: 'Abandonner', rester: 'Rester' },
    illisible: 'Une séance en cours n’a pas pu être reprise. Pour la renseigner, touche son jour dans le calendrier, ou « Faire une séance libre ».',
  },
  boutons: {
    revoirDebrief: 'Revoir le débrief',
    finirCycle: 'Finir mon cycle',
    seanceLibre: 'Faire une séance libre',
    commencer: 'Commencer la séance',
    remplacer: 'Remplacer par une séance libre',
    quandMemeLaPrevue: 'Faire quand même la séance prévue',
    voirSeance: 'Voir la séance',
    preparerSuivant: 'Préparer le cycle suivant',
    preparerCycle: 'Préparer mon cycle',
  },
  faite: { titre: 'Séance faite' },
  remplacee: {
    titre: 'Séance libre faite',
    phrase: (nom: string) => `Elle remplace la séance prévue, « ${nom} ».`,
  },
  repos: {
    titre: 'Repos',
    sautee: 'Séance sautée.',
    libreMalgreSaut: 'La séance prévue est sautée.',
    aucune: 'Aucune autre séance prévue dans ce cycle.',
  },
  brouillon: {
    titre: 'Ton cycle est en brouillon',
    phrase: 'Valide-le pour que tes séances apparaissent ici chaque jour.',
  },
  aVenir: {
    titre: (date: string) => `Ton cycle commence le ${date}`,
    phrase: 'En attendant, fais une séance libre.',
  },
  // Bilan de départ et de fin (H14) : un rappel, jamais un blocage.
  bilan: {
    depart: { titre: 'Fais ton bilan de départ', phrase: 'Avant ta première séance, pour voir tes progrès à la fin du cycle.' },
    fin: { titre: 'Fais ton bilan de fin', phrase: 'Les mêmes tests qu’au départ, pour voir tes progrès.' },
    enDeuxFois: 'Il peut se faire en deux fois.',
    avantLeCycle: 'Fais ton bilan de départ avant ta première séance, pour voir tes progrès à la fin du cycle.',
    faire: 'Faire mon bilan',
    placer: 'Placer une séance de tests',
    prevus: (jour: string) => `Tes tests physiques sont prévus ${jour}.`,
    confirmation: {
      titre: 'Placer tes tests physiques ?',
      texte: (jour: string, remplacee?: string) => `Ils se feront ${jour}${remplacee ? `, à la place de « ${remplacee} »` : ''}. Tu pourras déplacer cette séance.`,
      action: 'Placer la séance',
    },
    plusTard: 'Plus tard',
  },
  termine: {
    titre: 'Ton cycle est fini',
    phrase: (date: string) => `Il s’est terminé le ${date}.`,
  },
  aucun: {
    titre: 'Pas encore de plan',
    phrase: 'Prépare ton cycle ici : l’app peut te le proposer. En attendant, fais une séance libre.',
  },
  reception: {
    titre: 'Ton plan arrive…',
    phrase: 'Ton plan est en cours de réception. En attendant, tu peux faire une séance libre.',
  },
} as const
