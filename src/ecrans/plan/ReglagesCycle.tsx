import { useId, useState } from 'react'
import { philosophieEffective, type Cycle, type DateISO, type NiveauDetail } from '../../donnees/modele.ts'
import { ETIQUETTES_GUIDAGE, type Guidage } from '../../donnees/niveaux.ts'
import { finCycle } from '../../donnees/plan.ts'
import { AIDE_CHANGER_PHILOSOPHIE, ETIQUETTES_PHILOSOPHIE, EXEMPLES_PHILOSOPHIE, PHILOSOPHIES } from '../philosophieChoix.ts'
import type { ObjectifChoisi } from './ChoisirObjectifs.tsx'
import { phraseNombreDeCycles } from './MesCycles.outils.ts'
import { dateLongue, estUnLundi } from './Plan.outils.ts'
import { Reglage } from './Reglage.tsx'
// Les choix en colonne de l'organisation viennent de « Nouveau cycle ».
import '../../styles/nouveau-cycle.css'

// Les réglages d'un cycle, un composant par réglage : chacun enregistre aussitôt, sans bouton « Valider ».

// Le nom se modifie en place : on enregistre en quittant le champ ou sur Entrée, jamais un nom vide.
export function NomDuCycle({ nom, onChanger }: { nom: string; onChanger: (nom: string) => void }) {
  const [saisie, setSaisie] = useState(nom)
  const idChamp = useId()
  const valider = () => {
    const propre = saisie.trim()
    if (propre === '') setSaisie(nom)
    else if (propre !== nom) onChanger(propre)
  }
  return (
    <div className="champ">
      <label htmlFor={idChamp}>Nom du cycle</label>
      <input id={idChamp} value={saisie} maxLength={60}
        onChange={(e) => setSaisie(e.target.value)} onBlur={valider}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
    </div>
  )
}

// Séances par semaine : quatre choix, enregistrés aussitôt (les avertissements se recalculent dans `Plan`).
export function SeancesParSemaine({ cycle, onCycle }: { cycle: Cycle; onCycle: (c: Cycle) => void }) {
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
export function OrganisationDuCycle({ cycle, onCycle }: { cycle: Cycle; onCycle: (c: Cycle) => void }) {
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

// (H21) Comment les séances sont guidées : deux choix, comme sur la page d'une séance. Changer demande d'abord
// confirmation (fenêtre `ChangerNiveau`) ; rien n'est effacé.
export function GuidageDuCycle({ guidage, onDemander }: { guidage: Guidage; onDemander: (n: NiveauDetail) => void }) {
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
export function DebutDuCycle({ cycle, verrouille, onChanger }: { cycle: Cycle; verrouille: boolean; onChanger: (debut: DateISO) => void }) {
  const [saisie, setSaisie] = useState(cycle.debut)
  const [erreur, setErreur] = useState('')
  const idErreur = useId()
  const fin = finCycle(cycle)
  if (verrouille) {
    return (
      <div className="pile">
        <p className="mention">Dates</p>
        <p className="libelle">{dateLongue(cycle.debut)} → {dateLongue(fin)}</p>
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
export function ObjectifDuCycle({ cycle, onChanger }: { cycle: Cycle; onChanger: (o: Cycle['objectif']) => void }) {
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

// (M-3, O-14) Une ligne lue « Mes cycles · 3 cycles », « Voir » à côté : la fenêtre liste chaque cycle.
export function MesCyclesReglage({ nombre, onVoir }: { nombre: number; onVoir: () => void }) {
  return (
    <div className="reglage">
      <div className="reglage-ligne">
        <p className="libelle reglage-valeur">Mes cycles · {phraseNombreDeCycles(nombre)}</p>
        <button type="button" id="plan-mes-cycles" className="bouton-discret" aria-label="Voir mes cycles" onClick={onVoir}>Voir</button>
      </div>
    </div>
  )
}

// Les objectifs du cycle, lus comme une information ; « Choisir » ou « Changer » ouvre leur fenêtre.
export function ObjectifsDuCycle({ objectifs, onChoisir }: { objectifs: ObjectifChoisi[]; onChoisir: () => void }) {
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
