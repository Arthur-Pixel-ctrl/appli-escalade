// Coût estimé d'une demande à l'entraîneur virtuel, affiché avant l'envoi (décision B6).
// Fonctions pures : aucune lecture de la base ni de l'horloge.
import { MODELE_HAIKU, MODELE_SONNET } from '../ecrans/Reglages.outils.ts'

/** Prix en dollars par million de jetons. `palier` : prix applicables au-delà de `seuilJetons` jetons envoyés. */
interface Tarif {
  entree: number
  sortie: number
  seuilJetons?: number
  palier?: { entree: number; sortie: number }
}

// Prix vérifiés le 13/12/2026, à revérifier (architecture-v2.md § 5.4).
// Haiku coûte cinq fois plus cher au-delà de 100 000 jetons envoyés : d'où le palier.
const TARIFS: Record<string, Tarif> = {
  [MODELE_HAIKU]: { entree: 0.1, sortie: 0.5, seuilJetons: 100_000, palier: { entree: 0.5, sortie: 2.5 } },
  [MODELE_SONNET]: { entree: 2, sortie: 10 },
}

/** Nombre de jetons rendus au plus par réponse (hypothèse haute, pour ne pas sous-estimer). */
export const JETONS_RENDUS_MAX = 8000
const CARACTERES_PAR_JETON = 3.5

export interface CoutEstime { probable: number; auPlus: number }

/** Jetons envoyés, estimés d'après la longueur du texte (français : environ 3,5 caractères par jeton). */
export function estimerJetons(texteEnvoye: string): number {
  return Math.ceil(texteEnvoye.length / CARACTERES_PAR_JETON)
}

/** Coût en dollars d'un seul appel. Un modèle inconnu est compté au tarif de Sonnet, le plus cher : on ne sous-estime pas. */
function coutUnAppel(jetonsEnvoyes: number, modele: string): number {
  const tarif = TARIFS[modele] ?? TARIFS[MODELE_SONNET]
  const prix = tarif.seuilJetons !== undefined && tarif.palier && jetonsEnvoyes > tarif.seuilJetons ? tarif.palier : tarif
  return (jetonsEnvoyes * prix.entree + JETONS_RENDUS_MAX * prix.sortie) / 1_000_000
}

/** `probable` : un appel. `auPlus` : deux appels, si la réponse est illisible et qu'il faut une relance. */
export function estimerCout(texteEnvoye: string, modele: string): CoutEstime {
  const unAppel = coutUnAppel(estimerJetons(texteEnvoye), modele)
  return { probable: unAppel, auPlus: unAppel * 2 }
}

/** « moins de 0,01 $ » ou « ≈ 0,01 $ » (arrondi au centime, virgule française). */
export function formaterCout(dollars: number): string {
  if (dollars < 0.005) return 'moins de 0,01 $'
  return `≈ ${dollars.toFixed(2).replace('.', ',')} $`
}
