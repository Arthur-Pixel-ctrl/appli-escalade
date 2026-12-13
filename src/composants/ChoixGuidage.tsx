import { ETIQUETTES_GUIDAGE, type Guidage } from '../donnees/niveaux.ts'

// Les deux façons de guider une séance (« Pendant la séance »), les mêmes sur la page de séance et dans l'éditeur.
// Choisir n'efface rien (R-9) : l'appelant n'écrit que `niveauDetail`, avec `changerNiveau`.
export function ChoixGuidage({ choisi, onChoisir, className = '' }: { choisi: Guidage; onChoisir: (g: Guidage) => void; className?: string }) {
  return (
    <fieldset className={`question ${className}`.trim()}>
      <legend className="libelle">Pendant la séance</legend>
      <div className="choix deux">
        {(['detaille', 'grandes_lignes'] as const).map((g) => (
          <button key={g} type="button" aria-pressed={choisi === g} onClick={() => onChoisir(g)}>{ETIQUETTES_GUIDAGE[g]}</button>
        ))}
      </div>
    </fieldset>
  )
}
