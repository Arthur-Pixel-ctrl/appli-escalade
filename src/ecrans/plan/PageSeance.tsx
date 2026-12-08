import { useEffect } from 'react'
// « Modifier la séance » et sa phrase : le CSS de la zone, après le thème (R-10).
import '../../styles/plan-editeur.css'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import type { Cycle, DateISO, NiveauDetail, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { dureeVersionSolo } from '../../donnees/niveaux.ts'
import type { StatutSeance } from '../../donnees/plan.ts'
import type { FicheVerif } from '../../regles/index.ts'
import { formaterDuree, libelleDurete, majuscule } from '../Aujourdhui.outils.ts'
import { arretsEnPremier, decalerAuLendemain, nomDuJour, type AvertissementsDuPlan, type EntreeAvertissement } from './avertissementsPlan.ts'
import { dateCourte } from './Plan.outils.ts'
import { contenuDeLaSeance, ETIQUETTES_STATUT, type MarqueStatut } from './seances.outils.ts'
import { ContenuFiche } from '../ElementsSeance.tsx'
import type { DemandeLancement } from '../lancement.ts'
import { ActionsSeance, type RetourSeance } from './ActionsSeance.tsx'

// Page de séance du plan (U-03), sous 1 024 px (organisation-par-usage.md § 7.7). Sur large, la fiche de la semaine
// montre les mêmes actions : la page n'y existe pas (RU-07, exception c). « Modifier la séance » ouvre l'éditeur en page ; sur large,
// la fiche de la semaine est déjà éditable.
export function PageSeance({
  seance, statut, marque, cycle, phases, numeroSemaine, niveau, fiches, avertissements, aujourdhui, habituel, compteLie, realiseeId, retour,
  onRetour, onLancer, onRevoirDebrief, onRenseigner, onDeplacer, onSauter, onAnnulerSaut, onModifier, onDecaler, onGarder,
}: {
  seance: SeancePlanifiee
  statut: StatutSeance
  /** Faite, sautée, pas faite ou remplacée : la phrase du statut (`marqueDeSeance`) ; `null` sinon. */
  marque: MarqueStatut | null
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
  /** « Modifier la séance » : ouvre l'éditeur de séance. */
  onModifier: () => void
  /** « Décaler au lendemain » (W-01) : `Plan` écrit ; `false` si le lendemain sort du cycle. */
  onDecaler: () => boolean
  onGarder: (cle: string, garder: boolean) => void
}) {
  // La page remplace la liste dans la même zone défilante : on repart du haut, sinon l'en-tête reste hors de vue.
  useEffect(() => { document.querySelector('.zone-contenu')?.scrollTo(0, 0) }, [])

  const contenu = contenuDeLaSeance(seance, cycle, fiches)
  const duree = dureeVersionSolo(seance.solo)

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

      {cycle.etat === 'brouillon' && (
        // Jamais caché : un brouillon se reconnaît d'un coup d'œil (RU-04, § 7.12).
        <p><span className="etiquette contour">Brouillon</span></p>
      )}

      {marque && (
        // Le statut est déjà dit dans la mention de l'en-tête ; ici, sa phrase (jamais repliée, RU-04).
        <p className="texte-2">{marque.phrase}</p>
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

      <div className="actions-page">
        <ActionsSeance
          seance={seance} statut={statut} habituel={habituel} niveau={niveau} aujourdhui={aujourdhui} compteLie={compteLie} principal brouillon={cycle.etat === 'brouillon'}
          {...(realiseeId !== undefined ? { realiseeId } : {})}
          retour={retour}
          onLancer={onLancer} onRevoirDebrief={onRevoirDebrief} onRenseigner={onRenseigner}
          onDeplacer={onDeplacer} onSauter={onSauter} onAnnulerSaut={onAnnulerSaut}
        />
        {/* Pour une séance faite, sa phrase (« La modifier ne change pas la séance enregistrée. ») est déjà en tête de page.
            Toujours second (RU-01) ; l'id sert à lui rendre le focus quand l'éditeur se ferme (RU-14). */}
        <button type="button" id="seance-modifier" className="bouton-second" onClick={onModifier}>Modifier la séance</button>
      </div>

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
