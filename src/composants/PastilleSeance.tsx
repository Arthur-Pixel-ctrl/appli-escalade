import type { Qualite } from '../donnees/bibliotheque/types.ts'
import type { StatutSeance } from '../donnees/plan.ts'
import { classeSeance } from './couleursSeance.ts'

// La petite case colorée d'une séance, dessinée comme dans la frise du plan : pleine = faite, claire = à venir,
// contour = pas faite, moitié = remplacée. Décorative : le mot (qualité, statut) est toujours écrit à côté.
// Sans statut, la case est pleine : elle dit seulement le type de séance.
export function PastilleSeance({ qualite, statut = 'faite' }: { qualite: Qualite; statut?: StatutSeance }) {
  return <span className={`pastille-seance case-${statut} ${classeSeance(qualite)}`} aria-hidden="true" />
}
