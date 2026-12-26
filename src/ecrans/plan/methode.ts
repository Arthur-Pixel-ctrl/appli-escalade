// La méthode, dite à un grimpeur non spécialiste. Tout vient de docs/theorie-entrainement.md (section citée à chaque texte),
// sans chiffre ni règle en plus.
import type { AccentPhase, PhaseCycle } from '../../donnees/modele.ts'

const PHRASES_ACCENT: Record<AccentPhase, string[]> = {
  // « Entre 7a et 7c, doigts et traction pèsent… » et « Quarante-huit heures… » (le tendon s’adapte lentement).
  doigts: [
    'La force des doigts est l’une des qualités physiques qui comptent le plus pour progresser.',
    'On fait des suspensions sur poutre et du bloc à la limite, quand on est frais ; les tendons s’adaptent lentement, donc la charge monte doucement.',
  ],
  // « Entre 7a et 7c… » (traction, second repère) et « Structure de séance et semaines types » (séance S2).
  traction_gainage: [
    'La force de traction compte presque autant que celle des doigts, et le gainage se travaille avec elle.',
    'On fait du tirage et du gainage, avec du bloc à la limite sur pan.',
  ],
  // « Aucun système reconnu… » (puissance), « Structure de séance… » et « Quarante-huit heures… » (repos complet).
  puissance: [
    'La puissance, c’est la force exprimée vite, pour les pas durs et les mouvements dynamiques.',
    'On fait du bloc à la limite, du pan et des mouvements dynamiques, quand on est frais et avec de longs repos.',
  ],
  // « Aucun système reconnu… » (table de vocabulaire) et « Structure de séance et semaines types » (S2 résistance).
  resistance: [
    'La résistance, c’est tenir un effort intense quand les avant-bras chargent.',
    'On enchaîne des blocs ou des circuits durs avec peu de repos ; la congestion est attendue.',
  ],
  // « Aucun système reconnu… » (table de vocabulaire : continuité).
  endurance: [
    'L’endurance, ou continuité, aide à grimper longtemps et à mieux récupérer.',
    'On grimpe facile et longtemps, en voie ou en circuit, sans chercher la congestion.',
  ],
  // « Entre 7a et 7c… » (l’habileté tranche souvent) et « Mental : peur de la chute… » (continuum des exercices).
  technique: [
    'La technique fait souvent la différence, et un gain de force ne paie que si l’on apprend à s’en servir.',
    'On fait des exercices à consigne simple, puis des blocs avec une contrainte, puis des blocs durs.',
  ],
}

// « Un accent tournant sur quatre semaines… » : une qualité mise en avant, les autres entretenues.
const SANS_ACCENT = ['L’accent est la qualité mise en avant pendant la phase ; les autres sont entretenues chaque semaine.']

// « Sommeil, décharge et outils » : alléger sans arrêter de grimper.
export const PHRASE_SEMAINE_ALLEGEE = 'La semaine 4 est allégée pour récupérer\u00a0: on grimpe toujours, mais moins, et sans exercice nouveau.'

/** Les phrases de « La méthode » d’une phase. La semaine 4 n’est expliquée que si elle est réglée allégée. */
export function phrasesDeLaMethode(phase: Pick<PhaseCycle, 'accent' | 'semaines'>): string[] {
  const phrases = phase.accent === null ? SANS_ACCENT : PHRASES_ACCENT[phase.accent]
  const allegee = phase.semaines.some((s) => s.numero === 4 && s.type === 'allegee')
  return allegee ? [...phrases, PHRASE_SEMAINE_ALLEGEE] : phrases
}
