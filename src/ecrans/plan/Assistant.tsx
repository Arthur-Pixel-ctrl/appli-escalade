import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type Dispatch } from 'react'
import { ErreurAssistant } from '../../assistant/appel.ts'
import type { CibleElement } from '../../assistant/elements.ts'
import { PROMPT_SYSTEME } from '../../assistant/promptSysteme.ts'
import { lireDemandeEnAttente, effacerDemandeEnAttente } from '../../assistant/demandeEnAttente.ts'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { ElementProposition } from '../../composants/ElementProposition.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { jourLocal } from '../../donnees/base.ts'
import type { NiveauDetail, PhilosophieCycle } from '../../donnees/modele.ts'
import { ETIQUETTES_NIVEAU, EXEMPLES_NIVEAU } from '../../donnees/niveaux.ts'
import { useEnLigne } from '../../compte/useEnLigne.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { formeAffichage } from '../../regles/passerelles.ts'
import {
  COURT_PHILOSOPHIE, ETIQUETTES_PHILOSOPHIE, PHILOSOPHIES,
} from '../philosophieChoix.ts'
import { enregistrerMode, lireCle, lireReglages, modeDepuis, modeleDepuis } from '../Reglages.outils.ts'
import {
  demanderAvecCle, demandeDejaExpliquee, garderElement, annulerGarde, lireDonneesAssistant, lireLaReponseCollee,
  noterDemandeExpliquee, planActuelDe, preparerDemande, preparerEtEnregistrer, envApplication, type DonneesAssistant,
} from './Assistant.donnees.ts'
import {
  ADRESSE_CLAUDE, DEMANDES_TOUTES_FAITES, PHRASE_CORRECTION, PHRASE_HORS_LIGNE, PHRASE_PAS_DE_CLE, PHRASE_PREMIERE_DEMANDE,
  annulationBloquee, avertissementsDeLElement, avertissementsDuBrouillon, elementsInapplicables, elementsRestants,
  etatDeLaSaisie, idDeDemande, phraseCompteur, phraseCout, phraseNiveauDuCycle, presenterSources,
  type ActionAssistant, type ElementEtat, type EtatAssistant, type MessageEntraineur,
} from './Assistant.outils.ts'
import '../../styles/assistant.css'

const instant = () => new Date().toISOString()

// Sous 1 024 px, le retour du système ferme la page de l’entraîneur (RU-09).
function RetourPage({ onFermer }: { onFermer: () => void }) {
  useRetourSysteme(() => { onFermer(); return false })
  return null
}

async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte)
    return true
  } catch {
    return false
  }
}

/** Une zone de texte en lecture seule dont le contenu se sélectionne d’un coup : repli quand le presse-papiers refuse. */
function ZoneACopier({ texte }: { texte: string }) {
  return (
    <label className="champ">
      <span className="texte-3">Sélectionne tout et copie.</span>
      <textarea readOnly rows={5} value={texte} onFocus={(e) => e.currentTarget.select()} />
    </label>
  )
}

// Panneau « Entraîneur virtuel » (O-10) : panneau de 404 px à droite sur large, page plein écran sous 1 024 px.
// L’état de la conversation vient du Plan (`etat`, `envoyer`) : il se garde le temps que le Plan est ouvert (fermer le panneau n’efface rien).
// Rien n’est écrit dans le plan sans « Garder » ; aucune action en résine ici.
export function Assistant({
  etat, envoyer, large, cycleId, niveauDuCycle, premierCycle, onFermer, onOuvrirProfil, onChangementPlan, onVoir, onSurvol, onOuvrirFiche,
}: {
  etat: EtatAssistant
  envoyer: Dispatch<ActionAssistant>
  large: boolean
  /** Le cycle montré dans le Plan : c’est le plan que l’entraîneur voit. */
  cycleId: string | undefined
  niveauDuCycle: NiveauDetail
  premierCycle: boolean
  onFermer: () => void
  onOuvrirProfil?: () => void
  /** Le plan vient d’être écrit : le Plan se relit. */
  onChangementPlan: () => void
  /** « Voir dans le plan » (et « Modifier » : `modifier` vrai). */
  onVoir: (cible: CibleElement, options: { modifier: boolean; cycleId?: string }) => void
  /** Large : la case visée se surligne au survol ou au focus. */
  onSurvol: (cible: CibleElement | null) => void
  onOuvrirFiche: (ficheId: string) => void
}) {
  const enLigne = useEnLigne()
  const titre = useRef<HTMLHeadingElement>(null)
  const [mode, setMode] = useState<'copier_coller' | 'cle'>('copier_coller')
  const [modele, setModele] = useState('')
  const [cle, setCle] = useState<string | null>(null)
  const [reglagesLus, setReglagesLus] = useState(false)
  const [donnees, setDonnees] = useState<DonneesAssistant | null>(null)
  const [collage, setCollage] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [message, setMessage] = useState('') // une erreur locale (lecture, écriture)
  const [explique, setExplique] = useState<boolean | null>(null)
  const [aideOuverte, setAideOuverte] = useState(false)
  const [correctionCopiee, setCorrectionCopiee] = useState(false)
  const arret = useRef<AbortController | null>(null)
  // Dernier état, lu par les fonctions asynchrones (un « Garder tout ce qui reste » enchaîne plusieurs écritures).
  const etatRef = useRef(etat)
  useEffect(() => { etatRef.current = etat })

  const relireDonnees = useCallback(async () => {
    try { setDonnees(await lireDonneesAssistant()) } catch { setMessage('Ton plan n’a pas pu être lu. Réessaie.') }
  }, [])

  // À l’ouverture : réglages, clé, demande en attente (elle survit à la fermeture de l’app), plan.
  useEffect(() => {
    let vivant = true
    void (async () => {
      const [reglages, laCle, attente, dejaExplique] = await Promise.all([lireReglages(), lireCle(), lireDemandeEnAttente(), demandeDejaExpliquee()])
      if (!vivant) return
      setMode(modeDepuis(reglages)); setModele(modeleDepuis(reglages)); setCle(laCle); setExplique(dejaExplique); setReglagesLus(true)
      envoyer({ type: 'presélectionner_philosophie', philosophie: premierCycle ? 'lineaire' : 'accent_tournant' })
      if (attente) envoyer({ type: 'demande_retrouvee', demande: attente })
    })().catch(() => { if (vivant) setReglagesLus(true) })
    void relireDonnees()
    titre.current?.focus({ preventScroll: true })
    return () => { vivant = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- à l’ouverture seulement
  }, [])

  const etatSaisie = etatDeLaSaisie(mode, cle !== null, enLigne)

  // ——— Éléments qui ne s’appliquent plus ———
  const verifierLesElements = useCallback(async () => {
    try {
      const d = await lireDonneesAssistant()
      setDonnees(d)
      for (const m of etatRef.current.messages) {
        if (m.genre !== 'entraineur' || m.elements.length === 0) continue
        const perimes = elementsInapplicables(m.elements, planActuelDe(d), envApplication(d, instant(), m.trace), m.philosophie)
        envoyer({ type: 'ne_s_applique_plus', messageId: m.id, perimes })
      }
    } catch { /* la vérification est un confort : « Garder » dit de toute façon si l’élément ne tient plus */ }
  }, [envoyer])

  // ——— Envoyer ———
  const demandeActuelle = etat.saisie.trim()
  const pourCout = useDeferredValue(etat.saisie)
  const phraseDuCout = useMemo(() => {
    if (mode !== 'cle' || etatSaisie !== 'normal' || !donnees) return ''
    const p = preparerDemande(donnees, cycleId, pourCout.trim() === '' ? ' ' : pourCout, etat.typeDemande, etat.philosophie, jourLocal())
    return phraseCout(PROMPT_SYSTEME + p.messageCle, modele)
  }, [mode, etatSaisie, donnees, cycleId, pourCout, etat.typeDemande, etat.philosophie, modele])

  const envoyerLaDemande = async () => {
    if (demandeActuelle === '' || occupe) return
    setMessage(''); setOccupe(true)
    const maintenant = instant()
    const id = idDeDemande(maintenant, etat.messages.length)
    try {
      const d = await lireDonneesAssistant()
      setDonnees(d)
      if (mode === 'copier_coller') {
        const { demande, texteACopier } = await preparerEtEnregistrer(d, cycleId, demandeActuelle, etat.typeDemande, etat.philosophie, jourLocal(), id, maintenant)
        const copiee = await copier(texteACopier)
        envoyer({ type: 'demande_copiee', demande, presseRefuse: !copiee, ...(copiee ? {} : { texteAffiche: texteACopier }) })
        setCollage(''); setCorrectionCopiee(false)
        if (!explique) { setAideOuverte(false); setExplique(true); await noterDemandeExpliquee() }
      } else if (cle) {
        const p = preparerDemande(d, cycleId, demandeActuelle, etat.typeDemande, etat.philosophie, jourLocal())
        envoyer({ type: 'reflechir', id, texte: demandeActuelle })
        const controle = new AbortController()
        arret.current = controle
        try {
          const r = await demanderAvecCle(
            { cle, modele, messageCle: p.messageCle, ids: p.ids, texteDemande: demandeActuelle, signal: controle.signal,
              ...(etat.typeDemande === 'cycle' && etat.philosophie ? { philosophie: etat.philosophie } : {}) },
            d, cycleId, jourLocal(), maintenant, () => envoyer({ type: 'relancer_automatiquement' }),
          )
          if (controle.signal.aborted) return
          if (r.etat === 'afficher') { envoyer({ type: 'reponse', message: r.message }); void verifierLesElementsApres() }
          else envoyer({ type: 'echec', message: r.etat === 'echec' ? r.message : '', texteDemande: demandeActuelle, reessayable: true })
        } catch (e) {
          if (controle.signal.aborted || (e instanceof ErreurAssistant && e.type === 'annule')) return
          envoyer({ type: 'echec', message: e instanceof ErreurAssistant ? e.message : 'Le service ne répond pas, ton plan n’a pas été modifié.', texteDemande: demandeActuelle, reessayable: true })
        } finally { arret.current = null }
      }
    } catch {
      setMessage('La demande n’a pas pu être préparée. Rien n’a été changé dans ton plan.')
    }
    setOccupe(false)
  }
  // Après l’arrivée d’une réponse : le dernier état n’est lu qu’au rendu suivant.
  const verifierLesElementsApres = async () => { await new Promise((r) => setTimeout(r, 0)); await verifierLesElements() }

  const arreter = () => { arret.current?.abort(); envoyer({ type: 'arreter' }); setOccupe(false) }

  // ——— Copier-coller : lire la réponse collée ———
  const lireLaReponse = async () => {
    if (etat.etape.nom !== 'attente_collage' || collage.trim() === '' || occupe) return
    setOccupe(true); setMessage('')
    try {
      const d = await lireDonneesAssistant()
      const r = await lireLaReponseCollee(collage, etat.etape.demande, d, cycleId, jourLocal(), instant())
      if (r.etat === 'afficher') { envoyer({ type: 'reponse', message: r.message }); setCollage(''); void verifierLesElementsApres() }
      else if (r.etat === 'correction') { envoyer({ type: 'correction', demande: r.demande, message: r.message, presseRefuse: false }); setCollage(''); setCorrectionCopiee(false) }
      else { envoyer({ type: 'echec', message: r.message, texteDemande: etat.etape.demande.texteDemande, reessayable: true }); setCollage('') }
    } catch {
      setMessage('La réponse n’a pas pu être lue. Rien n’a été changé dans ton plan.')
    }
    setOccupe(false)
  }
  const copierLaCorrection = async () => {
    if (etat.etape.nom !== 'attente_collage' || !etat.etape.correction) return
    const { demande, correction } = etat.etape
    const ok = await copier(correction.message)
    setCorrectionCopiee(ok)
    if (!ok) envoyer({ type: 'correction', demande, message: correction.message, presseRefuse: true })
  }
  const abandonner = async () => {
    await effacerDemandeEnAttente()
    envoyer({ type: 'abandonner' }); setCollage('')
  }

  // ——— Trier ———
  const garder = async (m: MessageEntraineur, e: ElementEtat, modifier = false) => {
    if (occupe) return
    setOccupe(true); setMessage('')
    try {
      const niveauCycle = m.reponse.type === 'cycle' ? m.niveau?.choisi : undefined
      const application = await garderElement(e, m.trace, instant(), niveauCycle, m.philosophie)
      envoyer({ type: 'garder', messageId: m.id, elementId: e.id, application, ...(modifier ? { modifie: true } : {}) })
      onChangementPlan()
      await verifierLesElements()
      if (modifier) onVoir(e.cible, { modifier: true, ...(e.donnees.genre === 'phase' ? { cycleId: e.donnees.cycleId } : {}) })
    } catch (erreur) {
      // `appliquerElement` lève une phrase française : l’élément ne tient plus, il reste rejetable.
      envoyer({ type: 'ne_s_applique_plus', messageId: m.id, perimes: [
        ...m.elements.filter((x) => x.perime && x.id !== e.id).map((x) => ({ id: x.id, erreur: x.erreur ?? '' })),
        { id: e.id, erreur: erreur instanceof Error ? erreur.message : 'Cet élément ne s’applique plus.' },
      ] })
    }
    setOccupe(false)
  }
  const annuler = async (m: MessageEntraineur, e: ElementEtat) => {
    if (occupe) return
    // Un rejet s'annule sans toucher au plan : l'élément redevient « en attente ».
    if (!e.application) { envoyer({ type: 'annuler', messageId: m.id, elementId: e.id }); return }
    setOccupe(true); setMessage('')
    try {
      await annulerGarde(e.application)
      envoyer({ type: 'annuler', messageId: m.id, elementId: e.id })
      onChangementPlan()
      await verifierLesElements()
    } catch { setMessage('L’annulation n’a pas pu être enregistrée. Réessaie.') }
    setOccupe(false)
  }
  const toutGarder = async (m: MessageEntraineur) => {
    if (occupe) return
    setOccupe(true); setMessage('')
    for (const e of elementsRestants(m.elements)) {
      try {
        const niveauCycle = m.reponse.type === 'cycle' ? m.niveau?.choisi : undefined
        const application = await garderElement(e, m.trace, instant(), niveauCycle, m.philosophie)
        envoyer({ type: 'garder', messageId: m.id, elementId: e.id, application })
      } catch (erreur) {
        envoyer({ type: 'ne_s_applique_plus', messageId: m.id, perimes: [{ id: e.id, erreur: erreur instanceof Error ? erreur.message : 'Cet élément ne s’applique plus.' }] })
      }
    }
    onChangementPlan()
    await verifierLesElements()
    setOccupe(false)
  }

  // ——— Rendu ———
  const enAttente = etat.etape.nom === 'attente_collage' ? etat.etape : null
  const saisieLibre = etat.etape.nom !== 'attente_collage' && etat.etape.nom !== 'reflexion'
  const horsLigne = etatSaisie === 'hors_ligne'
  const Titre = large ? 'h2' : 'h1'

  const composeur = (
    <section className="assistant-saisie" aria-label="Ta demande">
      <div className="assistant-demandes">
        {/* Sans cycle montré, il n’y a ni phase ni semaine à ajuster : seul le brouillon de cycle a un sens. */}
        {DEMANDES_TOUTES_FAITES.filter((d) => d.type === 'cycle' || cycleId !== undefined).map((d) => (
          <button key={d.type} type="button" className="bouton-second" aria-pressed={etat.typeDemande === d.type} disabled={horsLigne || occupe}
            onClick={() => envoyer({ type: 'choisir_demande', demande: d.type })}>{d.libelle}</button>
        ))}
      </div>
      {etat.typeDemande === 'cycle' && etat.philosophie !== null && (
        // Brouillon de cycle : l’organisation est présélectionnée comme dans « Nouveau cycle » ; elle se change avant l’envoi.
        <div className="pile">
          <p className="mention">Organisation du cycle : {COURT_PHILOSOPHIE[etat.philosophie]}</p>
          <div className="choix deux" role="group" aria-label="Organisation du cycle">
            {PHILOSOPHIES.map((p: PhilosophieCycle) => (
              <button key={p} type="button" aria-pressed={etat.philosophie === p} title={ETIQUETTES_PHILOSOPHIE[p]}
                onClick={() => envoyer({ type: 'choisir_philosophie', philosophie: p })}>{p === 'lineaire' ? 'Linéaire' : 'Accent tournant'}</button>
            ))}
          </div>
        </div>
      )}
      <label className="champ">
        <span>Demande un ajustement…</span>
        <textarea
          rows={3} value={etat.saisie} disabled={horsLigne}
          onChange={(e) => envoyer({ type: 'saisir', texte: e.target.value })}
          // Entrée envoie, Maj+Entrée va à la ligne.
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void envoyerLaDemande() } }}
        />
      </label>
      {horsLigne && <p className="message-erreur" role="status">{PHRASE_HORS_LIGNE}</p>}
      {etat.typeDemande !== 'cycle' && <p className="mention">{phraseNiveauDuCycle(niveauDuCycle)}</p>}
      {mode === 'cle' && phraseDuCout !== '' && <p className="mention assistant-cout">{phraseDuCout}</p>}
      {mode === 'copier_coller' && (
        explique === false ? (
          <p className="information-demande texte-3">{PHRASE_PREMIERE_DEMANDE}</p>
        ) : explique ? (
          <div className="pile">
            <button type="button" className="bouton-discret assistant-aide" aria-expanded={aideOuverte} onClick={() => setAideOuverte(!aideOuverte)}>Ce que contient la demande</button>
            {aideOuverte && <p className="texte-3">{PHRASE_PREMIERE_DEMANDE}</p>}
          </div>
        ) : null
      )}
      <button type="button" className="bouton-second assistant-envoyer" disabled={demandeActuelle === '' || horsLigne || occupe} onClick={() => void envoyerLaDemande()}>
        {mode === 'copier_coller' ? 'Copier la demande' : 'Envoyer'}
      </button>
    </section>
  )

  const etapesCollage = enAttente && (
    <section className="assistant-etapes" aria-label="Copier-coller avec ton compte Claude">
      {enAttente.correction ? (
        <>
          <p className="avertissement-texte"><strong>{PHRASE_CORRECTION}</strong></p>
          {enAttente.correction.presseRefuse
            ? <ZoneACopier texte={enAttente.correction.message} />
            : <button type="button" className="bouton-second" onClick={() => void copierLaCorrection()}>Copier la correction</button>}
          {correctionCopiee && <p className="mention" role="status">Correction copiée.</p>}
        </>
      ) : (
        <ol className="assistant-liste-etapes">
          <li>
            {enAttente.presseRefuse && enAttente.texteAffiche !== undefined
              ? <><strong>1. Copie la demande</strong><ZoneACopier texte={enAttente.texteAffiche} /></>
              : <strong>1. Demande copiée</strong>}
          </li>
          <li>
            <strong>2. Colle-la dans une nouvelle conversation Claude</strong>
            <a className="bouton-second assistant-lien" href={ADRESSE_CLAUDE} target="_blank" rel="noopener noreferrer">Ouvrir Claude</a>
          </li>
        </ol>
      )}
      <label className="champ">
        <span>{enAttente.correction ? '3. Colle ici la nouvelle réponse de Claude' : '3. Copie la réponse de Claude (bouton de copie du bloc de code) et colle-la ici'}</span>
        <textarea rows={5} value={collage} onChange={(e) => setCollage(e.target.value)} />
      </label>
      <button type="button" className="bouton-second" disabled={collage.trim() === '' || occupe} onClick={() => void lireLaReponse()}>Lire la réponse</button>
      <button type="button" className="bouton-texte" onClick={() => void abandonner()}>Abandonner cette demande</button>
    </section>
  )

  const corps = (
    <div className="assistant-conversation" aria-live="polite">
      {etat.messages.length === 0 && etat.etape.nom !== 'attente_collage' && (
        <p className="texte-2">Demande un brouillon à l’entraîneur. Tu gardes, modifies ou rejettes chaque élément ; rien n’est écrit dans ton plan sans ton accord.</p>
      )}
      {etat.messages.map((m) => (m.genre === 'utilisateur'
        ? <p key={m.id} className="assistant-utilisateur">{m.texte}</p>
        : <MessageReponse
            key={m.id} m={m} large={large} occupe={occupe}
            onGarder={(e) => void garder(m, e)} onModifier={(e) => void garder(m, e, true)}
            onRejeter={(e) => envoyer({ type: 'rejeter', messageId: m.id, elementId: e.id })}
            onAnnuler={(e) => void annuler(m, e)}
            onVoir={(e) => onVoir(e.cible, { modifier: false, ...(e.donnees.genre === 'phase' ? { cycleId: e.donnees.cycleId } : {}) })}
            onSurvol={(e, actif) => { if (large) onSurvol(actif ? e.cible : null) }}
            onNiveau={(niveau) => envoyer({ type: 'choisir_niveau', messageId: m.id, niveau })}
            onToutGarder={() => void toutGarder(m)} onOuvrirFiche={onOuvrirFiche}
          />))}
      {etat.etape.nom === 'reflexion' && (
        <div className="assistant-reflexion" role="status">
          <p>L’entraîneur prépare un brouillon…</p>
          <div className="silhouette ligne-silhouette" /><div className="silhouette ligne-silhouette" /><div className="silhouette ligne-silhouette" />
          <button type="button" className="bouton-second" onClick={arreter}>Arrêter</button>
        </div>
      )}
      {etat.etape.nom === 'echec' && (
        <div className="assistant-echec" role="alert">
          <p className="message-erreur">{etat.etape.message}</p>
          <div className="assistant-echec-actions">
            {etat.etape.reessayable && <button type="button" className="bouton-second" onClick={() => envoyer({ type: 'reessayer' })}>Réessayer</button>}
            {mode === 'cle' && onOuvrirProfil && <button type="button" className="bouton-texte" onClick={onOuvrirProfil}>Ouvrir le Profil</button>}
          </div>
        </div>
      )}
      {etapesCollage}
      {message !== '' && <p className="message-erreur" role="alert">{message}</p>}
    </div>
  )

  const pasDeCle = (
    <div className="assistant-vide pile">
      <p>{PHRASE_PAS_DE_CLE}</p>
      {onOuvrirProfil && <button type="button" className="bouton-second" onClick={onOuvrirProfil}>Ajouter ma clé</button>}
      <button type="button" className="bouton-second" onClick={() => { void enregistrerMode('copier_coller').then(() => setMode('copier_coller')) }}>Utiliser le copier-coller</button>
    </div>
  )

  return (
    <div
      className={`assistant ${large ? 'assistant-panneau' : 'assistant-page'}`}
      role={large ? 'complementary' : undefined} aria-label={large ? 'Entraîneur virtuel' : undefined}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onFermer() } }}
    >
      {!large && <RetourPage onFermer={onFermer} />}
      <header className="assistant-tete">
        <Titre ref={titre} tabIndex={-1} className="titre moyen">Entraîneur virtuel</Titre>
        {mode === 'cle' && cle !== null && <span className="etiquette contour">Clé enregistrée ici</span>}
        <button type="button" className="bouton-second assistant-fermer" aria-label="Fermer l’entraîneur virtuel" onClick={onFermer}>
          <Icone nom="fermer" taille={24} />
        </button>
      </header>
      {!reglagesLus ? (
        <div className="chargement-forme"><div className="silhouette titre-silhouette" /></div>
      ) : etatSaisie === 'pas_de_cle' ? pasDeCle : (
        <>
          {corps}
          {saisieLibre && composeur}
        </>
      )}
    </div>
  )
}

function MessageReponse({
  m, large, occupe, onGarder, onModifier, onRejeter, onAnnuler, onVoir, onSurvol, onNiveau, onToutGarder, onOuvrirFiche,
}: {
  m: MessageEntraineur
  large: boolean
  occupe: boolean
  onGarder: (e: ElementEtat) => void
  onModifier: (e: ElementEtat) => void
  onRejeter: (e: ElementEtat) => void
  onAnnuler: (e: ElementEtat) => void
  onVoir: (e: ElementEtat) => void
  onSurvol: (e: ElementEtat, actif: boolean) => void
  onNiveau: (n: NiveauDetail) => void
  onToutGarder: () => void
  onOuvrirFiche: (ficheId: string) => void
}) {
  const { reponse } = m
  const sources = presenterSources(reponse.sources)
  const aDesElements = m.elements.length > 0
  const restants = elementsRestants(m.elements)
  const cycleCree = m.elements.some((e) => e.statut === 'garde')
  const reste = avertissementsDuBrouillon(m.elements, m.avertissements)
  return (
    <article className="assistant-reponse">
      {aDesElements && (
        <p className="assistant-reponse-tete">
          <span className="etiquette sepia">Brouillon</span>
          <span className="donnee">{phraseCompteur(m.elements)}</span>
        </p>
      )}
      <p>{reponse.resume}</p>
      {reponse.texte && <p>{reponse.texte}</p>}
      {reponse.questions && reponse.questions.length > 0 && (
        <ul className="liste-simple">{reponse.questions.map((q) => <li key={q}>{q}</li>)}</ul>
      )}
      {reponse.miseEnGarde && <Avertissement niveau="avertissement" titre="À savoir">{reponse.miseEnGarde}</Avertissement>}

      {m.niveau && (
        // L’entraîneur ne choisit jamais le niveau : il se choisit ici, présélectionné d’après les accents (F6).
        <fieldset className="assistant-niveau">
          <legend>Niveau du cycle</legend>
          {cycleCree ? (
            <p className="texte-3">Niveau {ETIQUETTES_NIVEAU[m.niveau.choisi].toLowerCase()} : le cycle est créé à ce niveau. Tu le changes dans l’en-tête du cycle.</p>
          ) : (
            <>
              <div className="choix-niveau" role="group" aria-label="Niveau du cycle">
                {(['simple', 'grandes_lignes', 'detaille'] as NiveauDetail[]).map((n) => (
                  <button key={n} type="button" aria-pressed={m.niveau?.choisi === n} onClick={() => onNiveau(n)}>
                    <strong>{ETIQUETTES_NIVEAU[n]}</strong><span>{EXEMPLES_NIVEAU[n]}</span>
                  </button>
                ))}
              </div>
              <p className="texte-3">{m.niveau.pourquoi}</p>
            </>
          )}
        </fieldset>
      )}

      {aDesElements && (
        <ul className="element-liste">
          {m.elements.map((e) => (
            <ElementProposition
              key={e.id} element={e}
              numeros={e.sources.map((n) => sources.numeroAffiche(n)).filter((n): n is number => n !== null)}
              avertissements={avertissementsDeLElement(e, m.avertissements)}
              annulable={e.statut !== 'en_attente'}
              annulationBloquee={annulationBloquee(m.elements, e.id)}
              occupe={occupe}
              voirDansLePlan={!large && e.statut === 'garde'}
              onGarder={() => onGarder(e)} onModifier={() => onModifier(e)} onRejeter={() => onRejeter(e)}
              onAnnuler={() => onAnnuler(e)} onVoir={() => onVoir(e)}
              onSurvol={(actif) => onSurvol(e, actif)}
            />
          ))}
        </ul>
      )}
      {reste.map((a, i) => (
        <Avertissement key={`${a.code}-${i}`} niveau={formeAffichage(a)} titre={`${a.code} · ${a.message}`}>{a.source}</Avertissement>
      ))}
      {m.informations.map((i) => <p key={i} className="texte-3">{i}</p>)}

      {reponse.justification.length > 0 && aDesElements && (
        <ul className="liste-simple texte-2">{reponse.justification.map((j) => <li key={j}>{j}</li>)}</ul>
      )}
      {sources.liste.length > 0 && (
        <section aria-label="Sources">
          <h3 className="mention">Sources</h3>
          <ol className="assistant-sources">
            {sources.liste.map((s) => (
              <li key={s.numero} value={s.numero}>
                {s.texte}
                {s.ficheId && <> <button type="button" className="bouton-discret" onClick={() => onOuvrirFiche(s.ficheId!)}>Voir la fiche</button></>}
              </li>
            ))}
          </ol>
        </section>
      )}
      {sources.livres.length > 0 && (
        <section aria-label="Lecture conseillée">
          <h3 className="mention">Lecture conseillée</h3>
          <ul className="liste-simple">{sources.livres.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}
      {restants.length > 0 && (
        <button type="button" className="bouton-discret" disabled={occupe} onClick={onToutGarder}>Garder tout ce qui reste</button>
      )}
    </article>
  )
}
