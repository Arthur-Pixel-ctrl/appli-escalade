// Fonctions pures de la fenêtre « Mes cycles » (O-14, M-3). Rien ici n'écrit dans la base.
import type { Cycle, DateISO } from '../../donnees/modele.ts'
import { finCycle } from '../../donnees/plan.ts'
import { dateCourte } from './Plan.outils.ts'

export type CleGroupe = 'en_cours' | 'brouillons' | 'a_venir' | 'termines'

export interface LigneCycle {
  cycle: Cycle
  affiche: boolean // c'est le cycle que le Plan montre
}
export interface GroupeCycles {
  cle: CleGroupe
  titre: string
  lignes: LigneCycle[]
}

const TITRES: Record<CleGroupe, string> = {
  en_cours: 'En cours', brouillons: 'Brouillons', a_venir: 'À venir', termines: 'Terminés',
}

const plusRecentD = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0)

/** Le jour où un cycle validé s'est fini : son arrêt s'il a été arrêté, sinon son dernier jour. */
function jourDeFin(c: Cycle): DateISO { return c.abandonneLe ?? finCycle(c) }

/** Le groupe d'un cycle (non supprimé) : un cycle arrêté est « Terminé », un brouillon reste « Brouillon ». */
function groupeDe(c: Cycle, aujourdhui: DateISO): CleGroupe {
  if (c.abandonneLe) return 'termines'
  if (c.etat === 'brouillon') return 'brouillons'
  if (finCycle(c) < aujourdhui) return 'termines'
  if (c.debut > aujourdhui) return 'a_venir'
  return 'en_cours'
}

/**
 * Les groupes de la fenêtre « Mes cycles », dans l'ordre : En cours, Brouillons (le plus récemment modifié d'abord),
 * À venir (le plus proche d'abord), Terminés (le plus récent d'abord). Un groupe vide est absent ; un cycle supprimé
 * n'apparaît nulle part. `montreId` est le cycle que le Plan montre : sa ligne porte « Affiché ».
 */
export function groupesDeCycles(cycles: Cycle[], aujourdhui: DateISO, montreId?: string): GroupeCycles[] {
  const vivants = cycles.filter((c) => !c.supprimeLe)
  const tri: Record<CleGroupe, (a: Cycle, b: Cycle) => number> = {
    en_cours: (a, b) => plusRecentD(a.debut, b.debut),
    brouillons: (a, b) => plusRecentD(a.modifieLe, b.modifieLe),
    a_venir: (a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0),
    termines: (a, b) => plusRecentD(jourDeFin(a), jourDeFin(b)),
  }
  return (Object.keys(TITRES) as CleGroupe[])
    .map((cle) => ({
      cle,
      titre: TITRES[cle],
      lignes: vivants
        .filter((c) => groupeDe(c, aujourdhui) === cle)
        .sort(tri[cle])
        .map((cycle) => ({ cycle, affiche: cycle.id === montreId })),
    }))
    .filter((g) => g.lignes.length > 0)
}

/** « 14 déc. → 7 mars » ; un cycle arrêté ajoute « · arrêté le 3 févr. ». */
export function phraseDatesCycle(c: Cycle): string {
  const dates = `${dateCourte(c.debut)} → ${dateCourte(finCycle(c))}`
  return c.abandonneLe ? `${dates} · arrêté le ${dateCourte(c.abandonneLe)}` : dates
}

/** Ce qu'on dit avant de supprimer un cycle (H37) : le cycle en cours se nomme, on ne le supprime pas par mégarde. */
export function confirmationSuppression(c: Cycle, aujourdhui: DateISO): { titre: string; texte: string } {
  const groupe = groupeDe(c, aujourdhui)
  return {
    titre: groupe === 'brouillons' ? 'Supprimer ce brouillon ?' : groupe === 'en_cours' ? 'Supprimer ton cycle en cours ?' : 'Supprimer ce cycle ?',
    texte: `« ${c.nom} » et toutes ses séances prévues disparaîtront. Les séances que tu as déjà faites restent dans ton historique.`,
  }
}

/** « 3 cycles » (ligne de « Réglages du cycle » et en-tête de la fenêtre). */
export function phraseNombreDeCycles(n: number): string {
  return `${n} cycle${n > 1 ? 's' : ''}`
}

/** Le nombre de cycles non supprimés. */
export function nombreDeCycles(cycles: Cycle[]): number {
  return cycles.filter((c) => !c.supprimeLe).length
}

/** « · Mes cycles » rejoint la ligne « autre cycle » dès qu'il y a au moins trois cycles (sinon l'autre cycle est déjà là). */
export function montreMesCyclesEnTete(n: number): boolean { return n >= 3 }
