import { useCallback, useEffect, useRef, useState } from 'react'
import { enregistrerProfil, enregistrerSeance, jourLocal, lireProfil, type Brouillon } from './donnees/base.ts'
import type { Profil as TypeProfil } from './donnees/profil.ts'
import type { ExercicePerso } from './donnees/modele.ts'
import { salleParId } from './donnees/salles.ts'
import { surMiseAJourDisponible } from './miseAJour.ts'
import { lireCycles, lireExercicesPerso } from './donnees/plan.ts'
import { toutesLesFiches, type FicheVerif } from './regles/index.ts'
import { Bienvenue } from './ecrans/Bienvenue.tsx'
import { Compte } from './ecrans/Compte.tsx'
import { Debrief } from './ecrans/Debrief.tsx'
import { MesTests } from './ecrans/bilan/MesTests.tsx'
import type { BilanDeCycle } from './ecrans/bilan/tableau.outils.ts'
import {
  avecDureteReelle, brouillonDeSeanceEnCours, brouillonEnBref, brouillonGroupe, brouillonLibre, brouillonSolo, lancementDepuisPlan, lancementLibre, rappelBlocPour,
  type DemandeLancement, type Lancement,
} from './ecrans/lancement.ts'
import { ficheSeanceGardee } from './ecrans/accueil.outils.ts'
import { Chargement, Erreur } from './ecrans/Erreur.tsx'
import { MisesEnGarde } from './ecrans/MisesEnGarde.tsx'
import { supabase } from './compte/client.ts'
import { useSession } from './compte/session.ts'
import { lireEtat, surDonneesChangees } from './donnees/stockage.ts'
import {
  aReprendre, decalerApresInterruption, effacerSeanceEnCours, garderSeanceEnCours, lireSeanceEnCours, resumeSeanceEnCours,
  type SeanceEnCours,
} from './donnees/seanceEnCours.ts'
import { demarrerSynchroAutomatique, surCompteLie } from './synchro/automatique.ts'
import { serveurSupabase } from './synchro/serveurSupabase.ts'
import { synchroniser } from './synchro/synchro.ts'
import { Confirmation } from './composants/Confirmation.tsx'
import { Questions } from './ecrans/Questions.tsx'
import { SeanceEnBref } from './ecrans/SeanceEnBref.tsx'
import { SeanceBlocs } from './ecrans/SeanceBlocs.tsx'
import { SeanceSolo, type StatutEtape } from './ecrans/SeanceSolo.tsx'
import type { BlocGrimpe } from './moteur/types.ts'
import type { EtatSeanceEnBref } from './moteur/seanceEnBref.ts'
import type { EtatSeanceGroupe } from './moteur/seanceGroupe.ts'
import type { EtatSeanceSolo } from './moteur/seanceSolo.ts'
import { MiseEnPage } from './miseEnPage/MiseEnPage.tsx'
import type { Demande, Espace } from './miseEnPage/navigation.ts'
import { espaceDepuisAdresse, hashAvecEspace } from './miseEnPage/espaceAdresse.ts'
import { useRetourSysteme } from './miseEnPage/retour.ts'

// Ce qui occupe l'écran. Une séance suit toujours le même chemin :
// séance → trois questions → (mises en garde si douleur) → débrief.
// `reprise` : présent seulement quand la séance est rouverte après une fermeture de l'app (H10).
type Reprise<E> = { etatInitial: E; douleurInitiale: boolean; repriseAnnoncee: boolean }
type Vue =
  | { nom: 'espaces' }
  | { nom: 'seance_solo'; lancement: Extract<Lancement, { mode: 'solo' }>; reprise?: Reprise<EtatSeanceSolo> }
  | { nom: 'seance_libre'; lancement: Extract<Lancement, { mode: 'libre' }>; reprise?: Reprise<EtatSeanceGroupe> }
  // `miniAvant` : ce qu'a donné le mini-bloc joué avant le groupe (statuts de ses étapes, minutes).
  | { nom: 'seance_groupe'; lancement: Extract<Lancement, { mode: 'groupe' }>; miniAvant?: { statuts: StatutEtape[]; minutes: number }; reprise?: Reprise<EtatSeanceGroupe> }
  // Le mini-bloc d'une séance en groupe. Après le groupe, on garde les blocs notés et les minutes du groupe.
  | { nom: 'mini_bloc'; lancement: Extract<Lancement, { mode: 'groupe' }>; temps: 'avant' | 'apres'; blocs?: BlocGrimpe[]; minutesGroupe?: number; reprise?: Reprise<EtatSeanceSolo> }
  | { nom: 'seance_en_bref'; lancement: Extract<Lancement, { mode: 'en_bref' }>; fiches: Record<string, FicheVerif>; exercicesPerso: ExercicePerso[]; reprise?: Reprise<EtatSeanceEnBref> }
  | { nom: 'questions'; brouillon: Brouillon; douleurInitiale?: boolean }
  | { nom: 'mises_en_garde'; puisDebrief?: string; premierLancement?: boolean }
  | { nom: 'debrief'; seanceId: string; relecture?: boolean }
  | { nom: 'compte' }
  // « Mes tests » (H14, H34) : hors plan ; un bilan finit par les trois questions, comme une séance. `demande` : le bilan du rappel.
  | { nom: 'tests'; demande?: BilanDeCycle }

// Ce que `garder` reçoit : la séance en cours sans ses champs communs (posés par `garder`).
type CorpsSeance = SeanceEnCours extends infer S
  ? S extends SeanceEnCours ? Omit<S, 'versionFormat' | 'commenceeLeMs' | 'dernierGesteLeMs' | 'douleurSignalee'> : never
  : never

// La vue d'une séance gardée. Les fiches et exercices perso d'une séance en bref sont relus, comme au lancement.
async function vueDepuisSeanceGardee(s: SeanceEnCours): Promise<Vue> {
  const base = { douleurInitiale: s.douleurSignalee, repriseAnnoncee: true }
  switch (s.vue) {
    case 'seance_solo': return { nom: 'seance_solo', lancement: s.lancement, reprise: { ...base, etatInitial: s.etat } }
    case 'seance_libre': return { nom: 'seance_libre', lancement: s.lancement, reprise: { ...base, etatInitial: s.etat } }
    case 'seance_groupe':
      return { nom: 'seance_groupe', lancement: s.lancement, ...(s.miniAvant ? { miniAvant: s.miniAvant } : {}), reprise: { ...base, etatInitial: s.etat } }
    case 'mini_bloc':
      return {
        nom: 'mini_bloc', lancement: s.lancement, temps: s.temps, ...(s.blocs ? { blocs: s.blocs } : {}),
        ...(s.minutesGroupe !== undefined ? { minutesGroupe: s.minutesGroupe } : {}), reprise: { ...base, etatInitial: s.etat },
      }
    case 'seance_en_bref': {
      const exercicesPerso = await lireExercicesPerso().catch(() => [])
      return {
        nom: 'seance_en_bref', lancement: s.lancement, fiches: toutesLesFiches(exercicesPerso), exercicesPerso,
        reprise: { ...base, etatInitial: s.etat },
      }
    }
    case 'questions': return { nom: 'questions', brouillon: s.brouillon, ...(s.douleurInitiale !== undefined ? { douleurInitiale: s.douleurInitiale } : {}) }
  }
}

// Une seule app à toutes les largeurs (H1) : la largeur ne décide que de la mise en page.
export default function App() {
  // Au rechargement, on revient à l'espace gardé dans l'adresse.
  const [espace, setEspace] = useState<Espace>(() => espaceDepuisAdresse(window.location.hash) ?? 'Plan')
  // Une demande d'un espace à un autre (§ 4.5) : oubliée dès qu'on choisit un espace par la barre.
  const [demande, setDemande] = useState<Demande | null>(null)
  // L'adresse suit l'espace, à toutes les largeurs ; sans nouvelle entrée d'historique, sans toucher au « ? » des filtres.
  useEffect(() => {
    const url = `${window.location.pathname}${window.location.search}${hashAvecEspace(window.location.hash, espace)}`
    window.history.replaceState(window.history.state, '', url)
  }, [espace])
  const aller = (d: Demande) => { setEspace(d.espace); setDemande(d) }
  const choisirEspace = (e: Espace) => { setEspace(e); setDemande(null) }
  // « Renseigner cette séance » ne sert qu’une fois : sinon le formulaire se rouvrirait au retour du débrief.
  const oublierDemande = useCallback(() => setDemande(null), [])
  const [vue, setVue] = useState<Vue>({ nom: 'espaces' })
  // undefined = lecture en cours ; null = pas encore de profil (premier lancement)
  const [profil, setProfil] = useState<TypeProfil | null | undefined>(undefined)
  const [erreurDemarrage, setErreurDemarrage] = useState<string | null>(null)
  useEffect(() => {
    lireProfil()
      .then(setProfil)
      .catch((e: unknown) => setErreurDemarrage(e instanceof Error ? `${e.name} : ${e.message}` : String(e)))
  }, [])
  // ——— La séance en cours est gardée sur l'appareil pour survivre à une fermeture de l'app (H10) ———
  // Le tout premier lancement (D-4 : la séance est datée de ce jour-là) et le dernier document écrit.
  const commencee = useRef<number | null>(null)
  const dernier = useRef<SeanceEnCours | null>(null)
  // L'heure d'ouverture de l'app : sert à dire « hier » ou « aujourd'hui » dans la fiche, sans lire l'horloge à chaque rendu.
  const [ouvertLeMs] = useState(() => Date.now())
  // Une séance gardée trop ancienne pour être rouverte d'office : proposée sur la page Plan (R-2).
  const [seanceAProposer, setSeanceAProposer] = useState<SeanceEnCours | null>(null)
  // Une séance gardée illisible a été effacée : on le dit sur la page Plan (D-5).
  const [reprisePerdue, setReprisePerdue] = useState(false)
  // Lancer une séance alors qu'une autre n'est pas terminée demande confirmation (R-5).
  const [demandeEnAttente, setDemandeEnAttente] = useState<DemandeLancement | null>(null)
  // Une écriture qui échoue ne dérange jamais la séance : le prochain changement réessaie.
  const garder = useCallback((douleurSignalee: boolean, corps: CorpsSeance) => {
    const maintenant = Date.now()
    commencee.current ??= maintenant
    const s = { versionFormat: 1, commenceeLeMs: commencee.current, dernierGesteLeMs: maintenant, douleurSignalee, ...corps } as SeanceEnCours
    dernier.current = s
    void garderSeanceEnCours(s).catch(() => {})
  }, [])
  const oublierSeance = useCallback(() => {
    dernier.current = null
    commencee.current = null
    void effacerSeanceEnCours().catch(() => {})
  }, [])
  // Passage en arrière-plan ou fermeture : une dernière écriture, pour que l'heure du dernier geste soit juste.
  useEffect(() => {
    const reecrire = () => {
      if (!dernier.current) return
      dernier.current = { ...dernier.current, dernierGesteLeMs: Date.now() }
      void garderSeanceEnCours(dernier.current).catch(() => {})
    }
    const surVisibilite = () => { if (document.visibilityState === 'hidden') reecrire() }
    document.addEventListener('visibilitychange', surVisibilite)
    window.addEventListener('pagehide', reecrire)
    return () => { document.removeEventListener('visibilitychange', surVisibilite); window.removeEventListener('pagehide', reecrire) }
  }, [])
  // Au démarrage, une fois le profil lu : moins de 3 h, on rouvre ; sinon on la propose ; illisible, on le dit.
  const repriseTentee = useRef(false)
  useEffect(() => {
    if (!profil || repriseTentee.current) return
    repriseTentee.current = true
    lireSeanceEnCours().then(async (s) => {
      if (s === undefined) return
      if (s === 'illisible') { setReprisePerdue(true); return }
      const maintenant = Date.now()
      if (aReprendre(s, maintenant) === 'proposer') { setSeanceAProposer(s); return }
      const rouverte = decalerApresInterruption(s, maintenant)
      const vueRouverte = await vueDepuisSeanceGardee(rouverte)
      commencee.current = rouverte.commenceeLeMs
      // Si le grimpeur a déjà lancé autre chose pendant la lecture, on ne l'écrase pas.
      setVue((v) => (v.nom === 'espaces' ? vueRouverte : v))
    }).catch(() => {})
  }, [profil])
  // Des données arrivées d'un autre appareil : on relit seulement le profil (jamais l'écran de séance).
  // Si rien n'a changé, on garde le même objet : aucun nouvel affichage.
  useEffect(() => surDonneesChangees(() => {
    lireProfil()
      .then((p) => { if (p) setProfil((avant) => (JSON.stringify(avant) === JSON.stringify(p) ? avant : p)) })
      .catch(() => {})
  }), [])
  // Synchronisation automatique : seulement si connecté ET appareil lié à ce compte (la reprise passe d'abord).
  const session = useSession()
  const [versionLien, setVersionLien] = useState(0)
  useEffect(() => surCompteLie(() => setVersionLien((v) => v + 1)), [])
  useEffect(() => {
    const userId = session.userId
    if (!supabase || !userId) return
    let annule = false
    let arreter: (() => void) | undefined
    lireEtat<string | null>('compteId').then((compteId) => {
      if (annule || compteId !== userId) return
      arreter = demarrerSynchroAutomatique(() => synchroniser(serveurSupabase(supabase!), userId))
    }).catch(() => {})
    return () => { annule = true; arreter?.() }
  }, [session.userId, versionLien])
  // Lecteur d'écran : quand l'écran change, le focus va sur son titre pour qu'il soit annoncé.
  // Pas au premier affichage, pas si une fenêtre de confirmation est ouverte, pas si le focus
  // est déjà dans la page (le chrono, lui, ne change pas de vue : il ne passe jamais ici).
  const cleEcran = `${vue.nom}|${espace}|${profil === null ? 'accueil' : 'profil'}`
  const cleAvant = useRef(cleEcran)
  useEffect(() => {
    if (cleAvant.current === cleEcran) return
    cleAvant.current = cleEcran
    if (document.querySelector('dialog[open]')) return
    const titre = document.querySelector<HTMLElement>('main h1')
    if (!titre) return
    titre.tabIndex = -1
    titre.focus({ preventScroll: true })
  }, [cleEcran])
  const [majPrete, setMajPrete] = useState(false)
  useEffect(() => surMiseAJourDisponible(() => setMajPrete(true)), [])
  // Erreur d'enregistrement, affichée dans l'écran Questions (les réponses restent gardées).
  const [erreurEnregistrement, setErreurEnregistrement] = useState<string | undefined>(undefined)
  const accueil = () => { setErreurEnregistrement(undefined); setVue({ nom: 'espaces' }) }
  // Une séance du plan relit les exercices personnels pour calculer ses marqueurs (instantané gardé dans la séance réalisée).
  // Si la lecture échoue, on lance quand même : mieux vaut une séance sans marqueurs qu'une séance bloquée.
  const lancer = async (demande: DemandeLancement) => {
    let lancement: Lancement | undefined
    let exercicesPerso: ExercicePerso[] = []
    let fiches: Record<string, FicheVerif> = {}
    if (demande.type === 'libre') {
      lancement = lancementLibre(demande.mode)
    } else {
      exercicesPerso = await lireExercicesPerso().catch(() => [])
      fiches = toutesLesFiches(exercicesPerso)
      // Le niveau affiché dépend du cycle (niveau par défaut) : on le relit. En cas d'échec, niveau de la séance seule.
      const cycle = await lireCycles().then((l) => l.find((c) => c.id === demande.seance.cycleId)).catch(() => undefined)
      lancement = lancementDepuisPlan(demande.seance, demande.mode, fiches, cycle)
    }
    if (!lancement) return
    commencee.current = Date.now()
    if (lancement.mode === 'en_bref') setVue({ nom: 'seance_en_bref', lancement, fiches, exercicesPerso })
    else if (lancement.mode === 'solo') setVue({ nom: 'seance_solo', lancement })
    else if (lancement.mode === 'libre') setVue({ nom: 'seance_libre', lancement })
    // Un mini-bloc « avant » se joue d'abord ; « après », le groupe commence et le mini-bloc suit.
    else if (lancement.miniBloc?.moment === 'avant') setVue({ nom: 'mini_bloc', lancement, temps: 'avant' })
    else setVue({ nom: 'seance_groupe', lancement })
  }
  // Quitter une séance demande confirmation ; la séance reste affichée (donc intacte) derrière la fenêtre.
  const [confirmeQuitter, setConfirmeQuitter] = useState(false)
  const quitter = () => setConfirmeQuitter(true)
  const fenetreQuitter = (
    <Confirmation
      ouverte={confirmeQuitter}
      titre="Quitter la séance ?"
      texte="Elle ne sera pas enregistrée."
      libelleAction="Quitter la séance"
      danger
      onRester={() => setConfirmeQuitter(false)}
      onAction={() => { setConfirmeQuitter(false); oublierSeance(); accueil() }}
    />
  )
  // Les trois questions : la séance finie est gardée aussi (les réponses, non).
  useEffect(() => {
    if (vue.nom === 'questions') garder(vue.douleurInitiale ?? false, { vue: 'questions', brouillon: vue.brouillon, ...(vue.douleurInitiale !== undefined ? { douleurInitiale: vue.douleurInitiale } : {}) })
  }, [vue, garder])

  // Le retour du système ne quitte jamais une séance sans confirmation (RU-09).
  // Une seule entrée d'historique couvre toute la séance (chrono, questions), jusqu'au retour à l'accueil.
  const vueDeSeance = ['seance_solo', 'seance_libre', 'seance_en_bref', 'mini_bloc', 'seance_groupe'].includes(vue.nom)
  useRetourSysteme(() => {
    if (vueDeSeance) {
      // Un second retour, fenêtre ouverte, vaut « Rester ». Dans les deux cas la séance reste affichée, intacte.
      setConfirmeQuitter((ouverte) => !ouverte)
      return false
    }
    // Les trois questions : rien d'autre qu'« Enregistrer » ne les quitte, sinon les réponses seraient perdues.
    if (vue.nom === 'questions') return false
    // Débrief, mises en garde, compte : une page comme les autres, ses données sont déjà enregistrées.
    if (vue.nom === 'mises_en_garde' && vue.puisDebrief) setVue({ nom: 'debrief', seanceId: vue.puisDebrief })
    else accueil()
  }, vue.nom !== 'espaces')

  if (erreurDemarrage) return <Erreur message={erreurDemarrage} />
  if (profil === undefined) return <Chargement />

  // Premier lancement : le profil, puis les mises en garde, une seule fois.
  if (profil === null) {
    // Connexion depuis l'accueil : « Retour » ramène à l'accueil. Si la reprise ramène un profil, l'app se recharge.
    if (vue.nom === 'compte') return <div className="app"><Compte onRetour={accueil} /></div>
    const apresProfil = () => setVue({ nom: 'mises_en_garde', premierLancement: true })
    return (
      <div className="app">
        <Bienvenue
          onValider={async (p) => {
            await enregistrerProfil(p)
            setProfil(p)
            apresProfil()
          }}
          // Profil venu d'une sauvegarde rechargée : mêmes mises en garde que pour un profil créé ici.
          onProfilRetrouve={(p) => { setProfil(p); apresProfil() }}
          onCompte={() => setVue({ nom: 'compte' })}
        />
      </div>
    )
  }
  const salle = salleParId(profil.salleHabituelleId)

  // Pendant une séance, tout l'écran lui est réservé : pas de barre de navigation.
  if (vue.nom === 'seance_solo') {
    const { lancement } = vue
    return (
      <div className="app">
        <SeanceSolo
          seance={lancement.seance}
          rappelBloc={rappelBlocPour(lancement)}
          {...vue.reprise}
          onChangement={(etat, douleurSignalee) => garder(douleurSignalee, { vue: 'seance_solo', lancement, etat })}
          onQuitter={quitter}
          onTerminer={(statuts, dureeMin, douleur) =>
            setVue({
              nom: 'questions',
              douleurInitiale: douleur,
              brouillon: brouillonSolo(lancement, statuts, dureeMin, profil.salleHabituelleId),
            })
          }
        />
        {fenetreQuitter}
      </div>
    )
  }

  if (vue.nom === 'seance_libre') {
    const { lancement } = vue
    return (
      <div className="app">
        <SeanceBlocs
          seance={lancement.seance}
          salle={salle}
          seul
          echauffement={lancement.echauffement}
          {...vue.reprise}
          onChangement={(etat, douleurSignalee) => garder(douleurSignalee, { vue: 'seance_libre', lancement, etat })}
          onQuitter={quitter}
          onTerminer={(blocs, dureeMin, douleur, echauffement = 'a_faire') =>
            setVue({
              nom: 'questions',
              douleurInitiale: douleur,
              brouillon: brouillonLibre(lancement, blocs, echauffement, dureeMin, profil.salleHabituelleId),
            })
          }
        />
        {fenetreQuitter}
      </div>
    )
  }

  if (vue.nom === 'seance_en_bref') {
    const { lancement, fiches, exercicesPerso } = vue
    return (
      <div className="app">
        <SeanceEnBref
          seance={lancement.seance}
          niveau={lancement.niveau}
          fiches={fiches}
          exercicesPerso={exercicesPerso}
          rappelBloc={rappelBlocPour(lancement)}
          {...vue.reprise}
          onChangement={(etat, douleurSignalee) => garder(douleurSignalee, { vue: 'seance_en_bref', lancement, etat })}
          onQuitter={quitter}
          onTerminer={(etapes, dureeMin, douleur) =>
            setVue({
              nom: 'questions',
              douleurInitiale: douleur,
              brouillon: brouillonEnBref(lancement, etapes, dureeMin, profil.salleHabituelleId),
            })
          }
        />
        {fenetreQuitter}
      </div>
    )
  }

  if (vue.nom === 'mini_bloc') {
    const { lancement, temps, blocs, minutesGroupe } = vue
    const mini = lancement.miniBloc!
    return (
      <div className="app">
        <SeanceSolo
          seance={mini.seance}
          rappelBloc={mini.rappelBloc}
          libelleTerminer={temps === 'avant' ? 'Passer au groupe' : 'Terminer la séance'}
          {...vue.reprise}
          onChangement={(etat, douleurSignalee) => garder(douleurSignalee, {
            vue: 'mini_bloc', lancement, temps, etat,
            ...(blocs ? { blocs } : {}), ...(minutesGroupe !== undefined ? { minutesGroupe } : {}),
          })}
          onQuitter={quitter}
          onTerminer={(statuts, minutes, douleur) => {
            if (temps === 'avant' && !douleur) {
              setVue({ nom: 'seance_groupe', lancement, miniAvant: { statuts, minutes } })
              return
            }
            // Après le groupe, ou « Stop » avant : on passe aux trois questions avec ce qui a été fait.
            setVue({
              nom: 'questions',
              douleurInitiale: douleur,
              brouillon: brouillonGroupe(lancement, blocs ?? [], minutes + (minutesGroupe ?? 0), profil.salleHabituelleId, statuts),
            })
          }}
        />
        {fenetreQuitter}
      </div>
    )
  }

  if (vue.nom === 'seance_groupe') {
    const { lancement, miniAvant } = vue
    return (
      <div className="app">
        <SeanceBlocs
          seance={lancement.seance}
          salle={salle}
          rappelBloc={rappelBlocPour(lancement)}
          {...vue.reprise}
          onChangement={(etat, douleurSignalee) => garder(douleurSignalee, {
            vue: 'seance_groupe', lancement, etat, ...(miniAvant ? { miniAvant } : {}),
          })}
          onQuitter={quitter}
          onTerminer={(blocs, dureeMin, douleur) => {
            // Mini-bloc après le groupe : il suit, sauf si « Stop » (étapes non jouées : à faire).
            if (lancement.miniBloc?.moment === 'apres' && !douleur) {
              setVue({ nom: 'mini_bloc', lancement, temps: 'apres', blocs, minutesGroupe: dureeMin })
              return
            }
            setVue({
              nom: 'questions',
              douleurInitiale: douleur,
              brouillon: brouillonGroupe(
                lancement, blocs, dureeMin + (miniAvant?.minutes ?? 0), profil.salleHabituelleId, miniAvant?.statuts,
              ),
            })
          }}
        />
        {fenetreQuitter}
      </div>
    )
  }

  if (vue.nom === 'questions') {
    const { brouillon } = vue
    return (
      <div className="app fin-seance">
        <Questions
          contexte={`${brouillon.nom} · ${brouillon.mode === 'groupe' ? 'en groupe' : 'seul'}`}
          erreur={erreurEnregistrement}
          douleurInitiale={vue.douleurInitiale}
          onValider={async (reponses) => {
            let seanceId: string
            try {
              // D-4 : la séance est datée du jour où elle a commencé, pas du jour où on l'enregistre.
              seanceId = await enregistrerSeance(avecDureteReelle(brouillon, reponses.effortPercu), reponses, commencee.current !== null ? jourLocal(new Date(commencee.current)) : undefined)
            } catch {
              setErreurEnregistrement('La séance n’a pas pu être enregistrée. Tes réponses sont gardées : réessaie.')
              return
            }
            setErreurEnregistrement(undefined)
            oublierSeance()
            // En cas de douleur, on montre d'abord les repères, puis le débrief.
            setVue(reponses.douleur ? { nom: 'mises_en_garde', puisDebrief: seanceId } : { nom: 'debrief', seanceId })
          }}
        />
      </div>
    )
  }

  if (vue.nom === 'mises_en_garde') {
    const { puisDebrief, premierLancement } = vue
    return (
      <div className="app">
        <MisesEnGarde
          libelleFermer={puisDebrief ? 'Voir le débrief' : premierLancement ? 'J’ai compris' : 'Fermer'}
          onFermer={() => (puisDebrief ? setVue({ nom: 'debrief', seanceId: puisDebrief }) : accueil())}
        />
      </div>
    )
  }

  if (vue.nom === 'compte') {
    return <div className="app"><Compte onRetour={accueil} /></div>
  }

  if (vue.nom === 'tests') {
    // Le bilan ne se garde pas comme une séance (H10) : chaque résultat est déjà enregistré au fur et à mesure.
    const versQuestions = (brouillon: Brouillon, douleur: boolean) => {
      commencee.current = null
      setVue({ nom: 'questions', brouillon, ...(douleur ? { douleurInitiale: true } : {}) })
    }
    return (
      <MesTests
        profil={profil} {...(vue.demande ? { demande: vue.demande } : {})}
        onQuitter={accueil}
        onStop={(b) => versQuestions(b, true)}
        onTerminer={(b) => versQuestions(b, false)}
        onProfil={async (p) => { await enregistrerProfil(p); setProfil(p) }}
      />
    )
  }

  if (vue.nom === 'debrief') {
    return <div className="app fin-seance"><Debrief seanceId={vue.seanceId} salle={salle} relecture={vue.relecture} onFermer={accueil} /></div>
  }

  // Une séance n'est pas terminée (R-2) : lancer une autre demande confirmation, avertir sans bloquer (R-5).
  const resumeAProposer = seanceAProposer ? resumeSeanceEnCours(seanceAProposer, ouvertLeMs) : null
  // Les trois choix de la fiche « Séance pas terminée » (R-2).
  const terminerSeanceGardee = () => {
    if (!seanceAProposer) return
    commencee.current = seanceAProposer.commenceeLeMs
    setVue({ nom: 'questions', douleurInitiale: seanceAProposer.douleurSignalee, brouillon: brouillonDeSeanceEnCours(seanceAProposer, profil.salleHabituelleId) })
    setSeanceAProposer(null)
  }
  const reprendreSeanceGardee = () => {
    if (!seanceAProposer) return
    const rouverte = decalerApresInterruption(seanceAProposer, Date.now())
    void vueDepuisSeanceGardee(rouverte).then((v) => {
      commencee.current = rouverte.commenceeLeMs
      setSeanceAProposer(null)
      setVue(v)
    }).catch(() => {})
  }
  const abandonnerSeanceGardee = () => { oublierSeance(); setSeanceAProposer(null) }
  return (
    <>
    <MiseEnPage
      espace={espace}
      onChoisirEspace={choisirEspace}
      demande={demande}
      avecCompte={session.userId !== null}
      profil={profil}
      majPrete={majPrete}
      onLancer={(demandeLancement) => { if (seanceAProposer) setDemandeEnAttente(demandeLancement); else void lancer(demandeLancement) }}
      onAller={aller}
      onDemandeConsommee={oublierDemande}
      onOuvrirSeance={(seanceId) => setVue({ nom: 'debrief', seanceId, relecture: true })}
      onEnregistrerProfil={async (p) => { await enregistrerProfil(p); setProfil(p) }}
      onMisesEnGarde={() => setVue({ nom: 'mises_en_garde' })}
      onOuvrirTests={(demande) => setVue({ nom: 'tests', ...(demande ? { demande } : {}) })}
      onCompte={() => setVue({ nom: 'compte' })}
      onDonneesImportees={() => void lireProfil().then((p) => p && setProfil(p)).catch(() => {})}
      {...(seanceAProposer ? { seanceGardee: ficheSeanceGardee(seanceAProposer, ouvertLeMs) } : {})}
      onTerminerSeanceGardee={terminerSeanceGardee}
      onReprendreSeanceGardee={reprendreSeanceGardee}
      onAbandonnerSeanceGardee={abandonnerSeanceGardee}
      reprisePerdue={reprisePerdue}
    />
    <Confirmation
      ouverte={demandeEnAttente !== null && resumeAProposer !== null}
      titre="Une séance n’est pas terminée"
      texte={resumeAProposer ? `${resumeAProposer.nom}, commencée ${resumeAProposer.quand}. La lancer quand même ? L’autre sera abandonnée.` : ''}
      libelleAction="Lancer quand même"
      onRester={() => setDemandeEnAttente(null)}
      onAction={() => {
        const demandeALancer = demandeEnAttente
        setDemandeEnAttente(null)
        oublierSeance()
        setSeanceAProposer(null)
        if (demandeALancer) void lancer(demandeALancer)
      }}
    />
    </>
  )
}
