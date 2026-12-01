import { useEffect } from 'react'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import type { Cycle, DateISO, NiveauDetail, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { dureeVersionSolo } from '../../donnees/niveaux.ts'
import type { StatutSeance } from '../../donnees/plan.ts'
import type { FicheVerif } from '../../regles/index.ts'
import { formaterDuree, libelleDurete, majuscule } from '../Aujourdhui.outils.ts'
import { arretsEnPremier, decalerAuLendemain, nomDuJour, type AvertissementsDuPlan, type EntreeAvertissement } from '../bureau/avertissementsPlan.ts'
import { dateCourte } from '../bureau/Plan.outils.ts'
import { contenuDeLaSeance, ETIQUETTES_STATUT, PHRASES_STATUT_SEMAINE } from '../bureau/TableauDeBord.outils.ts'
import { ContenuFiche } from '../ElementsTelephone.tsx'
import type { DemandeLancement } from '../lancement.ts'
import { ActionsSeance, type RetourSeance } from './ActionsSeance.tsx'

// Page de séance du plan (U-03), sous 1 024 px (organisation-par-usage.md § 7.7). Sur large, la fiche de la semaine
// montre les mêmes actions : la page n'y existe pas (RU-07, exception c). Pas encore « Modifier la séance » (PIV-12).
export function PageSeance({
  seance, statut, cycle, phases, numeroSemaine, niveau, fiches, avertissements, aujourdhui, habituel, compteLie, realiseeId, retour,
  onRetour, onLancer, onRevoirDebrief, onRenseigner, onDeplacer, onSauter, onAnnulerSaut, onDecaler, onGarder,
}: {
  seance: SeancePlanifiee
  statut: StatutSeance
  cycle: Cycle
  phases: PhaseCycle[]
  numeroSemaine: number
  niveau: NiveauDetail
  fiches: Record<string, FicheVerif>
  avertissements: AvertissementsDuPlan
  aujourdhui: DateISO
  habituel: 'solo' | 'groupe'
  compteLie: boolean
  realiseeId?: string
  retour: RetourSeance | null
  onRetour: () => void
  onLancer: (demande: DemandeLancement) => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: () => void
  onDeplacer: (jour: DateISO) => void
  onSauter: () => void
  onAnnulerSaut: () => void
  /** « Décaler au lendemain » (W-01) : `Plan` écrit ; `false` si le lendemain sort du cycle. */
  onDecaler: () => boolean
  onGarder: (cle: string, garder: boolean) => void
}) {
  // La page remplace la liste dans la même zone défilante : on repart du haut, sinon l'en-tête reste hors de vue.
  useEffect(() => { document.querySelector('.zone-contenu')?.scrollTo(0, 0) }, [])

  const contenu = contenuDeLaSeance(seance, cycle, fiches)
  const duree = dureeVersionSolo(seance.solo)
  const marque = statut === 'faite' || statut === 'sautee' || statut === 'manquee' ? statut : null

  // Les mêmes avertissements que la fiche de la semaine : ceux que le moteur vise sur cette séance, puis ceux d'une
  // voisine qui la citent (W-01). Un signal d'arrêt passe devant et ne se replie jamais (RU-04).
  const vus = new Set<string>()
  const entrees = arretsEnPremier([...(avertissements.parSeance.get(seance.id) ?? []), ...(avertissements.lieesParSeance.get(seance.id) ?? [])])
    .filter((e) => (vus.has(e.cle) ? false : (vus.add(e.cle), true)))
  const actions: AvertissementsFiche = {
    propres: [], liees: [],
    peutDecaler: (e: EntreeAvertissement) => e.avertissement.code === 'W-01' && e.seanceId === seance.id && decalerAuLendemain(seance, cycle, phases) !== null,
    onDecaler: () => { onDecaler() },
    onGarder: (e) => onGarder(e.cle, true),
    onRouvrir: (e) => onGarder(e.cle, false),
  }

  const objectifs = seance.groupe?.objectifs ?? []
  return (
    <>
      <EnTetePage
        origine={`Semaine ${numeroSemaine}`}
        onRetour={onRetour}
        mention={`${majuscule(nomDuJour(seance.date))} ${dateCourte(seance.date)} · ${ETIQUETTES_STATUT[statut]}`}
        titre={seance.solo.nom}
      />

      {marque && (
        // Le statut est déjà dit dans la mention de l'en-tête ; ici, sa phrase (jamais repliée, RU-04).
        <p className="texte-2">{PHRASES_STATUT_SEMAINE[marque]}</p>
      )}

      {entrees.length > 0 && (
        <div className="pile">
          {entrees.map((e) => <AvertissementDuMoteur key={e.cle} entree={e} actions={actions} />)}
        </div>
      )}

      <article className="fiche" aria-label="Version seul">
        <span className="vis g" aria-hidden="true" />
        <span className="vis d" aria-hidden="true" />
        <div className="fiche-tete">
          <span className="etiquette">{libelleDurete(seance.solo.durete)}</span>
          {duree > 0 && <span className="donnee">{formaterDuree(duree)}</span>}
        </div>
        <ContenuFiche contenu={contenu} limite={4} />
      </article>

      <ActionsSeance
        seance={seance} statut={statut} habituel={habituel} niveau={niveau} aujourdhui={aujourdhui} compteLie={compteLie} principal
        {...(realiseeId !== undefined ? { realiseeId } : {})}
        retour={retour}
        onLancer={onLancer} onRevoirDebrief={onRevoirDebrief} onRenseigner={onRenseigner}
        onDeplacer={onDeplacer} onSauter={onSauter} onAnnulerSaut={onAnnulerSaut}
      />

      {seance.groupe && (
        <Repli titre="Version en groupe" resume={`${objectifs.length} objectif${objectifs.length > 1 ? 's' : ''}`}>
          <ul className="liste-simple">
            {objectifs.map((o) => <li key={o.libelle}>{o.libelle}</li>)}
          </ul>
        </Repli>
      )}
    </>
  )
}
