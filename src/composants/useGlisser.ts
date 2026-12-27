// Glisser à la souris, au doigt et au stylet (H40), sans bibliothèque : prendre un élément, voir où il se posera, le lâcher.
// Rien n'en dépend : chaque geste a son bouton et ses touches (RU-06).
import { useCallback, useEffect, useRef, useState, type PointerEvent as PointerReact } from 'react'

/** Où l'élément se poserait : la liste (`data-depot`) et la place parmi ses lignes (`data-ligne`), 0 = en tête. */
export interface Depot { liste: string; position: number }

export interface Prise { onPointerDown: (e: PointerReact<HTMLElement>) => void }

export interface Glisser<T> {
  /** Ce qu'on tient, et où il se poserait ; `null` quand rien ne glisse. */
  enCours: { objet: T; nom: string; depot: Depot | null } | null
  /** À étaler sur l'élément à prendre. Au doigt, seule sa poignée (`data-poignee`) le prend : ailleurs, la page défile. */
  prise: (objet: T, nom: string) => Prise
  /** Le petit rappel qui suit le pointeur : il bouge sans redessiner la page. */
  refApercu: (element: HTMLElement | null) => void
}

const SEUIL_PX = 6 // en dessous, c'est un toucher, pas un glisser
const MARGE_DEPOT_PX = 40 // on peut lâcher un peu à côté de la liste
const BORD_DEFILEMENT_PX = 72
const VITESSE_DEFILEMENT_PX = 10

/** La place parmi des lignes, d'après leur milieu : au-dessus du premier milieu, en tête ; sous le dernier, à la fin. */
export const placeParmi = (milieux: number[], y: number): number => milieux.filter((m) => y > m).length

function depotSous(x: number, y: number): Depot | null {
  for (const zone of document.querySelectorAll<HTMLElement>('main:not([hidden]) [data-depot]')) {
    const cadre = zone.getBoundingClientRect()
    if (x < cadre.left || x > cadre.right || y < cadre.top - MARGE_DEPOT_PX || y > cadre.bottom + MARGE_DEPOT_PX) continue
    const milieux = [...zone.querySelectorAll('[data-ligne]')].map((l) => { const c = l.getBoundingClientRect(); return c.top + c.height / 2 })
    return { liste: zone.dataset.depot!, position: placeParmi(milieux, y) }
  }
  return null
}

/** `peutPoser` : faux quand lâcher là ne changerait rien ; aucun repère ne s'affiche alors. */
export function useGlisser<T>(onPoser: (objet: T, depot: Depot) => void, peutPoser: (objet: T, depot: Depot) => boolean = () => true): Glisser<T> {
  const [enCours, setEnCours] = useState<Glisser<T>['enCours']>(null)
  const apercu = useRef<HTMLElement | null>(null)
  const pointeur = useRef({ x: 0, y: 0 })
  const arreter = useRef<() => void>(() => {})
  // Le geste dure plusieurs rendus : il lit toujours les dernières fonctions.
  const rappels = useRef({ onPoser, peutPoser })
  useEffect(() => { rappels.current = { onPoser, peutPoser } })
  useEffect(() => () => arreter.current(), [])

  const placerApercu = () => {
    if (apercu.current) apercu.current.style.transform = `translate(${pointeur.current.x + 14}px, ${pointeur.current.y + 10}px)`
  }
  const refApercu = useCallback((element: HTMLElement | null) => { apercu.current = element; placerApercu() }, [])

  const prise = (objet: T, nom: string) => ({
    onPointerDown: (e: PointerReact<HTMLElement>) => {
      const cible = e.target as HTMLElement
      if (e.button !== 0 || cible.closest('input, select, textarea')) return
      if (e.pointerType !== 'mouse' && !cible.closest('[data-poignee]')) return
      arreter.current()
      const depart = { x: e.clientX, y: e.clientY }
      pointeur.current = depart
      let actif = false
      let depot: Depot | null = null
      let image = 0

      const viser = () => {
        const { x, y } = pointeur.current
        const trouve = depotSous(x, y)
        const suivant = trouve && rappels.current.peutPoser(objet, trouve) ? trouve : null
        if (suivant?.liste === depot?.liste && suivant?.position === depot?.position) return
        depot = suivant
        setEnCours({ objet, nom, depot })
      }
      // Près du haut ou du bas, la page défile pour atteindre la suite de la séance.
      const defiler = () => {
        const zone = document.querySelector('.zone-contenu')
        const cadre = zone?.getBoundingClientRect()
        if (zone && cadre) {
          const { y } = pointeur.current
          const pas = y < cadre.top + BORD_DEFILEMENT_PX ? -VITESSE_DEFILEMENT_PX : y > cadre.bottom - BORD_DEFILEMENT_PX ? VITESSE_DEFILEMENT_PX : 0
          if (pas !== 0) { zone.scrollBy(0, pas); viser() }
        }
        image = requestAnimationFrame(defiler)
      }
      const bouger = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return
        pointeur.current = { x: ev.clientX, y: ev.clientY }
        if (!actif) {
          if (Math.hypot(ev.clientX - depart.x, ev.clientY - depart.y) < SEUIL_PX) return
          actif = true
          document.body.classList.add('glisser-en-cours')
          window.getSelection()?.removeAllRanges()
          setEnCours({ objet, nom, depot: null })
          image = requestAnimationFrame(defiler)
        }
        placerApercu()
        viser()
      }
      const finir = () => {
        cancelAnimationFrame(image)
        window.removeEventListener('pointermove', bouger)
        window.removeEventListener('pointerup', lacher)
        window.removeEventListener('pointercancel', finir)
        window.removeEventListener('keydown', echapper, true)
        document.body.classList.remove('glisser-en-cours')
        arreter.current = () => {}
        if (actif) setEnCours(null)
      }
      const lacher = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return
        if (actif) {
          // Le navigateur envoie un clic juste après : il ne doit pas toucher le bouton d'où l'on est parti.
          const avaler = (clic: MouseEvent) => { clic.stopPropagation(); clic.preventDefault() }
          window.addEventListener('click', avaler, { capture: true, once: true })
          window.setTimeout(() => window.removeEventListener('click', avaler, true), 0)
        }
        const pose = actif ? depot : null
        finir()
        if (pose) rappels.current.onPoser(objet, pose)
      }
      const echapper = (ev: KeyboardEvent) => {
        if (ev.key !== 'Escape' || !actif) return
        ev.preventDefault()
        ev.stopPropagation()
        finir()
      }
      window.addEventListener('pointermove', bouger)
      window.addEventListener('pointerup', lacher)
      window.addEventListener('pointercancel', finir)
      window.addEventListener('keydown', echapper, true)
      arreter.current = finir
    },
  })

  return { enCours, prise, refApercu }
}
