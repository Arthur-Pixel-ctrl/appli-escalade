// Demande en attente du copier-coller (H23, D.11 étape 4) : si l'app se ferme pendant que l'utilisateur est dans Claude,
// le panneau la retrouve au retour. Stockée dans la table `appareil` : jamais synchronisée ni exportée.
import { effacerAppareil, ecrireAppareil, lireAppareil } from '../donnees/stockage.ts'
import type { PhilosophieCycle } from '../donnees/modele.ts'
import type { IdsAutorises } from './validerReponse.ts'

const CLE = 'demandeEnAttente'

export interface DemandeEnAttente {
  id: string
  /** Horodatage ISO, donné par l'appelant. */
  creeLe: string
  /** Nature de la demande (cycle, bloc, semaine, ajustement…). */
  typeDemande: string
  /** Le texte écrit ou choisi par l'utilisateur. */
  texteDemande: string
  /** Ce que l'assistant a le droit de citer : tiré du contexte envoyé. */
  ids: IdsAutorises
  tentative: 1 | 2
  /** L'organisation envoyée dans le contexte (D-23) : elle est posée sur le plan développé de la réponse et sur le cycle créé. */
  philosophie?: PhilosophieCycle
  /** Première réponse, gardée à la tentative 2 pour choisir la meilleure des deux. */
  premiereReponse?: string
}

export async function lireDemandeEnAttente(): Promise<DemandeEnAttente | undefined> {
  return lireAppareil<DemandeEnAttente>(CLE)
}

/** Une nouvelle demande remplace la précédente. */
export async function enregistrerDemandeEnAttente(demande: DemandeEnAttente): Promise<void> {
  await ecrireAppareil(CLE, demande)
}

/** Passe à la tentative 2 en gardant la première réponse. Rend la demande mise à jour, ou `undefined` s'il n'y en a pas. */
export async function passerATentative2(premiereReponse: string): Promise<DemandeEnAttente | undefined> {
  const demande = await lireDemandeEnAttente()
  if (!demande) return undefined
  const suite: DemandeEnAttente = { ...demande, tentative: 2, premiereReponse }
  await enregistrerDemandeEnAttente(suite)
  return suite
}

export async function effacerDemandeEnAttente(): Promise<void> {
  await effacerAppareil(CLE)
}
