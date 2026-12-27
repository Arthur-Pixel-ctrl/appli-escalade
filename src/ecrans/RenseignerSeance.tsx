import { useEffect, useRef, useState } from 'react'
import { Confirmation } from '../composants/Confirmation.tsx'
import { EnTetePage } from '../composants/EnTetePage.tsx'
import { Repli } from '../composants/Repli.tsx'
import { enregistrerSeance } from '../donnees/base.ts'
import type { DateISO, SeancePlanifiee } from '../donnees/modele.ts'
import type { Profil } from '../donnees/profil.ts'
import { salleParId } from '../donnees/salles.ts'
import type { SuiviBlocs } from '../moteur/seanceGroupe.ts'
import type { BlocGrimpe } from '../moteur/types.ts'
import type { FicheVerif } from '../regles/index.ts'
import { SaisieBlocs } from './SaisieBlocs.tsx'
import { ETIQUETTES_STATUT } from './plan/seances.outils.ts'
import { Questions } from './Questions.tsx'
import {
  NOM_MAX, brouillonRenseigne, choixParDefaut, datesPossibles, dureeParDefaut, lireDuree, modeParDefaut,
} from './RenseignerSeance.outils.ts'
import type { StatutSeance } from '../donnees/plan.ts'
import { useRetourSysteme } from '../miseEnPage/retour.ts'
import { useSaisieEnCours } from '../miseEnPage/saisieEnCours.ts'

const jourLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric' })
const jourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' })
const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const dateCourte = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
// À midi : une date « 2026-11-17 » lue en heure universelle tomberait la veille à Paris.
const enDate = (jour: DateISO) => new Date(`${jour}T12:00:00`)
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

type Mode = 'solo' | 'groupe'
interface Choix { seance: SeancePlanifiee | null; mode: Mode; dureeMin: number; nom: string; date: DateISO; blocs: BlocGrimpe[] }

// U-02 : renseigner une séance faite sans l'app, en deux temps (quelle séance ? puis les trois questions).
// Elle devient une séance réalisée ordinaire : elle compte comme faite dans le plan, la charge, les quotas et les 48 h.
export function RenseignerSeance({ profil, candidates, statuts, demandeeId, dateLibre, fiches, aujourdhui, onAnnuler, onEnregistree }: {
  profil: Profil
  candidates: SeancePlanifiee[]
  /** Le statut de chaque séance proposée (`statutsDesSeances`) : « Pas faite », « Remplacée »… */
  statuts: ReadonlyMap<string, StatutSeance>
  demandeeId?: string
  /** Un jour de repos où l'on a grimpé : le formulaire s'ouvre sur une séance libre à cette date. */
  dateLibre?: DateISO
  fiches: Record<string, FicheVerif>
  aujourdhui: DateISO
  onAnnuler: () => void
  onEnregistree: (id: string, douleur: boolean) => void
}) {
  // Le départ est calculé une fois : une relecture de la liste pendant la saisie ne change pas ce qui est coché.
  const [depart] = useState(() => {
    const { seanceId, date } = choixParDefaut(candidates, aujourdhui, demandeeId, dateLibre)
    const seance = candidates.find((s) => s.id === seanceId) ?? null
    const mode = modeParDefaut(seance, profil.grimpeSouventEnGroupe)
    return { seance, date, mode, duree: dureeParDefaut(seance, mode) }
  })
  const [seance, setSeance] = useState<SeancePlanifiee | null>(depart.seance)
  const [date, setDate] = useState<DateISO>(depart.date)
  const [modeLibre, setModeLibre] = useState<Mode>(() => modeParDefaut(null, profil.grimpeSouventEnGroupe))
  const [duree, setDuree] = useState(depart.duree === null ? '' : String(depart.duree))
  const [nom, setNom] = useState('')
  // Les blocs grimpés, facultatifs : ils font l'essentiel du débrief.
  const [suivi, setSuivi] = useState<SuiviBlocs>({ blocs: [], position: 0 })
  const [erreurDuree, setErreurDuree] = useState(false)
  // La durée saisie à la main n'est plus écrasée par la durée par défaut d'une autre séance.
  const [dureeTouchee, setDureeTouchee] = useState(false)
  // Une séance du plan se renseigne telle qu'elle était prévue ; la question n'est posée que pour une séance libre.
  const modeDe = (s: SeancePlanifiee | null, libre: Mode) => (s ? modeParDefaut(s, profil.grimpeSouventEnGroupe) : libre)
  const mode = modeDe(seance, modeLibre)
  const [modifie, setModifie] = useState(false)
  const [confirmerAbandon, setConfirmerAbandon] = useState(false)
  // Temps 2 : ce qui a été choisi au temps 1, gardé tel quel jusqu'à l'enregistrement.
  const [valide, setValide] = useState<Choix | null>(null)
  useSaisieEnCours(modifie || valide !== null)
  const [erreurEnregistrement, setErreurEnregistrement] = useState<string | undefined>(undefined)
  const enCours = useRef(false)
  const champDuree = useRef<HTMLInputElement>(null)

  // Le titre du temps 1 prend le focus à l'ouverture (EnTetePage). Au temps 2, c'est le titre des trois questions (RU-14).
  // Les « Questions » ne sont pas à nous : on retrouve leur titre dans la page, sans les modifier.
  useEffect(() => {
    if (!valide) return
    const titreQuestions = document.querySelector<HTMLElement>('main h1')
    titreQuestions?.setAttribute('tabindex', '-1')
    titreQuestions?.focus({ preventScroll: true })
  }, [valide])
  // Au temps 2, plus d'en-tête de page donc plus d'entrée d'historique : on en ouvre une pour que le retour du système
  // demande confirmation au lieu de perdre les réponses. L'entrée du temps 1 est reprise dans le même tour (voir retour.ts).
  useRetourSysteme(() => { setConfirmerAbandon((ouverte) => !ouverte); return false }, valide !== null)

  function reprendreDuree(s: SeancePlanifiee | null, m: Mode) {
    if (dureeTouchee) return
    const d = dureeParDefaut(s, m)
    setDuree(d === null ? '' : String(d))
    setErreurDuree(false)
  }
  function choisirSeance(s: SeancePlanifiee | null) {
    setSeance(s)
    setDate(s ? s.date : aujourdhui)
    reprendreDuree(s, modeDe(s, modeLibre))
    setModifie(true)
  }
  function choisirMode(m: Mode) {
    setModeLibre(m)
    reprendreDuree(null, m)
    setModifie(true)
  }

  function continuer() {
    const lue = lireDuree(duree)
    if (typeof lue !== 'number') {
      setErreurDuree(true)
      champDuree.current?.focus()
      return
    }
    setValide({ seance, mode, dureeMin: lue, nom, date, blocs: suivi.blocs })
  }

  // Même fenêtre aux deux temps : bouton « ← Plan » ou retour du système.
  const fenetreAbandon = (
    <Confirmation
      ouverte={confirmerAbandon}
      titre="Abandonner cette saisie ?"
      texte="Rien ne sera enregistré."
      libelleAction="Abandonner"
      onAction={() => { setConfirmerAbandon(false); onAnnuler() }}
      onRester={() => setConfirmerAbandon(false)}
    />
  )

  if (valide) {
    const brouillonDeNom = brouillonRenseigne(valide, fiches, 0)
    const contexte = `${brouillonDeNom.nom} · ${valide.mode === 'groupe' ? 'en groupe' : 'seul'} · ${dateCourte.format(enDate(valide.date))}`
    return (
      <>
        <Questions
          contexte={contexte}
          date={valide.date}
          erreur={erreurEnregistrement}
          onValider={async (reponses) => {
            // Un double toucher ne doit pas enregistrer la séance deux fois.
            if (enCours.current) return
            enCours.current = true
            try {
              const id = await enregistrerSeance(brouillonRenseigne(valide, fiches, reponses.effortPercu, profil.salleHabituelleId), reponses, valide.date)
              setErreurEnregistrement(undefined)
              onEnregistree(id, reponses.douleur)
            } catch {
              // Les réponses restent dans l'écran Questions : rien n'est perdu.
              setErreurEnregistrement('La séance n’a pas pu être enregistrée. Tes réponses sont gardées : réessaie.')
            } finally {
              enCours.current = false
            }
          }}
        />
        {fenetreAbandon}
      </>
    )
  }

  // Une séance plus ancienne, touchée sur la frise, garde sa date : elle est ajoutée aux jours proposés, avec son mois.
  const recents = datesPossibles(aujourdhui)
  const jours = [...recents, ...new Set(candidates.map((s) => s.date).filter((d) => d < recents[recents.length - 1]))]
  const libelleJour = (j: DateISO, i: number) => (
    i === 0 ? 'Aujourd’hui' : i === 1 ? 'Hier' : (i < recents.length ? jourCourt : jourMois).format(enDate(j))
  )

  const carteDesBlocs = (
    <SaisieBlocs
      salle={salleParId(profil.salleHabituelleId)} suivi={suivi}
      onChanger={(changer) => { setSuivi(changer); setModifie(true) }}
    />
  )
  const nbBlocs = suivi.blocs.length
  const resumeBlocs = nbBlocs === 0 ? 'Aucun noté' : `${nbBlocs} noté${nbBlocs > 1 ? 's' : ''}`

  return (
    <main className="ecran serre renseigner">
      <EnTetePage origine="Plan" titre="Renseigner une séance" onRetour={() => (modifie ? setConfirmerAbandon(true) : onAnnuler())} />
      <p className="texte-2">Pour une séance faite sans l’app. Elle compte dans ton plan et ta charge comme les autres.</p>

      <fieldset className="question">
        <legend>Quelle séance ?</legend>
        <div className="choix choix-seances">
          {candidates.map((s) => (
            <button key={s.id} aria-pressed={seance?.id === s.id} onClick={() => choisirSeance(s)}>
              {majuscule((s.date < recents[recents.length - 1] ? dateCourte : jourLong).format(enDate(s.date)))} · {s.solo.nom} · {ETIQUETTES_STATUT[statuts.get(s.id) ?? 'manquee']}
            </button>
          ))}
          <button aria-pressed={seance === null} onClick={() => choisirSeance(null)}>Une séance libre</button>
        </div>
      </fieldset>

      <fieldset className="question">
        <legend>Quel jour ?</legend>
        <div className="choix quatre choix-jours">
          {jours.map((j, i) => (
            <button key={j} aria-pressed={date === j} onClick={() => { setDate(j); setModifie(true) }}>{libelleJour(j, i)}</button>
          ))}
        </div>
      </fieldset>

      {seance === null && (
        <fieldset className="question">
          <legend>Seul ou en groupe ?</legend>
          <div className="choix deux">
            <button aria-pressed={mode === 'solo'} onClick={() => choisirMode('solo')}>Seul</button>
            <button aria-pressed={mode === 'groupe'} onClick={() => choisirMode('groupe')}>En groupe</button>
          </div>
        </fieldset>
      )}

      <label className={erreurDuree ? 'champ erreur' : 'champ'}>Durée (minutes)
        <input
          ref={champDuree} type="text" inputMode="numeric" autoComplete="off" value={duree}
          aria-invalid={erreurDuree} aria-describedby={erreurDuree ? 'erreur-duree' : undefined}
          onChange={(e) => { setDuree(e.target.value); setErreurDuree(false); setDureeTouchee(true); setModifie(true) }}
        />
        {erreurDuree && <span id="erreur-duree" className="message-erreur" role="alert">Entre 5 et 300 minutes.</span>}
      </label>

      {seance === null && (
        <label className="champ">Nom (facultatif)
          <input
            type="text" autoComplete="off" maxLength={NOM_MAX} value={nom} placeholder="Séance libre"
            onChange={(e) => { setNom(e.target.value); setModifie(true) }}
          />
        </label>
      )}

      {/* Une séance du plan n'a pas toujours de blocs (doigts, mobilité) : la carte reste repliée, un toucher l'ouvre (H50). */}
      {seance === null
        ? <fieldset className="question"><legend>Tes blocs (facultatif)</legend>{carteDesBlocs}</fieldset>
        : <Repli pliablePartout titre="Tes blocs (facultatif)" resume={resumeBlocs}>{carteDesBlocs}</Repli>}

      <button className="bouton principal centre" onClick={continuer}><strong>Continuer</strong></button>

      {fenetreAbandon}
    </main>
  )
}
