// Fonctions pures du plan, partagées par le carrefour et la vue Semaine.
// Rien ici n'écrit ni ne lit la base : l'écran lit, ces fonctions calculent (R-8, rien de calculable n'est stocké).
import type {
  Cycle, DateISO, NiveauDetail, ObjectifSpecifique, PartieSeance, PhaseCycle, SeancePlanifiee, SeanceRealisee,
} from '../../donnees/modele.ts'
import { niveauAffiche } from '../../donnees/niveaux.ts'
import { ajouterJours, cycleTermine, debutSemaine, remplacements, statutSeance, type StatutSeance } from '../../donnees/plan.ts'
import { partiesAffichees, recommandationAffichee, type FicheVerif, type ResumeSeance } from '../../regles/index.ts'
import { formaterDuree } from '../Aujourdhui.outils.ts'
import { nomDuJour } from './avertissementsPlan.ts'
import { semaineDuJour } from './Plan.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'

export type EtatTableau = 'aucun' | 'termine' | 'en_cours'

/** Les trois états de O-02. « En cours » couvre aussi un cycle pas encore commencé (le plan est déjà là). */
export function etatTableau(cycle: Cycle | undefined, aujourdhui: DateISO): EtatTableau {
  if (!cycle) return 'aucun'
  return cycleTermine(cycle, aujourdhui) ? 'termine' : 'en_cours'
}

export interface SemaineAffichee {
  numero: number // 1 à 12
  phase: 1 | 2 | 3
  semaine: 1 | 2 | 3 | 4
  /** Faux avant le début du cycle : on montre alors la semaine 1, à venir. */
  commence: boolean
}

/** La semaine du jour ; avant le début du cycle, la semaine 1 (« Ouvrir la semaine 1 »). */
export function semaineAffichee(cycle: Cycle, aujourdhui: DateISO): SemaineAffichee {
  const position = semaineDuJour(cycle, aujourdhui)
  if (position) return { numero: position.numero, phase: position.phase, semaine: position.semaine, commence: true }
  return { numero: 1, phase: 1, semaine: 1, commence: false }
}

/** Les cases de la bande S1 à S12 : « faite » quand la semaine est entièrement passée. */
export function casesDeLaBande(cycle: Cycle, phases: PhaseCycle[], aujourdhui: DateISO) {
  return phases.flatMap((p) => p.semaines.map((s) => {
    const lundi = debutSemaine(cycle, p, s.numero)
    return { numero: (p.ordre - 1) * 4 + s.numero, type: s.type, faite: ajouterJours(lundi, 6) < aujourdhui }
  }))
}

export interface LigneJour {
  seance: SeancePlanifiee
  statut: StatutSeance
}

/**
 * Les séances d'une semaine du cycle, par date, avec leur statut calculé (faite, pas faite, remplacée…).
 * `seances` : toutes celles du cycle, pour qu'une séance libre ne remplace que la plus ancienne (H13).
 */
export function seancesDeLaSemaine(
  numero: number, phases: PhaseCycle[], seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): LigneJour[] {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  return seances
    .filter((s) => phase !== undefined && s.phaseId === phase.id && s.semaine === semaine)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .map((seance) => ({ seance, statut: statutSeance(seance, realisees, aujourdhui, seances) }))
}

/** La prochaine séance à faire : la première, d'aujourd'hui ou après, ni faite ni sautée. */
export function prochaineSeance(
  seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): SeancePlanifiee | undefined {
  return [...seances]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .find((s) => {
      // Seuls les jours non passés comptent ici : la liste des séances ne change donc rien.
      const statut = statutSeance(s, realisees, aujourdhui)
      return statut === 'aujourdhui' || statut === 'a_venir'
    })
}

/** Ce que la fiche « Prochaine séance » montre, selon le niveau affiché (R-9) : on lit, on ne change rien. */
export type ContenuSeance =
  | { niveau: 'detaille'; lignes: { titre: string; dureeMin: number }[] }
  | { niveau: 'grandes_lignes'; parties: PartieSeance[] }
  | { niveau: 'simple'; recommandation: string }

export function contenuDeLaSeance(
  seance: SeancePlanifiee, cycle: Pick<Cycle, 'niveauDetail'>, fiches: Record<string, FicheVerif>,
): ContenuSeance {
  const niveau: NiveauDetail = niveauAffiche(seance, cycle)
  if (niveau === 'detaille') {
    return { niveau, lignes: seance.solo.etapes.map((e) => ({ titre: e.titre, dureeMin: e.dureeMin })) }
  }
  if (niveau === 'grandes_lignes') return { niveau, parties: partiesAffichees(seance.solo, seance.qualite, fiches) }
  return { niveau, recommandation: recommandationAffichee(seance.solo, seance.qualite, seance.solo.durete, fiches) }
}

/** Les objectifs de la phase en cours (1 ou 2), dans leur ordre de création. */
export function objectifsDeLaPhase(phases: PhaseCycle[], objectifs: ObjectifSpecifique[], ordre: number): ObjectifSpecifique[] {
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return []
  return objectifs
    .filter((o) => o.phaseId === phase.id && !o.supprimeLe)
    .sort((a, b) => (a.creeLe < b.creeLe ? -1 : a.creeLe > b.creeLe ? 1 : 0))
}

// Les mots d'un plan qui change sans échec (H13) : jamais « manquée », « ratée », « échec » ni « en retard ».
export const ETIQUETTES_STATUT: Record<StatutSeance, string> = {
  faite: 'Faite', sautee: 'Sautée', remplacee: 'Remplacée', manquee: 'Pas faite', aujourdhui: 'Aujourd’hui', a_venir: 'À venir',
}

// Statut à marquer sur une fiche (O-05, audit de fin de phase 4, M-1) : mêmes mots à toutes les largeurs.
export type StatutMarque = 'faite' | 'sautee' | 'remplacee' | 'manquee'

/** La marque d'une fiche : le statut et la phrase qui l'accompagne (RU-04 : jamais repliée). */
export interface MarqueStatut {
  statut: StatutMarque
  phrase: string
}

export const PHRASES_STATUT_SEMAINE: Record<Exclude<StatutMarque, 'remplacee'>, string> = {
  faite: 'La modifier ne change pas la séance enregistrée.',
  sautee: 'Elle ne compte plus dans les avertissements de la semaine.',
  manquee: 'Rien à rattraper : la suite du plan t’attend.',
}

/** « Remplacée par ta séance libre de jeudi. » : le jour de la séance libre, qui peut être le lendemain. */
export function phraseRemplacee(dateLibre: DateISO): string {
  return `Remplacée par ta séance libre de ${nomDuJour(dateLibre)}.`
}

/**
 * La marque d'une séance passée ou sautée ; `null` pour une séance du jour ou à venir, et tant que les séances faites
 * ne sont pas lues. `seances` : toutes celles du cycle (une séance libre ne remplace que la plus ancienne).
 */
export function marqueDeSeance(
  s: SeancePlanifiee, realisees: SeanceRealisee[] | undefined, aujourdhui: DateISO, seances: SeancePlanifiee[] = [s],
): MarqueStatut | null {
  // Sans les séances faites, « Pas faite » s'afficherait un instant sur une séance faite.
  if (realisees === undefined) return null
  const statut = statutSeance(s, realisees, aujourdhui, seances)
  if (statut === 'remplacee') {
    const libre = remplacements(seances.some((x) => x.id === s.id) ? seances : [...seances, s], realisees, aujourdhui).get(s.id)
    return { statut, phrase: phraseRemplacee(libre?.date ?? s.date) }
  }
  return statut === 'faite' || statut === 'sautee' || statut === 'manquee' ? { statut, phrase: PHRASES_STATUT_SEMAINE[statut] } : null
}

/** « 1 h 45 · 4 exercices » : sous le nom d'une séance. Durée et nombre ne s'affichent pas à 0. */
export function ligneDureeExercices(resume: Pick<ResumeSeance, 'dureeMin' | 'nbExercices'>): string {
  const duree = resume.dureeMin > 0 ? formaterDuree(resume.dureeMin) : ''
  const nb = resume.nbExercices > 0 ? `${resume.nbExercices} exercice${resume.nbExercices > 1 ? 's' : ''}` : ''
  return [duree, nb].filter((x) => x !== '').join(' · ') || 'Pas encore d’exercices'
}
