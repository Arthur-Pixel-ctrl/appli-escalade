import { useEffect, useRef, type ReactNode } from 'react'
import { Icone } from './Icone.tsx'
import { useRetourSysteme } from '../miseEnPage/retour.ts'

// Panneau latéral de 560 px (O-07). C'est un <dialog> modal : le navigateur piège le focus,
// gère Échap et rend le reste de la page inerte. Il n'existe que tant qu'il est ouvert :
// le parent le monte pour l'ouvrir et le démonte pour le fermer.
// Le focus va sur le titre à l'ouverture (annoncé par le lecteur d'écran) et revient
// à l'élément d'origine à la fermeture, à la main puisque le <dialog> disparaît de la page.
export function PanneauLateral({ idTitre, onFermer, onFermeture, children, pied, superposition, tete, bas = false }: {
  idTitre: string // identifiant du titre (h2 à tabIndex -1) rendu par le contenu
  onFermer: () => void // Échap, croix, fond : ferme ce qui est au-dessus, puis le panneau
  onFermeture?: () => void // le navigateur a fermé le panneau de lui-même (deux Échap de suite) : le parent le démonte
  children: ReactNode
  pied?: ReactNode // actions toujours visibles en bas
  // Un volet plein écran posé par-dessus (l'aperçu du chrono). Il reste dans le même <dialog> : deux <dialog> modaux
  // l'un dans l'autre, ou l'un sur l'autre, se ferment ensemble au premier Échap. Le panneau dessous devient inerte.
  superposition?: ReactNode
  tete?: ReactNode // à gauche de la croix : « 3 sur 80 » et ‹ ›
  bas?: boolean // ouvert depuis la carte des exercices : feuille du bas sous 1 024 px, pour la laisser voir
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  // Vrai quand c'est nous qui fermons le <dialog> (démontage) : l'événement `close` qui suit ne doit pas être pris
  // pour une fermeture par le navigateur. Sinon, en développement (StrictMode monte deux fois), le panneau se refermait seul.
  const fermeParNous = useRef(false)

  useEffect(() => {
    const d = dialogue.current
    if (!d) return
    const origine = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!d.open) d.showModal()
    document.getElementById(idTitre)?.focus({ preventScroll: true })
    return () => {
      fermeParNous.current = true
      d.close()
      if (origine?.isConnected) origine.focus({ preventScroll: true })
    }
  }, [idTitre])

  // Le retour du système ferme le panneau (RU-09). S'il y a une superposition, `onFermer` ne ferme que celle-ci :
  // le panneau reste, donc on garde son entrée (`false`).
  useRetourSysteme(() => {
    onFermer()
    if (superposition) return false
  })

  return (
    <dialog
      ref={dialogue}
      className={bas ? 'panneau bas' : 'panneau'}
      aria-labelledby={idTitre}
      // Échap : le parent démonte le panneau, pas le navigateur.
      onCancel={(e) => { e.preventDefault(); onFermer() }}
      // Un clic sur le fond (le ::backdrop désigne le <dialog> lui-même) ferme aussi.
      onClose={() => {
        if (fermeParNous.current) { fermeParNous.current = false; return }
        ;(onFermeture ?? onFermer)()
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onFermer() }}
    >
      <div className="panneau-contenu" inert={superposition ? true : undefined}>
        <div className="panneau-tete">
          {tete}
          <button type="button" className="bouton-second panneau-fermer" aria-label="Fermer" onClick={onFermer}>
            <Icone nom="fermer" taille={24} />
          </button>
        </div>
        <div className="panneau-corps">{children}</div>
        {pied && <div className="panneau-pied">{pied}</div>}
      </div>
      {superposition}
    </dialog>
  )
}
