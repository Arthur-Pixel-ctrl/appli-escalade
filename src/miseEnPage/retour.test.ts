import { describe, expect, it, vi } from 'vitest'
import { creerRetour } from './retour.ts'

// Un faux historique et un faux « popstate » : on joue les retours à la main.
function monter() {
  const historique = { pushState: vi.fn(), back: vi.fn() }
  let ecoute: () => void = () => {}
  const retour = creerRetour(historique, (rappel) => { ecoute = rappel; return () => {} })
  return { historique, retour, popstate: () => ecoute() }
}
const finDuTour = () => Promise.resolve()

describe('retour du système', () => {
  it('ouvrir ajoute une entrée d’historique', () => {
    const { historique, retour } = monter()
    retour.ouvrir(() => {})
    expect(historique.pushState).toHaveBeenCalledTimes(1)
  })

  it('deux entrées, un retour : seule la dernière se ferme', () => {
    const { retour, popstate } = monter()
    const premiere = vi.fn(); const seconde = vi.fn()
    retour.ouvrir(premiere); retour.ouvrir(seconde)
    popstate()
    expect(seconde).toHaveBeenCalledTimes(1)
    expect(premiere).not.toHaveBeenCalled()
  })

  it('trois ouvertures, trois retours : fermées dans l’ordre inverse', () => {
    const { retour, popstate } = monter()
    const ordre: number[] = []
    retour.ouvrir(() => { ordre.push(1) }); retour.ouvrir(() => { ordre.push(2) }); retour.ouvrir(() => { ordre.push(3) })
    popstate(); popstate(); popstate()
    expect(ordre).toEqual([3, 2, 1])
  })

  it('une fermeture par l’écran appelle back() une fois, et le popstate qui suit ne ferme rien', async () => {
    const { historique, retour, popstate } = monter()
    const ancienne = vi.fn(); const courante = vi.fn()
    retour.ouvrir(ancienne)
    const fermerCourante = retour.ouvrir(courante)
    fermerCourante()
    await finDuTour()
    expect(historique.back).toHaveBeenCalledTimes(1)
    popstate() // l'écho de notre back()
    expect(ancienne).not.toHaveBeenCalled()
    expect(courante).not.toHaveBeenCalled()
    popstate() // un vrai retour : il ferme l'ancienne
    expect(ancienne).toHaveBeenCalledTimes(1)
  })

  it('fermer une entrée qui n’est plus la dernière n’appelle pas back()', async () => {
    const { historique, retour } = monter()
    const fermerPremiere = retour.ouvrir(() => {})
    retour.ouvrir(() => {})
    fermerPremiere()
    await finDuTour()
    expect(historique.back).not.toHaveBeenCalled()
  })

  it('une entrée déjà fermée par un retour ne rappelle pas back()', async () => {
    const { historique, retour, popstate } = monter()
    const liberer = retour.ouvrir(() => {})
    popstate()
    liberer() // l'écran se démonte après le retour
    await finDuTour()
    expect(historique.back).not.toHaveBeenCalled()
  })

  it('un écran qui refuse de se fermer reste ouvert, avec son entrée remise', async () => {
    const { historique, retour, popstate } = monter()
    let reste = true
    const fermer = vi.fn(() => (reste ? false : undefined))
    const liberer = retour.ouvrir(fermer)
    popstate()
    expect(historique.pushState).toHaveBeenCalledTimes(2)
    popstate()
    expect(fermer).toHaveBeenCalledTimes(2)
    // L'écran finit par se fermer lui-même : une seule entrée à défaire.
    reste = false
    liberer()
    await finDuTour()
    expect(historique.back).toHaveBeenCalledTimes(1)
  })

  it('dix ouvertures et fermetures par l’écran : aucune entrée fantôme', async () => {
    const { historique, retour, popstate } = monter()
    const dernier = vi.fn()
    for (let i = 0; i < 10; i++) {
      const liberer = retour.ouvrir(dernier)
      liberer()
      await finDuTour()
      popstate() // l'écho de back()
    }
    expect(historique.pushState).toHaveBeenCalledTimes(10)
    expect(historique.back).toHaveBeenCalledTimes(10)
    popstate() // « Précédent » sans rien d'ouvert : rien à fermer
    expect(dernier).not.toHaveBeenCalled()
  })

  it('un écran qui s’ouvre dans le même tour reprend l’entrée : ni back() ni pushState() en plus', async () => {
    const { historique, retour } = monter()
    const liberer = retour.ouvrir(() => {})
    liberer()
    retour.ouvrir(() => {}) // le double montage du mode strict, ou une page qui en remplace une autre
    await finDuTour()
    expect(historique.pushState).toHaveBeenCalledTimes(1)
    expect(historique.back).not.toHaveBeenCalled()
  })
})
