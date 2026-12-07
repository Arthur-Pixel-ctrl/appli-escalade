// Le retour du système (bouton Android, « Précédent » du navigateur) ferme ce qui est ouvert,
// du plus récent au plus ancien (RU-09). Chaque page, feuille ou panneau ouvert ajoute une entrée
// d'historique : « Précédent » la défait au lieu de quitter l'app.
import { useEffect, useRef } from 'react'

type Historique = Pick<History, 'pushState' | 'back'> & { readonly state?: unknown }

// Ce que fait un écran quand le retour lui est demandé. Rendre `false` = « je reste ouvert »
// (une confirmation s'ouvre, une séance continue) : l'entrée est alors remise.
export type Fermer = () => boolean | void

export interface Retour {
  /** Ouvre une entrée. Rend la fonction à appeler quand l'écran se ferme de lui-même. */
  ouvrir: (fermer: Fermer) => () => void
}

interface Entree { numero: number; fermer: Fermer }

export function creerRetour(
  historique: Historique,
  ecouterRetour: (rappel: () => void) => () => void,
): Retour {
  const pile: Entree[] = []
  let compteur = 0
  // Nos propres `back()` font un `popstate` : il ne doit rien fermer.
  let aIgnorer = 0
  // Un `back()` demandé mais pas encore parti (voir `liberer`).
  let retourEnAttente = false
  // Le numéro de l'entrée d'historique que ce `back()` en attente va quitter : un écran qui s'ouvre aussitôt la reprend.
  let numeroLibere = 0
  // Propre à ce chargement de la page : une entrée marquée d'un autre identifiant date d'avant un rechargement.
  const chargement = crypto.randomUUID()

  // (consolidation 02/12, audit de fin de phase 4 bis, M-6) L'entrée courante est soit sans marque, soit celle
  // du dessus de la pile. Une entrée orpheline (d'avant un rechargement, ou laissée par deux écrans fermés
  // dans le même tour) est sautée : aucun « Précédent » sans effet.
  function estOrpheline(): boolean {
    const etat = historique.state as { getMeTo9a?: number; chargement?: string } | null | undefined
    if (!etat || typeof etat !== 'object' || etat.getMeTo9a === undefined) return false
    return etat.chargement !== chargement || etat.getMeTo9a !== pile[pile.length - 1]?.numero
  }
  // On recule tant que l'entrée courante est orpheline. Pas pendant un `back()` déjà parti ou en attente :
  // l'historique n'a pas encore atteint sa destination.
  function sauterLesOrphelines() {
    if (aIgnorer > 0 || retourEnAttente || !estOrpheline()) return
    aIgnorer++
    historique.back()
  }

  ecouterRetour(() => {
    if (aIgnorer > 0) {
      aIgnorer--
    } else {
      const entree = pile.pop()
      // L'écran peut refuser de se fermer : on remet alors l'entrée que le retour vient de consommer.
      if (entree && entree.fermer() === false) {
        historique.pushState({ getMeTo9a: entree.numero, chargement }, '')
        pile.push(entree)
      }
    }
    sauterLesOrphelines()
  })
  sauterLesOrphelines() // démarrage

  function liberer(entree: Entree) {
    const rang = pile.indexOf(entree)
    if (rang === -1) return // déjà fermée par un retour du système
    pile.splice(rang, 1)
    // Fermer une entrée qui n'est pas la dernière ne touche pas à l'historique.
    if (rang !== pile.length) return
    // On attend la fin du tour : si un autre écran s'ouvre aussitôt (une page qui en remplace une autre,
    // ou le double montage du mode strict de React), il reprend l'entrée au lieu d'un `back()` suivi d'un `pushState()`.
    if (!retourEnAttente) numeroLibere = entree.numero
    retourEnAttente = true
    queueMicrotask(() => {
      if (!retourEnAttente) return
      retourEnAttente = false
      aIgnorer++
      historique.back()
    })
  }

  return {
    ouvrir(fermer) {
      let entree: Entree
      if (retourEnAttente) {
        // On reprend l'entrée d'historique qui allait être quittée, et son numéro : sa marque reste celle du dessus de la pile.
        retourEnAttente = false
        entree = { numero: numeroLibere, fermer }
      } else {
        entree = { numero: ++compteur, fermer }
        historique.pushState({ getMeTo9a: entree.numero, chargement }, '')
      }
      pile.push(entree)
      return () => liberer(entree)
    },
  }
}

// L'instance de l'app : le vrai historique et le vrai « popstate ».
// Créée à la première utilisation, pour que les tests de rendu sans navigateur n'y touchent pas.
let instance: Retour | null = null
function retourDeLApp(): Retour {
  instance ??= creerRetour(window.history, (rappel) => {
    window.addEventListener('popstate', rappel)
    return () => window.removeEventListener('popstate', rappel)
  })
  return instance
}

/** Défait au démarrage les entrées d'historique d'avant un rechargement : crée l'instance de l'app. */
export function preparerRetour(): void {
  retourDeLApp()
}

/**
 * Pendant que l'écran est monté (et `actif`), le retour du système appelle `fermer`.
 * `fermer` est relue à chaque affichage : elle voit toujours l'état courant de l'écran.
 */
export function useRetourSysteme(fermer: Fermer, actif = true) {
  const derniere = useRef(fermer)
  useEffect(() => { derniere.current = fermer })
  useEffect(() => {
    if (!actif) return
    return retourDeLApp().ouvrir(() => derniere.current())
  }, [actif])
}
