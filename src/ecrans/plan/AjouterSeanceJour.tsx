import { Feuille } from '../../composants/Feuille.tsx'

// Le « + » d'un jour : une feuille (RU-10) avec les deux façons d'ajouter une séance ce jour-là.
export function AjouterSeanceJour({ jour, onAnnuler, onSeanceType, onSeanceVide }: {
  jour: string; onAnnuler: () => void; onSeanceType: () => void; onSeanceVide: () => void
}) {
  return (
    <Feuille titre={`Ajouter une séance, ${jour}`} onFermer={onAnnuler}>
      <div className="pile">
        <button type="button" className="bouton-second" onClick={onSeanceType}>Ajouter une séance type</button>
        <button type="button" className="bouton-second" onClick={onSeanceVide}>Séance vide</button>
      </div>
    </Feuille>
  )
}
