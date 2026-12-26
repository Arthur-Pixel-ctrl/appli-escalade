// Fonctions pures d’une phase : recopier la semaine 1, poser une séance sur un jour.
// Rien ici n'écrit dans la base : l'écran passe par `Plan.tsx` puis `src/donnees/plan.ts`.
// Rien de calculable n'est stocké (R-8) : la case d'une séance se déduit de sa date.
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { ajouterJours, debutSemaine } from '../../donnees/plan.ts'
// Même règle partout : on n'ajoute qu'à partir d'aujourd'hui.

export type NumeroSemaine = 1 | 2 | 3 | 4

export const SEMAINES_DE_PHASE: NumeroSemaine[] = [1, 2, 3, 4]

export const TEXTE_COPIE_IDENTIQUE =
  'Copie identique. Fais progresser les réglages à la main, voir la progression de chaque fiche.'

/** La date d'une case : lundi de la semaine + numéro du jour (0 = lundi). */
export function dateDeLaCase(cycle: Cycle, phase: Pick<PhaseCycle, 'ordre'>, semaine: NumeroSemaine, jour: number): DateISO {
  return ajouterJours(debutSemaine(cycle, phase, semaine), jour)
}

/** Les séances posées dans une case (normalement 0 ou 1). */
export function seancesDeLaCase(seances: SeancePlanifiee[], phase: PhaseCycle, cycle: Cycle, semaine: NumeroSemaine, jour: number): SeancePlanifiee[] {
  const date = dateDeLaCase(cycle, phase, semaine, jour)
  return seances.filter((s) => s.phaseId === phase.id && s.date === date)
}

/** Séance vide (amendement 3) : technique, légère, sans étape, pas de version groupe. */
export function nouvelleSeanceVide(cycle: Cycle, phase: PhaseCycle, semaine: NumeroSemaine, jour: number, maintenant: string, id: string): SeancePlanifiee {
  return {
    id, versionFormat: 1, creeLe: maintenant, modifieLe: maintenant,
    cycleId: cycle.id, phaseId: phase.id, semaine,
    date: dateDeLaCase(cycle, phase, semaine, jour),
    qualite: 'technique',
    solo: { nom: 'Nouvelle séance', durete: 'legere', etapes: [] },
    groupe: null,
  }
}

/** Copie identique d'une séance sur une autre case : nouvel identifiant, date décalée, jamais « sautée ». */
export function copierSurCase(source: SeancePlanifiee, cycle: Cycle, phase: PhaseCycle, semaine: NumeroSemaine, jour: number, maintenant: string, id: string): SeancePlanifiee {
  const { sauteeLe: _saute, supprimeLe: _supprime, ...reste } = structuredClone(source)
  return { ...reste, id, creeLe: maintenant, modifieLe: maintenant, phaseId: phase.id, semaine, date: dateDeLaCase(cycle, phase, semaine, jour) }
}

/**
 * Recopie la semaine 1 sur les semaines 2 et 3 (copie identique, jour par jour).
 * Prudence : une case déjà occupée n'est jamais écrasée ; on compte celles qu'on a laissées.
 */
export function recopierSemaine1(seances: SeancePlanifiee[], phase: PhaseCycle, cycle: Cycle, maintenant: string, nouvelId: () => string): { nouvelles: SeancePlanifiee[]; ignorees: number } {
  const nouvelles: SeancePlanifiee[] = []
  let ignorees = 0
  const lundi = debutSemaine(cycle, phase, 1)
  const sources = seances.filter((s) => s.phaseId === phase.id && s.date >= lundi && s.date <= ajouterJours(lundi, 6))
  for (const cible of [2, 3] as const) {
    for (const source of sources) {
      const jour = jourDeLaSemaine(source.date, lundi)
      if (seancesDeLaCase(seances, phase, cycle, cible, jour).length > 0 || nouvelles.some((n) => n.date === dateDeLaCase(cycle, phase, cible, jour))) {
        ignorees++
        continue
      }
      nouvelles.push(copierSurCase(source, cycle, phase, cible, jour, maintenant, nouvelId()))
    }
  }
  return { nouvelles, ignorees }
}

function jourDeLaSemaine(date: DateISO, lundi: DateISO): number {
  for (let j = 0; j < 7; j++) if (ajouterJours(lundi, j) === date) return j
  return 0
}

/** « 45 min », « 1 h 30 » ; `null` quand la séance n'a pas de durée. */
export function formatDuree(minutes: number): string | null {
  if (minutes <= 0) return null
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`
}

/** Les numéros, dans le cycle, des semaines 1, 2 et 3 d’une phase : c’est ce que l’écran affiche. */
export function numerosDeRecopie(ordre: 1 | 2 | 3): { source: number; cibles: [number, number] } {
  const source = (ordre - 1) * 4 + 1
  return { source, cibles: [source + 1, source + 2] }
}

/** Le message après la recopie : combien de séances, combien de cases laissées intactes. */
export function phraseRecopie(nouvelles: number, ignorees: number, ordre: 1 | 2 | 3): string {
  const [a, b] = numerosDeRecopie(ordre).cibles
  return `${nouvelles} séance${nouvelles > 1 ? 's recopiées' : ' recopiée'} sur les semaines ${a} et ${b}.` +
    (ignorees > 0 ? ` ${ignorees} case${ignorees > 1 ? 's déjà prises n’ont' : ' déjà prise n’a'} pas été touchée${ignorees > 1 ? 's' : ''}.` : '')
}

