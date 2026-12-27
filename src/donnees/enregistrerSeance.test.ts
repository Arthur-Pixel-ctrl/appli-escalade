import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { base, enregistrerSeance, jourLocal, noterARetenir, type Brouillon } from './base.ts'

const brouillon: Brouillon = { mode: 'libre', nom: 'Séance libre', durete: 'legere', dureeMin: 60, etapes: [], objectifs: [], blocs: [] }
const reponses = { effortPercu: 5, peau: 3, douleur: false } as const

beforeEach(async () => { await base.seancesRealisees.clear() })
// Horloge figée (seul Date est simulé, IndexedDB garde ses vrais minuteurs) : creeLe et modifieLe
// sont lus à deux instants, qui pouvaient tomber sur deux millisecondes différentes et faire échouer le test.
afterEach(() => { vi.useRealTimers() })

describe('enregistrerSeance', () => {
  it('sans date : la séance est du jour local', async () => {
    const id = await enregistrerSeance(brouillon, reponses)
    const s = await base.seancesRealisees.get(id)
    expect(s?.date).toBe(jourLocal())
  })

  it('avec une date : la séance porte le jour où elle a été faite, creeLe reste l’instant de l’enregistrement', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-07T20:00:00Z'))
    const avant = Date.now()
    const id = await enregistrerSeance(brouillon, reponses, '2026-11-17')
    const apres = Date.now()
    const s = await base.seancesRealisees.get(id)
    expect(s?.date).toBe('2026-11-17')
    const cree = Date.parse(s!.creeLe)
    expect(cree).toBeGreaterThanOrEqual(avant)
    expect(cree).toBeLessThanOrEqual(apres)
    expect(s?.modifieLe).toBe(s?.creeLe)
    // Elle part au serveur comme toute séance.
    expect(s?.aEnvoyer).toBe(1)
  })
})

describe('noterARetenir', () => {
  it('garde le mot sans toucher au reste, et le retire quand il est vidé', async () => {
    const id = await enregistrerSeance(brouillon, reponses)
    await noterARetenir(id, '  Pousser sur les pieds ')
    expect(await base.seancesRealisees.get(id)).toMatchObject({ ...brouillon, ...reponses, aRetenir: 'Pousser sur les pieds', aEnvoyer: 1 })
    await noterARetenir(id, ' ')
    expect(await base.seancesRealisees.get(id)).not.toHaveProperty('aRetenir')
  })

  it('n’écrit rien si le mot n’a pas changé', async () => {
    const id = await enregistrerSeance(brouillon, reponses)
    const avant = await base.seancesRealisees.get(id)
    await noterARetenir(id, '')
    expect(await base.seancesRealisees.get(id)).toEqual(avant)
  })
})
