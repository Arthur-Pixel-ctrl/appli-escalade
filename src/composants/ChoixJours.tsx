import { ORDRE_JOURS } from '../donnees/joursSeance.ts'
import type { JourSemaine } from '../donnees/profil.ts'

const majuscule = (texte: string) => texte[0].toUpperCase() + texte.slice(1)

// Les sept jours en boutons, plusieurs choix possibles (« Nouveau cycle », Profil).
// Nom court à l'écran pour tenir sur un écran étroit ; le nom complet est lu par le lecteur d'écran.
export function ChoixJours({ jours, onChange }: { jours: JourSemaine[]; onChange: (jours: JourSemaine[]) => void }) {
  return (
    <div className="choix sept">
      {ORDRE_JOURS.map((j) => (
        <button key={j} type="button" aria-pressed={jours.includes(j)} aria-label={majuscule(j)}
          onClick={() => onChange(ORDRE_JOURS.filter((x) => (x === j ? !jours.includes(j) : jours.includes(x))))}>
          {majuscule(j.slice(0, 3))}.
        </button>
      ))}
    </div>
  )
}
