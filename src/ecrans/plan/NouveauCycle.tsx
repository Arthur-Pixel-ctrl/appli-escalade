import { useEffect, useId, useRef, useState } from 'react'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { jourLocal } from '../../donnees/base.ts'
import { NIVEAUX_DETAIL, type AccentPhase, type NiveauDetail, type Profil } from '../../donnees/modele.ts'
import { ETIQUETTES_NIVEAU, EXEMPLES_NIVEAU, niveauPropose } from '../../donnees/niveaux.ts'
import {
  ACCENTS, ETIQUETTES_ACCENT, estUnLundi, lundiSuivant, phraseNiveau, type DemandeCycle,
} from './Plan.outils.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { accentsPreselectionnes, rappelJours, rappelLieux, saisieModifiee, type SaisieCycle } from './NouveauCycle.outils.ts'
import type { CheminDePreparation } from './CommentPreparer.tsx'

// Fenêtre O-13 « Nouveau cycle », bâtie comme la fenêtre de Confirmation (<dialog> natif, focus piégé, Échap annule).
// Ordre : nom, début, séances par semaine, rappel du profil, accents des 3 phases, puis le niveau de détail EN DERNIER
// (décision F6) : il est présélectionné d'après les accents, avec la phrase qui dit pourquoi, et jamais imposé.
// Le chemin choisi dans U-04 décide de l'action principale : « Proposer un plan » (le générateur remplit le cycle)
// avec l'entraîneur, « Commencer vide » (cycle sans séance) sur mesure. L'autre reste là, en second.
// Sous 600 px, la fenêtre occupe tout l'écran (parcours de création, RU-10).
export function NouveauCycle({ chemin, profil, onProposer, onCommencerVide, onAnnuler, onOuvrirProfil }: {
  chemin: CheminDePreparation
  profil: Profil | null
  onProposer: (demande: DemandeCycle) => Promise<void>
  onCommencerVide: (demande: DemandeCycle) => Promise<void>
  onAnnuler: () => void
  onOuvrirProfil?: () => void // absent : la fenêtre ne montre pas le lien
}) {
  const seancesParSemaineProfil = profil?.seancesParSemaine ?? 3
  const dialogue = useRef<HTMLDialogElement>(null)
  const champNom = useRef<HTMLInputElement>(null)
  const champDebut = useRef<HTMLInputElement>(null)
  const idTitre = useId()
  const idAideNiveau = useId()
  const idPourquoi = useId()
  const idErreurNom = useId()
  const idErreurDebut = useId()

  const [nom, setNom] = useState('')
  const [debut, setDebut] = useState(() => lundiSuivant(jourLocal()))
  const [seances, setSeances] = useState(() => Math.min(5, Math.max(2, seancesParSemaineProfil)))
  const [accents, setAccents] = useState<AccentPhase[]>(() => accentsPreselectionnes(profil))
  // null = l'utilisateur n'a pas encore choisi : la présélection suit les accents.
  const [niveauChoisi, setNiveauChoisi] = useState<NiveauDetail | null>(null)
  const [erreurNom, setErreurNom] = useState('')
  const [erreurDebut, setErreurDebut] = useState('')
  const [echec, setEchec] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [confirmer, setConfirmer] = useState(false)
  // La saisie à l'ouverture : on ne demande confirmation que si l'utilisateur a changé quelque chose.
  const [depart] = useState<SaisieCycle>(() => ({ nom, debut, seancesParSemaine: seances, accents, niveauChoisi }))
  const actuelle: SaisieCycle = { nom, debut, seancesParSemaine: seances, accents, niveauChoisi }

  // « Annuler », Échap et le retour du système : une saisie non enregistrée demande d'abord confirmation (RU-09).
  // Pendant l'enregistrement, rien.
  const annuler = () => {
    if (enCours) return
    if (saisieModifiee(depart, actuelle)) setConfirmer(true)
    else onAnnuler()
  }
  // Rendre `false` : si la fenêtre se ferme, son démontage défait l'entrée (comme EnTetePage).
  useRetourSysteme(() => { annuler(); return false })

  const niveauAffiche = niveauChoisi ?? niveauPropose(accents).niveau
  const avecEntraineur = chemin === 'entraineur'
  const actionPrincipale = avecEntraineur ? onProposer : onCommencerVide
  const actionSeconde = avecEntraineur ? onCommencerVide : onProposer
  const libellePrincipal = avecEntraineur ? 'Proposer un plan' : 'Commencer vide'
  const libelleSecond = avecEntraineur ? 'Commencer vide' : 'Proposer un plan'

  // Ouverture à l'affichage ; le focus revient à l'élément d'origine à la fermeture.
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    champNom.current?.focus()
    return () => { retour?.focus() }
  }, [])

  // Vérifie nom et début, puis lance l'action demandée avec ce que la fenêtre affiche.
  const lancer = async (action: (demande: DemandeCycle) => Promise<void>) => {
    const nomPropre = nom.trim()
    const manqueNom = nomPropre === ''
    const debutInvalide = !estUnLundi(debut)
    setErreurNom(manqueNom ? 'Donne un nom à ton cycle.' : '')
    setErreurDebut(debutInvalide ? 'Choisis un lundi : le cycle commence toujours en début de semaine.' : '')
    if (manqueNom) { champNom.current?.focus(); return }
    if (debutInvalide) { champDebut.current?.focus(); return }
    setEnCours(true)
    setEchec(false)
    try {
      // Le niveau écrit est toujours celui qui est affiché dans la fenêtre.
      await action({ nom: nomPropre, debut, seancesParSemaine: seances, accents, niveauDetail: niveauAffiche })
    } catch {
      setEchec(true)
      setEnCours(false)
    }
  }

  return (
    <>
    <dialog
      ref={dialogue}
      className="confirmation fenetre-large plein-ecran-etroit"
      aria-labelledby={idTitre}
      onCancel={(e) => { e.preventDefault(); annuler() }}
    >
      <form className="fiche pile-large" noValidate onSubmit={(e) => { e.preventDefault(); void lancer(actionPrincipale) }}>
        <h2 id={idTitre} className="titre moyen">Nouveau cycle</h2>

        <div className={erreurNom ? 'champ erreur' : 'champ'}>
          <label htmlFor="cycle-nom">Nom du cycle</label>
          <input id="cycle-nom" ref={champNom} value={nom} placeholder="Cycle d’hiver" maxLength={60}
            aria-invalid={erreurNom !== ''} aria-describedby={erreurNom ? idErreurNom : undefined}
            onChange={(e) => { setNom(e.target.value); setErreurNom('') }} />
          {erreurNom && <p className="message-erreur" id={idErreurNom}>{erreurNom}</p>}
        </div>

        <div className={erreurDebut ? 'champ erreur' : 'champ'}>
          <label htmlFor="cycle-debut">Début (un lundi)</label>
          <input id="cycle-debut" ref={champDebut} type="date" value={debut}
            aria-invalid={erreurDebut !== ''} aria-describedby={erreurDebut ? idErreurDebut : undefined}
            onChange={(e) => { setDebut(e.target.value); setErreurDebut('') }} />
          {erreurDebut && <p className="message-erreur" id={idErreurDebut}>{erreurDebut}</p>}
        </div>

        <fieldset className="question">
          <legend>Séances par semaine</legend>
          <div className="choix quatre">
            {[2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-pressed={seances === n} onClick={() => setSeances(n)}>{n}</button>
            ))}
          </div>
        </fieldset>

        <div className="pile" aria-label="Ton profil">
          <p className="texte-3">{rappelJours(profil?.joursDisponibles ?? [])}</p>
          <p className="texte-3">{rappelLieux(profil?.lieux ?? [])}</p>
          {onOuvrirProfil && (
            <button type="button" className="bouton-texte" onClick={onOuvrirProfil} disabled={enCours}>Modifier dans ton profil</button>
          )}
        </div>

        <fieldset className="question">
          <legend>Accent de chaque phase</legend>
          <p className="texte-3">Proposés d’après ton profil. Tu pourras les changer ensuite.</p>
          {accents.map((accent, i) => (
            <label key={i} className="champ">Phase {i + 1}
              <select value={accent} onChange={(e) => {
                const valeur = e.target.value as AccentPhase
                setAccents(accents.map((a, j) => (j === i ? valeur : a)))
              }}>
                {ACCENTS.map((a) => <option key={a} value={a}>{ETIQUETTES_ACCENT[a]}</option>)}
              </select>
            </label>
          ))}
        </fieldset>

        <fieldset className="question">
          <legend id={idAideNiveau}>Niveau de détail des séances</legend>
          <div className="choix-niveau" role="group" aria-labelledby={idAideNiveau} aria-describedby={idPourquoi}>
            {NIVEAUX_DETAIL.map((n) => (
              <button key={n} type="button" aria-pressed={niveauAffiche === n} onClick={() => setNiveauChoisi(n)}>
                <strong>{ETIQUETTES_NIVEAU[n]}</strong>
                <span>{EXEMPLES_NIVEAU[n]}</span>
              </button>
            ))}
          </div>
          <p className="texte-2" id={idPourquoi} aria-live="polite">{phraseNiveau(accents, niveauChoisi)}</p>
          <p className="texte-3">Tu pourras changer le niveau du cycle ou d’une séance à tout moment. Rien n’est effacé.</p>
        </fieldset>

        {/* Bilan de départ (H14) : hors plan, il se fait avant la première séance, depuis Aujourd’hui. */}
        <p className="annotation">Avant ta première séance, fais ton bilan de départ pour voir tes progrès à la fin du cycle : l’app te le proposera sur Aujourd’hui.</p>

        {echec && <p className="message-erreur" role="alert">Le plan n’a pas pu être enregistré. Réessaie.</p>}

        <div className="confirmation-actions">
          <button type="submit" className="bouton principal centre" disabled={enCours}><strong>{enCours ? 'Un instant…' : libellePrincipal}</strong></button>
          <button type="button" className="bouton-second" onClick={() => void lancer(actionSeconde)} disabled={enCours}>{libelleSecond}</button>
          <button type="button" className="bouton-texte" onClick={annuler} disabled={enCours}>Annuler</button>
        </div>
      </form>
    </dialog>
    <Confirmation
      ouverte={confirmer}
      titre="Abandonner les changements ?"
      texte="Ce que tu as saisi ici ne sera pas enregistré."
      libelleAction="Abandonner"
      onAction={() => { setConfirmer(false); onAnnuler() }}
      onRester={() => setConfirmer(false)}
    />
    </>
  )
}
