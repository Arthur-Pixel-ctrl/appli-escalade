import { EtiquettesSeance } from '../../composants/EtiquettesSeance.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import type { DateISO, SeancePlanifiee } from '../../donnees/modele.ts'
import { niveauAffiche } from '../../donnees/niveaux.ts'
import { finCycle, remplacements, statutSeance } from '../../donnees/plan.ts'
import { toutesLesFiches } from '../../regles/index.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import type { DemandeLancement } from '../lancement.ts'
import type { RetourSeance } from './ActionsSeance.tsx'
import { ApercuSeance, SeancesVoisines } from './ApercuSeance.tsx'
import { jourEnLettres, ligneDeLaCase, seancesLibresParJour, seancesParJour, voisines, type PlanDeCycle } from './frise.outils.ts'
import { JourDeRepos } from './JourDeRepos.tsx'
import { marqueDeSeance } from './seances.outils.ts'
import type { DonneesMoteur } from './usePlan.ts'

// La fenêtre d'un jour touché sur la frise : sa séance, un repos, ou une séance libre faite ce jour-là.
// Elle ne lit ni n'écrit rien elle-même : la page Plan reçoit les demandes.
export function FenetreJour({
  date, seanceId, plans, moteur, aujourdhui, compteLie, retour,
  onFermer, onChoisir, onAjouter, onLancer, onSeanceLibre, onRevoirDebrief, onRenseigner, onDeplacer, onAnnulerSaut, onVoir,
}: {
  date: DateISO
  /** La séance montrée quand le jour en a deux ; sinon, la première qui reste à faire. */
  seanceId?: string
  plans: PlanDeCycle[]
  moteur: DonneesMoteur
  aujourdhui: DateISO
  compteLie: boolean
  retour: (RetourSeance & { seanceId: string }) | null
  onFermer: () => void
  /** ‹ › et l'autre séance du jour : la même fenêtre, un autre jour. */
  onChoisir: (date: DateISO, seanceId?: string) => void
  onAjouter: (seance: SeancePlanifiee) => void
  onLancer: (demande: DemandeLancement) => void
  onSeanceLibre: (seance: SeancePlanifiee) => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: (seanceId: string) => void
  onDeplacer: (seanceId: string) => void
  onAnnulerSaut: (seanceId: string) => void
  onVoir: (seanceId: string) => void
}) {
  const parJour = seancesParJour(plans, moteur.realisees, aujourdhui)
  const lignes = parJour.get(date) ?? []
  const ligne = lignes.find((l) => l.seance.id === seanceId) ?? ligneDeLaCase(lignes)
  const { avant, apres } = voisines(parJour, ligne ? { seanceId: ligne.seance.id } : { date })
  const fleches = (
    <SeancesVoisines {...(avant ? { avant } : {})} {...(apres ? { apres } : {})} onOuvrir={(s) => onChoisir(s.date, s.id)} />
  )
  const plan = plans.find((p) => p.cycle.id === ligne?.seance.cycleId)

  let contenu
  if (ligne && plan) {
    const { seance } = ligne
    const realisee = moteur.realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seance.id)
    const remplacante = remplacements(plan.seances, moteur.realisees, aujourdhui).get(seance.id)
    contenu = (
      <>
        <div className="apercu-tete"><EtiquettesSeance seance={seance} />{fleches}</div>
        <ApercuSeance
          key={seance.id}
          ligne={{ seance, statut: statutSeance(seance, moteur.realisees, aujourdhui, plan.seances) }}
          marque={marqueDeSeance(seance, moteur.realisees, aujourdhui, plan.seances)}
          aujourdhui={aujourdhui} brouillon={plan.cycle.etat === 'brouillon'} niveau={niveauAffiche(seance, plan.cycle)}
          compteLie={compteLie} fiches={toutesLesFiches(moteur.exercicesPerso)}
          {...(realisee ? { realiseeId: realisee.id } : {})}
          retour={retour?.seanceId === seance.id ? retour : null}
          onLancer={onLancer} onSeanceLibre={() => onSeanceLibre(seance)} onRevoirDebrief={onRevoirDebrief}
          onRenseigner={() => onRenseigner(seance.id)} onDeplacer={() => onDeplacer(seance.id)}
          onAnnulerSaut={() => onAnnulerSaut(seance.id)} onVoir={() => onVoir(seance.id)}
        />
        {remplacante && (
          <button type="button" className="bouton-second" onClick={() => onRevoirDebrief(remplacante.id)}>Revoir le débrief de la séance libre</button>
        )}
        {/* Deux séances le même jour : l'autre reste à un toucher. */}
        {lignes.filter((l) => l.seance.id !== seance.id).map((l) => (
          <button key={l.seance.id} type="button" className="bouton-second" onClick={() => onChoisir(date, l.seance.id)}>
            Aussi ce jour-là : {l.seance.solo.nom}
          </button>
        ))}
      </>
    )
  } else {
    const libre = seancesLibresParJour(plans, moteur.realisees, aujourdhui).get(date)
    const duJour = plans.find((p) => p.phases.length > 0 && p.cycle.debut <= date && date <= finCycle(p.cycle))
    contenu = (
      <>
        <div className="apercu-tete"><p className="libelle">{libre ? 'Séance libre faite' : 'Repos'}</p>{fleches}</div>
        {libre && (
          <div className="pile">
            <p className="texte-2">{libre.nom} · {libre.dureeMin} min · effort {libre.effortPercu}/10</p>
            <button type="button" className="bouton principal centre" onClick={() => onRevoirDebrief(libre.id)}><strong>Revoir le débrief</strong></button>
          </div>
        )}
        {duJour && (
          <JourDeRepos key={date} sansTitre cycle={duJour.cycle} phases={duJour.phases} date={date} aujourdhui={aujourdhui} onAjouter={onAjouter} />
        )}
      </>
    )
  }

  return <Feuille cote titre={majuscule(jourEnLettres(date))} onFermer={onFermer}>{contenu}</Feuille>
}
