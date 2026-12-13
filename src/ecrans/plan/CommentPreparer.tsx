import { useEffect, useRef } from 'react'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import '../../styles/plan.css'

export type CheminDePreparation = 'entraineur' | 'sur_mesure'

// Écran U-04 : comment préparer un cycle. Même contenu à toutes les largeurs (OU § 7.1).
// Sans cycle, c'est l'écran du Plan ; avec un cycle (après « Nouveau cycle »), « ← Plan » ramène à la vue qu'on quitte.
// Troisième fiche, « Importer un plan », en phase 5 (organisation-par-usage.md § 12) : rien avant, même désactivé.
export function CommentPreparer({ aUnCycle, onRetour, onChoisir, onExercices }: {
  aUnCycle: boolean
  onRetour?: () => void
  onChoisir: (chemin: CheminDePreparation) => void
  onExercices: () => void
}) {
  const titreRef = useRef<HTMLHeadingElement>(null)
  // Avec un cycle, EnTetePage porte le focus ; sans cycle, le titre est notre propre h1 : même geste (RU-14).
  useEffect(() => { if (!aUnCycle) titreRef.current?.focus({ preventScroll: true }) }, [aUnCycle])

  const titre = 'Ton cycle de 12 semaines'
  return (
    <main className="ecran preparer">
      {aUnCycle && onRetour
        ? <EnTetePage origine="Plan" onRetour={onRetour} titre={titre} />
        : <h1 ref={titreRef} className="titre moyen" tabIndex={-1}>{titre}</h1>}
      <p className="texte-2">Trois phases de 4 semaines. Choisis comment le préparer.</p>

      {/* Une seule action principale : « Avec l’entraîneur » ; « Sur mesure » est un bouton second. */}
      <div className="preparer-chemins">
        <button type="button" id="plan-avec-entraineur" className="bouton principal" onClick={() => onChoisir('entraineur')}>
          <strong>Avec l’entraîneur</strong>
          <span>L’app te propose un cycle d’après ton profil et les règles d’entraînement. Tu le retouches ensuite.</span>
        </button>
        <button type="button" className="bouton" onClick={() => onChoisir('sur_mesure')}>
          <strong>Sur mesure</strong>
          <span>Tu composes ton cycle toi-même, avec la banque d’exercices et les tiens.</span>
        </button>
      </div>

      <button type="button" id="plan-parcourir-exercices" className="bouton-discret preparer-exercices" onClick={onExercices}>Parcourir les exercices</button>
    </main>
  )
}
