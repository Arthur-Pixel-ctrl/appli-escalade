import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { comptesDisponibles } from '../compte/client.ts'
import { useSession } from '../compte/session.ts'
import { useEnLigne } from '../compte/useEnLigne.ts'
import { Avertissement } from '../composants/Avertissement.tsx'
import { Confirmation } from '../composants/Confirmation.tsx'
import { jourLocal } from '../donnees/base.ts'
import { resumeForme } from '../donnees/formes.ts'
import { dureeVersionSolo, niveauAffiche } from '../donnees/niveaux.ts'
import { douleursOuvertes, signalDouleur as calculerSignal } from '../donnees/douleurs.ts'
import type { Profil } from '../donnees/profil.ts'
import { ecrireAppareil, lireAppareil, lireEtat, surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import type { Cycle } from '../donnees/modele.ts'
import { bilanDuMoment, etatDuBilan, type TypeBilan } from './Bilan.outils.ts'
import { itemsRouges, toutesLesFiches } from '../regles/index.ts'
import { etatSynchroCourt, surEtatSynchro, synchroEnCours } from '../synchro/automatique.ts'
import { compterEnAttente } from '../synchro/synchro.ts'
import {
  AUCUN_AVERTISSEMENT, calculerAvertissements, ranger, scinderMessage, type EntreeAvertissement,
} from './plan/avertissementsPlan.ts'
import { semaineDuJour } from './plan/Plan.outils.ts'
import { contenuDeLaSeance } from './plan/seances.outils.ts'
import {
  arretsAVenir, arretsHorsPile, etatAccueil, jourMois, phraseProchaineSeance, TEXTES_ACCUEIL as T, type FicheSeanceGardee,
} from './accueil.outils.ts'
import {
  avertissementsDeLaSeance, dateDuPlanConnu, formaterDuree, libelleDurete, majuscule, peutLancerGroupe, peutLancerSolo,
  seanceManquee, sousTitreGroupe, sousTitreSolo,
} from './Aujourdhui.outils.ts'
import { controlesDuJour } from './controlesDuJour.ts'
import { useDonneesDuJour, useSynchroEnCours } from './donneesDuJour.ts'
import { BlocMaProgression } from './BlocMaProgression.tsx'
import { BlocMonPlan } from './BlocMonPlan.tsx'
import { BoutonMode, Chargement, ContenuFiche } from './ElementsSeance.tsx'
import { FormeDuJour } from './FormeDuJour.tsx'
import type { DemandeLancement } from './lancement.ts'
import { useEcranLarge } from '../miseEnPage/useEcranLarge.ts'
import type { Demande } from '../miseEnPage/navigation.ts'
import '../styles/accueil.css'

// Le bandeau « crée ton compte » masqué par le « × » le reste jusqu'à la fermeture de l'app (pas d'un onglet à l'autre).
let invitationMasquee = false

// La mention « À JOUR », « HORS LIGNE »… : seulement si l'appareil est lié à un compte (sinon rien n'est envoyé).
function useMentionSynchro(userId: string | null): string | null {
  const enLigne = useEnLigne()
  const [lie, setLie] = useState(false)
  const [enAttente, setEnAttente] = useState(0)
  const [enCours, setEnCours] = useState(synchroEnCours())
  useEffect(() => {
    if (!comptesDisponibles || !userId) return
    let actif = true
    const relire = () => {
      setEnCours(synchroEnCours())
      lireEtat<string | null>('compteId').then((id) => { if (actif) setLie(id === userId) }).catch(() => {})
      compterEnAttente().then((n) => { if (actif) setEnAttente(n) }).catch(() => {})
    }
    relire()
    const arrets = [surEtatSynchro(relire), surEcriture(relire), surDonneesChangees(relire)]
    return () => { actif = false; arrets.forEach((arreter) => arreter()) }
  }, [userId])
  if (!comptesDisponibles || !userId || !lie) return null
  return etatSynchroCourt({ enLigne, enCours, enAttente })
}

interface Props {
  profil: Profil
  onCompte: () => void
  onLancer: (demande: DemandeLancement) => void
  /** Revoir le débrief d'une séance déjà faite. */
  onOuvrirSeance: (seanceId: string) => void
  onMisesEnGarde: () => void
  /** Ouvre le bilan de départ ou de fin du cycle (H14). Absent : pas de rappel du bilan. */
  onOuvrirBilan?: (type: TypeBilan, cycle: Cycle) => void
  /** Ouvre un autre espace, à un endroit précis. */
  onAller: (demande: Demande) => void
  /** Une séance commencée et pas terminée, trop ancienne pour être rouverte d'office (H10, R-2). */
  seanceGardee?: FicheSeanceGardee
  onTerminerSeanceGardee?: () => void
  onReprendreSeanceGardee?: () => void
  onAbandonnerSeanceGardee?: () => void
  /** Une séance gardée était illisible : elle a été effacée, on le dit (D-5). */
  reprisePerdue?: boolean
}

const dateCourte = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const SOUS_TITRE_LIBRE = { solo: 'Seul : échauffement, puis essais', groupe: 'En groupe : tu notes tes blocs' } as const
const RANG = { arret: 0, avertissement: 1, information: 2 } as const

// L'accueil carrefour (U-01) : la séance du jour à un toucher, puis un chemin vers le plan et la progression.
// Un seul écran à toutes les largeurs : seule la disposition change (OU § 5).
export function Aujourdhui({
  profil, onCompte, onLancer, onOuvrirSeance, onMisesEnGarde, onOuvrirBilan, onAller,
  seanceGardee, onTerminerSeanceGardee, onReprendreSeanceGardee, onAbandonnerSeanceGardee, reprisePerdue,
}: Props) {
  const large = useEcranLarge()
  const session = useSession()
  const mentionSynchro = useMentionSynchro(session.userId)
  const [invitationVisible, setInvitationVisible] = useState(!invitationMasquee)
  const afficherInvitation = comptesDisponibles && !session.chargement && session.userId === null && invitationVisible
  // Lue une seule fois à l'ouverture de l'écran.
  const [maintenant] = useState(() => new Date())
  const aujourdhui = jourLocal(maintenant)
  const date = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(maintenant)
  const enLigne = useEnLigne()
  const synchroTourne = useSynchroEnCours()
  const { donnees, echec } = useDonneesDuJour(aujourdhui)

  const plan = donnees?.plan ?? null
  // L'état de l'écran se calcule, il n'est jamais stocké (R-8).
  const etat = useMemo(
    () => {
      if (!donnees) return null
      const e = etatAccueil({ cycles: donnees.cycles, plan, realisees: donnees.realisees, aujourdhui, synchroEnCours: synchroTourne })
      // Cet écran va disparaître (SeanceDuJour le remplace) : une séance remplacée y reste la séance du jour.
      return e.type === 'remplacee' ? { type: 'seance' as const, seance: e.seance } : e
    },
    [donnees, plan, aujourdhui, synchroTourne],
  )
  // Ce que le moteur dit de la semaine, gardé pour la séance du jour : on avertit, on ne bloque rien.
  const avertissements = useMemo(() => {
    if (!donnees || !plan || etat?.type !== 'seance') return []
    return avertissementsDeLaSeance({
      cycle: plan.cycle, phases: plan.phases, seances: plan.seances, objectifs: donnees.objectifs, profil,
      ...(donnees.reglages ? { reglages: { reglesSecurite: donnees.reglages.reglesSecurite } } : {}),
      exercicesPerso: donnees.exercicesPerso, douleurs: donnees.douleurs, formes: donnees.formes, realisees: donnees.realisees,
      aujourdhui, maintenant: maintenant.toISOString(),
    }, etat.seance.id)
  }, [donnees, plan, etat, profil, aujourdhui, maintenant])
  // Tout le plan en cours passe par le moteur, comme dans le Plan : « Mon plan » compte la même chose que la vue Semaine.
  const avertissementsDuPlan = useMemo(() => {
    if (!donnees || !plan) return AUCUN_AVERTISSEMENT
    return ranger(calculerAvertissements({
      cycle: plan.cycle, phases: plan.phases, seances: plan.seances, objectifs: donnees.objectifs, profil,
      ...(donnees.reglages ? { reglages: { reglesSecurite: donnees.reglages.reglesSecurite } } : {}),
      exercicesPerso: donnees.exercicesPerso, douleurs: donnees.douleurs, formes: donnees.formes, realisees: donnees.realisees,
      aujourdhui, maintenant: maintenant.toISOString(),
    }), plan.cycle.avertissementsGardes, plan)
  }, [donnees, plan, profil, aujourdhui, maintenant])
  // Les contrôles du jour (J-01 à J-07, S-04 à S-06). Séance du jour seulement si elle est encore à faire ;
  // sinon (repos, faite, sautée, pas de plan), seuls J-05 et J-06 peuvent sortir : un signal d'arrêt reste visible.
  const controles = useMemo(() => {
    if (!donnees) return []
    return controlesDuJour({
      profil, ...(donnees.reglages ? { reglages: { reglesSecurite: donnees.reglages.reglesSecurite } } : {}),
      exercicesPerso: donnees.exercicesPerso, douleurs: donnees.douleurs, formes: donnees.formes, objectifs: donnees.objectifs,
      aujourdhui, maintenant: maintenant.toISOString(),
    }, donnees.realisees, plan && etat?.type === 'seance' ? { seance: etat.seance, cycle: plan.cycle } : undefined)
  }, [donnees, plan, etat, profil, aujourdhui, maintenant])
  const [formeOuverte, setFormeOuverte] = useState(false)
  // « Plus tard » sur le rappel du bilan : masqué jusqu'au lendemain, sur cet appareil.
  const [bilanPlusTard, setBilanPlusTard] = useState<string | undefined>(undefined)
  useEffect(() => { lireAppareil<string>('bilanPlusTard').then(setBilanPlusTard).catch(() => {}) }, [])
  const [confirmeAbandon, setConfirmeAbandon] = useState(false)

  if (!donnees || !etat) {
    if (!echec) return <Chargement titre="Chargement de ton plan…" />
    return (
      <main className="ecran">
        <Avertissement niveau="avertissement" titre="Ton plan ne s’est pas chargé">Ferme complètement l’app puis rouvre-la.</Avertissement>
      </main>
    )
  }

  const formeDuJour = donnees.formes.find((f) => f.date === aujourdhui && !f.supprimeLe)
  if (formeOuverte) {
    return <FormeDuJour date={aujourdhui} {...(formeDuJour ? { initiale: formeDuJour } : {})} onFini={() => setFormeOuverte(false)} />
  }

  const { realisees } = donnees
  const habituel = profil.grimpeSouventEnGroupe ? 'groupe' : 'solo'
  const autre = habituel === 'groupe' ? 'solo' : 'groupe'
  const libre = (mode: 'solo' | 'groupe') => onLancer({ type: 'libre', mode })

  // Bilan de départ ou de fin (H14) : rappelé sans jamais bloquer, tant qu'il n'est pas fait et que « Plus tard » n'a pas servi aujourd'hui.
  const cycleDuBilan = plan?.cycle ?? (etat.type === 'a_venir' || etat.type === 'termine' ? etat.cycle : null)
  const typeBilan = cycleDuBilan && onOuvrirBilan ? bilanDuMoment(cycleDuBilan, aujourdhui) : null
  const bilanAFaire = cycleDuBilan && typeBilan && bilanPlusTard !== aujourdhui
    && !etatDuBilan(profil, cycleDuBilan, typeBilan, donnees.resultatsTests, realisees).termine
    ? { type: typeBilan, cycle: cycleDuBilan } : null
  const plusTard = () => { setBilanPlusTard(aujourdhui); void ecrireAppareil('bilanPlusTard', aujourdhui).catch(() => {}) }
  const ouvrirBilan = () => bilanAFaire && onOuvrirBilan?.(bilanAFaire.type, bilanAFaire.cycle)
  // Dans les états où la séance du jour garde l'action principale : une information, avec son bouton.
  const rappelBilan = bilanAFaire && (
    <div className="pile">
      <Avertissement niveau="information" titre={T.bilan[bilanAFaire.type].titre}>{T.bilan[bilanAFaire.type].phrase}</Avertissement>
      <button className="bouton centre" onClick={ouvrirBilan}><strong>{T.bilan.faire}</strong></button>
      <button className="bouton-texte" onClick={plusTard}>{T.bilan.plusTard}</button>
    </div>
  )

  const invitation = afficherInvitation && (
    <div className="invitation-compte">
      <button className="invitation-texte" onClick={onCompte}>{T.invitationCompte}</button>
      <button className="invitation-fermer" aria-label="Masquer cette invitation" onClick={() => { invitationMasquee = true; setInvitationVisible(false) }}>×</button>
    </div>
  )
  // À partir de 600 px, la mention de synchronisation est déjà dans la barre : on ne la répète pas ici.
  const ligneDate = (
    <div className="ligne-date">
      <p className="mention">{majuscule(date)}</p>
      {mentionSynchro && <p className="mention seulement-etroit" role="status" aria-live="polite">{mentionSynchro}</p>}
    </div>
  )
  // Une douleur déclarée (profil ou table `douleurs`) : signal d'arrêt tout en haut, quel que soit l'état de l'écran.
  const signal = calculerSignal(douleursOuvertes(donnees.douleurs, aujourdhui))
  const signalDouleur = signal && (
    <Avertissement
      niveau="arret"
      titre={signal.titre}
      correction={{ libelle: 'Voir les mises en garde', action: onMisesEnGarde }}
    >
      {signal.texte}
    </Avertissement>
  )

  // Une seule pile : arrêts, avertissements, informations. Les arrêts de la semaine qui ne sont pas déjà dans la pile
  // du jour s'y ajoutent, juste après ceux du jour et avant les avertissements : un arrêt n'est jamais en retrait (RU-04).
  interface LigneDePile {
    cle: string
    a: { code: string; message: string; source: string }
    forme: 'avertissement' | 'arret' | 'information'
    garde: boolean
    controle: boolean
    /** Présent pour un arrêt de la semaine : mène à la séance (ou à la semaine) concernée. */
    entree?: EntreeAvertissement
  }
  const duJour: LigneDePile[] = [
    ...controles.map(({ avertissement: a, forme }) => ({ cle: `jour|${a.code}|${a.message}`, a, forme, garde: false, controle: true })),
    ...avertissements.map(({ avertissement: a, forme, garde }) => ({ cle: `semaine|${a.code}|${a.message}`, a, forme, garde, controle: false })),
  ]
    // Le moteur dit S-04 une fois par version (solo, groupe) : le même message deux fois n'apprend rien.
    .filter((x, i, tous) => tous.findIndex((y) => y.cle === x.cle) === i)
  const position = plan ? semaineDuJour(plan.cycle, aujourdhui) : null
  const entreesDeLaSemaine = position ? avertissementsDuPlan.parSemaine.get(position.numero) ?? [] : []
  // Seulement les séances d'aujourd'hui et à venir : un arrêt d'une séance passée ne peut plus se suivre (M-7).
  const arretsDeLaSemaine: LigneDePile[] = arretsHorsPile(
    plan ? arretsAVenir(entreesDeLaSemaine, plan.seances, donnees.realisees, aujourdhui) : entreesDeLaSemaine,
    duJour.map((x) => x.a),
  )
    .map((entree) => ({ cle: `arret-semaine|${entree.cle}`, a: entree.avertissement, forme: 'arret', garde: false, controle: false, entree }))
  const pile = [...duJour, ...arretsDeLaSemaine].sort((x, y) => RANG[x.forme] - RANG[y.forme])
  const pileSignaux = pile.length > 0 && (
    <div className="pile">
      {pile.map(({ cle, a, forme, garde, controle, entree }) => {
        const { titre, suite } = scinderMessage(a.message)
        const correction = entree
          ? entree.seanceId !== undefined
            ? { libelle: 'Voir la séance', action: () => onAller({ espace: 'Plan', seanceId: entree.seanceId }) }
            : { libelle: T.boutons.voirSemaine, action: () => onAller({ espace: 'Plan', ...(entree.semaine !== null ? { semaine: entree.semaine } : {}) }) }
          : controle && forme === 'arret' ? { libelle: 'Voir les mises en garde', action: onMisesEnGarde } : undefined
        return (
          <Avertissement
            key={cle}
            niveau={forme}
            titre={titre}
            replie={garde}
            {...(controle && forme !== 'information' ? { pourquoi: `Source : ${a.source}` } : {})}
            {...(correction ? { correction } : {})}
          >{suite || undefined}</Avertissement>
        )
      })}
    </div>
  )

  // Phrase qui dit qu'une donnée n'est pas enregistrée : jamais repliée (RU-04).
  const infoReprisePerdue = reprisePerdue && (
    <Avertissement niveau="information" titre={scinderMessage(T.seanceGardee.illisible).titre}>{scinderMessage(T.seanceGardee.illisible).suite}</Avertissement>
  )
  // « Séance pas terminée » : en tête de la partie 4, au-dessus de la séance du jour, sous les signaux (R-2).
  const ficheSeanceGardee = seanceGardee && (
    <section className="fiche pile-large" aria-labelledby="titre-seance-gardee">
      <span className="vis g" aria-hidden="true" />
      <span className="vis d" aria-hidden="true" />
      <div className="pile">
        <h2 className="sous-titre titre-fiche" id="titre-seance-gardee">{T.seanceGardee.titre}</h2>
        <p className="texte-2">{T.seanceGardee.ligne(seanceGardee.nom, seanceGardee.quand)}</p>
        <p className="mention chiffres">{seanceGardee.avancement}</p>
      </div>
      <div className="pile">
        <button className="bouton-second" onClick={onTerminerSeanceGardee}>{T.seanceGardee.terminer}</button>
        {seanceGardee.peutReprendre && <button className="bouton-second" onClick={onReprendreSeanceGardee}>{T.seanceGardee.reprendre}</button>}
        <button className="bouton-texte" onClick={() => setConfirmeAbandon(true)}>{T.seanceGardee.abandonner}</button>
      </div>
      <Confirmation
        ouverte={confirmeAbandon}
        titre={T.seanceGardee.confirmation.titre}
        texte={T.seanceGardee.confirmation.texte}
        libelleAction={T.seanceGardee.confirmation.action}
        libelleRester={T.seanceGardee.confirmation.rester}
        danger
        onRester={() => setConfirmeAbandon(false)}
        onAction={() => { setConfirmeAbandon(false); onAbandonnerSeanceGardee?.() }}
      />
    </section>
  )

  const ligneForme = (
    <button className="ligne" onClick={() => setFormeOuverte(true)}>
      <span>Forme du jour</span>
      <span>{formeDuJour ? resumeForme(itemsRouges(formeDuJour)) : 'À renseigner'}</span>
    </button>
  )

  const entete = (titre: string) => (
    <div className="pile">
      {ligneDate}
      {plan && !enLigne && <p className="mention">Plan à jour au {dateCourte.format(new Date(dateDuPlanConnu(plan.cycle, plan.seances)))}</p>}
      <p className="mention">Suivre ma séance</p>
      <h1 className="titre" id="titre-jour">{titre}</h1>
    </div>
  )

  // « Faire une séance libre » avec le mode habituel du profil, et l'autre mode en second.
  const boutonsSeanceLibre = (principal: boolean, avecAutreMode: boolean) => (
    <div className="pile">
      <BoutonMode mode={habituel} principal={principal} titre={T.boutons.seanceLibre} sousTitre={SOUS_TITRE_LIBRE[habituel]} onClick={() => libre(habituel)} />
      {avecAutreMode && (
        <BoutonMode
          mode={autre} principal={false} titre={autre === 'solo' ? 'Séance libre, seul' : 'Séance libre, en groupe'}
          sousTitre={SOUS_TITRE_LIBRE[autre]} onClick={() => libre(autre)}
        />
      )}
    </div>
  )
  const boutonSecond = (libelle: string, onClick: () => void) => (
    <button className="bouton centre" onClick={onClick}><strong>{libelle}</strong></button>
  )

  // « Mon plan » : le plan en cours, ou la ligne d'un cycle en brouillon ou à venir ; rien dans les autres états.
  const blocMonPlan = (() => {
    const commun = { large, realisees, objectifs: donnees.objectifs, avertissements: avertissementsDuPlan, aujourdhui, onAller }
    if (plan && (etat.type === 'seance' || etat.type === 'faite' || etat.type === 'repos')) {
      return <BlocMonPlan {...commun} cycle={plan.cycle} phases={plan.phases} seances={plan.seances} />
    }
    if (etat.type === 'brouillon' || etat.type === 'a_venir') return <BlocMonPlan {...commun} cycle={etat.cycle} phases={[]} seances={[]} />
    return null
  })()
  const colonneDeDroite = (
    <div className="accueil-cote">
      {blocMonPlan}
      <BlocMaProgression
        large={large} realisees={realisees} aujourdhui={aujourdhui}
        onAller={onAller} onOuvrirSeance={onOuvrirSeance}
      />
    </div>
  )
  const pageSansRappel = (titre: string, corps: ReactNode) => page(titre, corps, false)
  const page = (titre: string, corps: ReactNode, avecRappel = true) => (
    <main className="ecran accueil" aria-labelledby="titre-jour">
      <div className="accueil-principal">
        {signalDouleur}
        {pileSignaux}
        {infoReprisePerdue}
        {entete(titre)}
        {ficheSeanceGardee}
        {corps}
        {avecRappel && rappelBilan}
        {ligneForme}
        {/* (consolidation 02/12, audit phase 4 bis, M-5) L’invitation et la séance pas faite viennent après la séance du jour :
            en tête, elles la poussaient sous la barre du bas. */}
        {invitation}
      </div>
      {colonneDeDroite}
    </main>
  )

  // ——— États avec un plan en cours ———
  if (plan && (etat.type === 'seance' || etat.type === 'faite' || etat.type === 'repos')) {
    const { cycle, seances } = plan
    const manquee = seanceManquee(seances, realisees, aujourdhui)
    const infoManquee = manquee && (
      <div className="pile">
        <Avertissement niveau="information" titre={scinderMessage(T.seanceManquee(manquee.jour)).titre}>{scinderMessage(T.seanceManquee(manquee.jour)).suite}</Avertissement>
        <button className="bouton-texte" onClick={() => onAller({ espace: 'Progression', renseigner: { seancePlanifieeId: manquee.seance.id } })}>{T.jeLAiFaite}</button>
      </div>
    )

    // Séance déjà faite : le nom, les minutes et l'effort (jamais « 0/0 » : une séance rattrapée n'a ni étapes ni blocs).
    if (etat.type === 'faite') {
      const r = etat.realisee
      return page(T.faite.titre, (
        <>
          <p className="texte-2">{etat.seance.solo.nom}</p>
          <div className="chiffres-cles deux chiffres">
            <div><b>{r.dureeMin}</b><span>minutes</span></div>
            <div><b>{r.effortPercu}/10</b><span>effort</span></div>
          </div>
          <button className="bouton principal centre" onClick={() => onOuvrirSeance(r.id)}><strong>{T.boutons.revoirDebrief}</strong></button>
          {infoManquee}
        </>
      ))
    }

    // Repos (ou séance sautée) : la prochaine séance, et la semaine à un toucher.
    if (etat.type === 'repos') {
      return page(T.repos.titre, (
        <>
          {etat.sautee && <Avertissement niveau="information" titre={T.repos.sautee} />}
          <p className="texte-2">{phraseProchaineSeance(seances, realisees, aujourdhui)}</p>
          <div className="pile">
            <button className="bouton principal centre" onClick={() => onAller({ espace: 'Plan', ...(position ? { semaine: position.numero } : {}) })}>
              <strong>{T.boutons.voirSemaine}</strong>
            </button>
            <button className="bouton-texte" onClick={() => libre(habituel)}>{T.boutons.seanceQuandMeme}</button>
          </div>
          {infoManquee}
        </>
      ))
    }

    // Séance du jour : la fiche à son niveau, puis les boutons de mode.
    const seance = etat.seance
    const contenu = contenuDeLaSeance(seance, cycle, toutesLesFiches(donnees.exercicesPerso))
    const duree = dureeVersionSolo(seance.solo)
    const niveau = niveauAffiche(seance, cycle)
    const disponibles = { solo: peutLancerSolo(seance), groupe: peutLancerGroupe(seance) }
    // Le mode habituel du profil est le bouton principal (le seul en résine) s'il existe pour cette séance.
    const modes = ([habituel, autre] as const).filter((m) => disponibles[m])
    return page(seance.solo.nom, (
      <>
        <article className="fiche" aria-label="Séance du jour">
          <span className="vis g" aria-hidden="true" />
          <span className="vis d" aria-hidden="true" />
          <div className="fiche-tete">
            <span className="etiquette">{libelleDurete(seance.solo.durete)}</span>
            {duree > 0 && <span className="donnee">{formaterDuree(duree)}</span>}
          </div>
          {/* Sous 1 024 px, 4 lignes au plus : le reste est dans un repli qui dit son nombre (RU-03). */}
          <ContenuFiche contenu={contenu} {...(large ? {} : { limite: 4 })} />
        </article>
        <div className="pile">
          {modes.map((mode, i) => (
            <BoutonMode
              key={mode}
              mode={mode}
              principal={i === 0}
              sousTitre={mode === 'solo' ? sousTitreSolo(niveau) : sousTitreGroupe(seance.groupe!)}
              onClick={() => onLancer({ type: 'plan', seance, mode })}
            />
          ))}
          {modes.length === 0 && (
            <>
              <p className="texte-2">{T.seanceSansMode}</p>
              <button className="bouton-texte" onClick={() => libre(habituel)}>{T.boutons.seanceLibre}</button>
            </>
          )}
        </div>
        {infoManquee}
      </>
    ))
  }

  // ——— États sans plan en cours ———
  if (etat.type === 'brouillon') {
    return page(T.brouillon.titre, (
      <>
        <p className="texte-2">{T.brouillon.phrase}</p>
        <div className="pile">
          <button className="bouton principal centre" onClick={() => onAller({ espace: 'Plan' })}><strong>{T.boutons.finirCycle}</strong></button>
          <BoutonMode mode={habituel} principal={false} titre={T.boutons.seanceLibre} sousTitre={SOUS_TITRE_LIBRE[habituel]} onClick={() => libre(habituel)} />
        </div>
      </>
    ))
  }
  if (etat.type === 'a_venir') {
    // Avant le cycle, le bilan de départ est l'action principale (H14) ; la séance libre reste à un toucher.
    if (bilanAFaire) {
      return pageSansRappel(T.aVenir.titre(jourMois(etat.cycle.debut)), (
        <>
          <article className="fiche" aria-label={T.bilan.depart.titre}>
            <span className="vis g" aria-hidden="true" />
            <span className="vis d" aria-hidden="true" />
            <div className="fiche-tete"><span className="etiquette">Bilan · avant le cycle</span></div>
            <div className="pile">
              <h2 className="sous-titre">{T.bilan.depart.titre}</h2>
              <p>{T.bilan.depart.phrase}</p>
              <p className="annotation">{T.bilan.enDeuxFois}</p>
              <button className="bouton principal centre" onClick={ouvrirBilan}><strong>{T.bilan.faire}</strong></button>
              <button className="bouton-texte" onClick={plusTard}>{T.bilan.plusTard}</button>
            </div>
          </article>
          {boutonsSeanceLibre(false, false)}
        </>
      ))
    }
    return page(T.aVenir.titre(jourMois(etat.cycle.debut)), (
      <>
        <p className="texte-2">{T.aVenir.phrase}</p>
        {boutonsSeanceLibre(true, true)}
      </>
    ))
  }
  if (etat.type === 'termine') {
    return page(T.termine.titre, (
      <>
        <p className="texte-2">{T.termine.phrase(jourMois(etat.fin))}</p>
        <div className="pile">
          <button className="bouton principal centre" onClick={() => onAller({ espace: 'Progression' })}><strong>{T.boutons.voirProgression}</strong></button>
          {boutonSecond(T.boutons.preparerSuivant, () => onAller({ espace: 'Plan', preparer: true }))}
        </div>
      </>
    ))
  }
  if (etat.type === 'reception') {
    return page(T.reception.titre, (
      <>
        <p className="texte-2" role="status">{T.reception.phrase}</p>
        {boutonsSeanceLibre(true, true)}
      </>
    ))
  }
  // Pas de cycle : « Préparer mon cycle » d'abord, la séance libre à un toucher en second.
  return page(T.aucun.titre, (
    <>
      <p className="texte-2">{T.aucun.phrase}</p>
      <div className="pile">
        <button className="bouton principal centre" onClick={() => onAller({ espace: 'Plan' })}><strong>{T.boutons.preparerCycle}</strong></button>
        {/* Premier lancement : une seule annotation, qui pointe le bouton. Décorative, la phrase au-dessus dit déjà la même chose. */}
        <div className="accueil-annotation" aria-hidden="true">
          <svg viewBox="0 0 40 30" width="40" height="30" focusable="false">
            <path d="M20 28C19 20 21 11 20 3M13 10L20 3L27 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="annotation">{T.annotationPremierLancement}</p>
        </div>
        <BoutonMode mode={habituel} principal={false} titre={T.boutons.seanceLibre} sousTitre={SOUS_TITRE_LIBRE[habituel]} onClick={() => libre(habituel)} />
      </div>
    </>
  ))
}
