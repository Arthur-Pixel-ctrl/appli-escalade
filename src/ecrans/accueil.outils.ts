// Calculs de l'accueil carrefour (U-01) : quel état montrer, quels arrêts de la semaine ajouter, que dire de « Mon plan ».
// Fonctions pures : la date et l'état de la synchronisation arrivent en paramètres, rien n'est stocké (R-8).
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { cycleTermine, finCycle, statutSeance } from '../donnees/plan.ts'
import { resumeSeanceEnCours, type SeanceEnCours } from '../donnees/seanceEnCours.ts'
import { NOMS_QUALITES } from '../regles/reglesParDefaut.ts'
import { majuscule, prochaineAVenir, vueDuJour } from './Aujourdhui.outils.ts'
import { cycleAMontrer, ETIQUETTES_ACCENT, semaineDuJour } from './plan/Plan.outils.ts'
import { nomDuJour, type EntreeAvertissement } from './plan/avertissementsPlan.ts'

export type EtatAccueil =
  | { type: 'seance'; seance: SeancePlanifiee }
  | { type: 'faite'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'remplacee'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'repos'; sautee: boolean }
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
  if (e.plan) return vueDuJour(e.plan.seances, e.realisees, e.aujourdhui)

  // 2. Aucun cycle et la synchronisation tourne : le plan est peut-être en route, on ne dit pas « pas de plan ».
  if (!e.cycles.some((c) => !c.supprimeLe) && e.synchroEnCours) return { type: 'reception' }

  // 3. Sinon, on parle du cycle que l'utilisateur voit dans son plan.
  const c = cycleAMontrer(e.cycles)
  if (!c) return { type: 'aucun' }
  if (c.etat === 'brouillon') return { type: 'brouillon', cycle: c }
  if (c.debut > e.aujourdhui) return { type: 'a_venir', cycle: c }
  if (cycleTermine(c, e.aujourdhui)) return { type: 'termine', cycle: c, fin: finCycle(c) }
  // Un cycle validé qui couvre aujourd'hui donne un plan en cours : ce cas ne se présente pas.
  return { type: 'aucun' }
}

/**
 * Les signaux d'arrêt de la semaine qui ne sont pas déjà dans la pile du jour (même code et même message).
 * Un arrêt n'est jamais perdu (RU-04) : seul un doublon exact disparaît. Les avertissements ne passent pas ici.
 */
export function arretsHorsPile(
  entrees: readonly EntreeAvertissement[],
  dejaMontres: readonly { code: string; message: string }[],
): EntreeAvertissement[] {
  const cle = (code: string, message: string) => `${code}\u0000${message}`
  const vus = new Set(dejaMontres.map((m) => cle(m.code, m.message)))
  const resultat: EntreeAvertissement[] = []
  for (const entree of entrees) {
    if (entree.forme !== 'arret') continue
    const k = cle(entree.avertissement.code, entree.avertissement.message)
    if (vus.has(k)) continue
    vus.add(k) // deux arrêts identiques : un seul
    resultat.push(entree)
  }
  return resultat
}

/**
 * Au carrefour, seulement les arrêts de ce qui reste à faire cette semaine :
 * ceux d'une séance faite, sautée, pas faite ou remplacée restent en entier dans la vue Semaine et sur sa page.
 * Une entrée sans séance (portée semaine) reste ; une séance introuvable est écartée.
 */
export function arretsAVenir(
  entrees: readonly EntreeAvertissement[],
  seances: readonly SeancePlanifiee[],
  realisees: readonly SeanceRealisee[],
  aujourdhui: DateISO,
): EntreeAvertissement[] {
  return entrees.filter((entree) => {
    if (entree.seanceId === undefined) return true
    const s = seances.find((x) => x.id === entree.seanceId)
    if (!s) return false
    const statut = statutSeance(s, [...realisees], aujourdhui, [...seances])
    return statut === 'aujourdhui' || statut === 'a_venir'
  })
}

/**
 * Le complément d'`arretsAVenir` : les arrêts d'une séance faite, sautée, pas faite ou remplacée cette semaine.
 * Sur grand écran, « Avertissements ouverts » les montre en entier (§ 5.1, bloc 6) : sinon, au carrefour,
 * ils ne seraient lisibles nulle part.
 */
export function arretsPasses(
  entrees: readonly EntreeAvertissement[],
  seances: readonly SeancePlanifiee[],
  realisees: readonly SeanceRealisee[],
  aujourdhui: DateISO,
): EntreeAvertissement[] {
  const aVenir = new Set(arretsAVenir(entrees, seances, realisees, aujourdhui))
  const connue = (id: string) => seances.some((s) => s.id === id)
  return arretsHorsPile(entrees.filter((e) => e.seanceId !== undefined && connue(e.seanceId) && !aVenir.has(e)), [])
}

const FORMAT_JOUR_MOIS = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

/** « 3 décembre ». On construit la date en heure locale : « 2026-12-03 » lu en UTC pourrait tomber la veille. */
export function jourMois(date: DateISO): string {
  const [a, m, j] = date.split('-').map(Number)
  return FORMAT_JOUR_MOIS.format(new Date(a, m - 1, j))
}

/** La ligne de « Mon plan » quand un cycle existe (OU § 5.1, bloc 6). */
export function resumeMonPlan(cycle: Cycle, phases: PhaseCycle[], aujourdhui: DateISO): string {
  if (aujourdhui < cycle.debut) return `Début le ${jourMois(cycle.debut)}`
  if (aujourdhui > finCycle(cycle)) return `Fini le ${jourMois(finCycle(cycle))}`
  const position = semaineDuJour(cycle, aujourdhui)
  if (!position) return '' // ne devrait pas arriver : le cycle couvre aujourd'hui
  const semaine = `Semaine ${position.numero} sur ${cycle.nbSemaines} · Phase ${position.phase}`
  const accent = phases.find((p) => p.ordre === position.phase)?.accent
  return accent ? `${semaine} · ${ETIQUETTES_ACCENT[accent].toLowerCase()}` : semaine
}

/** « Prochaine séance : jeudi, technique. » ; sans séance à venir, on le dit (état « Repos »). */
export function phraseProchaineSeance(seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO): string {
  const prochaine = prochaineAVenir(seances, realisees, aujourdhui)
  if (!prochaine) return TEXTES_ACCUEIL.repos.aucune
  return TEXTES_ACCUEIL.repos.prochaine(nomDuJour(prochaine.date), NOMS_QUALITES[prochaine.qualite])
}

/** Les `n` dernières séances faites, la plus récente d'abord (« Ma progression » sur large). Les supprimées ne comptent pas. */
export function dernieresSeances(realisees: SeanceRealisee[], n: number): SeanceRealisee[] {
  return realisees
    .filter((r) => !r.supprimeLe)
    .sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
    .slice(0, n)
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
  annotationPremierLancement: 'Commence par ton cycle : l’app peut te le proposer.',
  seanceSansMode: 'Cette séance n’a pas encore d’étapes. Complète-la dans ton plan, ou fais une séance libre.',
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
    illisible: 'Une séance en cours n’a pas pu être reprise. Tu peux la renseigner dans Progression.',
  },
  boutons: {
    revoirDebrief: 'Revoir le débrief',
    voirSemaine: 'Voir la semaine',
    seanceQuandMeme: 'Faire une séance quand même',
    finirCycle: 'Finir mon cycle',
    seanceLibre: 'Faire une séance libre',
    commencer: 'Commencer la séance',
    remplacer: 'Remplacer par une séance libre',
    quandMemeLaPrevue: 'Faire quand même la séance prévue',
    voirSeance: 'Voir la séance',
    voirProgression: 'Voir ma progression',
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
    prochaine: (jour: string, qualite: string) => `Prochaine séance : ${jour}, ${qualite}.`,
    aucune: 'Aucune autre séance prévue dans ce cycle.',
  },
  brouillon: {
    titre: 'Ton cycle est en brouillon',
    phrase: 'Valide-le pour que tes séances apparaissent ici chaque jour.',
    monPlan: (nom: string) => `Brouillon · ${nom}`,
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
    faire: 'Faire mon bilan',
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
