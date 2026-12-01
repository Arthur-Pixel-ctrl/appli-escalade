import { useEffect, useState } from 'react'
import { Icone } from './Icone.tsx'
import { ESPACES, type Espace } from '../miseEnPage/navigation.ts'
import { surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { etatSynchroCourt, surEtatSynchro, synchroEnCours } from '../synchro/automatique.ts'
import { compterEnAttente } from '../synchro/synchro.ts'

interface Props {
  espace: Espace
  onChoisir: (espace: Espace) => void
  /** Vrai si un compte est connecté : sinon la mention dit « PAS DE COMPTE ». */
  avecCompte: boolean
  /** Identifiant de la zone de contenu, cible du lien d'évitement. */
  idContenu: string
}

// Mention d'état : relue à chaque écriture, fin de synchro, arrivée de données, et toutes les 30 s.
function useEtatSynchroCourt(actif: boolean): string {
  const [enLigne, setEnLigne] = useState(() => typeof navigator === 'undefined' || navigator.onLine !== false)
  const [enAttente, setEnAttente] = useState(0)
  const [enCours, setEnCours] = useState(synchroEnCours())
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine !== false)
    window.addEventListener('online', maj)
    window.addEventListener('offline', maj)
    return () => { window.removeEventListener('online', maj); window.removeEventListener('offline', maj) }
  }, [])
  useEffect(() => {
    if (!actif) return
    let vivant = true
    const relire = () => {
      setEnCours(synchroEnCours())
      compterEnAttente().then((n) => { if (vivant) setEnAttente(n) }).catch(() => {})
    }
    relire()
    const minuteur = setInterval(relire, 30_000)
    const desabonnements = [surEcriture(relire), surDonneesChangees(relire), surEtatSynchro(relire)]
    return () => { vivant = false; clearInterval(minuteur); desabonnements.forEach((f) => f()) }
  }, [actif])
  return etatSynchroCourt({ enLigne, enCours, enAttente })
}

// La barre de navigation, la même à toutes les largeurs : en bas sous 600 px, en haut au-dessus (le CSS la place).
// Les quatre espaces ne sont jamais désactivés ni cachés ; le bouton « Assistant » n'existe plus (il vivra dans le Plan).
export function BarreNavigation({ espace, onChoisir, avecCompte, idContenu }: Props) {
  const mention = useEtatSynchroCourt(avecCompte)
  return (
    <>
      {/* Premier élément focalisable : saute la barre pour aller droit au contenu. */}
      <a
        className="lien-evitement"
        href={`#${idContenu}`}
        onClick={(e) => { e.preventDefault(); document.getElementById(idContenu)?.focus() }}
      >
        Aller au contenu
      </a>
      <header className="barre">
        {/* Sous 600 px, la marque et la mention n'ont pas de place : la mention est dans la ligne de date d'Aujourd'hui. */}
        <p className="barre-marque sauf-etroit"><Icone nom="prise" taille={28} /><span className="barre-marque-nom">Get me to 9a</span></p>
        <nav className="barre-entrees" aria-label="Navigation principale">
          {ESPACES.map(({ nom, icone }) => (
            <button key={nom} className="barre-entree" aria-current={nom === espace ? 'page' : undefined} onClick={() => onChoisir(nom)}>
              <Icone nom={icone} />
              {nom}
            </button>
          ))}
        </nav>
        <span className="mention barre-synchro sauf-etroit" role="status">{avecCompte ? mention : 'PAS DE COMPTE'}</span>
      </header>
    </>
  )
}
