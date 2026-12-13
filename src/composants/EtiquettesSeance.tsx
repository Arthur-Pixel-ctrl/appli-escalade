import type { SeancePlanifiee } from '../donnees/modele.ts'
import { nomQualite } from '../donnees/bibliotheque/filtres.ts'

// Les deux étiquettes d'une séance : sa qualité, puis sa dureté (pleine si dure, contour si légère).
export function EtiquettesSeance({ seance }: { seance: Pick<SeancePlanifiee, 'qualite' | 'solo'> }) {
  return (
    <span className="carte-etiquettes">
      <span className="etiquette">{nomQualite(seance.qualite)}</span>
      <span className={seance.solo.durete === 'dure' ? 'etiquette' : 'etiquette contour'}>{seance.solo.durete === 'dure' ? 'Dure' : 'Légère'}</span>
    </span>
  )
}
