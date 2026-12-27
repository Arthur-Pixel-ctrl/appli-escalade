import type { SeanceRealisee } from '../donnees/base.ts'
import { chargeSeance, lundiDe } from '../donnees/debrief.ts'
import type { DateISO } from '../donnees/modele.ts'
import { ajouterJours, finCycle, remplacements } from '../donnees/plan.ts'
import { ligneDeLaCase, seancesLibresParJour, seancesParJour, type Etendue, type PlanDeCycle } from './plan/frise.outils.ts'

// Fonctions pures de l'écran Progression : rien n'est stocké, tout se recalcule à l'affichage (R-8).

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

/**
 * Le débrief qu'ouvre chaque case de la frise de Progression, par date. On n'y fait que relire (H48) : une séance pas faite
 * se renseigne dans le Plan, sa case ne répond pas ici.
 */
export function debriefsDesJours(plans: PlanDeCycle[], realisees: SeanceRealisee[], aujourdhui: DateISO): Map<DateISO, string> {
  const debriefs = new Map<DateISO, string>()
  for (const [date, lignes] of seancesParJour(plans, realisees, aujourdhui)) {
    if (date > aujourdhui) continue
    const { seance, statut } = ligneDeLaCase(lignes)!
    const plan = plans.find((p) => p.seances.includes(seance))!
    const realisee = statut === 'remplacee'
      ? remplacements(plan.seances, realisees, aujourdhui).get(seance.id)
      : realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seance.id)
    if (realisee) debriefs.set(date, realisee.id)
  }
  for (const [date, libre] of seancesLibresParJour(plans, realisees, aujourdhui)) debriefs.set(date, libre.id)
  return debriefs
}

/** « seul » ou « en groupe ». Une séance libre faite seul se dit « seul », comme sur son débrief. */
export function libelleMode(r: Pick<SeanceRealisee, 'mode'>): string {
  return r.mode === 'groupe' ? 'en groupe' : 'seul'
}
