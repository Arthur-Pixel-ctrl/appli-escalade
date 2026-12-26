import type { DateISO } from '../../donnees/modele.ts'

// Ce que la page Plan ouvre par-dessus la frise. Une seule valeur à la fois : deux fenêtres ne peuvent pas s'empiler (RU-10).
export type Fenetre =
  | { type: 'jour'; date: DateISO; seanceId?: string }
  | { type: 'semaine'; numero: number }
  | { type: 'phase'; ordre: 1 | 2 | 3 }
  | { type: 'cycle' }
  | { type: 'objectifs' }
  | { type: 'mes-cycles' }
  | { type: 'legende' }
