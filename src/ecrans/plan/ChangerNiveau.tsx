import { useEffect, useId, useRef } from 'react'
import type { NiveauDetail } from '../../donnees/modele.ts'
import { ETIQUETTES_GUIDAGE } from '../../donnees/niveaux.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'

// Changement de niveau : même fenêtre que Confirmation, avec en plus le lien « Les passer aussi en … ».
export function ChangerNiveau({ niveau, nbAvecNiveauPropre, onRester, onChanger }: {
  niveau: NiveauDetail
  nbAvecNiveauPropre: number
  onRester: () => void
  onChanger: (effacerNiveauxPropres: boolean) => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  // Le retour du système ferme la fenêtre, comme Échap (RU-09, audit de fin de phase 4 bis, I-4).
  useRetourSysteme(() => { onRester() })
  const boutonRester = useRef<HTMLButtonElement>(null)
  const idTitre = useId()
  const idTexte = useId()
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    boutonRester.current?.focus() // action sûre d'abord
    return () => { retour?.focus() }
  }, [])
  const texte = nbAvecNiveauPropre === 0
    ? 'Les séances suivront ce niveau. Rien n’est effacé.'
    : `Les séances suivront ce niveau. Rien n’est effacé. ${nbAvecNiveauPropre} séance${nbAvecNiveauPropre > 1 ? 's gardent' : ' garde'} ${nbAvecNiveauPropre > 1 ? 'leur' : 'son'} propre niveau.`
  return (
    <dialog ref={dialogue} className="confirmation" aria-labelledby={idTitre} aria-describedby={idTexte}
      onCancel={(e) => { e.preventDefault(); onRester() }}>
      <div className="fiche pile-large">
        <h2 id={idTitre} className="titre moyen">Guider les séances : {ETIQUETTES_GUIDAGE[niveau === 'detaille' ? 'detaille' : 'grandes_lignes'].toLowerCase()} ?</h2>
        <p id={idTexte}>{texte}</p>
        <div className="confirmation-actions">
          <button ref={boutonRester} type="button" className="bouton-second" onClick={onRester}>Rester</button>
          <button type="button" className="bouton principal centre" onClick={() => onChanger(false)}><strong>Changer le niveau</strong></button>
          {nbAvecNiveauPropre > 0 && (
            <button type="button" className="bouton-texte" onClick={() => onChanger(true)}>Les guider aussi comme ça</button>
          )}
        </div>
      </div>
    </dialog>
  )
}
