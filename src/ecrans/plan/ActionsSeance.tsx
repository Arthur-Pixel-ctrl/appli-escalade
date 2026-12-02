import { useEffect, useRef, useState } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import type { DateISO, NiveauDetail, SeancePlanifiee } from '../../donnees/modele.ts'
import { joursPossibles, type StatutSeance } from '../../donnees/plan.ts'
import { peutLancerGroupe, peutLancerSolo, sousTitreGroupe, sousTitreSolo } from '../Aujourdhui.outils.ts'
import { BoutonMode } from '../ElementsSeance.tsx'
import type { DemandeLancement } from '../lancement.ts'
import { actionsDeSeance, libelleDuJour, PHRASE_SEANCE_BROUILLON } from './semaine.outils.ts'

/** Ce qui est arrivé après une action : un message neutre, ou l'échec d'un enregistrement. */
export interface RetourSeance { type: 'ok' | 'echec'; texte: string }

/**
 * Ce que la vue Semaine large donne à chaque fiche : les mêmes actions que la page de séance (RU-07),
 * pour n'importe quelle séance. `retour` dit sur quelle séance porte le message.
 */
export interface ActionsDeLaSemaine {
  habituel: 'solo' | 'groupe'
  compteLie: boolean
  retour: (RetourSeance & { seanceId: string }) | null
  onLancer: (demande: DemandeLancement) => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: (seanceId: string) => void
  onDeplacer: (seanceId: string, jour: DateISO) => void
  onSauter: (seanceId: string) => void
  onAnnulerSaut: (seanceId: string) => void
}

// Les actions d'une séance du plan selon son statut (organisation-par-usage.md § 7.7), les mêmes à toutes les largeurs :
// en bas de la page de séance sous 1 024 px (`principal`), au pied de chaque fiche au-dessus (tout en boutons seconds).
// Le composant ne lit ni n'écrit rien : le Plan reçoit les demandes et les passe à sa file d'écriture (§ 7.14).
export function ActionsSeance({
  seance, statut, habituel, niveau, aujourdhui, compteLie, principal, brouillon = false, realiseeId, retour,
  onLancer, onRevoirDebrief, onRenseigner, onDeplacer, onSauter, onAnnulerSaut,
}: {
  seance: SeancePlanifiee
  statut: StatutSeance
  habituel: 'solo' | 'groupe'
  niveau: NiveauDetail
  aujourdhui: DateISO
  compteLie: boolean
  /** Vrai sur la page de séance : le bouton en résine est le lancement (ou le débrief). Sinon, aucune résine (RU-01). */
  principal: boolean
  /** Séance d'un cycle en brouillon : elle se prépare, elle ne se fait pas (§ 7.12). */
  brouillon?: boolean
  realiseeId?: string
  onLancer: (demande: DemandeLancement) => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: () => void
  onDeplacer: (jour: DateISO) => void
  onSauter: () => void
  onAnnulerSaut: () => void
  retour?: RetourSeance | null
}) {
  const [choixDuJour, setChoixDuJour] = useState(false)
  const [confirmerSaut, setConfirmerSaut] = useState(false)
  const zoneRetour = useRef<HTMLParagraphElement>(null)
  const possibles = actionsDeSeance(statut, seance, aujourdhui, brouillon)
  const jours = joursPossibles(seance, aujourdhui)

  // Après une action, le bouton touché a souvent disparu : le focus va sur le message pour ne pas perdre le clavier.
  useEffect(() => { if (retour?.type === 'ok') zoneRetour.current?.focus() }, [retour])

  const modes = ([habituel, habituel === 'groupe' ? 'solo' : 'groupe'] as const)
    .filter((m) => (m === 'solo' ? peutLancerSolo(seance) : peutLancerGroupe(seance)))

  return (
    <div className="actions-seance">
      {retour?.type === 'echec' && <Avertissement niveau="avertissement" titre={retour.texte} />}
      {retour?.type === 'ok' && (
        <p className="texte-2" role="status" tabIndex={-1} ref={zoneRetour}>
          {retour.texte}{compteLie ? ' Ce changement sera aussi visible sur tes autres appareils.' : ''}
        </p>
      )}

      {brouillon && <p className="texte-3">{PHRASE_SEANCE_BROUILLON}</p>}

      {possibles.lancer && modes.length > 0 && (
        <div className="actions-seance-lancer">
          {modes.map((mode, i) => (
            <BoutonMode
              key={mode}
              mode={mode}
              principal={principal && i === 0}
              titre={i === 0 ? 'Faire cette séance maintenant' : mode === 'solo' ? 'La faire seul' : 'La faire en groupe'}
              sousTitre={mode === 'solo' ? `Seul : ${sousTitreSolo(niveau).toLowerCase()}` : `En groupe : ${sousTitreGroupe(seance.groupe!)}`}
              onClick={() => onLancer({ type: 'plan', seance, mode })}
            />
          ))}
        </div>
      )}

      {possibles.revoirDebrief && realiseeId !== undefined && (
        <button type="button" className={principal ? 'bouton principal centre' : 'bouton-second'} onClick={() => onRevoirDebrief(realiseeId)}>
          {principal ? <strong>Revoir le débrief</strong> : 'Revoir le débrief'}
        </button>
      )}

      {(possibles.deplacer || possibles.sauter || possibles.annulerSaut) && (
        <div className="actions-seance-ajuster">
          {possibles.deplacer && <button type="button" className="bouton-second" onClick={() => setChoixDuJour(true)}>Déplacer</button>}
          {possibles.sauter && <button type="button" className="bouton-second" onClick={() => setConfirmerSaut(true)}>Sauter cette séance</button>}
          {possibles.annulerSaut && <button type="button" className="bouton-second" onClick={onAnnulerSaut}>Annuler le saut</button>}
        </div>
      )}

      {possibles.renseigner && (
        <button type="button" className="bouton-second" onClick={onRenseigner}>Je l’ai faite : la renseigner</button>
      )}

      {choixDuJour && (
        <Feuille titre={`Déplacer « ${seance.solo.nom} » au…`} onFermer={() => setChoixDuJour(false)}>
          <div className="pile" role="group" aria-label="Jours possibles">
            {jours.map((jour) => (
              <button key={jour} type="button" className="bouton-second" onClick={() => { setChoixDuJour(false); onDeplacer(jour) }}>
                {libelleDuJour(jour)}
              </button>
            ))}
          </div>
        </Feuille>
      )}

      {possibles.sauter && (
        <Confirmation
          ouverte={confirmerSaut}
          titre="Sauter cette séance ?"
          texte="Elle ne sera pas rattrapée : on continue le plan. Tu pourras annuler jusqu’à la fin de son jour."
          libelleAction="Sauter la séance"
          libelleRester="Garder la séance"
          onAction={() => { setConfirmerSaut(false); onSauter() }}
          onRester={() => setConfirmerSaut(false)}
        />
      )}
    </div>
  )
}
