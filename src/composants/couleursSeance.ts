// Une couleur par type de séance, la même dans toute l'app (DESIGN.md § 2, « Couleurs de séance »).
// La couleur elle-même est dans `src/index.css` : ici, seulement la classe qui la choisit et les familles de la légende.
import type { Qualite } from '../donnees/bibliotheque/types.ts'

export type FamilleSeance = 'technique' | 'doigts' | 'traction' | 'puissance' | 'endurance' | 'mobilite'

interface Famille { id: FamilleSeance; nom: string; qualites: Qualite[] }

// Résistance et endurance sont deux efforts voisins : une seule famille dans la légende, deux nuances de la même couleur.
export const FAMILLES: Famille[] = [
  { id: 'technique', nom: 'Technique', qualites: ['technique', 'mental'] },
  { id: 'doigts', nom: 'Doigts', qualites: ['doigts'] },
  { id: 'traction', nom: 'Traction', qualites: ['traction_gainage', 'antagonistes'] },
  { id: 'puissance', nom: 'Puissance', qualites: ['puissance'] },
  { id: 'endurance', nom: 'Résistance et endurance', qualites: ['resistance', 'endurance'] },
  { id: 'mobilite', nom: 'Mobilité', qualites: ['mobilite', 'echauffement'] },
]

export function familleDe(qualite: Qualite): FamilleSeance {
  return FAMILLES.find((f) => f.qualites.includes(qualite))?.id ?? 'mobilite'
}

/** La classe qui donne sa couleur à un élément : elle pose la variable `--seance`, que le CSS de l'élément emploie. */
export function classeSeance(qualite: Qualite): string {
  const nuance = familleDe(qualite) === 'endurance' ? qualite : familleDe(qualite)
  return `seance-${nuance}`
}
