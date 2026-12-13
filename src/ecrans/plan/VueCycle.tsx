import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { BandeSemaines } from '../../composants/BandeSemaines.tsx'
import { phraseNombreDeCycles } from './MesCycles.outils.ts'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { philosophieEffective, type AccentPhase, type Cycle, type DateISO, type NiveauDetail, type ObjectifSpecifique, type PhaseCycle, type SemainePlan, type SeancePlanifiee } from '../../donnees/modele.ts'
import { ETIQUETTES_GUIDAGE, type Guidage } from '../../donnees/niveaux.ts'
import {
  AIDE_CHANGER_PHILOSOPHIE, ETIQUETTES_PHILOSOPHIE, EXEMPLES_PHILOSOPHIE, PHILOSOPHIES,
} from '../philosophieChoix.ts'
import { ajouterJours, debutPhase, debutSemaine, finCycle } from '../../donnees/plan.ts'
import { estProposeSeulementALaMain, objectifsPourAccents } from '../../donnees/objectifsSpecifiques.ts'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-cycle.css'
import { compter, formeDuRepere, nombreDuRepere, nonRenseignesDe, phraseCompte, phraseProfilIncomplet, type AvertissementsDuPlan, type EntreeAvertissement } from './avertissementsPlan.ts'
import {
  ACCENTS, ETIQUETTES_ACCENT, ETIQUETTES_TYPE_SEMAINE, NB_OBJECTIFS_MAX, REDUCTIONS_ALLEGEE, REDUCTION_PAR_DEFAUT,
  chargeRelative, dateCourte, dateLongue, estUnLundi, resumePhase, resumeReglagesCycle, resumeSemaine, semaineDesArrets, semaineDuJour, semainesAPlat, seancesAvecNiveauPropre,
} from './Plan.outils.ts'

/** Un objectif tel que la fenêtre O-09 le rend : du catalogue (`modeleId`) ou écrit à la main. */
export interface ObjectifChoisi { modeleId?: string; libelle: string }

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
  /** L'en-tête commun du Plan (autre cycle, choix « Cycle · Phase · Semaine », « Exercices »), tenu par Plan.tsx. */
  selecteurVue: ReactNode
  /** Avertissements du moteur, calculés une fois par `Plan` : ici, des repères ambre par semaine et un résumé en tête (D-18). */
  avertissements: AvertissementsDuPlan
  /** « Je garde ce choix » (`garder`) ou « Revoir » : `Plan` met à jour `Cycle.avertissementsGardes`. */
  onGarder: (cle: string, garder: boolean) => void
  /** Ouvre la rubrique Profil ; sans lui, la ligne « profil non renseigné » n'a pas de bouton. */
  onOuvrirProfil?: () => void
}

const TYPES_CHOISIS: SemainePlan['type'][] = ['charge', 'allegee', 'affutage']

// Écran O-03 : la structure du cycle. Sur large, trois colonnes de phases ; sous 1 024 px (OU § 7.4), l'essentiel d'abord,
// les réglages et les phases dans des replis. Mêmes données, mêmes mots, mêmes fonctions : seule la disposition change.
export function VueCycle({ cycle, phases, seances, objectifs, aujourdhui, onCycle, onPhase, onObjectifs, onNiveau, onNouveauCycle, nombreDeCycles, onMesCycles, onOuvrirSemaine, selecteurVue, avertissements, onGarder, onOuvrirProfil }: Props) {
  // Ici seuls les avertissements de plan et de phase s'ouvrent : pas de séance, donc pas de correction en un clic.
  const actionsPlan: AvertissementsFiche = {
    propres: [], liees: [], peutDecaler: () => false, onDecaler: () => {},
    onGarder: (e) => onGarder(e.cle, true), onRouvrir: (e) => onGarder(e.cle, false),
  }
  const large = useEcranLarge()
  const [niveauDemande, setNiveauDemande] = useState<NiveauDetail | null>(null)
  const [validation, setValidation] = useState(false)
  const [objectifsOuverts, setObjectifsOuverts] = useState(false)
  const lignes = useRef(new Map<number, HTMLElement>())
  const enregistrerLigne = useCallback((numero: number, el: HTMLElement | null) => {
    if (el) lignes.current.set(numero, el); else lignes.current.delete(numero)
  }, [])

  const position = semaineDuJour(cycle, aujourdhui)
  const plat = semainesAPlat(phases)
  const minutesMax = Math.max(0, ...phases.flatMap((p) => p.semaines.map((s) => resumeSemaine(seances, p.id, s.numero).minutes)))
  const aDesSeances = seances.length > 0
  const numeroAOuvrir = position?.numero ?? (aujourdhui > finCycle(cycle) ? cycle.nbSemaines : 1)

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
  const valider = cycle.etat === 'brouillon' && (
    <button type="button" className="bouton-second" onClick={() => setValidation(true)}>Valider le cycle</button>
  )
  const ouvrir = (
    <button type="button" className="bouton principal centre" onClick={() => onOuvrirSemaine(numeroAOuvrir)}>
      <strong>{position ? 'Ouvrir la semaine en cours' : `Ouvrir la semaine ${numeroAOuvrir}`}</strong>
    </button>
  )

  const enTete = large ? (
    <header className="plan-entete pile-large">
      <div className="plan-entete-ligne">
        <NomDuCycle key={cycle.nom} nom={cycle.nom} onChanger={(nom) => onCycle({ ...cycle, nom })} />
        {cycle.etat === 'brouillon' && <span className="etiquette contour">Brouillon</span>}
      </div>

      <div className="plan-entete-grille">
        <DebutDuCycle key={cycle.id} cycle={cycle} verrouille={aDesSeances} onChanger={(debut) => onCycle({ ...cycle, debut })} />
        {reglageSeances}
        {reglageOrganisation}
        {reglageNiveau}
        <ObjectifDuCycle cycle={cycle} onChanger={(objectif) => onCycle({ ...cycle, objectif })} />
        {reglageObjectifs}
        {reglageMesCycles}
      </div>

      <div className="plan-actions">
        {valider}
        <button type="button" id="plan-nouveau-cycle" className="bouton-second" onClick={onNouveauCycle}>Nouveau cycle</button>
        {ouvrir}
      </div>
    </header>
  ) : (
    // Étroit : le nom se lit (il se modifie dans les réglages), puis dates, niveau, « Valider le cycle » (second)
    // et l'action principale. « Brouillon » reste ici, jamais dans un repli (RU-04).
    <header className="pile cycle-resume">
      <div className="plan-entete-ligne">
        <h1 className="titre moyen plan-nom-lecture">{cycle.nom}</h1>
        {cycle.etat === 'brouillon' && <span className="etiquette contour">Brouillon</span>}
      </div>
      <p className="mention">{dateCourte(cycle.debut)} → {dateCourte(finCycle(cycle))}</p>
      <div className="plan-actions">
        {valider}
        {ouvrir}
      </div>
    </header>
  )

  const phasesAffichees = phases.map((phase) => {
    const colonne = (
      <ColonnePhase
        key={phase.id}
        etroit={!large}
        cycle={cycle}
        phase={phase}
        seances={seances}
        minutesMax={minutesMax}
        numeroEnCours={position?.numero ?? null}
        enregistrerLigne={enregistrerLigne}
        avertissements={avertissements}
        actionsAvertissements={actionsPlan}
        onPhase={onPhase}
        onOuvrirSemaine={onOuvrirSemaine}
      />
    )
    if (large) return colonne
    // La phase en cours (ou la première avant le début) est ouverte ; les autres se résument en une ligne.
    // Le compte des signaux et avertissements de la phase se lit sur la ligne fermée (RU-05) : un arrêt n'est jamais caché.
    const entreesPhase = avertissements.parPhase.get(phase.ordre) ?? []
    const compteDeLaPhase = nombreDuRepere(entreesPhase) > 0 ? phraseCompte(compter(entreesPhase)) : undefined
    return (
      // La classe met le compte en brique quand la phase porte un signal d'arrêt (le texte le dit aussi : pas seulement la couleur).
      <div key={phase.id} className={formeDuRepere(entreesPhase) === 'arret' ? 'phase-avec-arret' : undefined}>
        <Repli titre={resumePhase(cycle, phase, seances, aujourdhui)} resume={compteDeLaPhase} ouvertAuDepart={phase.ordre === (position?.phase ?? 1)}>
          {colonne}
        </Repli>
      </div>
    )
  })

  return (
    <div className={large ? 'plan-vue' : 'plan-vue cycle-etroit'}>
      {enTete}

      <div className="plan-selecteur pile">{selecteurVue}</div>

      <ResumeAvertissements entrees={avertissements.entrees} duPlan={avertissements.duPlan} parSemaine={avertissements.parSemaine}
        depuis={numeroAOuvrir} actions={actionsPlan} onOuvrirSemaine={onOuvrirSemaine} onOuvrirProfil={onOuvrirProfil} />

      <div className="bande-cycle">
        <BandeSemaines
          semaines={plat.map((s) => ({
            numero: s.numero,
            type: s.type,
            faite: ajouterJours(debutSemaine(cycle, { ordre: s.phase }, s.semaine), 6) < aujourdhui,
          }))}
          numeroEnCours={position?.numero ?? null}
          onChoisir={onOuvrirSemaine}
        />
      </div>

      {!large && (
        <Repli titre="Réglages du cycle" resume={resumeReglagesCycle(cycle)}>
          <div className="pile-large">
            <NomDuCycle key={cycle.nom} nom={cycle.nom} avecLibelle onChanger={(nom) => onCycle({ ...cycle, nom })} />
            <DebutDuCycle key={cycle.id} cycle={cycle} verrouille={aDesSeances} sansDates onChanger={(debut) => onCycle({ ...cycle, debut })} />
            {reglageSeances}
            {reglageOrganisation}
            {reglageNiveau}
            <ObjectifDuCycle cycle={cycle} onChanger={(objectif) => onCycle({ ...cycle, objectif })} />
            {reglageObjectifs}
            {reglageMesCycles}
            <button type="button" id="plan-nouveau-cycle" className="bouton-second" onClick={onNouveauCycle}>Nouveau cycle</button>
          </div>
        </Repli>
      )}

      <div className="plan-phases">{phasesAffichees}</div>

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

// ——— En-tête ———

// Le nom se modifie en place : on enregistre en quittant le champ ou sur Entrée, jamais un nom vide.
// `avecLibelle` : dans le repli étroit, un libellé visible (RU-11) ; dans l'en-tête large, le champ fait office de titre.
function NomDuCycle({ nom, avecLibelle = false, onChanger }: { nom: string; avecLibelle?: boolean; onChanger: (nom: string) => void }) {
  const [saisie, setSaisie] = useState(nom)
  const idChamp = useId()
  const valider = () => {
    const propre = saisie.trim()
    if (propre === '') setSaisie(nom)
    else if (propre !== nom) onChanger(propre)
  }
  const champ = (
    <input id={idChamp} className="plan-nom" {...(avecLibelle ? {} : { 'aria-label': 'Nom du cycle' })} value={saisie} maxLength={60}
      onChange={(e) => setSaisie(e.target.value)} onBlur={valider}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
  )
  if (!avecLibelle) return champ
  return <div className="champ"><label htmlFor={idChamp}>Nom du cycle</label>{champ}</div>
}

// Séances par semaine : quatre choix, enregistrés aussitôt (les avertissements se recalculent dans `Plan`).
function SeancesParSemaine({ cycle, onCycle }: { cycle: Cycle; onCycle: (c: Cycle) => void }) {
  return (
    <Reglage libelle="Séances par semaine" valeur={String(cycle.seancesParSemaine)}>
      <div className="choix quatre" role="group" aria-label="Séances par semaine">
        {[2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={cycle.seancesParSemaine === n}
            onClick={() => n !== cycle.seancesParSemaine && onCycle({ ...cycle, seancesParSemaine: n })}>{n}</button>
        ))}
      </div>
    </Reglage>
  )
}

// (H15) L'organisation du cycle : linéaire ou accent tournant, enregistrée aussitôt. Les séances déjà posées ne changent
// pas : le choix règle les vérifications du plan et ce que l'entraîneur propose.
function OrganisationDuCycle({ cycle, onCycle }: { cycle: Cycle; onCycle: (c: Cycle) => void }) {
  const actuelle = philosophieEffective(cycle)
  return (
    <Reglage libelle="Organisation" valeur={ETIQUETTES_PHILOSOPHIE[actuelle]}>
      <div className="choix-colonne" role="group" aria-label="Organisation du cycle">
        {PHILOSOPHIES.map((p) => (
          <button key={p} type="button" aria-pressed={actuelle === p}
            onClick={() => p !== actuelle && onCycle({ ...cycle, philosophie: p })}>
            <strong>{ETIQUETTES_PHILOSOPHIE[p]}</strong>
            <span>{EXEMPLES_PHILOSOPHIE[p]}</span>
          </button>
        ))}
      </div>
      <p className="texte-3">{AIDE_CHANGER_PHILOSOPHIE}</p>
    </Reglage>
  )
}

// (UX-01, retour d'Arthur du 13/12) Un réglage déjà choisi se lit comme une information ; ses choix n'apparaissent
// qu'après « Changer ». On distingue ainsi ce qui est décidé de ce qui reste à choisir.
function Reglage({ libelle, valeur, children, libelleChanger = 'Changer', ouvertAuDepart = false }: {
  libelle: string; valeur: ReactNode; children: ReactNode; libelleChanger?: string; ouvertAuDepart?: boolean
}) {
  const [ouvert, setOuvert] = useState(ouvertAuDepart)
  const idZone = useId()
  return (
    <div className="reglage">
      <div className="reglage-ligne">
        <p className="mention">{libelle}</p>
        <p className="libelle reglage-valeur">{valeur}</p>
        <button type="button" className="bouton-discret" aria-expanded={ouvert} aria-controls={idZone}
          aria-label={ouvert ? `Fermer : ${libelle}` : `${libelleChanger} : ${libelle}`} onClick={() => setOuvert(!ouvert)}>
          {ouvert ? 'Fermer' : libelleChanger}
        </button>
      </div>
      {ouvert && <div className="reglage-zone pile" id={idZone}>{children}</div>}
    </div>
  )
}

// (H21) Comment les séances sont guidées : deux choix, comme sur la page d'une séance. Changer demande d'abord
// confirmation (fenêtre `ChangerNiveau`) ; rien n'est effacé.
function GuidageDuCycle({ guidage, onDemander }: { guidage: Guidage; onDemander: (n: NiveauDetail) => void }) {
  return (
    <Reglage libelle="Pendant les séances" valeur={ETIQUETTES_GUIDAGE[guidage]}>
      <div className="choix deux" role="group" aria-label="Pendant les séances">
        {(['detaille', 'grandes_lignes'] as const).map((g) => (
          <button key={g} type="button" aria-pressed={guidage === g}
            onClick={() => g !== guidage && onDemander(g)}>{ETIQUETTES_GUIDAGE[g]}</button>
        ))}
      </div>
    </Reglage>
  )
}

// Changer le début déplacerait les dates des séances déjà posées (elles sont enregistrées avec leur date) :
// tant qu'il y en a, la date est en lecture seule.
// `sansDates` : dans le repli étroit, les dates sont déjà lues en tête de page, on ne les répète pas.
function DebutDuCycle({ cycle, verrouille, sansDates = false, onChanger }: { cycle: Cycle; verrouille: boolean; sansDates?: boolean; onChanger: (debut: DateISO) => void }) {
  const [saisie, setSaisie] = useState(cycle.debut)
  const [erreur, setErreur] = useState('')
  const idErreur = useId()
  const fin = finCycle(cycle)
  if (verrouille) {
    return (
      <div className="pile">
        {!sansDates && <>
          <p className="mention">Dates</p>
          <p className="libelle">{dateLongue(cycle.debut)} → {dateLongue(fin)}</p>
        </>}
        <p className="texte-3">Des séances sont déjà posées : pour décaler le cycle, crée-en un nouveau.</p>
      </div>
    )
  }
  return (
    <div className={erreur ? 'champ erreur' : 'champ'}>
      <label htmlFor="plan-debut">Début (un lundi)</label>
      <input id="plan-debut" type="date" value={saisie} aria-invalid={erreur !== ''} aria-describedby={erreur ? idErreur : undefined}
        onChange={(e) => {
          setSaisie(e.target.value)
          if (e.target.value === '') return
          if (estUnLundi(e.target.value)) { setErreur(''); if (e.target.value !== cycle.debut) onChanger(e.target.value) }
          else setErreur('Choisis un lundi : le cycle commence toujours en début de semaine.')
        }} />
      {erreur ? <p className="message-erreur" id={idErreur}>{erreur}</p> : <p className="texte-3">Fin : {dateLongue(fin)}</p>}
    </div>
  )
}

// Objectif du cycle (facultatif) : un libellé libre et une date. Sans libellé, pas de date.
function ObjectifDuCycle({ cycle, onChanger }: { cycle: Cycle; onChanger: (o: Cycle['objectif']) => void }) {
  const [libelle, setLibelle] = useState(cycle.objectif?.libelle ?? '')
  const [date, setDate] = useState(cycle.objectif?.date ?? '')
  const enregistrer = (l: string, d: string) => {
    const propre = l.trim()
    const nouveau = propre === '' ? undefined : { libelle: propre, ...(d ? { date: d } : {}) }
    if (JSON.stringify(nouveau) !== JSON.stringify(cycle.objectif)) onChanger(nouveau)
  }
  // (UX-01) Facultatif, donc caché tant qu'il n'y en a pas : un bouton « Ajouter un objectif » ouvre les deux champs.
  const [ouvert, setOuvert] = useState(false)
  const objectif = cycle.objectif
  const champs = (
    <div className="deux-champs plan-objectif">
      <label className="champ">Ton objectif
        <input value={libelle} maxLength={80} placeholder="Ex. Enchaîner mon 7a" autoFocus={ouvert} onChange={(e) => setLibelle(e.target.value)}
          onBlur={() => enregistrer(libelle, libelle.trim() === '' ? '' : date)} />
      </label>
      <label className="champ">Pour quand (facultatif)
        <input type="date" value={date} disabled={libelle.trim() === ''}
          onChange={(e) => { setDate(e.target.value); enregistrer(libelle, e.target.value) }} />
      </label>
    </div>
  )
  if (!objectif && !ouvert) {
    return <button type="button" className="bouton-texte bouton-aligne" onClick={() => setOuvert(true)}>Ajouter un objectif</button>
  }
  if (!objectif) {
    return (
      <div className="pile">
        {champs}
        <button type="button" className="bouton-texte bouton-aligne" onClick={() => { setOuvert(false); setLibelle(''); setDate('') }}>Pas d’objectif</button>
      </div>
    )
  }
  return (
    <Reglage libelle="Objectif" libelleChanger="Modifier"
      valeur={<>{objectif.libelle}{objectif.date ? <span className="texte-3"> · {dateLongue(objectif.date)}</span> : null}</>}>
      {champs}
    </Reglage>
  )
}

// ——— Colonne d'une phase ———

function ColonnePhase({ etroit, cycle, phase, seances, minutesMax, numeroEnCours, enregistrerLigne, avertissements, actionsAvertissements, onPhase, onOuvrirSemaine }: {
  etroit: boolean // dans un repli : ni carte ni titre (le repli porte déjà « Phase 1 · … »)
  cycle: Cycle
  phase: PhaseCycle
  seances: SeancePlanifiee[]
  minutesMax: number
  numeroEnCours: number | null
  enregistrerLigne: (numero: number, el: HTMLElement | null) => void
  avertissements: AvertissementsDuPlan
  actionsAvertissements: AvertissementsFiche
  onPhase: (p: PhaseCycle) => void
  onOuvrirSemaine: (numero: number) => void
}) {
  const idTitre = useId()
  const [reglerSemaines, setReglerSemaines] = useState(false)
  const debut = debutPhase(cycle, phase)
  // Rattachés à la phase seule (ni semaine ni séance) : on les ouvre ici, au niveau le plus précis.
  // Étroit : les arrêts de portée phase ne sont pas répétés dans un repli (le compte de la phase les porte).
  const duNiveauPhase = (avertissements.parPhase.get(phase.ordre) ?? [])
    .filter((e) => e.semaine === null && e.seanceId === undefined && !(etroit && e.forme === 'arret'))

  const changerSemaine = (numero: number, modif: Partial<SemainePlan>) => {
    onPhase({
      ...phase,
      semaines: phase.semaines.map((s) => {
        if (s.numero !== numero) return s
        const suivante = { ...s, ...modif }
        // Une semaine de charge n'a pas de réduction ; les autres gardent la leur, 50 % par défaut.
        if (suivante.type === 'charge') delete suivante.reductionPct
        else suivante.reductionPct = suivante.reductionPct ?? REDUCTION_PAR_DEFAUT
        return suivante
      }),
    })
  }

  return (
    <section className={etroit ? 'pile-large phase-colonne' : 'fiche pile-large phase-colonne'} {...(etroit ? { 'aria-label': `Phase ${phase.ordre}` } : { 'aria-labelledby': idTitre })}>
      <div className="pile">
        {!etroit && <h2 className="sous-titre" id={idTitre}>Phase {phase.ordre}</h2>}
        <p className="donnee">{dateCourte(debut)} → {dateCourte(ajouterJours(debut, 27))}</p>
      </div>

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
              ref={(el) => enregistrerLigne(numero, el)}
              tabIndex={-1}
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
  return (
    <section className="pile" aria-label="Avertissements du plan">
      <p className={aUnArret ? 'donnee resume-avertissements resume-arret' : 'donnee resume-avertissements'}><Icone nom={aUnArret ? 'arret' : 'avertissement'} taille={20} /> {phraseCompte(compter(entrees))}</p>
      {semaineAOuvrir !== null && (
        <p className="texte-2">
          Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur séance.
          {' '}
          <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => onOuvrirSemaine(semaineAOuvrir)}>Ouvrir la semaine {semaineAOuvrir}</button>
        </p>
      )}
      {champs.length > 0 && (
        <Avertissement niveau="information" titre={phraseProfilIncomplet(champs)}>
          Ce qui n’est pas renseigné compte comme non rempli, par prudence.{onOuvrirProfil && <> <button type="button" className="bouton-texte bouton-en-ligne" onClick={onOuvrirProfil}>Compléter mon profil</button></>}
        </Avertissement>
      )}
      {duPlan.map((e) => <AvertissementDuMoteur key={e.cle} entree={e} actions={actions} />)}
    </section>
  )
}

// ——— Fenêtres ———

// Changement de niveau : même fenêtre que Confirmation, avec en plus le lien « Les passer aussi en … ».
function ChangerNiveau({ niveau, nbAvecNiveauPropre, onRester, onChanger }: {
  niveau: NiveauDetail
  nbAvecNiveauPropre: number
  onRester: () => void
  onChanger: (effacerNiveauxPropres: boolean) => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  // Le retour du système ferme la fenêtre, comme Échap (RU-09, audit de fin de phase 4 bis, I-4).
  useRetourSysteme(() => { onRester() })
  const boutonRester = useRef<HTMLButtonElement>(null)
  const idTitre = useId()
  const idTexte = useId()
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    boutonRester.current?.focus() // action sûre d'abord
    return () => { retour?.focus() }
  }, [])
  const texte = nbAvecNiveauPropre === 0
    ? 'Les séances suivront ce niveau. Rien n’est effacé.'
    : `Les séances suivront ce niveau. Rien n’est effacé. ${nbAvecNiveauPropre} séance${nbAvecNiveauPropre > 1 ? 's gardent' : ' garde'} ${nbAvecNiveauPropre > 1 ? 'leur' : 'son'} propre niveau.`
  return (
    <dialog ref={dialogue} className="confirmation" aria-labelledby={idTitre} aria-describedby={idTexte}
      onCancel={(e) => { e.preventDefault(); onRester() }}>
      <div className="fiche pile-large">
        <h2 id={idTitre} className="titre moyen">Guider les séances : {ETIQUETTES_GUIDAGE[niveau === 'detaille' ? 'detaille' : 'grandes_lignes'].toLowerCase()} ?</h2>
        <p id={idTexte}>{texte}</p>
        <div className="confirmation-actions">
          <button ref={boutonRester} type="button" className="bouton-second" onClick={onRester}>Rester</button>
          <button type="button" className="bouton principal centre" onClick={() => onChanger(false)}><strong>Changer le niveau</strong></button>
          {nbAvecNiveauPropre > 0 && (
            <button type="button" className="bouton-texte" onClick={() => onChanger(true)}>Les guider aussi comme ça</button>
          )}
        </div>
      </div>
    </dialog>
  )
}

// Fenêtre O-09 : 0 à 2 objectifs pour tout le cycle (UX-03). On avertit sans bloquer : pas de filtrage par prérequis
// ici (la règle P-12 le signalera).
function ChoisirObjectifs({ accents, actuels, onGarder, onAnnuler }: {
  accents: (AccentPhase | null)[]
  actuels: ObjectifChoisi[]
  onGarder: (choisis: ObjectifChoisi[]) => void
  onAnnuler: () => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  // Le retour du système ferme la fenêtre, comme Échap (RU-09, audit de fin de phase 4 bis, I-4).
  useRetourSysteme(() => { onAnnuler() })
  const idTitre = useId()
  const [choisis, setChoisis] = useState<ObjectifChoisi[]>(() => actuels)
  const [mien, setMien] = useState('')
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    return () => { retour?.focus() }
  }, [])

  const pleine = choisis.length >= NB_OBJECTIFS_MAX
  const propositions = objectifsPourAccents(accents)
  const dejaChoisi = (id: string) => choisis.some((c) => c.modeleId === id)
  const mesObjectifs = choisis.filter((c) => !propositions.some((o) => o.id === c.modeleId))
  const basculer = (id: string, nom: string) => {
    setChoisis(dejaChoisi(id) ? choisis.filter((c) => c.modeleId !== id) : pleine ? choisis : [...choisis, { modeleId: id, libelle: nom }])
  }
  const ajouterLeMien = () => {
    const propre = mien.trim()
    if (propre === '' || pleine) return
    setChoisis([...choisis, { libelle: propre }])
    setMien('')
  }

  return (
    <dialog ref={dialogue} className="confirmation fenetre-large" aria-labelledby={idTitre} onCancel={(e) => { e.preventDefault(); onAnnuler() }}>
      <div className="fiche pile-large">
        <h2 id={idTitre} className="titre moyen">Objectifs du cycle</h2>
        <p className="texte-3">Facultatif. Un ou deux points à travailler pendant tout le cycle, en plus de l’accent de chaque phase.</p>
        <p className="mention" aria-live="polite">{choisis.length} sur {NB_OBJECTIFS_MAX}</p>
        {pleine && <p className="texte-3">Deux objectifs au plus : retire-en un pour en choisir un autre.</p>}

        <ul className="liste-objectifs">
          {propositions.map((o) => {
            const coche = dejaChoisi(o.id)
            const alaMain = estProposeSeulementALaMain(o)
            return (
              <li key={o.id}>
                <label className="case">
                  <input type="checkbox" checked={coche} disabled={!coche && pleine} onChange={() => basculer(o.id, o.nom)} />
                  <span>{o.nom}{alaMain && <> <span className="etiquette contour">À la main seulement</span></>}</span>
                </label>
                <p className="texte-3">{o.pourquoi}{o.testRepere ? ` ${o.testRepere}.` : ''}</p>
                {alaMain && o.avertissementALaMain && <Avertissement niveau="avertissement" titre="À choisir avec prudence">{o.avertissementALaMain}</Avertissement>}
              </li>
            )
          })}
        </ul>

        <div className="pile">
          <label className="champ">Écrire le mien
            <input value={mien} maxLength={80} onChange={(e) => setMien(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterLeMien() } }} />
          </label>
          <button type="button" className="bouton-second" disabled={mien.trim() === '' || pleine} onClick={ajouterLeMien}>Ajouter le mien</button>
          {mesObjectifs.map((c) => (
            <div className="ligne" key={c.libelle}>
              <span>{c.libelle}</span>
              <button type="button" className="bouton-discret" onClick={() => setChoisis(choisis.filter((x) => x !== c))}>Retirer</button>
            </div>
          ))}
        </div>

        <div className="confirmation-actions">
          <button type="button" className="bouton-second" onClick={onAnnuler}>Annuler</button>
          <button type="button" className="bouton principal centre" onClick={() => onGarder(choisis)}><strong>Garder ces objectifs</strong></button>
        </div>
      </div>
    </dialog>
  )
}

// (UX-03) Un objectif du cycle est enregistré sur chaque phase : on le lit une fois (même fiche, même libellé).
function objectifsDuCycle(objectifs: ObjectifSpecifique[]): ObjectifChoisi[] {
  const vus = new Map<string, ObjectifChoisi>()
  for (const o of objectifs) {
    const cle = `${o.modeleId ?? ''}|${o.libelle}`
    if (!vus.has(cle)) vus.set(cle, { ...(o.modeleId ? { modeleId: o.modeleId } : {}), libelle: o.libelle })
  }
  return [...vus.values()]
}

// Les objectifs du cycle, lus comme une information ; « Choisir » ou « Changer » ouvre la fenêtre O-09.
// (M-3, O-14) Une ligne lue « Mes cycles · 3 cycles », « Voir » à côté : la fenêtre liste chaque cycle.
function MesCyclesReglage({ nombre, onVoir }: { nombre: number; onVoir: () => void }) {
  return (
    <div className="reglage">
      <div className="reglage-ligne">
        <p className="libelle reglage-valeur">Mes cycles · {phraseNombreDeCycles(nombre)}</p>
        <button type="button" id="plan-mes-cycles" className="bouton-discret" aria-label="Voir mes cycles" onClick={onVoir}>Voir</button>
      </div>
    </div>
  )
}

function ObjectifsDuCycle({ objectifs, onChoisir }: { objectifs: ObjectifChoisi[]; onChoisir: () => void }) {
  if (objectifs.length === 0) {
    return <button type="button" className="bouton-texte bouton-aligne" onClick={onChoisir}>Ajouter un point à travailler</button>
  }
  return (
    <div className="reglage">
      <div className="reglage-ligne">
        <p className="mention">À travailler pendant le cycle</p>
        <p className="libelle reglage-valeur">{objectifs.map((o) => o.libelle).join(' · ')}</p>
        <button type="button" className="bouton-discret" aria-label="Changer : points à travailler" onClick={onChoisir}>Changer</button>
      </div>
    </div>
  )
}
