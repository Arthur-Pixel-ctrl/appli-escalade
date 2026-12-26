import { FAMILLES, type FamilleSeance } from '../../composants/couleursSeance.ts'
import { Feuille } from '../../composants/Feuille.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import type { PlanDeCycle } from './frise.outils.ts'

// La légende sous la frise : une couleur par type de séance. Toucher une famille la montre seule ; retoucher montre tout.
// Seules les familles présentes dans les cycles montrés y sont : rien à lire de trop (H18).
export function LegendeSeances({ plans, famille, onFamille }: {
  plans: PlanDeCycle[]; famille: FamilleSeance | null; onFamille: (famille: FamilleSeance | null) => void
}) {
  const presentes = new Set(plans.flatMap((p) => p.seances.map((s) => s.qualite)))
  const familles = FAMILLES.filter((f) => f.qualites.some((q) => presentes.has(q)))
  if (familles.length === 0) return null
  return (
    <div className="frise-legende" role="group" aria-label="Montrer un type de séance">
      {familles.map((f) => (
        <button key={f.id} type="button" aria-pressed={famille === f.id} onClick={() => onFamille(famille === f.id ? null : f.id)}>
          <PastilleFamille famille={f.id} />{f.nom}
        </button>
      ))}
    </div>
  )
}

export function PastilleFamille({ famille }: { famille: FamilleSeance }) {
  if (famille === 'endurance') {
    return <span className="legende-nuances"><PastilleSeance qualite="resistance" /><PastilleSeance qualite="endurance" /></span>
  }
  return <PastilleSeance qualite={FAMILLES.find((f) => f.id === famille)!.qualites[0]} />
}

/** Dite sous la frise jusqu’à la première fenêtre ouverte, puis en tête de « Légende ». */
export const PHRASE_TOUCHER_LA_FRISE = 'Touche un jour, une semaine ou une phase pour l’ouvrir.'

// « Légende » : comment lire une case, et ce qu'on peut toucher. Une feuille, ouverte à la demande.
export function LireLeCalendrier({ onFermer }: { onFermer: () => void }) {
  return (
    <Feuille titre="Légende" onFermer={onFermer}>
      <p>{PHRASE_TOUCHER_LA_FRISE}</p>
      <ul className="legende-plan">
        <li><PastilleSeance qualite="technique" statut="faite" /><span><strong>Pleine</strong> : séance faite.</span></li>
        <li><PastilleSeance qualite="technique" statut="a_venir" /><span><strong>Claire</strong> : séance à venir.</span></li>
        <li><PastilleSeance qualite="technique" statut="manquee" /><span><strong>Contour</strong> : pas faite ou sautée. Rien à rattraper.</span></li>
        <li><PastilleSeance qualite="technique" statut="remplacee" /><span><strong>Moitié</strong> : remplacée par une séance libre.</span></li>
        <li><span className="pastille-seance case-libre" aria-hidden="true" /><span><strong>Couleur encre</strong> : séance libre, un jour où rien n’était prévu.</span></li>
        <li><PastilleFamille famille="endurance" /><span><strong>Deux nuances</strong> : la claire pour la résistance (efforts durs, de 20 secondes à 3 minutes), la foncée pour l’endurance (efforts longs et faciles).</span></li>
        <li><span className="legende-hachures" aria-hidden="true" /><span><strong>Trait hachuré</strong> : semaine allégée.</span></li>
      </ul>
      <p className="texte-3">Une colonne est une semaine, du lundi au dimanche. Le fond change un peu d’un mois à l’autre.</p>
    </Feuille>
  )
}
