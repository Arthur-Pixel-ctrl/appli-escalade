import { useState } from 'react'
import { Confirmation } from '../../composants/Confirmation.tsx'
import type { Cycle } from '../../donnees/modele.ts'

// « Valider le cycle » et sa confirmation : sur la page du cycle tant qu'il est en brouillon (H37), et dans sa fenêtre.
export function ValiderCycle({ cycle, principal = true, onChangerCycle }: {
  cycle: Cycle
  /** Faux quand la page a déjà son action principale (la séance du jour d'un autre cycle). */
  principal?: boolean
  onChangerCycle: (cycle: Cycle) => void
}) {
  const [ouverte, setOuverte] = useState(false)
  return (
    <>
      <button type="button" className={principal ? 'bouton principal centre' : 'bouton centre'} onClick={() => setOuverte(true)}>
        <strong>Valider le cycle</strong>
      </button>
      <Confirmation
        ouverte={ouverte}
        titre="Valider le cycle ?"
        texte="Tes séances apparaîtront chaque jour sur ton plan. Tu pourras encore modifier le cycle."
        libelleAction="Valider le cycle"
        onRester={() => setOuverte(false)}
        onAction={() => { setOuverte(false); onChangerCycle({ ...cycle, etat: 'valide' }) }}
      />
    </>
  )
}
