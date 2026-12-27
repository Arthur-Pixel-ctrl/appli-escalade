import { useEffect, useState } from 'react'
import {
  bilanEtapes, demarrerSeanceSolo, etapeEnCours, marquerEtape, minutesEcoulees, type EtatSeanceSolo, type StatutEtape,
} from '../moteur/seanceSolo.ts'
import type { EtapeSeance, SeanceGuidee } from '../moteur/types.ts'
import { useRepos } from '../chrono/useRepos.ts'
import { RangeeSeance } from '../composants/RangeeSeance.tsx'
import { RappelSecuriteBloc } from '../composants/RappelSecuriteBloc.tsx'
import { lireExercicesPerso } from '../donnees/plan.ts'
import { casesDepuisEtapes, toutesLesFiches } from '../regles/index.ts'
import { Chrono } from './Chrono.tsx'
import { useSignalerChangement } from './useSignalerChangement.ts'

export type { StatutEtape }

/** R-1 : une annotation (pas un avertissement) qui disparaît au premier geste. */
export function AnnonceReprise() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const masquer = () => setVisible(false)
    // Au clic, pas à l'appui : sinon l'écran remonte sous le doigt et le geste tombe à côté du bouton visé.
    document.addEventListener('click', masquer, { once: true })
    document.addEventListener('keydown', masquer, { once: true })
    return () => { document.removeEventListener('click', masquer); document.removeEventListener('keydown', masquer) }
  }, [])
  return visible ? <p className="annotation" role="status">Séance reprise là où tu l’avais laissée.</p> : null
}

interface Props {
  seance: SeanceGuidee
  onTerminer: (statuts: StatutEtape[], dureeMin: number) => void
  onQuitter: () => void
  // Séance de bloc limite : le rappel de sécurité du bloc s'affiche en tête (absent = rien).
  rappelBloc?: boolean
  // Texte du bouton de fin (par défaut « Terminer la séance ») : « Passer au groupe » pour un mini-bloc joué avant.
  libelleTerminer?: string
  // Reprise d'une séance gardée (H10) : l'état du moteur à reprendre (absent = on démarre), prévenir à chaque changement,
  // annoncer la reprise.
  etatInitial?: EtatSeanceSolo
  onChangement?: (etat: EtatSeanceSolo) => void
  repriseAnnoncee?: boolean
}

// Séance guidée : la liste des étapes, celle en cours ouverte avec son action principale.
export function SeanceSolo({
  seance, onTerminer, onQuitter, rappelBloc, libelleTerminer = 'Terminer la séance', etatInitial, onChangement, repriseAnnoncee,
}: Props) {
  const [etat, setEtat] = useState(() => etatInitial ?? demarrerSeanceSolo(seance, Date.now()))
  const [chronoOuvert, setChronoOuvert] = useState(false)
  useSignalerChangement(onChangement, etat)
  // Les fiches donnent leur couleur aux carrés ; celles des exercices perso arrivent un instant après.
  const [fiches, setFiches] = useState(() => toutesLesFiches([]))
  useEffect(() => { lireExercicesPerso().then((persos) => setFiches(toutesLesFiches(persos))).catch(() => {}) }, [])
  // L'heure est un état : elle se met à jour toutes les 30 s, donc la durée affichée aussi.
  const [maintenant, setMaintenant] = useState(() => Date.now())
  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 30000)
    return () => clearInterval(minuteur)
  }, [])

  const { statuts } = etat
  const enCours = etapeEnCours(etat) // -1 si tout est fait
  const etape: EtapeSeance | undefined = seance.etapes[enCours]
  const minutes = minutesEcoulees(etat, maintenant)
  const marquer = (statut: 'faite' | 'passee') => setEtat((avant) => marquerEtape(avant, statut))
  const terminer = () => onTerminer(bilanEtapes(seance, etat).map((e) => e.statut), minutes)

  if (chronoOuvert && etape?.forme === 'chrono') {
    return (
      <Chrono
        titre={etape.titre}
        detail={etape.detail}
        mot={etape.mot}
        config={etape.config}
        onQuitter={(raison) => {
          setChronoOuvert(false)
          if (raison === 'termine') marquer('faite')
        }}
      />
    )
  }

  return (
    <main className="ecran serre">
      {repriseAnnoncee && <AnnonceReprise />}
      <div className="pile">
        <div className="entete">
          <button className="bouton-discret" onClick={onQuitter}>Quitter</button>
          <span className="surtitre chiffres">
            {minutes} min · {enCours === -1 ? 'tout est fait' : `étape ${enCours + 1} sur ${seance.etapes.length}`}
          </span>
        </div>
        <h1 className="titre moyen">{seance.nom}</h1>
        {/* La même rangée que dans le plan (H42) : elle se remplit au fil de la séance. */}
        <div role="img" className="rangee-en-seance" aria-label={`${statuts.filter((s) => s !== 'a_faire').length} étapes traitées sur ${statuts.length}`}>
          <RangeeSeance cases={casesDepuisEtapes(seance.etapes, 'echauffement', fiches)}
            etatDe={(i) => (i === enCours ? 'encours' : statuts[i] === 'a_faire' ? 'a_venir' : statuts[i])} />
        </div>
      </div>

      {rappelBloc && <RappelSecuriteBloc />}

      <ol className="etapes">
        {seance.etapes.map((e, i) =>
          i === enCours ? (
            <li key={e.id} className="etape ouverte">
              <div className="entete">
                <span className="etiquette-etape"><span className="repere en-cours">{i + 1}</span><span className="etiquette">En cours</span></span>
                {'preuve' in e && <span className="surtitre">{e.preuve}</span>}
              </div>
              <h2 className="titre moyen">{e.titre}</h2>
              <p className="texte-2">{e.consigne}</p>

              {e.forme === 'liste' && (
                <ul className="liste-simple">{e.elements.map((el) => <li key={el}>{el}</li>)}</ul>
              )}
              {e.forme === 'essais' && <Essais reposS={e.reposS} />}

              {e.forme === 'chrono' ? (
                <button className="bouton principal centre" onClick={() => setChronoOuvert(true)}><strong>Lancer le chrono</strong></button>
              ) : (
                <button className="bouton principal centre" onClick={() => marquer('faite')}><strong>C’est fait</strong></button>
              )}

            </li>
          ) : (
            <li key={e.id} className={statuts[i] === 'a_faire' ? 'etape' : 'etape traitee'}>
              <span className="repere" aria-hidden="true">{i + 1}</span>
              <span className="etape-titre">{e.titre}</span>
              <span className="donnee">{statuts[i] === 'faite' ? 'Fait' : statuts[i] === 'passee' ? 'Passée' : e.resume}</span>
            </li>
          ),
        )}
      </ol>

      <div className="deux-boutons bas">
        {enCours !== -1 && <button className="bouton-second" onClick={() => marquer('passee')}>Passer l’étape</button>}
        <button className={enCours === -1 ? 'bouton principal centre' : 'bouton-second'} onClick={terminer}>
          {enCours === -1 ? <strong>{libelleTerminer}</strong> : libelleTerminer}
        </button>
      </div>
    </main>
  )
}

// Compteur d'essais avec repos conseillé entre deux essais.
function Essais({ reposS }: { reposS: number }) {
  const [essais, setEssais] = useState(0)
  const repos = useRepos(reposS)

  return (
    <div className="essais">
      <div>
        <p className="surtitre">Essais</p>
        <p className="grand-chiffre chiffres">{essais}</p>
      </div>
      <div>
        <p className="surtitre">{repos.enCours ? 'Repos restant' : 'Repos conseillé'}</p>
        <p className="grand-chiffre chiffres">{repos.texte}</p>
      </div>
      <button className="bouton-second" onClick={() => { setEssais((n) => n + 1); repos.lancer() }}>Essai fait, lancer le repos</button>
    </div>
  )
}
