import { afterEach, describe, expect, it, vi } from 'vitest'
import { MODELE_HAIKU, MODELE_SONNET } from '../ecrans/Reglages.outils.ts'
import { appelerAssistant, ErreurAssistant, verifierCle } from './appel.ts'

const CLE = 'sk-ant-api03-SECRET-1234567890abcdef'
const demande = { cle: CLE, modele: MODELE_SONNET, systeme: 'Consignes', message: 'Bonjour' }

const reponse = (status: number, corps: unknown) =>
  new Response(typeof corps === 'string' ? corps : JSON.stringify(corps), { status })
const simuler = (r: Response | Error) => {
  const f = vi.fn(async () => { if (r instanceof Error) throw r; return r })
  vi.stubGlobal('fetch', f)
  return f
}
const succes = (extra: object = {}) => reponse(200, { content: [{ type: 'thinking', text: 'non' }, { type: 'text', text: '{"ok":1}' }], stop_reason: 'end_turn', ...extra })

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

describe('appelerAssistant : requête', () => {
  it('envoie les en-têtes, le modèle et max_tokens attendus, sans output_config', async () => {
    const f = simuler(succes())
    await appelerAssistant(demande)
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.anthropic.com/v1/messages')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      'content-type': 'application/json',
      'x-api-key': CLE,
      'anthropic-version': '2026-10-21',
      'anthropic-dangerous-direct-browser-access': 'true',
    })
    const corps = JSON.parse(init.body as string)
    expect(corps).toEqual({ model: MODELE_SONNET, max_tokens: 16000, system: 'Consignes', messages: [{ role: 'user', content: 'Bonjour' }] })
    expect(corps).not.toHaveProperty('output_config')
    expect(init.body).not.toContain(CLE)
  })

  it('rend le premier bloc text et la raison d’arrêt', async () => {
    simuler(succes())
    expect(await appelerAssistant(demande)).toEqual({ texte: '{"ok":1}', raisonArret: 'end_turn' })
  })

  it('max_tokens : le texte est rendu tel quel avec sa raison', async () => {
    simuler(succes({ stop_reason: 'max_tokens' }))
    expect(await appelerAssistant(demande)).toEqual({ texte: '{"ok":1}', raisonArret: 'max_tokens' })
  })

  it('refusal : erreur traduite', async () => {
    simuler(succes({ stop_reason: 'refusal' }))
    await expect(appelerAssistant(demande)).rejects.toMatchObject({ type: 'refus', message: 'L’entraîneur n’a pas pu répondre à cette demande.' })
  })

  it('réponse sans bloc text : le service est jugé défaillant', async () => {
    simuler(reponse(200, { content: [], stop_reason: 'end_turn' }))
    await expect(appelerAssistant(demande)).rejects.toMatchObject({ type: 'service' })
  })
})

describe('appelerAssistant : erreurs traduites', () => {
  const cas: [string, Response | Error, string, string][] = [
    ['401', reponse(401, { error: { message: 'invalid x-api-key' } }), 'cle_refusee', 'Ta clé a été refusée. Vérifie-la dans les réglages.'],
    ['401 CORS', reponse(401, { error: { message: 'CORS requests are not allowed for this Organization' } }), 'cors', 'Ton organisation'],
    ['429', reponse(429, { error: { message: 'rate limit' } }), 'credit', 'Ta clé n’a plus de crédit ou a atteint sa limite'],
    ['400 crédit', reponse(400, { error: { message: 'Your credit balance is too low' } }), 'credit', 'Ta clé n’a plus de crédit'],
    ['402 billing', reponse(402, { error: { message: 'billing issue' } }), 'credit', 'Ta clé n’a plus de crédit'],
    ['500', reponse(500, 'oups'), 'service', 'Le service ne répond pas, ton plan n’a pas été modifié.'],
    ['529', reponse(529, { error: { message: 'overloaded' } }), 'service', 'Le service ne répond pas'],
    ['réseau', new TypeError('Failed to fetch'), 'service', 'Le service ne répond pas'],
    ['400 autre', reponse(400, { error: { message: 'bad' } }), 'demande_refusee', 'n’a pas accepté'],
  ]
  for (const [nom, r, type, debut] of cas) {
    it(`${nom} → ${type}`, async () => {
      simuler(r)
      const e = await appelerAssistant(demande).catch((x) => x)
      expect(e).toBeInstanceOf(ErreurAssistant)
      expect(e.type).toBe(type)
      expect(e.message).toContain(debut)
    })
  }

  it('AbortError : annulation distincte d’une panne', async () => {
    simuler(new DOMException('aborted', 'AbortError'))
    const e = await appelerAssistant(demande).catch((x) => x)
    expect(e.type).toBe('annule')
  })

  it('signal déjà annulé pendant une panne réseau : annulation', async () => {
    simuler(new TypeError('Failed to fetch'))
    const c = new AbortController(); c.abort()
    const e = await appelerAssistant({ ...demande, signal: c.signal }).catch((x) => x)
    expect(e.type).toBe('annule')
  })
})

describe('la clé ne fuit jamais', () => {
  it('ni dans un message d’erreur, ni dans la console, même si le service la répète', async () => {
    const espions = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}))
    const corpsAvecCle = { error: { message: `invalid x-api-key ${CLE}` } }
    const reponses: (Response | Error)[] = [
      reponse(401, corpsAvecCle), reponse(401, { error: { message: `CORS ${CLE}` } }), reponse(429, corpsAvecCle),
      reponse(400, { error: { message: `credit ${CLE}` } }), reponse(500, CLE), reponse(400, corpsAvecCle),
      new TypeError(`Failed to fetch ${CLE}`), new DOMException(CLE, 'AbortError'),
      succes({ stop_reason: 'refusal' }),
    ]
    for (const r of reponses) {
      simuler(r)
      const e = await appelerAssistant(demande).catch((x) => x)
      expect(e).toBeInstanceOf(ErreurAssistant)
      expect(`${e.message} ${e.name} ${e.stack ?? ''} ${JSON.stringify(e)}`).not.toContain(CLE)
      expect(e.cause).toBeUndefined()
    }
    simuler(reponse(401, corpsAvecCle))
    await verifierCle({ cle: CLE })
    for (const espion of espions) expect(JSON.stringify(espion.mock.calls)).not.toContain(CLE)
  })
})

describe('verifierCle', () => {
  it('appel minimal à Haiku, clé valide', async () => {
    const f = simuler(succes())
    expect(await verifierCle({ cle: CLE })).toEqual({ etat: 'verifiee' })
    const corps = JSON.parse((f.mock.calls[0] as unknown as [string, RequestInit])[1].body as string)
    expect(corps.model).toBe(MODELE_HAIKU)
    expect(corps.max_tokens).toBeLessThanOrEqual(16)
  })

  it('401 : clé refusée, sans erreur levée', async () => {
    simuler(reponse(401, { error: { message: 'invalid' } }))
    expect(await verifierCle({ cle: CLE })).toEqual({ etat: 'refusee' })
  })

  it('panne, crédit ou CORS : erreur traduite levée (la clé n’est pas jugée)', async () => {
    simuler(reponse(500, 'x'))
    await expect(verifierCle({ cle: CLE })).rejects.toMatchObject({ type: 'service' })
    simuler(reponse(401, { error: { message: 'CORS requests are not allowed' } }))
    await expect(verifierCle({ cle: CLE })).rejects.toMatchObject({ type: 'cors' })
  })
})
