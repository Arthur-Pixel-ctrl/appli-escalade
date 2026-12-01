import { Feuille } from '../../composants/Feuille.tsx'
import { RailBibliotheque } from '../../composants/RailBibliotheque.tsx'
import type { ContexteFiltre, EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'

// « Ajouter un exercice » (U-05, organisation-par-usage.md § 7.9) : le contenu du rail de la vue Semaine dans une feuille.
// Une fiche dont les prérequis manquent reste ajoutable : l'avertissement vient du moteur, rien ne bloque.
// Le parent écrit dans le plan (file d'écriture du Plan) : cette feuille ne fait que choisir.
export function AjouterExercice({ entrees, contexte, remplacerNom, onChoisir, onVoirFiche, onFermer }: {
  entrees: EntreeBibliotheque[]
  contexte: ContexteFiltre
  /** Nom de l'étape qu'on remplace ; `null` pour ajouter à la fin. */
  remplacerNom: string | null
  onChoisir: (entree: EntreeBibliotheque) => void
  onVoirFiche: (id: string) => void
  onFermer: () => void
}) {
  return (
    <Feuille titre={remplacerNom === null ? 'Ajouter un exercice' : `Remplacer « ${remplacerNom} » par…`} onFermer={onFermer}>
      <RailBibliotheque dansFeuille entrees={entrees} contexte={contexte} remplacementDe={remplacerNom}
        onVoir={onVoirFiche} onAjouter={onChoisir} onAnnulerRemplacement={onFermer} />
    </Feuille>
  )
}

// Quand la séance a un mini-bloc de groupe, on demande où poser l'exercice (§ 7.9).
export function OuAjouter({ nom, onChoisir, onFermer }: {
  nom: string
  onChoisir: (ou: 'solo' | 'minibloc') => void
  onFermer: () => void
}) {
  return (
    <Feuille titre={`Où ajouter « ${nom} » ?`} onFermer={onFermer}>
      <div className="pile" role="group" aria-label="Où l’ajouter">
        <button type="button" className="bouton-second" onClick={() => onChoisir('solo')}>Dans la version seul</button>
        <button type="button" className="bouton-second" onClick={() => onChoisir('minibloc')}>Dans le mini-bloc</button>
      </div>
    </Feuille>
  )
}
