import { Icone } from './Icone.tsx'
import type { Bords } from './useDefilement.ts'
import '../styles/temps.css'

/** « ‹ Aujourd’hui › » : se déplacer dans le temps. Rien si tout tient déjà à l'écran. */
export function FlechesTemps({ bords, onAvancer, onAujourdhui }: {
  bords: Bords
  onAvancer: (sens: -1 | 1) => void
  onAujourdhui: () => void
}) {
  if (!bords.avant && !bords.apres) return null
  return (
    <div className="fleches-temps" role="group" aria-label="Se déplacer dans le temps">
      {/* `aria-disabled` et non `disabled` : arrivé au bout, le bouton garde le focus. */}
      <button type="button" aria-label="Plus tôt" aria-disabled={!bords.avant} onClick={() => onAvancer(-1)}><Icone nom="precedent" taille={20} /></button>
      <button type="button" className="aujourdhui" onClick={onAujourdhui}>Aujourd’hui</button>
      <button type="button" aria-label="Plus tard" aria-disabled={!bords.apres} onClick={() => onAvancer(1)}><Icone nom="suivant" taille={20} /></button>
    </div>
  )
}
