// Les mots du choix « comment organiser ton cycle » (H15), les mêmes dans la fenêtre « Nouveau cycle » et dans
// les réglages du cycle. Le linéaire est présélectionné au premier cycle, l'accent tournant ensuite (A1b-2) : jamais imposé.
import type { PhilosophieCycle } from '../donnees/modele.ts'

export const PHILOSOPHIES: PhilosophieCycle[] = ['lineaire', 'accent_tournant']

/** Le nom du choix, tel qu'on le lit partout. */
export const ETIQUETTES_PHILOSOPHIE: Record<PhilosophieCycle, string> = {
  lineaire: 'Linéaire, une qualité après l’autre',
  accent_tournant: 'Accent tournant',
}

/** La ligne d'exemple sous chaque choix. */
export const EXEMPLES_PHILOSOPHIE: Record<PhilosophieCycle, string> = {
  lineaire: 'Technique, puis force, puis puissance. Simple à suivre.',
  accent_tournant: 'Une qualité mise en avant par phase, les autres entretenues chaque semaine.',
}

/** La forme courte, pour une ligne de résumé. */
export const COURT_PHILOSOPHIE: Record<PhilosophieCycle, string> = {
  lineaire: 'linéaire',
  accent_tournant: 'accent tournant',
}

/** Ce qu'on choisit, en une phrase, juste sous la question. */
export const QUESTION_PHILOSOPHIE = 'Comment veux-tu organiser ton cycle ?'

/** La ligne « pourquoi » du choix présélectionné : elle dit pourquoi on propose celui-là, sans l'imposer. */
export function pourquoiPhilosophie(premierCycle: boolean): string {
  return premierCycle
    ? 'Premier cycle : le linéaire est le plus simple à suivre.'
    : 'Tu as déjà validé un cycle : l’accent tournant fait avancer une qualité sans laisser les autres retomber.'
}

/** Ce qui se passe quand on change l'organisation d'un cycle déjà posé. */
export const AIDE_CHANGER_PHILOSOPHIE =
  'Les séances déjà posées ne changent pas : l’organisation règle les vérifications du plan et ce que l’entraîneur propose.'
