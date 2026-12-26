import { EnTetePage } from '../../composants/EnTetePage.tsx'
import '../../styles/plan.css'

export type CheminDePreparation = 'entraineur' | 'sur_mesure'

// Écran U-04 : comment préparer un cycle. Même contenu à toutes les largeurs (OU § 7.1).
// On y vient par « Préparer mon cycle » ou « Nouveau cycle » ; « ← Plan » ramène à la page Plan.
// Troisième fiche, « Importer un plan », en phase 5 (organisation-par-usage.md § 12) : rien avant, même désactivé.
export function CommentPreparer({ onRetour, onChoisir, onExercices }: {
  onRetour: () => void
  onChoisir: (chemin: CheminDePreparation) => void
  onExercices: () => void
}) {
  return (
    <main className="ecran preparer">
      <EnTetePage origine="Plan" onRetour={onRetour} titre="Ton cycle de 12 semaines" />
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
