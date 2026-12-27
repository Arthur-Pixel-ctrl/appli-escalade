import { useEffect, useState } from 'react'
import { useRepos } from '../chrono/useRepos.ts'
import { RappelSecuriteBloc } from '../composants/RappelSecuriteBloc.tsx'
import { Confirmation } from '../composants/Confirmation.tsx'
import { MisesEnGarde } from './MisesEnGarde.tsx'
import { SaisieBlocs } from './SaisieBlocs.tsx'
import { AnnonceReprise } from './SeanceSolo.tsx'
import { useSignalerChangement } from './useSignalerChangement.ts'
import type { Salle } from '../donnees/salles.ts'
import {
  avancement, changerObjectif, demarrerSeanceGroupe, type EtatSeanceGroupe,
} from '../moteur/seanceGroupe.ts'
import { minutesEcoulees, type StatutEtape } from '../moteur/seanceSolo.ts'
import type { BlocGrimpe, EtapeSeance, ObjectifGroupe, SeanceGroupe } from '../moteur/types.ts'

interface Props {
  seance: SeanceGroupe
  salle: Salle
  /** Séance libre : « Seul » ou « En groupe », écrit au-dessus du titre (avec des objectifs, c'est leur numéro). */
  seul?: boolean
  /** Séance libre seul : l'échauffement à faire d'abord. */
  echauffement?: Extract<EtapeSeance, { forme: 'liste' }>
  // douleur = true quand la séance se termine après « Stop, ça fait mal ».
  onTerminer: (blocs: BlocGrimpe[], dureeMin: number, douleur?: boolean, echauffement?: StatutEtape) => void
  onQuitter: () => void
  // Séance de bloc limite : le rappel de sécurité du bloc s'affiche avant l'objectif (absent = rien).
  rappelBloc?: boolean
  // Reprise d'une séance gardée (H10) : voir SeanceSolo.
  etatInitial?: EtatSeanceGroupe
  onChangement?: (etat: EtatSeanceGroupe, douleurSignalee: boolean) => void
  douleurInitiale?: boolean
  repriseAnnoncee?: boolean
}

// Une séance où l'on note ses blocs : libre, seul ou en groupe, ou en groupe avec les objectifs du plan (un à la fois).
// On peut noter au fil de l'eau ou tout à la fin.
export function SeanceBlocs({
  seance, salle, seul = false, echauffement, onTerminer, onQuitter, rappelBloc, etatInitial, onChangement, douleurInitiale = false, repriseAnnoncee,
}: Props) {
  const [etat, setEtat] = useState(() => etatInitial ?? demarrerSeanceGroupe(Date.now()))
  const { blocs, position } = etat // position = objectif affiché
  const [maintenant, setMaintenant] = useState(() => Date.now())
  const repos = useRepos(seance.reposConseilleS)
  const [gardeOuverte, setGardeOuverte] = useState(douleurInitiale)
  useSignalerChangement(onChangement, etat, gardeOuverte)
  const [confirmeVide, setConfirmeVide] = useState(false)

  useEffect(() => {
    const minuteur = setInterval(() => setMaintenant(Date.now()), 30000)
    return () => clearInterval(minuteur)
  }, [])
  const minutes = minutesEcoulees(etat, maintenant)

  // Séance libre : aucun objectif, on note seulement les blocs grimpés.
  const objectif: ObjectifGroupe | undefined = seance.objectifs[position]
  const fait = objectif ? avancement(objectif, position, blocs) : 0

  const echauffementAFaire = echauffement !== undefined && (etat.echauffement ?? 'a_faire') === 'a_faire'
  const marquerEchauffement = (statut: StatutEtape) => {
    setEtat((avant) => ({ ...avant, echauffement: statut }))
    // Le bouton touché disparaît : le focus passe à la ligne qui le remplace (RU-14).
    if (statut !== 'a_faire') requestAnimationFrame(() => document.getElementById('ligne-echauffement')?.focus({ preventScroll: true }))
  }

  // Terminer sans aucun bloc noté : on demande confirmation (spécification T-09).
  const finir = (douleur?: boolean) => onTerminer(blocs, minutes, douleur, echauffement && (etat.echauffement ?? 'a_faire'))
  const terminer = () => (blocs.length === 0 ? setConfirmeVide(true) : finir())

  // Les mises en garde passent par-dessus : tout l'état de la séance est ici, rien n'est perdu.
  if (gardeOuverte) {
    return <MisesEnGarde apresDouleur onFermer={() => setGardeOuverte(false)} onTerminer={() => finir(true)} />
  }

  return (
    <main className="ecran serre">
      <div className="entete">
        <button className="bouton-discret" onClick={onQuitter}>Quitter</button>
        <span className="surtitre chiffres">{minutes} min · {blocs.length} {blocs.length > 1 ? 'blocs notés' : 'bloc noté'}</span>
      </div>

      {repriseAnnoncee && <AnnonceReprise />}

      {rappelBloc && <RappelSecuriteBloc />}

      <div className="pile">
        {objectif ? (
          <>
            <p className="surtitre">Objectif {position + 1} sur {seance.objectifs.length}</p>
            <h1 className="titre moyen">{objectif.libelle}</h1>
            {/* Borne de sécurité : on la rappelle sans jamais empêcher d'ajouter un essai. */}
            {objectif.essaisMaxParBloc !== undefined && (
              <p className="mention">{objectif.essaisMaxParBloc} {objectif.essaisMaxParBloc > 1 ? 'ESSAIS MAX' : 'ESSAI MAX'} PAR BLOC</p>
            )}
            <div className="jauge" role="img" aria-label={`${Math.min(fait, objectif.cible)} sur ${objectif.cible}`}>
              {Array.from({ length: objectif.cible }, (_, i) => <span key={i} className={i < fait ? 'actif' : ''} />)}
            </div>
          </>
        ) : (
          <>
            <p className="surtitre">{seul ? 'Seul' : 'En groupe'}</p>
            <h1 className="titre moyen">{seance.nom}</h1>
          </>
        )}
      </div>

      {echauffement && (echauffementAFaire ? (
        <section className="fiche echauffement" aria-labelledby="titre-echauffement">
          <div className="entete">
            <h2 className="sous-titre" id="titre-echauffement">{echauffement.titre}</h2>
            <span className="donnee">{echauffement.resume}</span>
          </div>
          <p className="texte-2">{echauffement.consigne}</p>
          <ul className="liste-simple">{echauffement.elements.map((el) => <li key={el}>{el}</li>)}</ul>
          <div className="deux-boutons egaux">
            <button className="bouton-second" onClick={() => marquerEchauffement('passee')}>Passer</button>
            <button className="bouton principal centre" onClick={() => marquerEchauffement('faite')}><strong>C’est fait</strong></button>
          </div>
        </section>
      ) : (
        <button id="ligne-echauffement" className="ligne" aria-label={`${echauffement.titre}, ${etat.echauffement === 'faite' ? 'fait' : 'passé'} : rouvrir`} onClick={() => marquerEchauffement('a_faire')}>
          <span>{echauffement.titre}</span><span>{etat.echauffement === 'faite' ? 'Fait' : 'Passé'}</span>
        </button>
      ))}

      <section className="pile section-blocs" aria-labelledby="titre-blocs">
        <h2 className="sous-titre" id="titre-blocs">Tes blocs</h2>
        <SaisieBlocs
          salle={salle} suivi={etat} conseillee={objectif?.couleurConseillee} essaisMax={objectif?.essaisMaxParBloc}
          onChanger={setEtat}
        />
      </section>

      {seance.objectifs.length > 1 && (
        <div>
          {seance.objectifs.map((o, p) => p !== position && (
            <button key={o.libelle} className="ligne" onClick={() => setEtat((avant) => changerObjectif(avant, p))}>
              <span>Objectif {p + 1} : {o.libelle}</span>
              <span className="chiffres">{Math.min(avancement(o, p, blocs), o.cible)} sur {o.cible}</span>
            </button>
          ))}
        </div>
      )}

      <div className="pile bas">
        <button className="bouton-second" onClick={repos.enCours ? repos.arreter : repos.lancer}>
          {repos.enCours ? `Repos en cours (${repos.texte}), arrêter` : `Lancer un repos de ${repos.texte}`}
        </button>
        {/* Une seule action principale à la fois : « C’est fait » tant que l'échauffement est ouvert, « Terminer » ensuite. */}
        <button className={echauffementAFaire ? 'bouton-second' : 'bouton principal centre'} onClick={terminer}>
          {echauffementAFaire ? 'Terminer la séance' : <strong>Terminer la séance</strong>}
        </button>
      </div>
      {/* (H22, H29) « Stop » discret, au pied de l'écran, pendant l'effort : pas pendant l'échauffement (H19), sauf si on grimpe déjà. */}
      {(!echauffementAFaire || blocs.length > 0) && (
        <button className="bouton-second stop-discret" onClick={() => setGardeOuverte(true)}>Stop, ça fait mal</button>
      )}

      <Confirmation
        ouverte={confirmeVide}
        titre="Aucun bloc noté"
        texte="Aucun bloc noté. Terminer quand même ?"
        libelleRester="Revenir à la séance"
        libelleAction="Terminer quand même"
        onRester={() => setConfirmeVide(false)}
        onAction={() => { setConfirmeVide(false); finir() }}
      />
    </main>
  )
}
