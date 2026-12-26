import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Confirmation } from './Confirmation.tsx'
import { Icone } from './Icone.tsx'
import { useRetourSysteme } from '../miseEnPage/retour.ts'
import '../styles/plan-fenetres.css'

// Une petite tâche liée à l'écran : feuille du bas sous 600 px, fenêtre centrée au-dessus (CSS).
// Même mécanique que PanneauLateral : un <dialog> modal, monté par le parent pour l'ouvrir, démonté pour le fermer.
// Une seule feuille à la fois : une feuille qui en ouvre une autre se ferme d'abord (RU-10).
export function Feuille({ titre, onFermer, aConfirmer = false, pied, cote = false, children }: {
  titre: string
  onFermer: () => void
  aConfirmer?: boolean // une saisie non enregistrée : fermer demande d'abord confirmation
  pied?: ReactNode // actions toujours visibles en bas
  cote?: boolean // à partir de 1 024 px, accrochée à droite pour laisser voir la frise
  children: ReactNode
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const idTitre = useId()
  const [confirmation, setConfirmation] = useState(false)

  useEffect(() => {
    const d = dialogue.current
    if (!d) return
    const origine = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!d.open) d.showModal()
    document.getElementById(idTitre)?.focus({ preventScroll: true })
    return () => {
      d.close()
      // À la fermeture, le focus revient à ce qui a ouvert la feuille, s'il existe encore (RU-14).
      if (origine?.isConnected) origine.focus({ preventScroll: true })
    }
  }, [idTitre])

  // Échap, croix et fond passent tous par ici.
  const fermer = () => {
    if (aConfirmer) setConfirmation(true)
    else onFermer()
  }

  // Le retour du système ferme la feuille (RU-09). Avec une saisie à garder, il ouvre la confirmation
  // (ou la referme si elle est déjà ouverte) et la feuille reste : on rend `false` pour garder l'entrée.
  useRetourSysteme(() => {
    if (confirmation) { setConfirmation(false); return false }
    if (aConfirmer) { setConfirmation(true); return false }
    onFermer()
  })

  return (
    <>
      <dialog
        ref={dialogue}
        className={cote ? 'feuille cote' : 'feuille'}
        aria-labelledby={idTitre}
        // Échap : on garde la main, c'est le parent qui démonte la feuille.
        onCancel={(e) => { e.preventDefault(); fermer() }}
        // Le fond (::backdrop) désigne le <dialog> lui-même.
        onClick={(e) => { if (e.target === e.currentTarget) fermer() }}
      >
        <div className="feuille-tete">
          <h2 id={idTitre} className="titre moyen" tabIndex={-1}>{titre}</h2>
          <button type="button" className="bouton-second feuille-fermer" aria-label="Fermer" onClick={fermer}>
            <Icone nom="fermer" taille={24} />
          </button>
        </div>
        <div className="feuille-corps">{children}</div>
        {pied && <div className="feuille-pied">{pied}</div>}
      </dialog>
      {aConfirmer && (
        <Confirmation
          ouverte={confirmation}
          titre="Abandonner les changements ?"
          texte="Ce que tu as saisi ici ne sera pas enregistré."
          libelleAction="Abandonner"
          onAction={() => { setConfirmation(false); onFermer() }}
          onRester={() => setConfirmation(false)}
        />
      )}
    </>
  )
}
