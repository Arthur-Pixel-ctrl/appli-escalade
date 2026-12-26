// « Ma progression » de l'accueil carrefour (OU § 5.1, bloc 7) : le résumé de la semaine et le chemin vers Progression.
// Sur large, les 3 dernières séances s'y ajoutent (mêmes données, aucune action en plus : RU-07, exception b).
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { SeanceRealisee } from '../donnees/modele.ts'
import type { Demande } from '../miseEnPage/navigation.ts'
import { dernieresSeances } from './accueil.outils.ts'
import { phraseRegularite, phraseResume, resumeDeLaSemaine } from './Progression.outils.ts'

const jourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })
function enJour(date: string): string {
  const [a, m, j] = date.split('-').map(Number)
  return jourCourt.format(new Date(a, m - 1, j))
}

interface Props {
  /** Vrai à partir de 1 024 px. Reçu en prop pour pouvoir le tester sans navigateur. */
  large: boolean
  realisees: SeanceRealisee[]
  aujourdhui: string
  onAller: (demande: Demande) => void
  /** Revoir le débrief d'une séance faite. */
  onOuvrirSeance: (seanceId: string) => void
}

export function BlocMaProgression({ large, realisees, aujourdhui, onAller, onOuvrirSeance }: Props) {
  const dernieres = large ? dernieresSeances(realisees, 3) : []
  // Avec ou sans plan, le même résumé : ce qui a été fait, jamais un ratio sur le prévu (H13).
  const resume = resumeDeLaSemaine(realisees, aujourdhui)
  const regularite = phraseRegularite(resume)
  return (
    <section className="accueil-bloc" aria-labelledby="titre-ma-progression">
      <h2 className="sous-titre" id="titre-ma-progression">Ma progression</h2>
      <p className="mention">{phraseResume(resume)}</p>
      {regularite && <p className="texte-3">{regularite}</p>}
      {dernieres.length > 0 && (
        <div className="pile">
          <h3 className="mention">Dernières séances</h3>
          <ul className="liste-lignes">
            {dernieres.map((r) => (
              <li key={r.id}>
                <button type="button" className="ligne haute" onClick={() => onOuvrirSeance(r.id)}>
                  <span className="avec-case">{r.qualite && <PastilleSeance qualite={r.qualite} />}{r.nom}<small>{enJour(r.date)}</small></span>
                  <span className="donnee">{r.dureeMin} min</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" className="ligne" onClick={() => onAller({ espace: 'Progression' })}><span>Voir ma progression</span></button>
    </section>
  )
}
