import { Feuille } from '../../composants/Feuille.tsx'

// Quand la séance a un mini-bloc de groupe, on demande où poser l'exercice (§ 7.9).
export function OuAjouter({ nom, onChoisir, onFermer }: {
  nom: string
  onChoisir: (ou: 'solo' | 'minibloc') => void
  onFermer: () => void
}) {
  return (
    <Feuille titre={`Où ajouter « ${nom} » ?`} onFermer={onFermer}>
      <div className="pile" role="group" aria-label="Où l’ajouter">
        <button type="button" className="bouton-second" onClick={() => onChoisir('solo')}>Dans la version seul</button>
        <button type="button" className="bouton-second" onClick={() => onChoisir('minibloc')}>Dans le mini-bloc</button>
      </div>
    </Feuille>
  )
}
