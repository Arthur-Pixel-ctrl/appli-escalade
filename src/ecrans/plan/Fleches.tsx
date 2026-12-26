import { Icone } from '../../composants/Icone.tsx'
import '../../styles/plan-fenetres.css'

// ‹ › d'une fenêtre. Au bout, la flèche est seulement marquée indisponible : un bouton désactivé perdrait le focus.
export function Fleches({ libellePrecedent, libelleSuivant, precedent, suivant }: {
  libellePrecedent: string
  libelleSuivant: string
  precedent?: () => void // absent : on est au début
  suivant?: () => void // absent : on est à la fin
}) {
  return (
    <div className="fleches">
      <button type="button" className="bouton-second precedente" aria-label={libellePrecedent} aria-disabled={!precedent} onClick={precedent}>
        <Icone nom="suivant" taille={24} />
      </button>
      <button type="button" className="bouton-second" aria-label={libelleSuivant} aria-disabled={!suivant} onClick={suivant}>
        <Icone nom="suivant" taille={24} />
      </button>
    </div>
  )
}
