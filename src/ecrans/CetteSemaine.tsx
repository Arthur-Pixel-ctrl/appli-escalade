import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { nomDuJour } from './plan/avertissementsPlan.ts'
import { semaineDuJour } from './plan/Plan.outils.ts'
import { ETIQUETTES_STATUT, seancesDeLaSemaine } from './plan/seances.outils.ts'
import '../styles/seance-du-jour.css'

/** Les séances de la semaine en cours, une ligne-bouton chacune : les couleurs de la frise y trouvent leur nom. */
export function CetteSemaine({ cycle, phases, seances, realisees, aujourdhui, onSeance }: {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  onSeance: (seance: SeancePlanifiee) => void
}) {
  // Hors des dates du cycle, il n'y a pas de « cette semaine ».
  const position = semaineDuJour(cycle, aujourdhui)
  if (!position) return null
  const lignes = seancesDeLaSemaine(position.numero, phases, seances, realisees, aujourdhui)
  const faites = lignes.filter((l) => l.statut === 'faite').length

  return (
    <section className="cette-semaine" aria-labelledby="titre-cette-semaine">
      <div className="cette-semaine-tete">
        <h2 className="sous-titre" id="titre-cette-semaine">Cette semaine</h2>
        {lignes.length > 0 && <p className="donnee">{faites} {faites > 1 ? 'faites' : 'faite'} sur {lignes.length}</p>}
      </div>
      {lignes.length === 0 ? <p className="texte-2">Aucune séance cette semaine.</p> : (
        <ul>
          {lignes.map(({ seance, statut }) => {
            const duJour = seance.date === aujourdhui
            return (
              <li key={seance.id}>
                <button type="button" className={`ligne-semaine${duJour ? ' du-jour' : ''}`} aria-current={duJour ? 'date' : undefined} onClick={() => onSeance(seance)}>
                  <span className="ligne-semaine-jour">{nomDuJour(seance.date).slice(0, 3)}. {Number(seance.date.slice(8, 10))}</span>
                  <PastilleSeance qualite={seance.qualite} statut={statut} />
                  <span className="ligne-semaine-nom">{seance.solo.nom}</span>
                  <span className="ligne-semaine-statut">{ETIQUETTES_STATUT[statut]}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
