import { useEffect, useRef } from 'react'

// En-tête d'une page (RU-09, RU-14) : le retour en haut à gauche, le titre lu à l'ouverture.
// À la fermeture de la page, le parent rend le focus à la ligne qui l'a ouverte.
export function EnTetePage({ origine, onRetour, mention, titre }: {
  origine: string // d'où l'on vient : « Semaine 6 »
  onRetour: () => void
  mention?: string
  titre: string
}) {
  const titreRef = useRef<HTMLHeadingElement>(null)

  // Le focus va sur le titre à l'ouverture, sans faire défiler la page.
  useEffect(() => { titreRef.current?.focus({ preventScroll: true }) }, [])

  return (
    <div className="pile page-entete">
      <button type="button" className="bouton-discret retour" aria-label={`Retour : ${origine}`} onClick={onRetour}>← {origine}</button>
      {mention && <p className="mention">{mention}</p>}
      <h1 ref={titreRef} className="titre moyen" tabIndex={-1}>{titre}</h1>
    </div>
  )
}
