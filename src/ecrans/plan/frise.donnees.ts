// La lecture de la frise hors de la page Plan (Progression) : les mêmes cycles qu'elle, sans le reste.
import type { DateISO } from '../../donnees/modele.ts'
import { lireCycles, lirePlanDuCycle } from '../../donnees/plan.ts'
import { cyclesDeLaFrise, type PlanDeCycle } from './frise.outils.ts'
import { cycleDuPlan } from './Plan.outils.ts'

/** Le cycle du moment et ses voisins, avec leurs phases et leurs séances ; vide s'il n'y a aucun cycle. */
export async function lirePlansDeLaFrise(aujourdhui: DateISO): Promise<PlanDeCycle[]> {
  const cycles = await lireCycles()
  const { montre } = cycleDuPlan(cycles, aujourdhui)
  if (!montre) return []
  return Promise.all(cyclesDeLaFrise(montre, cycles).map(async (cycle) => ({ cycle, ...await lirePlanDuCycle(cycle.id) })))
}
