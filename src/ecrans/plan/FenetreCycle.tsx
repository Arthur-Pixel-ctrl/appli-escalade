import { useState } from 'react'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Repli } from '../../composants/Repli.tsx'
import type { Cycle, DateISO, NiveauDetail, ObjectifSpecifique, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import type { Guidage } from '../../donnees/niveaux.ts'
import { ajouterJours, debutPhase, finCycle } from '../../donnees/plan.ts'
import type { PrerequisNonRenseigne } from '../../regles/index.ts'
import { phraseProfilIncomplet } from './avertissementsPlan.ts'
import { ChangerNiveau } from './ChangerNiveau.tsx'
import { objectifsDuCycle } from './ChoisirObjectifs.tsx'
import { ETIQUETTES_ACCENT, dateCourte, dateLongue, seancesAvecNiveauPropre, semaineDuJour } from './Plan.outils.ts'
import {
  DebutDuCycle, GuidageDuCycle, MesCyclesReglage, NomDuCycle, ObjectifDuCycle, ObjectifsDuCycle, OrganisationDuCycle, SeancesParSemaine,
} from './ReglagesCycle.tsx'
import '../../styles/plan-fenetres.css'

// La fenêtre du cycle : d'un coup d'œil où l'on en est, les 3 phases, puis tous les réglages.
export function FenetreCycle({ cycle, phases, seances, objectifs, aujourdhui, nombreDeCycles, champsNonRenseignes, onFermer, onChangerCycle, onNiveau, onPhaseOuverte, onObjectifs, onMesCycles, onNouveauCycle, onOuvrirProfil }: {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
  aujourdhui: DateISO
  nombreDeCycles: number
  champsNonRenseignes: readonly PrerequisNonRenseigne[]
  onFermer: () => void
  onChangerCycle: (cycle: Cycle) => void
  /** Change le niveau du cycle ; `effacer` remet aussi les séances au niveau du cycle. */
  onNiveau: (niveau: NiveauDetail, effacer: boolean) => void
  onPhaseOuverte: (ordre: 1 | 2 | 3) => void
  onObjectifs: () => void
  onMesCycles: () => void
  onNouveauCycle: () => void
  onOuvrirProfil?: () => void
}) {
  const [validation, setValidation] = useState(false)
  const [niveauDemande, setNiveauDemande] = useState<NiveauDetail | null>(null)
  const position = semaineDuJour(cycle, aujourdhui)
  const guidage: Guidage = (cycle.niveauDetail ?? 'detaille') === 'detaille' ? 'detaille' : 'grandes_lignes'

  // Échap et le retour du système ne font pas sortir du champ : on le quitte d'abord, pour que la saisie s'enregistre.
  const fermer = () => {
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
    onFermer()
  }

  return (
    <>
      <Feuille cote titre={cycle.nom} onFermer={fermer}>
        <div className="fenetre-plan pile-large">
          <div className="pile">
            <p className="donnee">{dateLongue(cycle.debut)} → {dateLongue(finCycle(cycle))}</p>
            <p>
              {position ? `Semaine ${position.numero} sur ${cycle.nbSemaines}` : aujourdhui < cycle.debut ? 'Pas encore commencé' : 'Cycle fini'}
              {cycle.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}
            </p>
          </div>

          {cycle.etat === 'brouillon' && (
            <button type="button" className="bouton principal centre" onClick={() => setValidation(true)}><strong>Valider le cycle</strong></button>
          )}

          <ul className="lignes">
            {phases.map((phase) => {
              const debut = debutPhase(cycle, phase)
              const fin = ajouterJours(debut, 27)
              const nb = seances.filter((s) => s.phaseId === phase.id).length
              const enCours = debut <= aujourdhui && aujourdhui <= fin
              return (
                <li key={phase.id}>
                  <button type="button" className="ligne-bouton" aria-current={enCours ? 'date' : undefined} onClick={() => onPhaseOuverte(phase.ordre)}>
                    <span className="ligne-texte">
                      <strong>Phase {phase.ordre} · {phase.accent ? ETIQUETTES_ACCENT[phase.accent] : 'accent à choisir'}</strong>
                      <small>
                        {dateCourte(debut)} → {dateCourte(fin)} · {nb === 0 ? 'aucune séance' : `${nb} séance${nb > 1 ? 's' : ''}`}
                        {enCours ? ' · en cours' : fin < aujourdhui ? ' · faite' : ''}
                      </small>
                    </span>
                    <Icone nom="suivant" taille={20} />
                  </button>
                </li>
              )
            })}
          </ul>

          {champsNonRenseignes.length > 0 && (
            <Repli titre="À savoir" niveau={3} pliablePartout>
              <div className="pile">
                <p>{phraseProfilIncomplet(champsNonRenseignes)} Ce qui n’est pas renseigné compte comme non rempli, par prudence.</p>
                {onOuvrirProfil && <button type="button" className="bouton-texte bouton-aligne" onClick={onOuvrirProfil}>Compléter mon profil</button>}
              </div>
            </Repli>
          )}

          <section className="pile-large" aria-label="Réglages du cycle">
            <h3 className="surtitre">Réglages</h3>
            <NomDuCycle key={cycle.nom} nom={cycle.nom} onChanger={(nom) => onChangerCycle({ ...cycle, nom })} />
            {/* Des séances posées : les dates, lues en tête, ne se changent plus. */}
            {seances.length === 0
              ? <DebutDuCycle key={cycle.id} cycle={cycle} verrouille={false} onChanger={(debut) => onChangerCycle({ ...cycle, debut })} />
              : <p className="texte-3">Des séances sont déjà posées : pour décaler le cycle, crée-en un nouveau.</p>}
            <SeancesParSemaine cycle={cycle} onCycle={onChangerCycle} />
            <OrganisationDuCycle cycle={cycle} onCycle={onChangerCycle} />
            <GuidageDuCycle guidage={guidage} onDemander={setNiveauDemande} />
            <ObjectifDuCycle key={cycle.id} cycle={cycle} onChanger={(objectif) => onChangerCycle({ ...cycle, objectif })} />
            <ObjectifsDuCycle objectifs={objectifsDuCycle(objectifs)} onChoisir={onObjectifs} />
            {nombreDeCycles > 0 && <MesCyclesReglage nombre={nombreDeCycles} onVoir={onMesCycles} />}
            <button type="button" id="plan-nouveau-cycle" className="bouton-second" onClick={onNouveauCycle}>Nouveau cycle</button>
          </section>
        </div>
      </Feuille>

      <Confirmation
        ouverte={validation}
        titre="Valider le cycle ?"
        texte="Tes séances apparaîtront chaque jour sur ton plan. Tu pourras encore modifier le cycle."
        libelleAction="Valider le cycle"
        onRester={() => setValidation(false)}
        onAction={() => { setValidation(false); onChangerCycle({ ...cycle, etat: 'valide' }) }}
      />

      {niveauDemande && (
        <ChangerNiveau
          niveau={niveauDemande}
          nbAvecNiveauPropre={seancesAvecNiveauPropre(seances, niveauDemande)}
          onRester={() => setNiveauDemande(null)}
          onChanger={(effacer) => { onNiveau(niveauDemande, effacer); setNiveauDemande(null) }}
        />
      )}
    </>
  )
}
