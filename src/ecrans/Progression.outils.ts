import type { SeanceRealisee } from '../donnees/base.ts'
import { chargeSeance, lundiDe } from '../donnees/debrief.ts'
import type { DateISO } from '../donnees/modele.ts'
import { ajouterJours, finCycle, remplacements } from '../donnees/plan.ts'
import { ligneDeLaCase, seancesLibresParJour, seancesParJour, type Etendue, type PlanDeCycle } from './plan/frise.outils.ts'

// Fonctions pures de l'écran Progression : rien n'est stocké, tout se recalcule à l'affichage (R-8).

const nombre = new Intl.NumberFormat('fr-FR')

export interface ResumeSemaine {
  faites: number
  charge: number
  /** Semaines d'affilée avec au moins une séance (`semainesDAffilee`). */
  affilee: number
}

/**
 * La semaine en cours, du lundi au dimanche, avec ou sans plan (H13) : on compte ce qui a été fait, jamais un ratio
 * sur le prévu. « Faites » compte toutes les séances réalisées (du plan ou libres). Les supprimées ne comptent pas.
 */
export function resumeDeLaSemaine(realisees: SeanceRealisee[], aujourdhui: DateISO): ResumeSemaine {
  const lundi = lundiDe(aujourdhui)
  const dimanche = ajouterJours(lundi, 6)
  const faites = realisees.filter((r) => !r.supprimeLe && r.date >= lundi && r.date <= dimanche)
  return {
    faites: faites.length,
    charge: faites.reduce((total, s) => total + chargeSeance(s), 0),
    affilee: semainesDAffilee(realisees, aujourdhui),
  }
}

/**
 * Le nombre de semaines consécutives (lundi à dimanche) qui ont au moins une séance réalisée, avec ou sans plan.
 * On compte la semaine en cours si elle en a une, sinon on part de la semaine précédente : une semaine commencée
 * ne casse rien. Calculé, jamais stocké (R-8). Aucun écran ne dit qu'une série s'est arrêtée (H13).
 */
export function semainesDAffilee(realisees: SeanceRealisee[], aujourdhui: DateISO): number {
  const lundis = new Set(realisees.filter((r) => !r.supprimeLe && r.date <= aujourdhui).map((r) => lundiDe(r.date)))
  let lundi = lundiDe(aujourdhui)
  if (!lundis.has(lundi)) lundi = ajouterJours(lundi, -7)
  let n = 0
  while (lundis.has(lundi)) {
    n += 1
    lundi = ajouterJours(lundi, -7)
  }
  return n
}

/** « Cette semaine : 2 séances · charge 1 240 ». Sans séance, la charge vaut 0 : inutile de la dire. */
export function phraseResume(r: Pick<ResumeSemaine, 'faites' | 'charge'>): string {
  const { faites, charge } = r
  const seances = faites === 0 ? 'aucune séance' : faites === 1 ? '1 séance' : `${faites} séances`
  return faites > 0 ? `Cette semaine : ${seances} · charge ${nombre.format(charge)}` : `Cette semaine : ${seances}`
}

/** « 3 semaines d’affilée avec au moins une séance », à partir de 2 ; `null` en dessous (rien n'est dit). */
export function phraseRegularite(r: Pick<ResumeSemaine, 'affilee'>): string | null {
  return r.affilee >= 2 ? `${r.affilee} semaines d’affilée avec au moins une séance` : null
}

export interface GroupeSemaine { lundi: DateISO; charge: number; seances: SeanceRealisee[] }

/**
 * Les séances rangées par date de séance (puis par heure d'enregistrement), groupées par semaine.
 * Une séance du lundi renseignée le mercredi est donc rangée au lundi.
 */
export function groupesParSemaine(realisees: SeanceRealisee[]): GroupeSemaine[] {
  const triees = realisees
    .filter((s) => !s.supprimeLe)
    .sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
  const groupes = new Map<DateISO, GroupeSemaine>()
  for (const s of triees) {
    const lundi = lundiDe(s.date)
    const groupe = groupes.get(lundi) ?? { lundi, charge: 0, seances: [] }
    groupe.seances.push(s)
    groupe.charge += chargeSeance(s)
    groupes.set(lundi, groupe)
  }
  return [...groupes.values()]
}

/** La charge de chaque semaine, par son lundi : les barres sous la frise. */
export function chargesParSemaine(realisees: SeanceRealisee[]): Map<DateISO, number> {
  return new Map(groupesParSemaine(realisees).map((g) => [g.lundi, g.charge]))
}

/** L'historique remonte à deux ans au plus : au-delà, la liste des séances suffit. */
const JOURS_AVANT_MAX = 104 * 7
/** Après le dernier cycle : assez pour voir que la suite reste à prévoir. */
const JOURS_APRES = 6 * 7

/**
 * Ce que montre la frise de Progression (H46) : de la première séance faite (ou du premier cycle) à un peu après le dernier
 * cycle prévu. `null` quand il n'y a encore ni cycle ni séance.
 */
export function etendueDeLaFrise(plans: PlanDeCycle[], realisees: SeanceRealisee[], aujourdhui: DateISO): Etendue | null {
  const limite = ajouterJours(aujourdhui, -JOURS_AVANT_MAX)
  const premiere = realisees.filter((s) => !s.supprimeLe && s.date >= limite && s.date <= aujourdhui).map((s) => s.date).sort()[0]
  if (plans.length === 0 && premiere === undefined) return null
  const debuts = [...plans.map((p) => p.cycle.debut), ...(premiere ? [premiere] : [])].sort()
  const fins = [...plans.map((p) => finCycle(p.cycle)), aujourdhui].sort()
  return { du: lundiDe(debuts[0]), au: ajouterJours(lundiDe(fins[fins.length - 1]), 6 + JOURS_APRES) }
}

/** Ce que fait une case de la frise dans Progression : revoir un débrief, ou renseigner la séance pas faite. */
export type ActionJour = { debrief: string } | { renseigner: string }

/** Les jours qui répondent : passés ou aujourd'hui, avec une séance. Les autres ne sont pas dans la liste. */
export function actionsDesJours(plans: PlanDeCycle[], realisees: SeanceRealisee[], aujourdhui: DateISO): Map<DateISO, ActionJour> {
  const actions = new Map<DateISO, ActionJour>()
  for (const [date, lignes] of seancesParJour(plans, realisees, aujourdhui)) {
    if (date > aujourdhui) continue
    const { seance, statut } = ligneDeLaCase(lignes)!
    const plan = plans.find((p) => p.seances.includes(seance))!
    const realisee = statut === 'remplacee'
      ? remplacements(plan.seances, realisees, aujourdhui).get(seance.id)
      : realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seance.id)
    if (realisee) actions.set(date, { debrief: realisee.id })
    // Un brouillon n'est pas encore un plan : rien à y renseigner.
    else if (plan.cycle.etat === 'valide') actions.set(date, { renseigner: seance.id })
  }
  for (const [date, libre] of seancesLibresParJour(plans, realisees, aujourdhui)) actions.set(date, { debrief: libre.id })
  return actions
}

/** « seul » ou « en groupe ». Une séance libre faite seul se dit « seul », comme sur son débrief. */
export function libelleMode(r: Pick<SeanceRealisee, 'mode'>): string {
  return r.mode === 'groupe' ? 'en groupe' : 'seul'
}
