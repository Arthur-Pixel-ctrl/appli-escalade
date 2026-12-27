// Glisser à la souris, au doigt et au stylet (H40), sans bibliothèque : prendre un élément, voir où il se posera, le lâcher.
// Rien n'en dépend : chaque geste a son bouton et ses touches (RU-06).
import { useCallback, useEffect, useRef, useState, type PointerEvent as PointerReact } from 'react'

/**
 * Où l'élément se poserait : la liste (`data-depot`) et la place parmi ses lignes (`data-ligne`), 0 = en tête.
 * `sur` : pas entre deux carrés mais sur celui de cette place, pour le remplacer (H42).
 */
export interface Depot { liste: string; position: number; sur?: true }

/** Ce qu'on lit de la place d'un carré à l'écran. */
export interface Cadre { left: number; right: number; top: number; bottom: number }

export interface Prise { onPointerDown: (e: PointerReact<HTMLElement>) => void }

export interface Glisser<T> {
  /** Ce qu'on tient, et où il se poserait ; `null` quand rien ne glisse. */
  enCours: { objet: T; nom: string; depot: Depot | null } | null
  /**
   * À étaler sur l'élément à prendre. Au doigt, un appui long le prend (H43) ; un geste plus court fait défiler la page.
   * Sa poignée (`data-poignee`) le prend tout de suite, ou seulement de côté si elle vaut « cote ».
   */
  prise: (objet: T, nom: string) => Prise
  /** Le petit rappel qui suit le pointeur : il bouge sans redessiner la page. */
  refApercu: (element: HTMLElement | null) => void
}

const SEUIL_PX = 6 // en dessous, c'est un toucher, pas un glisser
const APPUI_LONG_MS = 350 // assez long pour ne pas gêner le défilement, assez court pour ne pas attendre
const TREMBLEMENT_PX = 10 // un doigt posé bouge toujours un peu
const MARGE_DEPOT_PX = 40 // on peut lâcher un peu à côté de la liste
const BORD_INSERTION = 0.22 // la part de chaque bord d'un carré qui insère au lieu de remplacer
const BORD_DEFILEMENT_PX = 72
const VITESSE_DEFILEMENT_PX = 10

/** La place parmi des lignes, d'après leur milieu : au-dessus du premier milieu, en tête ; sous le dernier, à la fin. */
export const placeParmi = (milieux: number[], y: number): number => milieux.filter((m) => y > m).length

/**
 * La place dans une rangée de carrés, qui peut passer à la ligne : on vise la ligne la plus proche, puis de gauche à droite.
 * Si l'on peut remplacer, le cœur d'un carré le remplace et ses bords insèrent ; sinon, chaque moitié insère de son côté.
 */
export function placeDansRangee(carres: Cadre[], x: number, y: number, remplacable: boolean): Omit<Depot, 'liste'> {
  const ecart = (c: Cadre) => Math.max(c.top - y, y - c.bottom, 0)
  const plusProche = Math.min(...carres.map(ecart))
  let position = 0
  for (const [i, c] of carres.entries()) {
    if (ecart(c) !== plusProche) continue
    const bord = (c.right - c.left) * (remplacable ? BORD_INSERTION : 0.5)
    if (x < c.left + bord) return { position: i }
    if (remplacable && x <= c.right - bord) return { position: i, sur: true }
    position = i + 1
  }
  return { position }
}

/** Le doigt a bougé avant la fin de l'appui long : on prend l'élément, on attend encore, ou on laisse la page défiler. */
export function gesteAuDoigt(dx: number, dy: number, poignee: string | undefined): 'prendre' | 'attendre' | 'defiler' {
  const distance = Math.hypot(dx, dy)
  if (distance >= SEUIL_PX && (poignee === 'true' || (poignee === 'cote' && Math.abs(dx) > Math.abs(dy)))) return 'prendre'
  return distance > TREMBLEMENT_PX ? 'defiler' : 'attendre'
}

function depotSous(x: number, y: number, remplacable: (liste: string) => boolean): Depot | null {
  const zones = [...document.querySelectorAll<HTMLElement>('main:not([hidden]) [data-depot]')]
  // Une zone juste sous le pointeur passe avant une zone voisine, qu'on n'attrape que par sa marge.
  for (const marge of [0, MARGE_DEPOT_PX]) {
    for (const zone of zones) {
      const cadre = zone.getBoundingClientRect()
      if (x < cadre.left - marge || x > cadre.right + marge || y < cadre.top - marge || y > cadre.bottom + marge) continue
      const liste = zone.dataset.depot!
      const lignes = [...zone.querySelectorAll('[data-ligne]')].map((l) => l.getBoundingClientRect())
      if (zone.dataset.rangee !== undefined) return { liste, ...placeDansRangee(lignes, x, y, remplacable(liste)) }
      return { liste, position: placeParmi(lignes.map((c) => c.top + c.height / 2), y) }
    }
  }
  return null
}

/**
 * `peutPoser` : faux quand lâcher là ne changerait rien ; aucun repère ne s'affiche alors.
 * `peutRemplacer` : vrai si l'objet peut prendre la place d'un carré de cette liste.
 */
export function useGlisser<T>(
  onPoser: (objet: T, depot: Depot) => void,
  peutPoser: (objet: T, depot: Depot) => boolean = () => true,
  peutRemplacer: (objet: T, liste: string) => boolean = () => false,
): Glisser<T> {
  const [enCours, setEnCours] = useState<Glisser<T>['enCours']>(null)
  const apercu = useRef<HTMLElement | null>(null)
  const pointeur = useRef({ x: 0, y: 0 })
  const arreter = useRef<() => void>(() => {})
  const tenuAuDoigt = useRef(false)
  const auDoigt = useRef(false)
  // Le geste dure plusieurs rendus : il lit toujours les dernières fonctions.
  const rappels = useRef({ onPoser, peutPoser, peutRemplacer })
  useEffect(() => { rappels.current = { onPoser, peutPoser, peutRemplacer } })
  useEffect(() => () => arreter.current(), [])
  // Une fois l'élément pris au doigt, la page ne défile plus et le doigt levé ne touche rien. Safari n'écoute que ce qui était
  // branché avant le toucher : ces écoutes restent donc en place.
  useEffect(() => {
    const retenir = (e: TouchEvent) => { if (tenuAuDoigt.current && e.cancelable) e.preventDefault() }
    const relacher = (e: TouchEvent) => { retenir(e); if (e.touches.length === 0) tenuAuDoigt.current = false }
    window.addEventListener('touchmove', retenir, { passive: false })
    window.addEventListener('touchend', relacher, { passive: false })
    window.addEventListener('touchcancel', relacher)
    return () => {
      window.removeEventListener('touchmove', retenir)
      window.removeEventListener('touchend', relacher)
      window.removeEventListener('touchcancel', relacher)
    }
  }, [])

  const placerApercu = () => {
    if (!apercu.current) return
    // Au doigt, le nom se tient au-dessus : dessous, la main le cacherait. Il reste toujours dans l'écran.
    const [dx, dy] = auDoigt.current ? [-24, -72] : [14, 10]
    const x = Math.max(8, Math.min(pointeur.current.x + dx, window.innerWidth - apercu.current.offsetWidth - 8))
    apercu.current.style.transform = `translate(${x}px, ${Math.max(8, pointeur.current.y + dy)}px)`
  }
  const refApercu = useCallback((element: HTMLElement | null) => { apercu.current = element; placerApercu() }, [])

  const prise = (objet: T, nom: string) => ({
    onPointerDown: (e: PointerReact<HTMLElement>) => {
      const cible = e.target as HTMLElement
      if (e.button !== 0 || cible.closest('input, select, textarea')) return
      if (!e.isPrimary) return
      arreter.current()
      const souris = e.pointerType === 'mouse'
      const poignee = cible.closest<HTMLElement>('[data-poignee]')?.dataset.poignee
      auDoigt.current = !souris
      const depart = { x: e.clientX, y: e.clientY }
      pointeur.current = depart
      let actif = false
      let depot: Depot | null = null
      let image = 0
      let appui = 0

      const viser = () => {
        const { x, y } = pointeur.current
        const trouve = depotSous(x, y, (liste) => rappels.current.peutRemplacer(objet, liste))
        const suivant = trouve && rappels.current.peutPoser(objet, trouve) ? trouve : null
        if (suivant?.liste === depot?.liste && suivant?.position === depot?.position && suivant?.sur === depot?.sur) return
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
      const prendre = () => {
        window.clearTimeout(appui)
        actif = true
        tenuAuDoigt.current = !souris
        document.body.classList.add('glisser-en-cours')
        window.getSelection()?.removeAllRanges()
        setEnCours({ objet, nom, depot: null })
        image = requestAnimationFrame(defiler)
      }
      const bouger = (ev: PointerEvent) => {
        if (ev.pointerId !== e.pointerId) return
        pointeur.current = { x: ev.clientX, y: ev.clientY }
        if (!actif) {
          const geste = gesteAuDoigt(ev.clientX - depart.x, ev.clientY - depart.y, souris ? 'true' : poignee)
          if (geste === 'defiler') finir()
          if (geste !== 'prendre') return
          prendre()
        }
        placerApercu()
        viser()
      }
      const finir = () => {
        cancelAnimationFrame(image)
        window.clearTimeout(appui)
        window.removeEventListener('pointermove', bouger)
        window.removeEventListener('pointerup', lacher)
        window.removeEventListener('pointercancel', finir)
        window.removeEventListener('keydown', echapper, true)
        window.removeEventListener('contextmenu', sansMenu)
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
      // Au doigt, l'appui long ouvrirait le menu du navigateur.
      const sansMenu = (ev: Event) => { if (!souris) ev.preventDefault() }
      if (!souris) appui = window.setTimeout(prendre, APPUI_LONG_MS)
      window.addEventListener('contextmenu', sansMenu)
      window.addEventListener('pointermove', bouger)
      window.addEventListener('pointerup', lacher)
      window.addEventListener('pointercancel', finir)
      window.addEventListener('keydown', echapper, true)
      arreter.current = finir
    },
  })

  return { enCours, prise, refApercu }
}
