// Fonctions pures de « Séance par séance » (H38) : répéter une semaine sur la suite de sa phase. Rien ici n'écrit en base.
import type { DateISO, SeancePlanifiee } from '../../donnees/modele.ts'
import { debutSemaine } from '../../donnees/plan.ts'
import { estSeanceDeTests } from '../../donnees/seanceTests.ts'
import { joursEntre } from '../../regles/base.ts'
import { allegerSeance, type FicheVerif } from '../../regles/index.ts'
import type { PlanDeCycle } from './frise.outils.ts'
import { REDUCTION_PAR_DEFAUT } from './Plan.outils.ts'
import { copierSurCase, dateDeLaCase, SEMAINES_DE_PHASE } from './VuePhase.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'

const estVide = ({ solo, groupe }: SeancePlanifiee) => solo.etapes.length === 0 && !solo.parties?.length && !solo.recommandation && !groupe

/**
 * Les séances de la semaine `numero` (1 à 12), recopiées sur les semaines suivantes de sa phase.
 * Un jour déjà pris ou passé n'est jamais touché ; une semaine allégée reçoit des séances allégées ;
 * les tests physiques et une séance encore vide ne se répètent pas.
 */
export function repeterSemaine(
  { cycle, phases, seances }: PlanDeCycle, numero: number, aujourdhui: DateISO, fiches: Record<string, FicheVerif>,
  maintenant: string, nouvelId: () => string,
): SeancePlanifiee[] {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return []
  const lundi = debutSemaine(cycle, phase, semaine)
  const typeDe = (n: number) => phase.semaines.find((s) => s.numero === n)
  const sources = seances.filter((s) => s.phaseId === phase.id && s.semaine === semaine && !estSeanceDeTests(s) && !estVide(s))
  const prises = new Set(seances.map((s) => s.date))
  return SEMAINES_DE_PHASE.filter((n) => n > semaine).flatMap((cible) => {
    const reglage = typeDe(cible)
    return sources.flatMap((source) => {
      const jour = joursEntre(lundi, source.date)
      const date = dateDeLaCase(cycle, phase, cible, jour)
      if (prises.has(date) || date < aujourdhui) return []
      const copie = copierSurCase(source, cycle, phase, cible, jour, maintenant, nouvelId())
      const allegee = (reglage?.type === 'allegee' || reglage?.type === 'affutage') && typeDe(semaine)?.type === 'charge'
      return [allegee ? allegerSeance(copie, reglage.reductionPct ?? REDUCTION_PAR_DEFAUT, reglage.type as 'allegee' | 'affutage', fiches) : copie]
    })
  })
}

/** « sur la semaine 4 », « sur les semaines 2 à 4 » : la suite de la phase, en numéros du cycle. */
export function suiteDeLaPhase(numero: number): string {
  const fin = Math.ceil(numero / 4) * 4
  return numero + 1 === fin ? `la semaine ${fin}` : `les semaines ${numero + 1} à ${fin}`
}
