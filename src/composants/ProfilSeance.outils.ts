import type { FamillePartie } from '../regles/resumes.ts'

/** Trois teintes suffisent : l'effort principal, les parties de milieu, les parties douces (échauffement, retour au calme). */
export function teinteDeFamille(famille: FamillePartie): 'effort' | 'milieu' | 'doux' {
  if (famille === 'Effort principal') return 'effort'
  if (famille === 'Échauffement' || famille === 'Retour au calme') return 'doux'
  return 'milieu'
}
