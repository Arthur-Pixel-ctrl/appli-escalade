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

// Un faux historique qui garde la liste des entrées, la position et `state`, comme le navigateur.
// `back()` bouge tout de suite la position ; le « popstate » qui suit, on le déclenche à la main.
function monterAvecEtat(entreesDeDepart: unknown[] = [undefined]) {
  const entrees: unknown[] = [...entreesDeDepart]
  let position = entrees.length - 1
  const historique = {
    get state() { return entrees[position] },
    pushState: vi.fn((etat: unknown) => { entrees.splice(position + 1); entrees.push(etat); position++ }),
    back: vi.fn(() => { position-- }),
  }
  let ecoute: () => void = () => {}
  const retour = creerRetour(historique, (rappel) => { ecoute = rappel; return () => {} })
  return {
    historique, retour, entrees,
    position: () => position,
    placer: (n: number) => { position = n },
    popstate: () => ecoute(),
    // Un « Précédent » de l'utilisateur.
    precedent: () => { position--; ecoute() },
    // Le « popstate » qui suit un back() de l'app.
    echo: () => ecoute(),
  }
}
const orpheline = (numero: number) => ({ getMeTo9a: numero, chargement: 'avant-le-rechargement' })

describe('entrées d’historique orphelines (M-6)', () => {
  it('démarrage sur des entrées d’un autre chargement : on recule jusqu’à l’entrée sans marque, sans rien fermer', () => {
    const fermer = vi.fn()
    const h = monterAvecEtat([undefined, orpheline(1), orpheline(2)])
    expect(h.historique.back).toHaveBeenCalledTimes(1)
    h.echo()
    expect(h.historique.back).toHaveBeenCalledTimes(2)
    h.echo()
    expect(h.historique.back).toHaveBeenCalledTimes(2)
    expect(h.position()).toBe(0)
    expect(fermer).not.toHaveBeenCalled()
  })

  it('deux écrans fermés dans le même tour : on finit sur l’entrée de base', async () => {
    const h = monterAvecEtat()
    const fermerPage = h.retour.ouvrir(() => {})
    const fermerConfirmation = h.retour.ouvrir(() => {})
    fermerConfirmation(); fermerPage()
    await finDuTour()
    expect(h.historique.back).toHaveBeenCalledTimes(1)
    h.echo() // on est tombé sur l'entrée de la page : orpheline
    expect(h.historique.back).toHaveBeenCalledTimes(2)
    h.echo()
    expect(h.position()).toBe(0)
    expect(h.historique.back).toHaveBeenCalledTimes(2)
  })

  it('un retour de l’utilisateur qui tombe sur une orpheline : un back() de plus', () => {
    const h = monterAvecEtat()
    const fermer = vi.fn()
    h.retour.ouvrir(fermer)
    // Une entrée orpheline glissée sous l'entrée de l'écran (d'une page remplacée sans défaire la sienne).
    h.entrees.splice(1, 0, orpheline(99))
    h.placer(2)
    h.precedent()
    expect(fermer).toHaveBeenCalledTimes(1)
    expect(h.historique.back).toHaveBeenCalledTimes(1)
    h.echo()
    expect(h.position()).toBe(0)
  })

  it('une entrée remise par un fermer qui rend false n’est pas orpheline', () => {
    const h = monterAvecEtat()
    h.retour.ouvrir(() => false)
    h.precedent()
    expect(h.historique.pushState).toHaveBeenCalledTimes(2)
    expect(h.historique.back).not.toHaveBeenCalled()
    h.precedent()
    expect(h.historique.back).not.toHaveBeenCalled()
  })

  it('un écran fermé et un autre ouvert dans le même tour : il reprend l’entrée et son numéro, sans pushState', async () => {
    const h = monterAvecEtat()
    const liberer = h.retour.ouvrir(() => {})
    const marque = h.historique.state
    liberer()
    const fermerSuivant = vi.fn()
    h.retour.ouvrir(fermerSuivant)
    await finDuTour()
    expect(h.historique.pushState).toHaveBeenCalledTimes(1)
    expect(h.historique.back).not.toHaveBeenCalled()
    expect(h.historique.state).toBe(marque) // la marque est celle du dessus de la pile : pas une orpheline
    h.precedent()
    expect(fermerSuivant).toHaveBeenCalledTimes(1)
    expect(h.historique.back).not.toHaveBeenCalled()
    expect(h.position()).toBe(0)
  })
})
