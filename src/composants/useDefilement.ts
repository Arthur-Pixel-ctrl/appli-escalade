import { useCallback, useEffect, useState, type RefObject } from 'react'

export interface Bords { avant: boolean; apres: boolean }

/**
 * Une zone qui défile de gauche à droite dans le temps : ce qu'il reste de chaque côté, et de quoi s'y déplacer sans
 * glisser (au doigt, le geste natif suffit ; à la souris ou au clavier, ce sont les flèches, RU-06).
 * `contenu` : change quand la largeur du contenu change, pour mesurer de nouveau.
 */
export function useDefilement(zone: RefObject<HTMLElement | null>, contenu: unknown) {
  const [bords, setBords] = useState<Bords>({ avant: false, apres: false })
  useEffect(() => {
    const el = zone.current
    if (!el) return
    const mesurer = () => {
      const avant = el.scrollLeft > 1
      const apres = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setBords((b) => (b.avant === avant && b.apres === apres ? b : { avant, apres }))
    }
    mesurer()
    el.addEventListener('scroll', mesurer, { passive: true })
    const taille = new ResizeObserver(mesurer)
    taille.observe(el)
    return () => { el.removeEventListener('scroll', mesurer); taille.disconnect() }
  }, [zone, contenu])

  const aller = useCallback((gauche: number) => {
    const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    zone.current?.scrollTo({ left: gauche, behavior: doux ? 'smooth' : 'auto' })
  }, [zone])
  /** Presque une largeur d'écran : on garde un repère de ce qu'on voyait. */
  const avancer = useCallback((sens: -1 | 1) => {
    const el = zone.current
    if (el) aller(el.scrollLeft + sens * el.clientWidth * 0.75)
  }, [zone, aller])
  /** Met ce point du contenu au milieu. */
  const montrer = useCallback((x: number) => aller(x - (zone.current?.clientWidth ?? 0) / 2), [zone, aller])
  return { bords, avancer, montrer }
}
