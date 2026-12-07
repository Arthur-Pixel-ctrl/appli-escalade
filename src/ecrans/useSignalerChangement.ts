import { useEffect, useRef } from 'react'

/**
 * Prévient l'app à chaque changement de l'état de la séance (et à l'ouverture, pour garder le départ) :
 * c'est elle qui garde la séance en cours (H10). Les trois écrans de séance s'en servent.
 * `douleur` = les mises en garde après « Stop, ça fait mal » sont ouvertes (R-4).
 */
export function useSignalerChangement<E>(onChangement: ((etat: E, douleur: boolean) => void) | undefined, etat: E, douleur: boolean) {
  const rappel = useRef(onChangement)
  useEffect(() => { rappel.current = onChangement })
  useEffect(() => { rappel.current?.(etat, douleur) }, [etat, douleur])
}
