import { useEffect, useRef } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { ProfilSeance } from '../../composants/ProfilSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { classeSeance } from '../../composants/couleursSeance.ts'
import type { DateISO, NiveauDetail, SeancePlanifiee } from '../../donnees/modele.ts'
import { resumeDeSeance, type FicheVerif } from '../../regles/index.ts'
import { formaterDuree, sousTitreSolo } from '../Aujourdhui.outils.ts'
import type { DemandeLancement } from '../lancement.ts'
import type { RetourSeance } from './ActionsSeance.tsx'
import { actionsDeSeance, PHRASE_SEANCE_BROUILLON } from './semaine.outils.ts'
import { ETIQUETTES_STATUT, ligneDureeExercices, type LigneJour, type MarqueStatut } from './seances.outils.ts'

// Ce que la fenêtre dit d'une case de la frise : l'essentiel de la séance et ses actions (§ 7.4). Le reste
// (exercices détaillés, guidage, modification) est derrière « Voir la séance ».
// Sous 1 024 px elle est dans une feuille ; sur large, dans un panneau à droite. Même contenu (RU-07).
export function ApercuSeance({
  ligne, marque, aujourdhui, brouillon, niveau, compteLie, fiches, realiseeId, libreId, retour,
  onLancer, onSeanceLibre, onRevoirDebrief, onRenseigner, onDeplacer, onAnnulerSaut, onVoir,
}: {
  ligne: LigneJour
  marque: MarqueStatut | null
  aujourdhui: DateISO
  brouillon: boolean
  niveau: NiveauDetail
  compteLie: boolean
  fiches: Record<string, FicheVerif>
  realiseeId?: string
  /** La séance libre qui remplace celle-ci. */
  libreId?: string
  retour: RetourSeance | null
  onLancer: (demande: DemandeLancement) => void
  onSeanceLibre: () => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: () => void
  onDeplacer: () => void
  onAnnulerSaut: () => void
  onVoir: () => void
}) {
  const { seance, statut } = ligne
  const resume = resumeDeSeance(seance, fiches)
  const possibles = actionsDeSeance(statut, seance, aujourdhui, brouillon)
  // On ne propose de la commencer ici que le jour même ; une séance à venir se lance depuis sa page.
  const aCommencer = possibles.lancer && statut !== 'a_venir'
  // Remplacée aujourd’hui : le débrief de ce qui a été fait passe devant, comme sur la fiche du jour.
  const remplaceeCeJour = statut === 'remplacee' && seance.date === aujourdhui && libreId !== undefined
  const lancer = () => onLancer({ type: 'plan', seance, mode: 'solo' })
  // Après « Déplacer », le bouton touché a disparu : le focus va sur le message.
  const zoneRetour = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (retour?.type === 'ok') zoneRetour.current?.focus() }, [retour])

  return (
    <div className={`apercu ${classeSeance(seance.qualite)}`}>
      {retour?.type === 'echec' && <Avertissement niveau="avertissement" titre={retour.texte} />}
      {retour?.type === 'ok' && (
        <p className="texte-2" role="status" tabIndex={-1} ref={zoneRetour}>
          {retour.texte}{compteLie ? ' Ce changement sera aussi visible sur tes autres appareils.' : ''}
        </p>
      )}
      <div className="pile">
        <h3 className="titre moyen">{seance.solo.nom}</h3>
        <p className="texte-2"><strong>{ETIQUETTES_STATUT[statut]}</strong> · {ligneDureeExercices(resume)}</p>
      </div>
      <ProfilSeance parties={resume.parties} compact />
      {/* La phrase d'une séance faite parle de la modifier : elle n'a de sens que sur sa page. */}
      {marque && marque.statut !== 'faite' && <p className="texte-2">{marque.phrase}</p>}

      {remplaceeCeJour ? (
        <div className="pile">
          <button type="button" className="bouton principal centre" onClick={() => onRevoirDebrief(libreId)}><strong>Revoir le débrief</strong></button>
          {aCommencer && <button type="button" className="bouton-second" onClick={lancer}>Faire quand même la séance prévue</button>}
        </div>
      ) : aCommencer && (
        <button type="button" className="bouton principal centre" onClick={lancer}>
          <strong>Commencer la séance</strong>
          <span>{sousTitreSolo(niveau, seance)}</span>
        </button>
      )}
      {brouillon && <p className="texte-3">{PHRASE_SEANCE_BROUILLON}</p>}
      <div className="apercu-actions">
        <button type="button" className="bouton-second" onClick={onVoir}>Voir la séance</button>
        {aCommencer && statut === 'aujourdhui' && <button type="button" className="bouton-second" onClick={onSeanceLibre}>Remplacer par une séance libre</button>}
        {possibles.deplacer && <button type="button" className="bouton-second" onClick={onDeplacer}>Déplacer</button>}
        {possibles.annulerSaut && <button type="button" className="bouton-second" onClick={onAnnulerSaut}>Annuler le saut</button>}
        {possibles.revoirDebrief && realiseeId !== undefined && <button type="button" className="bouton-second" onClick={() => onRevoirDebrief(realiseeId)}>Revoir le débrief</button>}
        {!remplaceeCeJour && libreId !== undefined && <button type="button" className="bouton-second" onClick={() => onRevoirDebrief(libreId)}>Revoir le débrief de la séance libre</button>}
        {possibles.renseigner && <button type="button" className="bouton-second" onClick={onRenseigner}>Je l’ai faite : la renseigner</button>}
      </div>

      {resume.parties.length > 0 && (
        <Repli titre="Au programme" resume={ligneDureeExercices(resume)} niveau={3} pliablePartout>
          <ul className="apercu-parties">
            {resume.parties.map((p, i) => (
              <li key={i}>
                <p className="mention"><span>{p.titre}</span><span>{formaterDuree(p.dureeMin)}</span></p>
                {p.exercices.map((e, j) => <p key={j}>{e.titre}{e.detail !== undefined && <span className="texte-3"> · {e.detail}</span>}</p>)}
              </li>
            ))}
          </ul>
        </Repli>
      )}
    </div>
  )
}

/** « ‹ » et « › » : la séance d'avant et celle d'après, sans revenir à la frise. */
export function SeancesVoisines({ avant, apres, onOuvrir }: { avant?: LigneJour; apres?: LigneJour; onOuvrir: (seance: SeancePlanifiee) => void }) {
  return (
    <div className="apercu-voisines">
      <button type="button" className="bouton-second precedente" aria-label="Séance précédente" disabled={!avant} onClick={() => avant && onOuvrir(avant.seance)}><Icone nom="suivant" taille={24} /></button>
      <button type="button" className="bouton-second" aria-label="Séance suivante" disabled={!apres} onClick={() => apres && onOuvrir(apres.seance)}><Icone nom="suivant" taille={24} /></button>
    </div>
  )
}
