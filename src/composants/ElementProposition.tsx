import type { ElementEtat } from '../ecrans/plan/Assistant.outils.ts'
import type { Avertissement as AvertissementMoteur } from '../regles/types.ts'
import { Repli } from './Repli.tsx'

// Les conseils du moteur sur une proposition : un repli fermé et neutre. Il informe, l’élément reste gardable.
export function ASavoir({ avertissements }: { avertissements: AvertissementMoteur[] }) {
  if (avertissements.length === 0) return null
  return (
    <Repli titre="À savoir" resume={avertissements.length > 1 ? `${avertissements.length} points` : '1 point'} niveau={3} pliablePartout>
      <div className="pile">
        {avertissements.map((a, i) => (
          <p key={`${a.code}-${i}`}>{a.code} · {a.message}<br /><span className="texte-3">{a.source}</span></p>
        ))}
      </div>
    </Repli>
  )
}

// Un élément de la proposition de l’entraîneur (O-10) : ce qui change, la raison, les sources, et le tri.
// Composant sans état : tout vient des propriétés, le panneau (`Assistant.tsx`) garde le tri.
// Aucune action en résine : « Garder » est en encre pleine (R-5).
export function ElementProposition({
  element, numeros, avertissements, annulable, annulationBloquee, occupe, voirDansLePlan,
  onGarder, onModifier, onRejeter, onAnnuler, onVoir, onSurvol,
}: {
  element: ElementEtat
  /** Les numéros affichés des sources de la réponse (livres exclus). */
  numeros: number[]
  avertissements: AvertissementMoteur[]
  annulable: boolean
  /** « Annule d’abord les autres phases gardées » : le cycle créé par cet élément porte d’autres éléments. */
  annulationBloquee: boolean
  occupe: boolean
  /** Sous 1 024 px, le bouton « Voir dans le plan » remplace le survol. */
  voirDansLePlan: boolean
  onGarder: () => void
  onModifier: () => void
  onRejeter: () => void
  onAnnuler: () => void
  onVoir: () => void
  /** Survol ou focus : la case visée du plan se surligne (large seulement). */
  onSurvol: (actif: boolean) => void
}) {
  const { statut, perime } = element
  const classe = ['element-proposition', statut === 'garde' ? 'garde' : '', statut === 'rejete' ? 'rejete' : '', perime ? 'perime' : ''].filter(Boolean).join(' ')
  const etiquette = statut === 'garde' ? (element.modifie ? 'Gardé, modifié' : 'Gardé') : statut === 'rejete' ? 'Rejeté' : null

  return (
    <li
      className={classe}
      onMouseEnter={() => onSurvol(true)} onMouseLeave={() => onSurvol(false)}
      onFocus={() => onSurvol(true)} onBlur={() => onSurvol(false)}
    >
      <p className="element-resume">{element.resume}</p>
      {element.raison && <p className="texte-3">{element.raison}</p>}
      {numeros.length > 0 && <p className="texte-3">Sources : {numeros.join(', ')}</p>}

      <ASavoir avertissements={avertissements} />

      {perime && <p className="mention" role="status">Ne s’applique plus. {element.erreur ?? 'Le plan a changé depuis cette proposition.'}</p>}
      {!perime && element.erreur && <p className="message-erreur" role="alert">{element.erreur}</p>}

      {etiquette && (
        <p className="element-statut">
          <span className={`etiquette${statut === 'rejete' ? ' contour' : ''}`}>{etiquette}</span>
          {annulable && !annulationBloquee && (
            <button type="button" className="bouton-texte" disabled={occupe} onClick={onAnnuler}>Annuler</button>
          )}
          {annulable && annulationBloquee && <span className="texte-3">Annule d’abord les autres phases gardées.</span>}
        </p>
      )}

      {statut === 'en_attente' && !perime && (
        <div className="element-actions">
          <button type="button" className="bouton-second element-garder" disabled={occupe} onClick={onGarder}>Garder</button>
          <button type="button" className="bouton-second" disabled={occupe} onClick={onModifier}>Modifier</button>
          <button type="button" className="bouton-second" disabled={occupe} onClick={onRejeter}>Rejeter</button>
        </div>
      )}
      {statut === 'en_attente' && perime && (
        <div className="element-actions">
          <button type="button" className="bouton-second" disabled={occupe} onClick={onRejeter}>Rejeter</button>
        </div>
      )}
      {voirDansLePlan && statut !== 'rejete' && !perime && (
        <button type="button" className="bouton-texte element-voir" onClick={onVoir}>Voir dans le plan</button>
      )}
    </li>
  )
}
