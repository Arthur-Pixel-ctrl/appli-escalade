import { useId, useState, type ReactNode } from 'react'
import { useEcranLarge } from '../miseEnPage/useEcranLarge.ts'
import { Icone } from './Icone.tsx'

// Un repli (divulgation progressive, H2) : sous 1 024 px, une ligne qui dit ce qu'elle cache, avec ses nombres ;
// sur large, une section ouverte, sauf `pliablePartout`, qui garde le repli à toutes les largeurs. Jamais pour un signal d'arrêt ni pour ce que RU-04 interdit de cacher.
export function Repli({ titre, resume, niveau = 2, ouvertAuDepart = false, pliablePartout = false, children }: {
  titre: string
  resume?: string // les nombres utiles quand c'est fermé (RU-05)
  niveau?: 2 | 3 // niveau du titre dans la page
  ouvertAuDepart?: boolean
  pliablePartout?: boolean // pour ce qui se règle une fois et se consulte peu (les réglages d'un cycle)
  children: ReactNode
}) {
  const large = useEcranLarge() && !pliablePartout
  const [ouvert, setOuvert] = useState(ouvertAuDepart)
  const idZone = useId()
  const Titre = niveau === 2 ? 'h2' : 'h3'

  // Les enfants restent au même endroit de l'arbre, ouvert ou fermé, étroit ou large : React garde donc leur état.
  // Fermer « Mon profil » ou tourner l'iPad ne fait pas perdre une saisie en cours.
  return (
    <section className={large ? 'pile-large' : 'repli'}>
      <Titre className={large ? 'sous-titre' : undefined}>
        {large ? (
          // Sur large, pas de bouton : la ligne devient le titre d'une section ouverte (RU-03).
          <>{titre}{resume && <> <span className="donnee">{resume}</span></>}</>
        ) : (
          // Le bouton garde le focus quand on ouvre ou ferme : on ne rend rien d'autre à sa place.
          <button type="button" className="repli-bouton" aria-expanded={ouvert} aria-controls={idZone} onClick={() => setOuvert(!ouvert)}>
            <strong>{titre}</strong>
            {resume && <span className="donnee">{resume}</span>}
            <span className="repli-chevron"><Icone nom="deplier" taille={24} /></span>
          </button>
        )}
      </Titre>
      {/* Fermé, la zone porte `hidden` : ni vue, ni lue, ni atteinte au clavier, mais son contenu n'est pas détruit. */}
      <div id={idZone} className={large ? 'repli-contenu-large' : 'repli-zone'} hidden={!large && !ouvert}>{children}</div>
    </section>
  )
}
