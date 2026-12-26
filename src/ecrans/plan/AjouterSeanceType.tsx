import { Feuille } from '../../composants/Feuille.tsx'
import { ListeSeancesTypes } from './ListeSeancesTypes.tsx'
import type { ChoixSeanceType } from './VueSemaine.outils.ts'

// « Ajouter une séance type » : d'abord celles que le moteur propose, puis les autres en pointillé avec leur raison.
// Une feuille (RU-10) : celle du bas sous 600 px, une fenêtre centrée au-dessus. Même composant à toutes les largeurs.
export function AjouterSeanceType({ jour, choix, onAnnuler, onChoisir }: {
  jour: string; choix: ChoixSeanceType[]; onAnnuler: () => void; onChoisir: (c: ChoixSeanceType) => void
}) {
  return (
    <Feuille titre={`Ajouter une séance type, ${jour}`} onFermer={onAnnuler}>
      <ListeSeancesTypes choix={choix} onChoisir={onChoisir} />
    </Feuille>
  )
}
