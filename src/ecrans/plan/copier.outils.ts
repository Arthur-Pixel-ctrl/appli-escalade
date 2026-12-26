// Copier une séance sur un autre jour, depuis la frise.
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { ajouterJours, finCycle } from '../../donnees/plan.ts'
import { joursEntre } from '../../regles/base.ts'
import { copierSurCase } from './VuePhase.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'

/** Les jours où l'on peut poser une copie : aujourd'hui ou après, dans le cycle, sans séance. */
export function joursPourCopier(seances: SeancePlanifiee[], cycle: Cycle, aujourdhui: DateISO): DateISO[] {
  const pris = new Set(seances.filter((s) => !s.supprimeLe && s.cycleId === cycle.id).map((s) => s.date))
  const fin = finCycle(cycle)
  const jours: DateISO[] = []
  for (let jour = aujourdhui > cycle.debut ? aujourdhui : cycle.debut; jour <= fin; jour = ajouterJours(jour, 1)) {
    if (!pris.has(jour)) jours.push(jour)
  }
  return jours
}

/** La copie de `source` posée le `date`, dans la phase et la semaine de ce jour ; `null` hors du cycle. */
export function copierAuJour(
  source: SeancePlanifiee, date: DateISO, cycle: Cycle, phases: PhaseCycle[], maintenant: string, id: string,
): SeancePlanifiee | null {
  if (date < cycle.debut || date > finCycle(cycle)) return null
  const ecart = joursEntre(cycle.debut, date)
  const { ordre, semaine } = positionDeLaSemaine(Math.floor(ecart / 7) + 1)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return null
  return { ...copierSurCase(source, cycle, phase, semaine, ecart % 7, maintenant, id), cycleId: cycle.id }
}
