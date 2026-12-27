// La lecture de la frise hors de la page Plan (Progression) : tous les cycles, passés et à venir (H46).
import type { DateISO } from '../../donnees/modele.ts'
import { lireCycles, lirePlanDuCycle } from '../../donnees/plan.ts'
import { cyclesSansChevauchement, type PlanDeCycle } from './frise.outils.ts'
import { cycleDuPlan } from './Plan.outils.ts'

/** Le cycle du moment et tous ceux d'avant et d'après, avec leurs phases et leurs séances ; vide s'il n'y a aucun cycle. */
export async function lirePlansDeLaFrise(aujourdhui: DateISO): Promise<PlanDeCycle[]> {
  const cycles = await lireCycles()
  const { montre } = cycleDuPlan(cycles, aujourdhui)
  if (!montre) return []
  return Promise.all(cyclesSansChevauchement(montre, cycles).map(async (cycle) => ({ cycle, ...await lirePlanDuCycle(cycle.id) })))
}
