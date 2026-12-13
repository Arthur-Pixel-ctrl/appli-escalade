import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Reglages } from '../donnees/modele.ts'
import { base, exporterDonnees } from '../donnees/base.ts'
import { TABLES_SYNCHRONISEES, lireAppareil, ecrire } from '../donnees/stockage.ts'
import {
  changerMemorisation, enregistrerCle, enregistrerModele, enregistrerRegles, lireCle, lireReglages, masquerCle,
  memoriserCleActive, modeleDepuis, modeDepuis, enregistrerMode, enregistrerEtatCle, formaterEtatCle, lireEtatCle, oublierCleEnMemoire, reglesDepuis, ressembleAUneCle, supprimerCle,
  MODELE_HAIKU, MODELE_SONNET,
} from './Reglages.outils.ts'

const CLE = 'sk-ant-test-0000'

beforeEach(async () => {
  oublierCleEnMemoire()
  for (const t of base.tables) await t.clear()
})
afterEach(() => { vi.restoreAllMocks() })

/** Tout ce que la synchronisation pourrait envoyer : les onze tables, en texte. */
async function toutLeSynchronise(): Promise<string> {
  const lots: unknown[] = []
  for (const table of TABLES_SYNCHRONISEES) lots.push(await base.table(table).toArray())
  return JSON.stringify(lots)
}

describe('la clé de l’assistant reste sur l’appareil', () => {
  it('une sauvegarde exportée après saisie ne contient pas la clé', async () => {
    await ecrire('salles', { id: 's1', nom: 'Ma salle' })
    await enregistrerCle(CLE, true)
    const texte = await exporterDonnees()
    expect(texte).not.toContain(CLE)
    expect(texte).not.toContain('cleApiClaude')
  })

  it('aucun document synchronisé ne la contient, même après avoir enregistré réglages et modèle', async () => {
    await enregistrerCle(CLE, true)
    await enregistrerRegles({ dechargeActive: true, dechargeReductionPct: 50 })
    await enregistrerModele(MODELE_SONNET)
    expect(await toutLeSynchronise()).not.toContain(CLE)
    expect(await lireAppareil('cleApiClaude')).toBe(CLE)
  })

  it('« Mémoriser » décochée : la clé n’est écrite dans aucune table, mais reste lisible le temps de l’onglet', async () => {
    await enregistrerCle(CLE, false)
    expect(await base.appareil.get('cleApiClaude')).toBeUndefined()
    expect(await toutLeSynchronise()).not.toContain(CLE)
    expect(await lireCle()).toBe(CLE)
    oublierCleEnMemoire() // l'onglet se ferme
    expect(await lireCle()).toBeNull()
  })

  it('décocher puis recocher la case déplace la clé sans la perdre', async () => {
    await enregistrerCle(CLE, true)
    await changerMemorisation(false)
    expect(await base.appareil.get('cleApiClaude')).toBeUndefined()
    expect(await lireCle()).toBe(CLE)
    await changerMemorisation(true)
    expect(await lireAppareil('cleApiClaude')).toBe(CLE)
    expect(await memoriserCleActive()).toBe(true)
  })

  it('supprimer la clé l’efface partout, y compris de la mémoire', async () => {
    await enregistrerCle(CLE, true)
    await supprimerCle()
    expect(await lireCle()).toBeNull()
    await enregistrerCle(CLE, false)
    await supprimerCle()
    expect(await lireCle()).toBeNull()
  })

  it('n’écrit rien dans la console', async () => {
    const espions = (['log', 'info', 'warn', 'error', 'debug'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}))
    await enregistrerCle(CLE, true)
    await changerMemorisation(false)
    await supprimerCle()
    for (const e of espions) expect(e).not.toHaveBeenCalled()
  })

  it('l’affichage masqué ne montre jamais la clé en entier', () => {
    const vu = masquerCle(CLE)
    expect(vu).not.toBe(CLE)
    expect(vu).not.toContain('test')
    expect(vu).toContain('••••')
    expect(masquerCle('court')).not.toContain('court')
  })

  it('une clé qui ne commence pas par « sk-ant- » est signalée, pas refusée', async () => {
    expect(ressembleAUneCle(CLE)).toBe(true)
    expect(ressembleAUneCle('abc')).toBe(false)
    await enregistrerCle('abc', true)
    expect(await lireCle()).toBe('abc')
  })
})

describe('règles et modèle', () => {
  it('valeurs prudentes par défaut, et valeurs hors plage ignorées', () => {
    expect(reglesDepuis(undefined)).toEqual({ dechargeActive: true, dechargeReductionPct: 50 })
    const mauvais = { reglesSecurite: { dechargeActive: 'oui', dechargeReductionPct: 90 } } as never
    expect(reglesDepuis(mauvais)).toEqual({ dechargeActive: true, dechargeReductionPct: 50 })
  })

  it('les règles s’écrivent dans reglesSecurite sans effacer le modèle', async () => {
    await enregistrerModele(MODELE_SONNET)
    await enregistrerRegles({ dechargeActive: false, dechargeReductionPct: 60 })
    const r = await lireReglages()
    expect(r?.reglesSecurite).toMatchObject({ dechargeActive: false, dechargeReductionPct: 60 })
    expect(modeleDepuis(r)).toBe(MODELE_SONNET)
  })

  it('Haiku tant que rien n’est choisi', () => {
    expect(modeleDepuis(undefined)).toBe(MODELE_HAIKU)
  })
})

describe('état de vérification de la clé', () => {
  it('rien tant que la clé n’a pas été vérifiée', async () => {
    expect(await lireEtatCle()).toBeUndefined()
    expect(formaterEtatCle(undefined, new Date('2026-12-13T10:00:00Z'))).toBe('')
  })

  it('garde le résultat et la date, jamais la clé', async () => {
    await enregistrerCle(CLE, true)
    await enregistrerEtatCle('verifiee', '2026-11-17T18:32:00.000Z')
    expect(await lireEtatCle()).toEqual({ etat: 'verifiee', le: '2026-11-17T18:32:00.000Z' })
    expect(JSON.stringify(await lireAppareil('cleApiEtat'))).not.toContain(CLE)
    expect(JSON.stringify(await lireAppareil('cleApiEtat'))).not.toContain('sk-ant')
  })

  it('se formate en date courte française', () => {
    const maintenant = new Date('2026-12-13T10:00:00Z')
    expect(formaterEtatCle({ etat: 'verifiee', le: '2026-11-17T18:32:00.000Z' }, maintenant)).toBe('Vérifiée le 17 nov.')
    expect(formaterEtatCle({ etat: 'refusee', le: '2026-11-17T18:32:00.000Z' }, maintenant)).toBe('Refusée le 17 nov.')
    expect(formaterEtatCle({ etat: 'verifiee', le: '2025-11-17T18:32:00.000Z' }, maintenant)).toBe('Vérifiée le 17 nov. 2025')
  })

  it('s’efface quand la clé change ou est retirée', async () => {
    await enregistrerCle(CLE, true)
    await enregistrerEtatCle('refusee', '2026-11-17T18:32:00.000Z')
    await enregistrerCle('sk-ant-autre-1111', true)
    expect(await lireEtatCle()).toBeUndefined()
    await enregistrerEtatCle('verifiee', '2026-11-17T18:32:00.000Z')
    await supprimerCle()
    expect(await lireEtatCle()).toBeUndefined()
  })
})

const BASE_REGLAGES: Reglages = { id: 'reglages', reglesSecurite: {}, versionFormat: 1, creeLe: '2026-12-13T10:00:00.000Z', modifieLe: '2026-12-13T10:00:00.000Z' }

describe('mode pour joindre l’entraîneur', () => {
  it('sans réglage ou avec une valeur inconnue, c’est le copier-coller', () => {
    expect(modeDepuis(undefined)).toBe('copier_coller')
    expect(modeDepuis({ ...BASE_REGLAGES })).toBe('copier_coller')
    expect(modeDepuis({ ...BASE_REGLAGES, assistantMode: 'autre' as never })).toBe('copier_coller')
    expect(modeDepuis({ ...BASE_REGLAGES, assistantMode: 'cle' })).toBe('cle')
  })

  it('enregistrerMode garde les règles et le modèle', async () => {
    await enregistrerRegles({ dechargeActive: false, dechargeReductionPct: 60 })
    await enregistrerModele(MODELE_SONNET)
    await enregistrerMode('cle')
    const r = await lireReglages()
    expect(r?.assistantMode).toBe('cle')
    expect(r?.reglesSecurite).toEqual({ dechargeActive: false, dechargeReductionPct: 60 })
    expect(r?.assistantModele).toBe(MODELE_SONNET)
  })

  it('enregistrerModele et enregistrerRegles gardent le mode', async () => {
    await enregistrerMode('cle')
    await enregistrerModele(MODELE_SONNET)
    await enregistrerRegles({ dechargeActive: true, dechargeReductionPct: 40 })
    expect((await lireReglages())?.assistantMode).toBe('cle')
    await enregistrerMode('copier_coller')
    expect(modeDepuis(await lireReglages())).toBe('copier_coller')
  })

  it('changer de mode ne touche pas à la clé enregistrée', async () => {
    await enregistrerCle(CLE, true)
    await enregistrerMode('cle')
    await enregistrerMode('copier_coller')
    expect(await lireCle()).toBe(CLE)
  })
})
