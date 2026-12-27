// Une page qui contient une saisie non enregistrée le signale ici, pour que la barre de navigation
// demande confirmation avant de la quitter, comme le fait déjà le bouton de retour de la page (RU-09).
import { useEffect } from 'react'

let saisies = 0

/** Vrai si une page affichée contient une saisie qui serait perdue en la quittant. */
export const saisieEnCours = () => saisies > 0

/** Signale une saisie. Rend la fonction à appeler quand elle est enregistrée, abandonnée ou que la page se ferme. */
export function signalerSaisie(): () => void {
  saisies++
  let signalee = true
  return () => { if (signalee) { signalee = false; saisies-- } }
}

/** À appeler par la page : `modifiee` est vrai dès que quelque chose a été saisi. */
export function useSaisieEnCours(modifiee: boolean) {
  useEffect(() => (modifiee ? signalerSaisie() : undefined), [modifiee])
}
