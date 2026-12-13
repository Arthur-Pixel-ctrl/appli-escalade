// Copier-coller (H23) : préparer la demande à coller dans Claude et relire la réponse collée.
// Fonctions pures, sans accès à la base. Conception : docs/specs/entrainement/assistant-ia.md, D.11.

/** Dernière ligne de la demande. Elle remplace le « sans bloc de code » du prompt système pour ce mode seulement :
 *  le bouton de copie d'un bloc de code est le plus sûr moyen de récupérer la réponse entière. */
export const CONSIGNE_FORMAT_COPIER_COLLER =
  'Réponds uniquement par l’objet JSON décrit dans les consignes, dans un seul bloc de code json, sans artefact ni texte autour.'

const EN_TETE =
  'Demande préparée par Get me to 9a. Colle tout ce texte dans une nouvelle conversation Claude.'

/** Le texte unique à copier : en-tête, consignes, contexte (JSON indenté), demande, consigne de format. */
export function assemblerDemande({ systeme, contexte, demande }: {
  systeme: string
  contexte: unknown
  demande: string
}): string {
  return [
    EN_TETE,
    `<consignes>\n${systeme}\n</consignes>`,
    `<contexte>\n${JSON.stringify(contexte, null, 2)}\n</contexte>`,
    `<demande>\n${demande}\n</demande>`,
    CONSIGNE_FORMAT_COPIER_COLLER,
  ].join('\n\n')
}

/**
 * Retrouve l'objet JSON dans le texte collé : le contenu du premier bloc de code (avec ou sans « json »)
 * s'il contient une accolade, sinon du premier « { » au dernier « } ». `null` si rien.
 * Ne parse pas : `validerReponse` s'en charge.
 */
export function extraireReponse(texteColle: string): string | null {
  // Le presse-papiers de Windows ajoute des \r : on les retire avant de chercher.
  const texte = texteColle.replace(/\r\n?/g, '\n')
  const bloc = /```[^\n]*\n([\s\S]*?)(?:\n?```|$)/.exec(texte)
  if (bloc && bloc[1].includes('{')) return bloc[1].trim()
  const debut = texte.indexOf('{')
  const fin = texte.lastIndexOf('}')
  if (debut === -1 || fin <= debut) return null
  return texte.slice(debut, fin + 1).trim()
}

/** Le message de relance d'E-15 suivi de la consigne de format, à coller dans la même conversation. */
export function messageDeCorrection(messageRelance: string): string {
  return `${messageRelance}\n\n${CONSIGNE_FORMAT_COPIER_COLLER}`
}
