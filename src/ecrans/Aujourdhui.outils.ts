// Ce qu’on dit de la séance du jour (T-06) : on lit le plan et les séances faites, on ne stocke rien (R-8).
import type { Cycle, DateISO, Durete, NiveauDetail, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { ajouterJours, remplacements, statutSeance } from '../donnees/plan.ts'
import { estSeanceDeTests } from '../donnees/seanceTests.ts'
import { nomDuJour } from './plan/avertissementsPlan.ts'

/** 1 h 45 à partir de 105 minutes. */
export function formaterDuree(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`
}

export const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export const libelleDurete = (d: Durete) => (d === 'dure' ? 'Séance dure' : 'Séance légère')

// ——— Ce que l'écran montre pour la séance du jour ———

export type VueDuJour =
  | { type: 'seance'; seance: SeancePlanifiee }
  | { type: 'faite'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'remplacee'; seance: SeancePlanifiee; realisee: SeanceRealisee }
  | { type: 'repos'; sautee: boolean }

/**
 * Une séance à faire d'abord, sinon une séance déjà faite, sinon une séance remplacée par une séance libre,
 * sinon le repos (avec « Séance sautée. » si elle l'a été).
 */
export function vueDuJour(seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO): VueDuJour {
  const duJour = seances.filter((s) => s.date === aujourdhui)
  const avec = (statut: string) => duJour.find((s) => statutSeance(s, realisees, aujourdhui, seances) === statut)
  const aFaire = avec('aujourdhui')
  if (aFaire) return { type: 'seance', seance: aFaire }
  const faite = avec('faite')
  const realisee = faite && realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === faite.id)
  if (faite && realisee) return { type: 'faite', seance: faite, realisee }
  const remplacee = avec('remplacee')
  const libre = remplacee && remplacements(seances, realisees, aujourdhui).get(remplacee.id)
  if (remplacee && libre) return { type: 'remplacee', seance: remplacee, realisee: libre }
  return { type: 'repos', sautee: avec('sautee') !== undefined }
}

/**
 * La séance pas faite la plus récente, si elle date de moins d'une semaine : « Lundi, ta séance n’a pas eu lieu. »
 * Une séance remplacée par une séance libre n'est pas signalée (H13).
 */
export function seanceManquee(
  seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): { seance: SeancePlanifiee; jour: string } | undefined {
  const seance = [...seances]
    .filter((s) => s.date >= ajouterJours(aujourdhui, -6) && statutSeance(s, realisees, aujourdhui, seances) === 'manquee')
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0]
  return seance ? { seance, jour: nomDuJour(seance.date) } : undefined
}

/** La première séance à venir (après aujourd'hui). */
export function prochaineAVenir(seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO): SeancePlanifiee | undefined {
  return [...seances]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .find((s) => statutSeance(s, realisees, aujourdhui, seances) === 'a_venir')
}

// ——— Le bouton de lancement ———

export function sousTitreSolo(niveau: NiveauDetail, seance?: Pick<SeancePlanifiee, 'seanceTypeId'>): string {
  if (seance && estSeanceDeTests(seance)) return 'Dans « Mes tests », à ton rythme'
  return { detaille: 'Séance guidée, chrono intégré', grandes_lignes: 'Grandes lignes, chrono libre', simple: 'Recommandation, chrono libre' }[niveau]
}

// ——— Hors ligne : la date de la dernière version connue du plan ———

export function dateDuPlanConnu(cycle: Cycle, seances: SeancePlanifiee[]): string {
  return [cycle.modifieLe, ...seances.map((s) => s.modifieLe)].reduce((a, b) => (a > b ? a : b))
}
