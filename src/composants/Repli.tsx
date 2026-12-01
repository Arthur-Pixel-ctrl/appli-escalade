import { useId, useState, type ReactNode } from 'react'
import { useEcranLarge } from '../miseEnPage/useEcranLarge.ts'
import { Icone } from './Icone.tsx'

// Un repli (divulgation progressive, H2) : sous 1 024 px, une ligne qui dit ce qu'elle cache, avec ses nombres ;
// sur large, une section ouverte. Jamais pour un signal d'arrêt ni pour ce que RU-04 interdit de cacher.
export function Repli({ titre, resume, niveau = 2, ouvertAuDepart = false, children }: {
  titre: string
  resume?: string // les nombres utiles quand c'est fermé (RU-05)
  niveau?: 2 | 3 // niveau du titre dans la page
  ouvertAuDepart?: boolean
  children: ReactNode
}) {
  const large = useEcranLarge()
  const [ouvert, setOuvert] = useState(ouvertAuDepart)
  const idZone = useId()
  const Titre = niveau === 2 ? 'h2' : 'h3'

  // Sur large, pas de bouton : la ligne devient le titre d'une section ouverte (RU-03).
  if (large) {
    return (
      <section className="pile-large">
        <Titre className="sous-titre">
          {titre}
          {resume && <> <span className="donnee">{resume}</span></>}
        </Titre>
        {children}
      </section>
    )
  }

  return (
    <section className="repli">
      <Titre>
        {/* Le bouton garde le focus quand on ouvre ou ferme : on ne rend rien d'autre à sa place. */}
        <button type="button" className="repli-bouton" aria-expanded={ouvert} aria-controls={idZone} onClick={() => setOuvert(!ouvert)}>
          <strong>{titre}</strong>
          {resume && <span className="donnee">{resume}</span>}
          <span className="repli-chevron"><Icone nom="deplier" taille={24} /></span>
        </button>
      </Titre>
      {/* La zone n'existe que si c'est ouvert : rien de caché ne reste dans l'arbre d'accessibilité. */}
      {ouvert && <div id={idZone} className="repli-zone">{children}</div>}
    </section>
  )
}
