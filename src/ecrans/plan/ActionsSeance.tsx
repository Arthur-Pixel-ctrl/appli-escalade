import { useEffect, useRef, useState } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import type { DateISO, NiveauDetail, SeancePlanifiee } from '../../donnees/modele.ts'
import type { StatutSeance } from '../../donnees/plan.ts'
import { sousTitreSolo } from '../Aujourdhui.outils.ts'
import type { DemandeLancement } from '../lancement.ts'
import { actionsDeSeance, PHRASE_SEANCE_BROUILLON } from './semaine.outils.ts'

/** Ce qui est arrivé après une action : un message neutre, ou l'échec d'un enregistrement. */
export interface RetourSeance { type: 'ok' | 'echec'; texte: string }

// Les actions d'une séance du plan selon son statut (organisation-par-usage.md § 7.7), les mêmes à toutes les largeurs :
// en bas de la page de séance sous 1 024 px (`principal`), au pied de chaque fiche au-dessus (tout en boutons seconds).
// Le composant ne lit ni n'écrit rien : le Plan reçoit les demandes et les passe à sa file d'écriture (§ 7.14).
export function ActionsSeance({
  seance, statut, niveau, aujourdhui, compteLie, principal, brouillon = false, realiseeId, retour,
  onLancer, onSeanceLibre, onRevoirDebrief, onRenseigner, onDeplacer, onSauter, onAnnulerSaut,
}: {
  seance: SeancePlanifiee
  statut: StatutSeance
  niveau: NiveauDetail
  aujourdhui: DateISO
  compteLie: boolean
  /** Vrai sur la page de séance : le bouton en résine est le lancement (ou le débrief). Sinon, aucune résine (RU-01). */
  principal: boolean
  /** Séance d'un cycle en brouillon : elle se prépare, elle ne se fait pas (§ 7.12). */
  brouillon?: boolean
  realiseeId?: string
  onLancer: (demande: DemandeLancement) => void
  /** Ouvre la fenêtre « Séance libre » qui remplace cette séance du jour. */
  onSeanceLibre: () => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: () => void
  onDeplacer: () => void
  onSauter: () => void
  onAnnulerSaut: () => void
  retour?: RetourSeance | null
}) {
  const [confirmerSaut, setConfirmerSaut] = useState(false)
  const zoneRetour = useRef<HTMLParagraphElement>(null)
  const possibles = actionsDeSeance(statut, seance, aujourdhui, brouillon)

  // Après une action, le bouton touché a souvent disparu : le focus va sur le message pour ne pas perdre le clavier.
  useEffect(() => { if (retour?.type === 'ok') zoneRetour.current?.focus() }, [retour])

  // Une séance à venir se fait « maintenant » ; celle du jour se « commence ». Remplacée aujourd'hui par une séance libre,
  // la refaire en plus n'est plus l'action principale.
  const remplacee = statut === 'remplacee'
  const lancerPrincipal = principal && !remplacee
  const libelleLancer = remplacee ? 'Faire quand même la séance prévue'
    : statut === 'a_venir' ? 'Faire cette séance maintenant' : 'Commencer la séance'

  return (
    <div className="actions-seance">
      {retour?.type === 'echec' && <Avertissement niveau="avertissement" titre={retour.texte} />}
      {retour?.type === 'ok' && (
        <p className="texte-2" role="status" tabIndex={-1} ref={zoneRetour}>
          {retour.texte}{compteLie ? ' Ce changement sera aussi visible sur tes autres appareils.' : ''}
        </p>
      )}

      {brouillon && <p className="texte-3">{PHRASE_SEANCE_BROUILLON}</p>}

      {possibles.lancer && (
        <div className="actions-seance-lancer">
          <button
            type="button"
            className={lancerPrincipal ? 'bouton principal centre' : 'bouton-second'}
            onClick={() => onLancer({ type: 'plan', seance, mode: 'solo' })}
          >
            {lancerPrincipal ? <><strong>{libelleLancer}</strong><span>{sousTitreSolo(niveau, seance)}</span></> : libelleLancer}
          </button>
          {statut === 'aujourdhui' && <button type="button" className="bouton-second" onClick={onSeanceLibre}>Remplacer par une séance libre</button>}
        </div>
      )}

      {possibles.revoirDebrief && realiseeId !== undefined && (
        <button type="button" className={principal ? 'bouton principal centre' : 'bouton-second'} onClick={() => onRevoirDebrief(realiseeId)}>
          {principal ? <strong>Revoir le débrief</strong> : 'Revoir le débrief'}
        </button>
      )}

      {(possibles.deplacer || possibles.sauter || possibles.annulerSaut) && (
        <div className="actions-seance-ajuster">
          {possibles.deplacer && <button type="button" className="bouton-second" onClick={onDeplacer}>Déplacer</button>}
          {possibles.sauter && <button type="button" className="bouton-second" onClick={() => setConfirmerSaut(true)}>Sauter cette séance</button>}
          {possibles.annulerSaut && <button type="button" className="bouton-second" onClick={onAnnulerSaut}>Annuler le saut</button>}
        </div>
      )}

      {possibles.renseigner && (
        <button type="button" className="bouton-second" onClick={onRenseigner}>Je l’ai faite : la renseigner</button>
      )}

      {possibles.sauter && (
        <Confirmation
          ouverte={confirmerSaut}
          titre="Sauter cette séance ?"
          texte="Rien à rattraper : la suite du plan t’attend. Tu pourras annuler jusqu’à la fin de son jour."
          libelleAction="Sauter la séance"
          libelleRester="Garder la séance"
          onAction={() => { setConfirmerSaut(false); onSauter() }}
          onRester={() => setConfirmerSaut(false)}
        />
      )}
    </div>
  )
}
