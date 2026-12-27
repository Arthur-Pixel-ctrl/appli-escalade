import type { StatutEtape } from './seanceSolo.ts'
import type { BlocGrimpe, ObjectifGroupe, SeanceGroupe } from './types.ts'

// Logique d'une séance où l'on note ses blocs : en groupe, ou libre. Fonctions pures : l'heure est toujours passée en paramètre.

/** Ce qu'il faut pour noter des blocs : ceux déjà notés, et l'objectif en cours (0 sans objectif). */
export interface SuiviBlocs { blocs: BlocGrimpe[]; position: number }

export interface EtatSeanceGroupe extends SuiviBlocs {
  debutMs: number
  /** Séance libre seul : où en est l'échauffement (absent = la séance n'en a pas, ou il reste à faire). */
  echauffement?: StatutEtape
}

export function demarrerSeanceGroupe(maintenantMs: number): EtatSeanceGroupe {
  return { debutMs: maintenantMs, blocs: [], position: 0 }
}

/** Enchaîné en 1 essai = flash. */
export const resultatDe = (essais: number, enchaine: boolean): BlocGrimpe['resultat'] =>
  !enchaine ? 'non_enchaine' : essais === 1 ? 'flash' : 'enchaine'

/** Ajoute un bloc noté à l'objectif en cours. */
export function noterBloc<E extends SuiviBlocs>(etat: E, couleur: string, essais: number, enchaine: boolean): E {
  return { ...etat, blocs: [...etat.blocs, { couleur, essais, resultat: resultatDe(essais, enchaine), objectif: etat.position }] }
}

/** Corrige un bloc déjà noté, ou le reprend plus tard avec plus d'essais. Il garde sa couleur et son objectif. */
export function modifierBloc<E extends SuiviBlocs>(etat: E, index: number, essais: number, enchaine: boolean): E {
  return { ...etat, blocs: etat.blocs.map((b, i) => (i === index ? { ...b, essais, resultat: resultatDe(essais, enchaine) } : b)) }
}

export function retirerBloc<E extends SuiviBlocs>(etat: E, index: number): E {
  return { ...etat, blocs: etat.blocs.filter((_, i) => i !== index) }
}

export function changerObjectif(etat: EtatSeanceGroupe, position: number): EtatSeanceGroupe {
  return { ...etat, position }
}

/** Combien de blocs comptent pour cet objectif (tous les blocs notés, ou seulement les flashs). */
export function avancement(objectif: ObjectifGroupe, position: number, blocs: BlocGrimpe[]): number {
  const lesSiens = blocs.filter((b) => b.objectif === position)
  return objectif.compte === 'flashs' ? lesSiens.filter((b) => b.resultat === 'flash').length : lesSiens.length
}

export function bilanObjectifs(seance: SeanceGroupe, blocs: BlocGrimpe[]): { libelle: string; cible: number; fait: number }[] {
  return seance.objectifs.map((o, p) => ({ libelle: o.libelle, cible: o.cible, fait: avancement(o, p, blocs) }))
}
