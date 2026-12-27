import type { SeanceRealisee } from './base.ts'

// Calculs du débrief. Rien de tout cela n'est stocké : tout est recalculé à l'affichage.

/** Charge d'une séance : effort perçu × durée en minutes (7 × 95 = 665). */
export function chargeSeance(s: Pick<SeanceRealisee, 'effortPercu' | 'dureeMin'>): number {
  return s.effortPercu * s.dureeMin
}

/** Le lundi de la semaine d'un jour donné, au format "2026-11-16". */
export function lundiDe(jour: string): string {
  const [a, m, j] = jour.split('-').map(Number)
  const d = new Date(a, m - 1, j)
  const depuisLundi = (d.getDay() + 6) % 7 // lundi = 0 … dimanche = 6
  d.setDate(d.getDate() - depuisLundi)
  const deux = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`
}

export function chiffresBlocs(s: Pick<SeanceRealisee, 'blocs'>) {
  return {
    tentes: s.blocs.length,
    enchaines: s.blocs.filter((b) => b.resultat !== 'non_enchaine').length,
    flashs: s.blocs.filter((b) => b.resultat === 'flash').length,
    essais: s.blocs.reduce((total, b) => total + b.essais, 0),
  }
}
