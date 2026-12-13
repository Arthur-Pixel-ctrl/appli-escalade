import { useEffect, useState } from 'react'
import { useRepos } from '../chrono/useRepos.ts'
import { RappelSecuriteBloc } from '../composants/RappelSecuriteBloc.tsx'
import { Confirmation } from '../composants/Confirmation.tsx'
import { Avertissement } from '../composants/Avertissement.tsx'
import { PastillePrise } from '../composants/PastillePrise.tsx'
import { MisesEnGarde } from './MisesEnGarde.tsx'
import { AnnonceReprise } from './SeanceSolo.tsx'
import { useSignalerChangement } from './useSignalerChangement.ts'
import type { Salle } from '../donnees/salles.ts'
import {
  annulerDernierBloc, avancement, changerObjectif as changerObjectifMoteur, demarrerSeanceGroupe, noterBloc, type EtatSeanceGroupe,
} from '../moteur/seanceGroupe.ts'
import { minutesEcoulees } from '../moteur/seanceSolo.ts'
import type { BlocGrimpe, ObjectifGroupe, SeanceGroupe as Seance } from '../moteur/types.ts'

interface Props {
  seance: Seance
  salle: Salle
  // douleur = true quand la séance se termine après « Stop, ça fait mal ».
  onTerminer: (blocs: BlocGrimpe[], dureeMin: number, douleur?: boolean) => void
  onQuitter: () => void
  // Séance de bloc limite : le rappel de sécurité du bloc s'affiche avant l'objectif (absent = rien).
  rappelBloc?: boolean
  // Reprise d'une séance gardée (H10) : voir SeanceSolo.
  etatInitial?: EtatSeanceGroupe
  onChangement?: (etat: EtatSeanceGroupe, douleurSignalee: boolean) => void
  douleurInitiale?: boolean
  repriseAnnoncee?: boolean
}

// Séance en groupe : un objectif à la fois, et la saisie d'un bloc en trois gestes
// (couleur, essais, résultat). On peut noter au fil de l'eau ou tout à la fin.
export function SeanceGroupe({
  seance, salle, onTerminer, onQuitter, rappelBloc, etatInitial, onChangement, douleurInitiale = false, repriseAnnoncee,
}: Props) {
  const [etat, setEtat] = useState(() => etatInitial ?? demarrerSeanceGroupe(Date.now()))
  const { blocs, position } = etat // position = objectif affiché
  const [couleur, setCouleur] = useState(seance.objectifs[position]?.couleurConseillee ?? salle.couleurs[0].nom)
  const [essais, setEssais] = useState(1)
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

  const changerObjectif = (p: number) => {
    setEtat((avant) => changerObjectifMoteur(avant, p))
    setCouleur(seance.objectifs[p].couleurConseillee ?? couleur)
    setEssais(1)
  }
  const noter = (enchaine: boolean) => {
    setEtat((avant) => noterBloc(avant, couleur, essais, enchaine))
    setEssais(1)
  }

  // Terminer sans aucun bloc noté : on demande confirmation (spécification T-09).
  const terminer = () => (blocs.length === 0 ? setConfirmeVide(true) : onTerminer(blocs, minutes))

  // Les mises en garde passent par-dessus : tout l'état de la séance est ici, rien n'est perdu.
  if (gardeOuverte) {
    return <MisesEnGarde apresDouleur onFermer={() => setGardeOuverte(false)} onTerminer={() => onTerminer(blocs, minutes, true)} />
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
            <p className="surtitre">Sans objectif</p>
            <h1 className="titre moyen">{seance.nom}</h1>
          </>
        )}
      </div>

      <section className="fiche pile-large" aria-labelledby="titre-noter">
        <span className="vis g" aria-hidden="true" /><span className="vis d" aria-hidden="true" />
        <h2 className="sous-titre titre-fiche" id="titre-noter">Noter un bloc</h2>

        <div className="couleurs" role="group" aria-label="Couleur du bloc">
          {salle.couleurs.map((c) => (
            <button key={c.nom} className="choix-couleur" aria-pressed={c.nom === couleur} onClick={() => setCouleur(c.nom)}>
              <PastillePrise couleur={c.hex} nom={c.nom} />{c.nom}
            </button>
          ))}
        </div>

        <div className="entete">
          <p className="libelle">Essais</p>
          <div className="compteur">
            <button aria-label="Un essai de moins" disabled={essais <= 1} onClick={() => setEssais((n) => Math.max(1, n - 1))}>−</button>
            <p className="chiffres" aria-live="polite">{essais}</p>
            <button aria-label="Un essai de plus" onClick={() => setEssais((n) => n + 1)}>+</button>
          </div>
        </div>

        {objectif?.essaisMaxParBloc !== undefined && essais > objectif.essaisMaxParBloc && (
          <Avertissement niveau="avertissement" titre={`Plus de ${objectif.essaisMaxParBloc} essais`}>
            Au-delà, la fatigue des doigts augmente le risque de blessure. Passe au bloc suivant si tu peux.
          </Avertissement>
        )}

        {/* Côte à côte : le second à gauche, le principal à droite, plus facile d'une main. */}
        <div className="deux-boutons egaux">
          <button className="bouton-second" onClick={() => noter(false)}>Pas encore</button>
          <button className="bouton principal centre" onClick={() => noter(true)}><strong>{essais === 1 ? 'Flashé' : 'Enchaîné'}</strong></button>
        </div>
      </section>

      <div>
        <button className="ligne" onClick={repos.enCours ? repos.arreter : repos.lancer}>
          <span>{repos.enCours ? 'Repos en cours, toucher pour arrêter' : 'Lancer un repos'}</span>
          <span className="chiffres">{repos.texte}</span>
        </button>
        {seance.objectifs.map((o, p) => p !== position && (
          <button key={o.libelle} className="ligne" onClick={() => changerObjectif(p)}>
            <span>Objectif {p + 1} : {o.libelle}</span>
            <span className="chiffres">{Math.min(avancement(o, p, blocs), o.cible)} sur {o.cible}</span>
          </button>
        ))}
        {blocs.length > 0 && (
          <button className="ligne" onClick={() => setEtat(annulerDernierBloc)}>
            <span>Annuler le dernier bloc</span>
            <span>{blocs[blocs.length - 1].couleur}, {blocs[blocs.length - 1].essais} {blocs[blocs.length - 1].essais > 1 ? 'essais' : 'essai'}</span>
          </button>
        )}
      </div>

      <button className="bouton-texte bas" onClick={terminer}>Terminer la séance</button>
      {/* (H22, 13/12) En groupe, on grimpe du début à la fin : « Stop » reste là, mais discret, au pied de l'écran. */}
      <button className="bouton-second stop-discret" onClick={() => setGardeOuverte(true)}>Stop, ça fait mal</button>

      <Confirmation
        ouverte={confirmeVide}
        titre="Aucun bloc noté"
        texte="Aucun bloc noté. Terminer quand même ?"
        libelleRester="Revenir à la séance"
        libelleAction="Terminer quand même"
        onRester={() => setConfirmeVide(false)}
        onAction={() => { setConfirmeVide(false); onTerminer(blocs, minutes) }}
      />
    </main>
  )
}
