import type { SeancePlanifiee } from '../donnees/modele.ts'
import { PastilleSeance } from './PastilleSeance.tsx'
import { nomQualite } from '../donnees/bibliotheque/filtres.ts'
import { estSeanceDeTests } from '../donnees/seanceTests.ts'

// Les deux étiquettes d'une séance : sa qualité, avec sa couleur, puis sa dureté (pleine si dure, contour si légère).
export function EtiquettesSeance({ seance }: { seance: Pick<SeancePlanifiee, 'qualite' | 'solo' | 'seanceTypeId'> }) {
  return (
    <span className="carte-etiquettes">
      <span className="etiquette contour avec-pastille"><PastilleSeance qualite={seance.qualite} />{estSeanceDeTests(seance) ? 'Tests' : nomQualite(seance.qualite)}</span>
      <span className={seance.solo.durete === 'dure' ? 'etiquette' : 'etiquette contour'}>{seance.solo.durete === 'dure' ? 'Dure' : 'Légère'}</span>
    </span>
  )
}
