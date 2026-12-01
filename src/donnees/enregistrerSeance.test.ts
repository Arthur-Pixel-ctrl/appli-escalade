import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { base, enregistrerSeance, jourLocal, type Brouillon } from './base.ts'

const brouillon: Brouillon = { mode: 'libre', nom: 'Séance libre', durete: 'legere', dureeMin: 60, etapes: [], objectifs: [], blocs: [] }
const reponses = { effortPercu: 5, peau: 3, douleur: false } as const

beforeEach(async () => { await base.seancesRealisees.clear() })

describe('enregistrerSeance', () => {
  it('sans date : la séance est du jour local', async () => {
    const id = await enregistrerSeance(brouillon, reponses)
    const s = await base.seancesRealisees.get(id)
    expect(s?.date).toBe(jourLocal())
  })

  it('avec une date : la séance porte le jour où elle a été faite, creeLe reste l’instant de l’enregistrement', async () => {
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
