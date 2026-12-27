import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { preparerSon } from '../../chrono/signaux.ts'
import { classeSeance, FAMILLES, familleDe } from '../../composants/couleursSeance.ts'
import { PanneauLateral } from '../../composants/PanneauLateral.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import type { Protocole } from '../../donnees/bibliotheque/types.ts'
import type { ResultatTest } from '../../donnees/modele.ts'
import { accorder, formaterValeur, type TestRepere } from '../Bilan.outils.ts'
import { Fleches } from '../plan/Fleches.tsx'
import { ChronoTest } from './ChronoTest.tsx'
import { SaisieTest } from './SaisieTest.tsx'
import { dateCourte, ecartAvec, GRILLE, valeurSaisie, type Saisie } from './tableau.outils.ts'

/** Ce que montre la fenêtre : un résultat à noter, un résultat déjà noté, ou seulement le test. */
export type VueTest =
  | { nom: 'saisie'; saisie: Saisie; avant?: ResultatTest; correction?: boolean }
  | { nom: 'resultat'; resultat: ResultatTest; avant?: ResultatTest }
  | { nom: 'lecture'; phrase: string } // pas encore pour toi, à venir, pas fait

/** La fenêtre d'un test, une seule à la fois : on touche une case, on fait le test, on note, on passe au suivant. */
export function FenetreTest({ cle, titre, fiche, test, vue, aujourdhui, historique, message, position, erreurEcriture, onSaisir, onEnregistrer, onPasser, onCorriger, onRefaire, onEffacer, onStop, onFermer }: {
  cle: string // change quand la fenêtre montre autre chose : la lecture repart du haut
  titre: string
  fiche: Protocole
  test?: TestRepere // absent : un test qui se lit sans nombre
  vue: VueTest
  aujourdhui: string
  historique: ResultatTest[]
  message?: ReactNode // « Montée de pied : 92 cm, enregistré. »
  position?: { rang: number; total: number; precedent?: () => void; suivant?: () => void }
  erreurEcriture: boolean
  onSaisir: (s: Saisie) => void
  onEnregistrer: (valeur: number) => void
  onPasser?: () => void // absent hors d'un bilan
  onCorriger: () => void
  onRefaire?: () => void // un test hors bilan se refait quand on veut
  onEffacer: () => void
  onStop: () => void
  onFermer: () => void
}) {
  const idTitre = useId()
  const corps = useRef<HTMLElement>(null)
  const [chrono, setChrono] = useState(false)
  const [erreur, setErreur] = useState(false)
  const [cleVue, setCleVue] = useState(cle)
  if (cleVue !== cle) { setCleVue(cle); setErreur(false); setChrono(false) }
  useEffect(() => { corps.current?.parentElement?.scrollTo(0, 0) }, [cle])

  // Ce qui vient de changer sous le champ doit se voir, même si la consigne est longue.
  const montrer = (quoi: string) => requestAnimationFrame(() => corps.current?.querySelector(quoi)?.scrollIntoView({ block: 'nearest' }))
  const enSaisie = vue.nom === 'saisie' && test !== undefined
  const enregistrer = () => {
    if (!enSaisie) return
    const valeur = valeurSaisie(test, vue.saisie)
    if (valeur === null) {
      setErreur(true)
      montrer('.saisie-retour')
      return
    }
    onEnregistrer(valeur)
    // Le titre de ce qui s'affiche ensuite est lu ; un second appui sur le même bouton n'enregistre rien.
    requestAnimationFrame(() => document.getElementById(idTitre)?.focus({ preventScroll: true }))
  }
  // Noter la grille n'est pas un effort : rien à arrêter.
  const enEffort = enSaisie && !vue.correction && test.id !== GRILLE

  const pied = enSaisie ? (
    <>
      {onPasser && !vue.correction && <button type="button" className="bouton-second" onClick={onPasser}>Passer</button>}
      <button type="button" className="bouton principal centre" onClick={enregistrer}><strong>{vue.correction ? 'Corriger' : 'Enregistrer'}</strong></button>
      {enEffort && <button type="button" className="bouton-second stop-discret" onClick={onStop}>Stop, ça fait mal</button>}
    </>
  ) : undefined

  return (
    <PanneauLateral
      idTitre={idTitre} bas pied={pied}
      onFermer={() => (chrono ? setChrono(false) : onFermer())} onFermeture={onFermer}
      tete={position ? (
        <div className="fenetre-tete">
          <p className="mention">{position.rang} sur {position.total}</p>
          <Fleches libellePrecedent="Test précédent" libelleSuivant="Test suivant" precedent={position.precedent} suivant={position.suivant} />
        </div>
      ) : <div className="fenetre-tete"><p className="mention">Hors bilan</p></div>}
      superposition={chrono && enSaisie ? (
        <ChronoTest
          titre={titre} onAnnuler={() => setChrono(false)} onStop={onStop}
          onArret={(s) => { setChrono(false); setErreur(false); onSaisir({ ...vue.saisie, texte: String(s) }); montrer('.saisie-retour') }}
        />
      ) : undefined}
    >
      <article ref={corps} className={`fenetre-test ${classeSeance(fiche.qualite)}`}>
        <div role="status">{message}</div>
        <div className="pile">
          <p className="mention avec-pastille"><PastilleSeance qualite={fiche.qualite} />{FAMILLES.find((f) => f.id === familleDe(fiche.qualite))!.nom} · {fiche.dureeMin} min</p>
          <h2 id={idTitre} tabIndex={-1} className="titre moyen">{titre}</h2>
        </div>

        {vue.nom === 'lecture' && <p>{vue.phrase}</p>}
        {vue.nom === 'resultat' && test && <Resultat test={test} resultat={vue.resultat} avant={vue.avant} />}

        {/* Pendant le test, la consigne d'abord ; pour relire un résultat, elle attend sous un repli. */}
        {enSaisie && !vue.correction && <Consigne fiche={fiche} />}
        {enSaisie && (
          <SaisieTest
            test={test} saisie={vue.saisie} avant={vue.avant} aujourdhui={aujourdhui} erreur={erreur}
            onSaisir={(s) => { setErreur(false); onSaisir(s) }}
            onChrono={() => { preparerSon(); setChrono(true) }}
          />
        )}
        {erreurEcriture && <p className="message-erreur" role="alert">Le résultat n’a pas pu être enregistré. Réessaie.</p>}

        {!enSaisie && test && historique.length > 1 && <Historique test={test} resultats={historique} />}
        {vue.nom === 'lecture' && !test && <Consigne fiche={fiche} />}
        {vue.nom !== 'saisie' && test && <Repli titre="Comment faire" niveau={3} pliablePartout><Consigne fiche={fiche} /></Repli>}
        {vue.nom === 'resultat' && onRefaire && <button type="button" className="bouton principal centre" onClick={onRefaire}><strong>Refaire ce test</strong></button>}
        {vue.nom === 'resultat' && <button type="button" className="bouton-second" onClick={onCorriger}>Corriger ce résultat</button>}
        {vue.nom === 'saisie' && vue.correction && <button type="button" className="bouton-texte" onClick={onEffacer}>Effacer ce résultat</button>}
      </article>
    </PanneauLateral>
  )
}

/** La consigne : les étapes de la fiche quand elle en a, sinon une phrase par ligne, pour suivre d'un coup d'œil entre deux essais. */
function Consigne({ fiche }: { fiche: Protocole }) {
  const phrases = fiche.consigne.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/)
  if (fiche.id === GRILLE || (fiche.forme !== 'liste' && phrases.length === 1)) return <p>{fiche.consigne}</p>
  return (
    <div className="pile consigne-test">
      {fiche.forme === 'liste' && <p>{fiche.consigne}</p>}
      <ol>{(fiche.forme === 'liste' ? fiche.elements : phrases).map((e) => <li key={e}>{e}</li>)}</ol>
    </div>
  )
}

function Resultat({ test, resultat, avant }: { test: TestRepere; resultat: ResultatTest; avant?: ResultatTest }) {
  const ecart = ecartAvec(test, avant, resultat)
  return (
    <div className="resultat-test">
      <p><b>{formaterValeur(resultat.valeur)}</b> {accorder(resultat.valeur, test.unite)}</p>
      {ecart && <p className="donnee">{ecart.texte}{ecart.progres ? ', en progrès' : ''}</p>}
      {avant && !ecart && <p className="texte-3">Ce n’est pas le même bloc que la fois d’avant : les deux nombres ne se comparent pas.</p>}
      {resultat.note && <p>{resultat.note}</p>}
      <p className="texte-3">Noté le {dateCourte(resultat.date)}{test.sensProgres === 'baisse' ? ' · ici, plus c’est petit, mieux c’est' : ''}</p>
    </div>
  )
}

/** Tous les résultats du test, une barre par date : la longueur suit la valeur. */
function Historique({ test, resultats }: { test: TestRepere; resultats: ResultatTest[] }) {
  const max = Math.max(...resultats.map((r) => r.valeur), 1)
  return (
    <section className="pile">
      <h3 className="mention">Tes résultats, en {test.unite}</h3>
      <ul className="historique-test">
        {resultats.map((r) => (
          <li key={r.id}>
            <span className="donnee">{dateCourte(r.date)}</span>
            <span className="historique-piste"><span style={{ width: `${(100 * r.valeur) / max}%` }} /></span>
            <b className="chiffres">{formaterValeur(r.valeur)}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}
