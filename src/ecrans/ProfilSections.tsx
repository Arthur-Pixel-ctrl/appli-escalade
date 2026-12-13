import { useEffect, useId, useState } from 'react'
import { Confirmation } from '../composants/Confirmation.tsx'
import { Repli } from '../composants/Repli.tsx'
import { ErreurAssistant, verifierCle } from '../assistant/appel.ts'
import {
  MODELE_HAIKU, MODELE_SONNET, REDUCTIONS_DECHARGE, changerMemorisation, enregistrerCle, enregistrerMode, enregistrerModele, enregistrerRegles,
  enregistrerEtatCle, formaterEtatCle, lireCle, lireEtatCle, lireReglages, masquerCle, memoriserCleActive, modeDepuis, modeleDepuis, reglesDepuis, ressembleAUneCle, supprimerCle,
  type EtatCle, type ReglesChoisies,
} from './Reglages.outils.ts'

// Les deux sections du Profil qui ont leur propre état. Chacune porte son repli : son résumé se met à jour
// tout de suite, même fermée, et ce qu'on a saisi ne se perd pas quand on la referme.

// Section Règles : la semaine allégée de fin de phase. Valeurs prudentes par défaut.
export function SectionRegles() {
  const [regles, setRegles] = useState<ReglesChoisies | null>(null)
  const [message, setMessage] = useState('')
  useEffect(() => { void lireReglages().then((r) => setRegles(reglesDepuis(r))).catch(() => setRegles(reglesDepuis(undefined))) }, [])
  if (!regles) return null
  const changer = (suite: Partial<ReglesChoisies>) => { setRegles({ ...regles, ...suite }); setMessage('') }
  const resume = regles.dechargeActive ? `Semaine allégée : ${regles.dechargeReductionPct} %` : 'Semaine allégée : non'
  return (
    <div id="section-regles">
      <Repli titre="Règles" resume={resume}>
        <fieldset className="question">
          <legend>Semaine allégée en fin de phase</legend>
          <div className="choix deux">
            <button type="button" aria-pressed={regles.dechargeActive} onClick={() => changer({ dechargeActive: true })}>Oui</button>
            <button type="button" aria-pressed={!regles.dechargeActive} onClick={() => changer({ dechargeActive: false })}>Non</button>
          </div>
        </fieldset>
        {regles.dechargeActive && (
          <fieldset className="question">
            <legend>Réduction de la semaine allégée</legend>
            <div className="choix trois">
              {REDUCTIONS_DECHARGE.map((n) => (
                <button type="button" key={n} aria-pressed={regles.dechargeReductionPct === n} onClick={() => changer({ dechargeReductionPct: n })}>{n} %</button>
              ))}
            </div>
          </fieldset>
        )}
        <p className="texte-3">Valeurs prudentes par défaut.</p>
        <button type="button" className="bouton-second" onClick={async () => {
          try { await enregistrerRegles(regles); setMessage('Règles enregistrées.') } catch { setMessage('Les règles n’ont pas pu être enregistrées. Réessaie.') }
        }}>Enregistrer les règles</button>
        <p className="texte-3" role="status" aria-live="polite">{message}</p>
      </Repli>
    </div>
  )
}

// Section Entraîneur virtuel : la clé reste sur cet appareil, jamais synchronisée ni exportée.
// Une fois saisie, on n'en montre que le début et la fin.
export function SectionEntraineur() {
  const idAide = useId()
  const [pret, setPret] = useState(false)
  const [cleEnregistree, setCleEnregistree] = useState<string | null>(null)
  const [saisie, setSaisie] = useState('')
  const [afficher, setAfficher] = useState(false)
  const [memoriser, setMemoriser] = useState(true)
  const [modele, setModele] = useState(MODELE_HAIKU)
  const [mode, setMode] = useState<'copier_coller' | 'cle'>('copier_coller')
  const [confirmer, setConfirmer] = useState(false)
  const [message, setMessage] = useState('')
  const [etatCle, setEtatCle] = useState<EtatCle | undefined>()
  const [verification, setVerification] = useState(false)
  const [erreurVerif, setErreurVerif] = useState('')

  useEffect(() => {
    void (async () => {
      try {
        setCleEnregistree(await lireCle())
        setEtatCle(await lireEtatCle())
        setMemoriser(await memoriserCleActive())
        const reglages = await lireReglages()
        setModele(modeleDepuis(reglages))
        setMode(modeDepuis(reglages))
      } catch { /* l'écran reste utilisable : on repart des valeurs par défaut */ }
      setPret(true)
    })()
  }, [])
  if (!pret) return null

  const enregistrer = async () => {
    const cle = saisie.trim()
    if (cle === '') { setMessage('Colle ta clé dans le champ.'); return }
    try {
      await enregistrerCle(cle, memoriser)
      setCleEnregistree(cle); setEtatCle(undefined); setErreurVerif('')
      setSaisie(''); setAfficher(false)
      // On avertit sans bloquer : la clé est gardée même si elle a un format inattendu.
      setMessage(ressembleAUneCle(cle) ? 'Clé enregistrée sur cet appareil.' : 'Clé enregistrée. Elle ne commence pas par « sk-ant- » : vérifie que c’est la bonne.')
    } catch { setMessage('La clé n’a pas pu être enregistrée. Réessaie.') }
  }
  const verifier = async () => {
    if (!cleEnregistree || verification) return
    setErreurVerif('')
    if (navigator.onLine === false) { setErreurVerif('Tu es hors ligne : la vérification a besoin du réseau.'); return }
    setVerification(true)
    try {
      const { etat } = await verifierCle({ cle: cleEnregistree })
      setEtatCle(await enregistrerEtatCle(etat, new Date().toISOString()))
    } catch (e) {
      // Panne ou limite : on n'enregistre rien, la clé n'est pas jugée.
      setErreurVerif(e instanceof ErreurAssistant ? e.message : 'La vérification n’a pas pu se faire. Réessaie.')
    }
    setVerification(false)
  }
  const choisirMode = async (m: 'copier_coller' | 'cle') => {
    setMode(m)
    try { await enregistrerMode(m); setMessage('') } catch { setMessage('Le choix n’a pas pu être enregistré. Réessaie.') }
  }
  const choisirModele = async (m: string) => {
    setModele(m)
    try { await enregistrerModele(m); setMessage('') } catch { setMessage('Le choix du modèle n’a pas pu être enregistré. Réessaie.') }
  }

  return (
    <div id="section-entraineur">
      <Repli titre="Entraîneur virtuel" resume={mode === 'copier_coller' ? 'Copier-coller' : cleEnregistree ? 'Clé enregistrée' : 'Pas de clé'}>
        <fieldset className="question">
          <legend>Comment joindre l’entraîneur</legend>
          <div className="choix-niveau">
            <button type="button" aria-pressed={mode === 'copier_coller'} onClick={() => void choisirMode('copier_coller')}>
              Copier-coller avec ton compte Claude
              <span>Rien à payer en plus : tu colles la demande dans Claude, puis sa réponse ici.</span>
            </button>
            <button type="button" aria-pressed={mode === 'cle'} onClick={() => void choisirMode('cle')}>
              Avec une clé API
              <span>Plus direct, mais chaque demande est payée avec ta clé.</span>
            </button>
          </div>
        </fieldset>
        {mode === 'cle' && (<>
        {cleEnregistree ? (
          <div className="pile">
            <p className="libelle">Clé API Claude</p>
            <p className="donnee" data-testid="cle-masquee">{masquerCle(cleEnregistree)}</p>
            {etatCle && <p className="texte-3" data-testid="cle-etat">{formaterEtatCle(etatCle, new Date())}</p>}
            <button type="button" className="bouton-second" aria-busy={verification} onClick={() => void verifier()}>
              {verification ? 'Vérification…' : 'Vérifier la clé'}
            </button>
            {erreurVerif && <p className="mention" role="status" aria-live="polite">{erreurVerif}</p>}
            <button type="button" className="bouton-texte" onClick={() => setConfirmer(true)}>Retirer la clé</button>
          </div>
        ) : (
          <div className="pile">
            <label className="champ">Clé API Claude
              <input name="cleApiClaude" type={afficher ? 'text' : 'password'} autoComplete="off" spellCheck={false} autoCapitalize="off"
                aria-describedby={idAide} value={saisie} onChange={(e) => { setSaisie(e.target.value); setMessage('') }} />
            </label>
            <button type="button" className="bouton-texte" aria-pressed={afficher} onClick={() => setAfficher(!afficher)}>{afficher ? 'Masquer' : 'Afficher'}</button>
            <button type="button" className="bouton-second" onClick={enregistrer}>Enregistrer la clé</button>
          </div>
        )}
        <p className="texte-3">Crée dans la Console Claude (platform.claude.com) une clé réservée à cette app, avec une date d’expiration et une limite de dépense. Retire-la au moindre doute.</p>
        <p className="texte-3" id={idAide}>Elle reste sur cet appareil. Elle n’est jamais envoyée à notre serveur ni synchronisée, ni mise dans tes sauvegardes. Chaque demande à l’entraîneur est payée avec ta clé.</p>

        <label className="case">
          <input type="checkbox" checked={memoriser} onChange={async (e) => {
            setMemoriser(e.target.checked)
            try { await changerMemorisation(e.target.checked) } catch { setMessage('Le choix n’a pas pu être enregistré. Réessaie.') }
          }} />
          <span>Mémoriser la clé sur cet appareil</span>
        </label>
        <p className="texte-3">Décochée, la clé reste en mémoire le temps de l’onglet, puis elle disparaît.</p>

        <fieldset className="question">
          <legend>Modèle de l’entraîneur</legend>
          <div className="choix deux">
            <button type="button" aria-pressed={modele === MODELE_HAIKU} onClick={() => void choisirModele(MODELE_HAIKU)}>Haiku (par défaut, le moins cher)</button>
            <button type="button" aria-pressed={modele === MODELE_SONNET} onClick={() => void choisirModele(MODELE_SONNET)}>Sonnet (plus soigné, environ 15 fois plus cher)</button>
          </div>
        </fieldset>
        </>)}
        {/* Le panneau de l’entraîneur (D-23) est en ligne : « Entraîneur » dans l’en-tête du Plan. La phrase sur la clé ne sert qu’en mode clé. */}
        <p className="texte-3">{mode === 'cle' ? 'Ta clé reste sur cet appareil : saisis-la sur chaque appareil où tu prépares ton plan. ' : ''}L’entraîneur s’ouvre avec le bouton « Entraîneur » du Plan.</p>
        <p className="texte-3" role="status" aria-live="polite">{message}</p>
      </Repli>

      <Confirmation
        ouverte={confirmer}
        titre="Retirer la clé ?"
        texte="La clé sera effacée de cet appareil. L’entraîneur ne marchera plus tant que tu n’en auras pas remis une."
        libelleAction="Retirer la clé"
        danger
        onRester={() => setConfirmer(false)}
        onAction={async () => {
          try { await supprimerCle(); setCleEnregistree(null); setMessage('Clé supprimée.') } catch { setMessage('La clé n’a pas pu être supprimée. Réessaie.') }
          setConfirmer(false)
        }}
      />
    </div>
  )
}
