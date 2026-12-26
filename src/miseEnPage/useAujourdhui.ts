// La date du jour, la même pour tous les écrans : elle change à minuit et au retour au premier plan.
import { useEffect, useState } from 'react'
import { jourLocal } from '../donnees/base.ts'
import type { DateISO } from '../donnees/modele.ts'

type Fenetre = Pick<Document, 'addEventListener' | 'removeEventListener'> & { readonly visibilityState: DocumentVisibilityState }

/** Prévient à chaque nouveau jour. Une app restée en veille n’a pas fait sonner minuit : le retour au premier plan le dit. */
export function suivreLeJour(changer: (jour: DateISO) => void, page: Fenetre = document): () => void {
  let minuteur: ReturnType<typeof setTimeout> | undefined
  const verifier = () => {
    clearTimeout(minuteur)
    changer(jourLocal())
    const maintenant = new Date()
    const minuit = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + 1)
    minuteur = setTimeout(verifier, minuit.getTime() - maintenant.getTime())
  }
  const auRetour = () => { if (page.visibilityState === 'visible') verifier() }
  page.addEventListener('visibilitychange', auRetour)
  verifier()
  return () => { clearTimeout(minuteur); page.removeEventListener('visibilitychange', auRetour) }
}

export function useAujourdhui(): DateISO {
  const [jour, setJour] = useState(() => jourLocal())
  useEffect(() => suivreLeJour(setJour), [])
  return jour
}
