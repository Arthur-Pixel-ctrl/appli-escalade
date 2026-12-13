import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { base, exporterDonnees } from '../donnees/base.ts'
import { TABLES_SYNCHRONISEES } from '../donnees/stockage.ts'
import {
  effacerDemandeEnAttente, enregistrerDemandeEnAttente, lireDemandeEnAttente, passerATentative2,
  type DemandeEnAttente,
} from './demandeEnAttente.ts'

beforeEach(async () => {
  for (const t of base.tables) await t.clear()
})

const demande = (id = 'd1'): DemandeEnAttente => ({
  id,
  creeLe: '2026-12-13T10:00:00.000Z',
  typeDemande: 'cycle',
  texteDemande: 'Prépare-moi un cycle de 12 semaines.',
  ids: {
    fiches: new Set(['f1', 'f2']),
    seancesTypes: new Map([['st1', ['a', 'b']]]),
    objectifsGroupe: new Set(['og1']),
    seancesAVenir: new Set(),
    objectifsPerso: new Set(),
    aujourdhui: '2026-12-13',
    niveauDetail: 'detaille',
    niveauxSeancesAVenir: new Map([['s1', 'simple']]),
  },
  tentative: 1,
})

describe('demande en attente', () => {
  it('est vide au départ', async () => {
    expect(await lireDemandeEnAttente()).toBeUndefined()
  })

  it('survit à une relecture, avec ses Set et ses Map', async () => {
    await enregistrerDemandeEnAttente(demande())
    const lue = await lireDemandeEnAttente()
    expect(lue).toEqual(demande())
    expect(lue?.ids.fiches.has('f2')).toBe(true)
    expect(lue?.ids.seancesTypes.get('st1')).toEqual(['a', 'b'])
  })

  it('est remplacée par une nouvelle demande', async () => {
    await enregistrerDemandeEnAttente(demande('d1'))
    await enregistrerDemandeEnAttente(demande('d2'))
    expect((await lireDemandeEnAttente())?.id).toBe('d2')
  })

  it('passe à la tentative 2 en gardant la première réponse', async () => {
    await enregistrerDemandeEnAttente(demande())
    const suite = await passerATentative2('{"a":1}')
    expect(suite?.tentative).toBe(2)
    const lue = await lireDemandeEnAttente()
    expect(lue?.tentative).toBe(2)
    expect(lue?.premiereReponse).toBe('{"a":1}')
    expect(lue?.texteDemande).toBe(demande().texteDemande)
  })

  it('ne fait rien à la tentative 2 s’il n’y a pas de demande', async () => {
    expect(await passerATentative2('x')).toBeUndefined()
    expect(await lireDemandeEnAttente()).toBeUndefined()
  })

  it('s’efface', async () => {
    await enregistrerDemandeEnAttente(demande())
    await effacerDemandeEnAttente()
    expect(await lireDemandeEnAttente()).toBeUndefined()
  })
})

describe('la demande en attente reste sur l’appareil', () => {
  it('appareil n’est pas une table synchronisée', () => {
    expect((TABLES_SYNCHRONISEES as readonly string[]).includes('appareil')).toBe(false)
  })

  it('l’export JSON ne la contient pas', async () => {
    await enregistrerDemandeEnAttente(demande())
    const texte = await exporterDonnees()
    expect(texte).not.toContain('demandeEnAttente')
    expect(texte).not.toContain('Prépare-moi un cycle')
    expect(Object.keys(JSON.parse(texte).tables)).not.toContain('appareil')
  })
})
