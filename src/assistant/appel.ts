// Appel direct à l'API Claude depuis le navigateur, avec la clé de l'utilisateur (architecture-v2.md § 5.1).
// Règle absolue : la clé ne sort jamais de cette fonction. Elle n'est ni dans un message d'erreur, ni dans la console,
// ni dans une adresse : les messages ci-dessous sont des phrases fixes, jamais copiées de la réponse du service.
import { MODELE_HAIKU } from '../ecrans/Reglages.outils.ts'

const ADRESSE = 'https://api.anthropic.com/v1/messages'
const VERSION_API = '2026-10-21'
const JETONS_RENDUS_MAX = 16000

export type TypeErreurAssistant = 'cle_refusee' | 'cors' | 'credit' | 'service' | 'demande_refusee' | 'refus' | 'annule'

const MESSAGES: Record<TypeErreurAssistant, string> = {
  cle_refusee: 'Ta clé a été refusée. Vérifie-la dans les réglages.',
  cors: 'Ton organisation Claude interdit les appels depuis une page web, la clé ne peut pas servir ici. Utilise une clé d’un compte personnel.',
  credit: 'Ta clé n’a plus de crédit ou a atteint sa limite. Vérifie ton solde et ta limite de dépense dans la Console Claude, puis réessaie dans une minute.',
  service: 'Le service ne répond pas, ton plan n’a pas été modifié.',
  demande_refusee: 'Le service n’a pas accepté la demande, ton plan n’a pas été modifié.',
  refus: 'L’entraîneur n’a pas pu répondre à cette demande.',
  annule: 'Demande annulée.',
}

/** Erreur dont le message est déjà prêt à afficher. `type` permet à l'écran de réagir (annulation ≠ panne). */
export class ErreurAssistant extends Error {
  readonly type: TypeErreurAssistant
  constructor(type: TypeErreurAssistant) {
    super(MESSAGES[type])
    this.name = 'ErreurAssistant'
    this.type = type
  }
}

export interface DemandeAssistant {
  cle: string
  modele: string
  systeme: string
  message: string
  signal?: AbortSignal
}

export interface ReponseAssistant {
  texte: string
  /** `end_turn`, `max_tokens`… ; `max_tokens` veut dire texte coupé (la vérification suivante le jugera). */
  raisonArret: string
}

/** Fait l'appel et rend le corps décodé ; toute panne devient une `ErreurAssistant`. */
async function envoyer(cle: string, corps: object, signal?: AbortSignal): Promise<{ status: number; json: unknown }> {
  let reponse: Response
  try {
    reponse = await fetch(ADRESSE, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': cle,
        'anthropic-version': VERSION_API,
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(corps),
      signal,
    })
  } catch (e) {
    // On ne recopie jamais le message de l'erreur d'origine.
    if (signal?.aborted || (e as { name?: string })?.name === 'AbortError') throw new ErreurAssistant('annule')
    throw new ErreurAssistant('service')
  }
  let texteCorps = ''
  try { texteCorps = await reponse.text() } catch {
    if (signal?.aborted) throw new ErreurAssistant('annule')
    throw new ErreurAssistant('service')
  }
  let json: unknown = null
  try { json = JSON.parse(texteCorps) } catch { /* corps non JSON : on classe d'après le statut */ }
  return { status: reponse.status, json: json ?? texteCorps }
}

/** Texte brut du corps d'erreur, en minuscules, pour y repérer des mots-clés (jamais affiché). */
function corpsEnMinuscules(json: unknown): string {
  return (typeof json === 'string' ? json : JSON.stringify(json ?? '')).toLowerCase()
}

/** Quelle erreur traduite correspond à une réponse qui n'est pas un succès. */
function classer(status: number, json: unknown): TypeErreurAssistant {
  const corps = corpsEnMinuscules(json)
  const parleDeCredit = /credit|billing/.test(corps)
  if (status === 401) return corps.includes('cors') ? 'cors' : 'cle_refusee'
  if (status === 429) return 'credit'
  if ((status === 400 || status === 402) && parleDeCredit) return 'credit'
  if (status >= 500) return 'service'
  return 'demande_refusee'
}

/** Envoie une demande à l'entraîneur virtuel et rend le premier bloc de texte de la réponse. */
export async function appelerAssistant({ cle, modele, systeme, message, signal }: DemandeAssistant): Promise<ReponseAssistant> {
  const { status, json } = await envoyer(cle, {
    model: modele,
    max_tokens: JETONS_RENDUS_MAX,
    system: systeme,
    messages: [{ role: 'user', content: message }],
  }, signal)
  if (status < 200 || status >= 300) throw new ErreurAssistant(classer(status, json))

  const reponse = json as { content?: { type?: string; text?: string }[]; stop_reason?: string } | null
  if (!reponse || typeof reponse !== 'object') throw new ErreurAssistant('service')
  const raisonArret = typeof reponse.stop_reason === 'string' ? reponse.stop_reason : ''
  if (raisonArret === 'refusal') throw new ErreurAssistant('refus')
  const bloc = Array.isArray(reponse.content) ? reponse.content.find((b) => b?.type === 'text') : undefined
  if (!bloc || typeof bloc.text !== 'string') throw new ErreurAssistant('service')
  return { texte: bloc.text, raisonArret }
}

/** Vérifie une clé par un appel minimal à Haiku. Clé refusée → `refusee` ; toute autre panne est levée telle quelle. */
export async function verifierCle({ cle, signal }: { cle: string; signal?: AbortSignal }): Promise<{ etat: 'verifiee' | 'refusee' }> {
  const { status, json } = await envoyer(cle, {
    model: MODELE_HAIKU,
    max_tokens: 8,
    messages: [{ role: 'user', content: 'Réponds : ok' }],
  }, signal)
  if (status >= 200 && status < 300) return { etat: 'verifiee' }
  const type = classer(status, json)
  if (type === 'cle_refusee') return { etat: 'refusee' }
  throw new ErreurAssistant(type)
}
