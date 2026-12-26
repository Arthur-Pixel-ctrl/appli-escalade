import { useState, type ReactNode } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { type AccentPhase, type Cycle, type DateISO, type NiveauDetail, type ObjectifSpecifique, type PhaseCycle, type SemainePlan, type SeancePlanifiee } from '../../donnees/modele.ts'
import type { Guidage } from '../../donnees/niveaux.ts'
import { ajouterJours, debutPhase, debutSemaine } from '../../donnees/plan.ts'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-cycle.css'
import { compter, formeDuRepere, nombreDuRepere, nonRenseignesDe, phraseCompte, phraseProfilIncomplet, type AvertissementsDuPlan, type EntreeAvertissement } from './avertissementsPlan.ts'
import { LireLeCalendrier } from './LegendePlan.tsx'
import {
  ACCENTS, ETIQUETTES_ACCENT, ETIQUETTES_TYPE_SEMAINE, REDUCTIONS_ALLEGEE, REDUCTION_PAR_DEFAUT,
  chargeRelative, dateCourte, resumePhase, resumeReglagesCycle, resumeSemaine, semaineDesArrets, semaineDuJour, semaineParDefaut, seancesAvecNiveauPropre,
} from './Plan.outils.ts'
import { ChangerNiveau } from './ChangerNiveau.tsx'
import { ChoisirObjectifs, objectifsDuCycle, type ObjectifChoisi } from './ChoisirObjectifs.tsx'
import { Reglage } from './Reglage.tsx'
import {
  DebutDuCycle, GuidageDuCycle, MesCyclesReglage, NomDuCycle, ObjectifDuCycle, ObjectifsDuCycle, OrganisationDuCycle, SeancesParSemaine,
} from './ReglagesCycle.tsx'
import { TYPES_CHOISIS, reglerSemaine } from './semainesPhase.outils.ts'

export type { ObjectifChoisi }

interface Props {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
  aujourdhui: DateISO
  onCycle: (c: Cycle) => void
  onPhase: (p: PhaseCycle) => void
  /** (UX-03) Les objectifs du cycle : les mêmes pour ses trois phases. */
  onObjectifs: (choisis: ObjectifChoisi[]) => void
  /** Change le niveau du cycle ; `effacerNiveauxPropres` remet aussi les séances au niveau du cycle. */
  onNiveau: (niveau: NiveauDetail, effacerNiveauxPropres: boolean) => void
  onNouveauCycle: () => void
  /** (M-3, O-14) « Mes cycles · n cycles » avec « Voir » dans les réglages ; sans eux, la ligne n'est pas montrée. */
  nombreDeCycles?: number
  onMesCycles?: () => void
  /** Mène à la vue Semaine (« Ouvrir la semaine N », clic sur une semaine). */
  onOuvrirSemaine: (numero: number) => void
  /** La frise et l'en-tête commun du Plan (choix « Cycle · Phase · Semaine »…), tenus par Plan.tsx. */
  selecteurVue: ReactNode
  /** La séance ouverte (panneau, sur large) ou la prochaine à faire (carte, à l'étroit), tenue par Plan.tsx. */
  seanceMontree?: ReactNode
  /** Avertissements du moteur, calculés une fois par `Plan` : ici, des repères ambre par semaine et un résumé en tête (D-18). */
  avertissements: AvertissementsDuPlan
  /** « Je garde ce choix » (`garder`) ou « Revoir » : `Plan` met à jour `Cycle.avertissementsGardes`. */
  onGarder: (cle: string, garder: boolean) => void
  /** Ouvre la rubrique Profil ; sans lui, la ligne « profil non renseigné » n'a pas de bouton. */
  onOuvrirProfil?: () => void
}

// Écran O-03 : la structure du cycle (OU § 7.4). La frise d'abord, puis la séance du jour ; les réglages et les phases sont
// dans des replis à toutes les largeurs. Sur large, la séance ouverte est à droite : seule la disposition change.
export function VueCycle({ cycle, phases, seances, objectifs, aujourdhui, onCycle, onPhase, onObjectifs, onNiveau, onNouveauCycle, nombreDeCycles, onMesCycles, onOuvrirSemaine, selecteurVue, seanceMontree, avertissements, onGarder, onOuvrirProfil }: Props) {
  // Ici seuls les avertissements de plan et de phase s'ouvrent : pas de séance, donc pas de correction en un clic.
  const actionsPlan: AvertissementsFiche = {
    propres: [], liees: [], peutDecaler: () => false, onDecaler: () => {},
    onGarder: (e) => onGarder(e.cle, true), onRouvrir: (e) => onGarder(e.cle, false),
  }
  const large = useEcranLarge()
  const [niveauDemande, setNiveauDemande] = useState<NiveauDetail | null>(null)
  const [validation, setValidation] = useState(false)
  const [legende, setLegende] = useState(false)
  const [objectifsOuverts, setObjectifsOuverts] = useState(false)

  const position = semaineDuJour(cycle, aujourdhui)
  const minutesMax = Math.max(0, ...phases.flatMap((p) => p.semaines.map((s) => resumeSemaine(seances, p.id, s.numero).minutes)))
  const aDesSeances = seances.length > 0

  // (H21) Le niveau du cycle ne dit plus que comment ses séances sont guidées : pas à pas, ou en bref (simple compris).
  const guidageCycle: Guidage = (cycle.niveauDetail ?? 'detaille') === 'detaille' ? 'detaille' : 'grandes_lignes'
  // (UX-03, 13/12) Les objectifs sont ceux du cycle : enregistrés sur chaque phase (le moteur les lit par phase),
  // ils se lisent ici une seule fois.
  const objectifsCycle = objectifsDuCycle(objectifs)
  const reglageObjectifs = <ObjectifsDuCycle objectifs={objectifsCycle} onChoisir={() => setObjectifsOuverts(true)} />
  const reglageMesCycles = nombreDeCycles !== undefined && onMesCycles && nombreDeCycles > 0
    ? <MesCyclesReglage nombre={nombreDeCycles} onVoir={onMesCycles} />
    : null

  // Les deux réglages à boutons, les mêmes dans l'en-tête large et dans le repli étroit.
  const reglageSeances = <SeancesParSemaine cycle={cycle} onCycle={onCycle} />
  const reglageNiveau = <GuidageDuCycle guidage={guidageCycle} onDemander={setNiveauDemande} />
  const reglageOrganisation = <OrganisationDuCycle cycle={cycle} onCycle={onCycle} />
  const phasesAffichees = phases.map((phase) => {
    const colonne = (
      <ColonnePhase
        key={phase.id}
        cycle={cycle}
        phase={phase}
        seances={seances}
        minutesMax={minutesMax}
        numeroEnCours={position?.numero ?? null}
        avertissements={avertissements}
        actionsAvertissements={actionsPlan}
        onPhase={onPhase}
        onOuvrirSemaine={onOuvrirSemaine}
      />
    )
    // Une ligne par phase, fermée : la frise montre déjà où on en est. Le compte des signaux et avertissements de la phase se lit sur la ligne fermée (RU-05) : un arrêt n'est jamais caché.
    const entreesPhase = avertissements.parPhase.get(phase.ordre) ?? []
    const compteDeLaPhase = nombreDuRepere(entreesPhase) > 0 ? phraseCompte(compter(entreesPhase)) : undefined
    return (
      // La classe met le compte en brique quand la phase porte un signal d'arrêt (le texte le dit aussi : pas seulement la couleur).
      <div key={phase.id} className={formeDuRepere(entreesPhase) === 'arret' ? 'phase-avec-arret' : undefined}>
        <Repli titre={resumePhase(cycle, phase, seances, aujourdhui)} resume={compteDeLaPhase} pliablePartout>
          {colonne}
        </Repli>
      </div>
    )
  })

  return (
    <div className="plan-vue vue-cycle">
      <header className="plan-entete-compacte">
        <h1 className="titre moyen" tabIndex={-1}>
          {position ? <>Semaine {position.numero} <span className="semaine-sur">sur {cycle.nbSemaines}</span></> : cycle.nom}
          {/* « Brouillon » reste en tête, jamais dans un repli (RU-04). */}
          {cycle.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}
        </h1>
        <button type="button" className="bouton-discret" aria-haspopup="dialog" onClick={() => setLegende(true)}>Légende</button>
      </header>

      <div className="plan-selecteur pile">{selecteurVue}</div>

      <div className="plan-frise-colonnes">
        <div className="plan-frise-suite">
          {!large && seanceMontree}
          {cycle.etat === 'brouillon' && (
            <button type="button" className="bouton principal centre" onClick={() => setValidation(true)}><strong>Valider le cycle</strong></button>
          )}

          <ResumeAvertissements entrees={avertissements.entrees} duPlan={avertissements.duPlan} parSemaine={avertissements.parSemaine}
            depuis={semaineParDefaut(cycle, aujourdhui)} actions={actionsPlan} onOuvrirSemaine={onOuvrirSemaine} onOuvrirProfil={onOuvrirProfil} />

          <div>
            <Repli titre="Réglages du cycle" resume={resumeReglagesCycle(cycle)} pliablePartout>
              <div className="pile-large">
                <NomDuCycle key={cycle.nom} nom={cycle.nom} onChanger={(nom) => onCycle({ ...cycle, nom })} />
                <DebutDuCycle key={cycle.id} cycle={cycle} verrouille={aDesSeances} onChanger={(debut) => onCycle({ ...cycle, debut })} />
                {reglageSeances}
                {reglageOrganisation}
                {reglageNiveau}
                <ObjectifDuCycle cycle={cycle} onChanger={(objectif) => onCycle({ ...cycle, objectif })} />
                {reglageObjectifs}
                {reglageMesCycles}
                <button type="button" id="plan-nouveau-cycle" className="bouton-second" onClick={onNouveauCycle}>Nouveau cycle</button>
              </div>
            </Repli>
            {phasesAffichees}
          </div>
        </div>
        {large && seanceMontree}
      </div>

      {legende && <LireLeCalendrier onFermer={() => setLegende(false)} />}

      <Confirmation
        ouverte={validation}
        titre="Valider le cycle ?"
        texte="Tes séances apparaîtront chaque jour dans Aujourd’hui. Tu pourras encore modifier le cycle."
        libelleAction="Valider le cycle"
        onRester={() => setValidation(false)}
        onAction={() => { setValidation(false); onCycle({ ...cycle, etat: 'valide' }) }}
      />

      {niveauDemande && (
        <ChangerNiveau
          niveau={niveauDemande}
          nbAvecNiveauPropre={seancesAvecNiveauPropre(seances, niveauDemande)}
          onRester={() => setNiveauDemande(null)}
          onChanger={(effacer) => { onNiveau(niveauDemande, effacer); setNiveauDemande(null) }}
        />
      )}

      {objectifsOuverts && (
        <ChoisirObjectifs
          accents={phases.map((p) => p.accent)}
          actuels={objectifsCycle}
          onGarder={(choisis) => { onObjectifs(choisis); setObjectifsOuverts(false) }}
          onAnnuler={() => setObjectifsOuverts(false)}
        />
      )}
    </div>
  )
}

// ——— Colonne d'une phase ———

function ColonnePhase({ cycle, phase, seances, minutesMax, numeroEnCours, avertissements, actionsAvertissements, onPhase, onOuvrirSemaine }: {
  cycle: Cycle
  phase: PhaseCycle
  seances: SeancePlanifiee[]
  minutesMax: number
  numeroEnCours: number | null
  avertissements: AvertissementsDuPlan
  actionsAvertissements: AvertissementsFiche
  onPhase: (p: PhaseCycle) => void
  onOuvrirSemaine: (numero: number) => void
}) {
  const [reglerSemaines, setReglerSemaines] = useState(false)
  const debut = debutPhase(cycle, phase)
  // Rattachés à la phase seule (ni semaine ni séance) : on les ouvre ici, au niveau le plus précis.
  // Les arrêts de portée phase ne sont pas répétés ici : le compte, sur la ligne du repli, les porte.
  const duNiveauPhase = (avertissements.parPhase.get(phase.ordre) ?? [])
    .filter((e) => e.semaine === null && e.seanceId === undefined && e.forme !== 'arret')

  const changerSemaine = (numero: number, modif: Partial<SemainePlan>) => onPhase(reglerSemaine(phase, numero, modif))

  return (
    <section className="pile-large phase-colonne" aria-label={`Phase ${phase.ordre}`}>
      <p className="donnee">{dateCourte(debut)} → {dateCourte(ajouterJours(debut, 27))}</p>

      {/* (UX-01) L'accent choisi se lit ; le menu n'apparaît qu'après « Changer », ou d'emblée s'il reste à choisir. */}
      <Reglage libelle="Accent" valeur={phase.accent === null ? 'Pas encore choisi' : ETIQUETTES_ACCENT[phase.accent]} ouvertAuDepart={phase.accent === null}>
        <label className="champ">Accent de la phase {phase.ordre}
          <select value={phase.accent ?? ''} onChange={(e) => onPhase({ ...phase, accent: e.target.value === '' ? null : (e.target.value as AccentPhase) })}>
            <option value="">Pas encore choisi</option>
            {ACCENTS.map((a) => <option key={a} value={a}>{ETIQUETTES_ACCENT[a]}</option>)}
          </select>
        </label>
      </Reglage>
      {phase.accent === null && <p className="annotation">Choisis l’accent de la phase</p>}


      {duNiveauPhase.length > 0 && (
        <div className="pile" aria-label={`Avertissements de la phase ${phase.ordre}`}>
          {duNiveauPhase.map((e) => <AvertissementDuMoteur key={e.cle} entree={e} actions={actionsAvertissements} />)}
        </div>
      )}

      <ol className="plan-semaines">
        {phase.semaines.map((s) => {
          const numero = (phase.ordre - 1) * 4 + s.numero
          const resume = resumeSemaine(seances, phase.id, s.numero)
          const allegee = s.type !== 'charge'
          const deLaSemaine = avertissements.parSemaine.get(numero) ?? []
          const repere = nombreDuRepere(deLaSemaine)
          return (
            <li
              key={s.numero}
              className={`semaine-ligne${allegee ? ' allegee' : ''}${repere > 0 ? ' avertie' : ''}${formeDuRepere(deLaSemaine) === 'arret' ? ' arret' : ''}${numero === numeroEnCours ? ' en-cours' : ''}`}
              aria-current={numero === numeroEnCours ? 'date' : undefined}
            >
              <div className="semaine-tete">
                <span className="mention">S{numero} · {dateCourte(debutSemaine(cycle, phase, s.numero))}</span>
                {allegee && <span className="etiquette contour">{ETIQUETTES_TYPE_SEMAINE[s.type]}</span>}
                {repere > 0 && (
                  <span className={`repere-avertissements${formeDuRepere(deLaSemaine) === 'arret' ? ' repere-arret' : ''}`} role="img" aria-label={phraseCompte(compter(deLaSemaine))}>
                    <Icone nom={formeDuRepere(deLaSemaine)} taille={16} /><span aria-hidden="true">{repere}</span>
                  </span>
                )}
              </div>
              <p className="semaine-resume">
                <span className="donnee">{resume.nb === 0 ? 'Aucune séance' : `${resume.nb} séance${resume.nb > 1 ? 's' : ''}`}</span>
                {resume.dures > 0 && <span className="etiquette">{resume.dures} dure{resume.dures > 1 ? 's' : ''}</span>}
                {resume.legeres > 0 && <span className="etiquette contour">{resume.legeres} légère{resume.legeres > 1 ? 's' : ''}</span>}
              </p>
              <div className="barre-charge" role="img" aria-label={resume.minutes === 0 ? 'Charge : aucune' : `Charge : ${resume.minutes} minutes`}>
                <span style={{ width: `${Math.round(chargeRelative(resume.minutes, minutesMax) * 100)}%` }} />
              </div>
              <button type="button" className="bouton-texte semaine-ouvrir" onClick={() => onOuvrirSemaine(numero)}>Ouvrir la semaine {numero}</button>
              {reglerSemaines && <>
              <label className="champ semaine-type">Type de semaine {numero}
                <select value={s.type} onChange={(e) => changerSemaine(s.numero, { type: e.target.value as SemainePlan['type'] })}>
                  {TYPES_CHOISIS.concat(s.type === 'transition' ? ['transition'] : []).map((t) => (
                    <option key={t} value={t}>{ETIQUETTES_TYPE_SEMAINE[t]}</option>
                  ))}
                </select>
              </label>
              {allegee && (
                <fieldset className="question">
                  <legend className="libelle">Réduction de la charge</legend>
                  <div className="choix trois">
                    {REDUCTIONS_ALLEGEE.map((r) => (
                      <button key={r} type="button" aria-pressed={(s.reductionPct ?? REDUCTION_PAR_DEFAUT) === r}
                        onClick={() => changerSemaine(s.numero, { reductionPct: r })}>{r} %</button>
                    ))}
                  </div>
                </fieldset>
              )}
              </>}
            </li>
          )
        })}
      </ol>
      {/* (UX-01) Le type de chaque semaine et la réduction de la semaine allégée sont déjà proposés : on les règle à la demande. */}
      <button type="button" className="bouton-texte bouton-aligne" aria-expanded={reglerSemaines} onClick={() => setReglerSemaines(!reglerSemaines)}>
        {reglerSemaines ? 'Fermer le réglage des semaines' : 'Régler les semaines'}
      </button>
    </section>
  )
}

// Résumé du plan en tête de la vue Cycle : les comptes, avertissements gardés compris. Le détail est dans la vue Semaine.
// (consolidation 02/12, audit phase 4 bis, I-1) Vue d'ensemble : les signaux d'arrêt sont regroupés, pas répétés (RU-04 amendée) ;
// chacun se lit en entier dans sa semaine, sur sa séance, au carrefour et dans « Avant de commencer ».
function ResumeAvertissements({ entrees, duPlan, parSemaine, depuis, actions, onOuvrirSemaine, onOuvrirProfil }: {
  entrees: EntreeAvertissement[]; duPlan: EntreeAvertissement[]; parSemaine: AvertissementsDuPlan['parSemaine']; depuis: number
  actions: AvertissementsFiche; onOuvrirSemaine: (numero: number) => void; onOuvrirProfil?: () => void
}) {
  if (entrees.length === 0) return null
  const champs = nonRenseignesDe(entrees)
  const aUnArret = formeDuRepere(entrees) === 'arret'
  const semaineAOuvrir = aUnArret ? semaineDesArrets(parSemaine, depuis) : null
  const alertes = entrees.filter((e) => e.forme !== 'information')
  const informations = entrees.length - alertes.length
  const infosDuPlan = duPlan.filter((e) => e.forme === 'information')
  return (
    <section className="pile" aria-label="Avertissements du plan">
      {alertes.length > 0 && <p className={aUnArret ? 'donnee resume-avertissements resume-arret' : 'donnee resume-avertissements'}><Icone nom={aUnArret ? 'arret' : 'avertissement'} taille={20} /> {phraseCompte(compter(alertes))}</p>}
      {semaineAOuvrir !== null && (
        <p className="texte-2">
          Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur séance.
          {' '}
          <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => onOuvrirSemaine(semaineAOuvrir)}>Ouvrir la semaine {semaineAOuvrir}</button>
        </p>
      )}
      {duPlan.filter((e) => e.forme !== 'information').map((e) => <AvertissementDuMoteur key={e.cle} entree={e} actions={actions} />)}
      {/* Une information n'alerte pas : elle se lit à la demande, avec son compte sur la ligne (RU-05). */}
      {informations > 0 && (
        <Repli titre="À savoir" resume={phraseCompte(compter(entrees.filter((e) => e.forme === 'information')))} pliablePartout>
          <div className="pile">
            {champs.length > 0 && (
              <Avertissement niveau="information" titre={phraseProfilIncomplet(champs)}>
                Ce qui n’est pas renseigné compte comme non rempli, par prudence.{onOuvrirProfil && <> <button type="button" className="bouton-texte bouton-en-ligne" onClick={onOuvrirProfil}>Compléter mon profil</button></>}
              </Avertissement>
            )}
            {infosDuPlan.map((e) => <AvertissementDuMoteur key={e.cle} entree={e} actions={actions} />)}
            {informations > infosDuPlan.length + champs.length && <p className="texte-3">Les autres informations se lisent dans leur semaine et sur leur séance.</p>}
          </div>
        </Repli>
      )}
    </section>
  )
}
