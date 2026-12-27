import { useEffect, useRef } from 'react'

/**
 * Prévient l'app à chaque changement de l'état de la séance (et à l'ouverture, pour garder le départ) :
 * c'est elle qui garde la séance en cours (H10). Les trois écrans de séance s'en servent.
 */
export function useSignalerChangement<E>(onChangement: ((etat: E) => void) | undefined, etat: E) {
  const rappel = useRef(onChangement)
  useEffect(() => { rappel.current = onChangement })
  useEffect(() => { rappel.current?.(etat) }, [etat])
}
