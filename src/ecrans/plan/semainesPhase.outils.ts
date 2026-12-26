// Réglage d'une semaine d'une phase : son type et, si elle est allégée, la réduction de la charge.
import type { PhaseCycle, SemainePlan } from '../../donnees/modele.ts'
import { REDUCTION_PAR_DEFAUT } from './Plan.outils.ts'

export const TYPES_CHOISIS: SemainePlan['type'][] = ['charge', 'allegee', 'affutage']

/** La phase avec la semaine `numero` (1 à 4) modifiée ; rien n'est changé sur place. */
export function reglerSemaine(phase: PhaseCycle, numero: number, modif: Partial<SemainePlan>): PhaseCycle {
  return {
    ...phase,
    semaines: phase.semaines.map((s) => {
      if (s.numero !== numero) return s
      const suivante = { ...s, ...modif }
      // Une semaine de charge n'a pas de réduction ; les autres gardent la leur, 50 % par défaut.
      if (suivante.type === 'charge') delete suivante.reductionPct
      else suivante.reductionPct = suivante.reductionPct ?? REDUCTION_PAR_DEFAUT
      return suivante
    }),
  }
}
