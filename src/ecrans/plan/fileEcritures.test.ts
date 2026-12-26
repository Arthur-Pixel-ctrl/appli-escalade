import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { creerFileEcritures } from './fileEcritures.ts'

/** Une écriture qu’on termine à la main. */
function manuelle() {
  let finir!: () => void
  let rater!: () => void
  const promesse = new Promise<void>((ok, non) => { finir = ok; rater = () => non(new Error('disque plein')) })
  return { ecrire: () => promesse, finir, rater }
}
const tour = () => vi.advanceTimersByTimeAsync(0)

describe('file des écritures', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('modifié pendant un vidage : un seul vidage, la dernière valeur gagne', async () => {
    const file = creerFileEcritures<string[]>()
    const base: Record<string, string> = {}
    const ecrites: string[] = []
    const noter = (cle: string, v: string) => async () => { base[cle] = v; ecrites.push(`${cle}=${v}`) }
    const lente = manuelle()

    file.ajouter('a', { ecrire: async () => { await lente.ecrire(); await noter('a', '1')() } })
    file.ajouter('b', { ecrire: noter('b', '1') })
    file.ajouter('b', { ecrire: noter('b', '2') })
    file.ajouter('a', { ecrire: noter('a', '2') })
    await tour()
    expect(ecrites).toEqual([]) // rien ne double l’écriture en cours
    lente.finir()
    await file.quandCalme()

    expect(base).toEqual({ a: '2', b: '2' })
    expect(ecrites).toEqual(['a=1', 'a=2', 'b=2'])
    expect(file.taille()).toBe(0)
  })

  it('après un échec : le changement reste, se rejoue à la relecture, puis part au nouvel essai', async () => {
    const file = creerFileEcritures<string[]>(5000)
    let panne = true
    const ecrire = vi.fn(async () => { if (panne) throw new Error('disque plein') })
    file.ajouter('a', { ecrire, appliquer: (d) => [...d, 'a'] })
    await file.quandCalme() // bloquée : on ne reste pas coincé

    expect(file.enEchec()).toBe(true)
    expect(file.appliquer(['lu'])).toEqual(['lu', 'a'])
    panne = false
    await vi.advanceTimersByTimeAsync(5000)
    expect(ecrire).toHaveBeenCalledTimes(2)
    expect(file.enEchec()).toBe(false)
    expect(file.appliquer(['lu'])).toEqual(['lu'])
  })

  it('l’écran démonté (plus d’abonné) : l’essai continue', async () => {
    const file = creerFileEcritures<null>(5000)
    const rappel = vi.fn()
    const quitter = file.surChangement(rappel)
    let essais = 0
    file.ajouter('a', { ecrire: async () => { if (++essais < 3) throw new Error('non') } })
    await tour()
    quitter()
    rappel.mockClear()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(essais).toBe(3)
    expect(file.taille()).toBe(0)
    expect(rappel).not.toHaveBeenCalled()
  })

  it('un brouillon supprimé : ses changements sont retirés, pas les autres', async () => {
    const file = creerFileEcritures<null>()
    const rate = async () => { throw new Error('non') }
    file.ajouter('seance-1', { ecrire: rate, cycleId: 'brouillon' })
    file.ajouter('seance-2', { ecrire: rate, cycleId: 'autre' })
    await file.quandCalme()
    file.retirerCycle('brouillon')
    expect(file.taille()).toBe(1)
    file.retirerCycle('autre')
    expect(file.enEchec()).toBe(false)
  })
})
