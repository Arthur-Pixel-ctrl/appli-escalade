import { useId, useState, type ReactNode } from 'react'
import '../../styles/plan-fenetres.css'

// (UX-01, retour d'Arthur du 13/12) Un réglage déjà choisi se lit comme une information ; ses choix n'apparaissent
// qu'après « Changer ». On distingue ainsi ce qui est décidé de ce qui reste à choisir.
export function Reglage({ libelle, valeur, children, libelleChanger = 'Changer', ouvertAuDepart = false }: {
  libelle: string; valeur: ReactNode; children: ReactNode; libelleChanger?: string; ouvertAuDepart?: boolean
}) {
  const [ouvert, setOuvert] = useState(ouvertAuDepart)
  const idZone = useId()
  return (
    <div className="reglage">
      <div className="reglage-ligne">
        <p className="mention">{libelle}</p>
        <p className="libelle reglage-valeur">{valeur}</p>
        <button type="button" className="bouton-discret" aria-expanded={ouvert} aria-controls={idZone}
          aria-label={ouvert ? `Fermer : ${libelle}` : `${libelleChanger} : ${libelle}`} onClick={() => setOuvert(!ouvert)}>
          {ouvert ? 'Fermer' : libelleChanger}
        </button>
      </div>
      {ouvert && <div className="reglage-zone pile" id={idZone}>{children}</div>}
    </div>
  )
}
