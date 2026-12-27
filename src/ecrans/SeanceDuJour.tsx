import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { comptesDisponibles } from '../compte/client.ts'
import { useSession } from '../compte/session.ts'
import { useEnLigne } from '../compte/useEnLigne.ts'
import { Avertissement } from '../composants/Avertissement.tsx'
import { Confirmation } from '../composants/Confirmation.tsx'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import { NomsSeance, RangeeSeance } from '../composants/RangeeSeance.tsx'
import { classeSeance } from '../composants/couleursSeance.ts'
import { EtiquettesSeance } from '../composants/EtiquettesSeance.tsx'
import { jourLocal } from '../donnees/base.ts'
import { resumeForme } from '../donnees/formes.ts'
import type { Cycle, SeancePlanifiee } from '../donnees/modele.ts'
import { niveauAffiche } from '../donnees/niveaux.ts'
import type { Profil } from '../donnees/profil.ts'
import { ecrireAppareil, lireAppareil } from '../donnees/stockage.ts'
import { itemsRouges, recommandationAffichee, resumeDeSeance, toutesLesFiches } from '../regles/index.ts'
import { bilanDuMoment, etatDuBilan, type PlacementTests, type TypeBilan } from './Bilan.outils.ts'
import { etatAccueil, jourMois, TEXTES_ACCUEIL as T, type FicheSeanceGardee } from './accueil.outils.ts'
import { dateDuPlanConnu, formaterDuree, majuscule, prochaineAVenir, seanceManquee } from './Aujourdhui.outils.ts'
import { useAujourdhui } from '../miseEnPage/useAujourdhui.ts'
import { useDonneesDuJour, useSynchroEnCours } from './donneesDuJour.ts'
import { motARelire } from './Debrief.outils.ts'
import { FormeDuJour } from './FormeDuJour.tsx'
import type { DemandeLancement } from './lancement.ts'
import { libelleDuJour } from './plan/semaine.outils.ts'
import '../styles/seance-du-jour.css'

// Le bandeau « crée ton compte » masqué par le « × » le reste jusqu'à la fermeture de l'app.
let invitationMasquee = false

interface Props {
  profil: Profil
  onCompte: () => void
  onLancer: (demande: DemandeLancement) => void
  onOuvrirDebrief: (realiseeId: string) => void
  /** Ouvre le bilan de départ ou de fin du cycle (H14). Absent : pas de rappel du bilan. */
  onOuvrirBilan?: (type: TypeBilan, cycle: Cycle) => void
  /** La séance de tests déjà posée pour ce bilan (H39) : le rappel n'a plus rien à dire. */
  testsPrevus?: (cycle: Cycle, type: TypeBilan) => SeancePlanifiee | undefined
  /** Où poser les tests de départ, et la séance dont ils prendraient la place ; `null` : impossible. */
  placerTests?: (cycle: Cycle) => PlacementTests | null
  onPlacerTests?: (placement: PlacementTests) => void
  onRenseigner: (seancePlanifieeId: string) => void
  onVoirSeance: (seance: SeancePlanifiee) => void
  /** Absent : le brouillon est déjà à l'écran, avec son bouton « Valider le cycle » (H37). */
  onFinirCycle?: () => void
  /** « Préparer mon cycle » ou « le cycle suivant ». */
  onPreparer: () => void
  /** Ouvre la fenêtre « Séance libre » ; `seance` : la séance prévue qu'elle remplacerait. */
  onSeanceLibre: (seance?: SeancePlanifiee) => void
  /** Une séance commencée et pas terminée, trop ancienne pour être rouverte d'office (H10, R-2). */
  seanceGardee?: FicheSeanceGardee
  onTerminerSeanceGardee?: () => void
  onReprendreSeanceGardee?: () => void
  onAbandonnerSeanceGardee?: () => void
  /** Une séance gardée était illisible : elle a été effacée, on le dit (D-5). */
  reprisePerdue?: boolean
  /** Pendant « Déplacer » ou « Copier » : la fiche n’a plus de bouton résine, le choix du jour passe devant. */
  discret?: boolean
}

// La séance du jour, en tête de la page Plan sous la frise : une fiche et un seul bouton principal
// (refonte-frise.md § 3). La page porte déjà le titre et la date ; aucun avertissement du moteur ici.
export function SeanceDuJour({
  profil, onCompte, onLancer, onOuvrirDebrief, onOuvrirBilan, testsPrevus, placerTests, onPlacerTests, onRenseigner, onVoirSeance, onFinirCycle, onPreparer, onSeanceLibre,
  seanceGardee, onTerminerSeanceGardee, onReprendreSeanceGardee, onAbandonnerSeanceGardee, reprisePerdue, discret = false,
}: Props) {
  const session = useSession()
  const enLigne = useEnLigne()
  const synchroTourne = useSynchroEnCours()
  const aujourdhui = useAujourdhui()
  const { donnees, echec } = useDonneesDuJour(aujourdhui)
  const plan = donnees?.plan ?? null
  // L'état se calcule, il n'est jamais stocké (R-8).
  const etat = useMemo(
    () => (donnees ? etatAccueil({ cycles: donnees.cycles, plan, realisees: donnees.realisees, aujourdhui, synchroEnCours: synchroTourne }) : null),
    [donnees, plan, aujourdhui, synchroTourne],
  )
  const [invitationVisible, setInvitationVisible] = useState(!invitationMasquee)
  const [formeOuverte, setFormeOuverte] = useState(false)
  const [confirmeAbandon, setConfirmeAbandon] = useState(false)
  const [placement, setPlacement] = useState<PlacementTests | null>(null)
  // « Plus tard » sur le rappel du bilan : masqué jusqu'au lendemain.
  const [bilanPlusTard, setBilanPlusTard] = useState<string | undefined>(undefined)
  useEffect(() => { lireAppareil<string>('bilanPlusTard').then(setBilanPlusTard).catch(() => {}) }, [])

  if (!donnees || !etat) {
    return (
      <section className="seance-du-jour" aria-busy={!echec}>
        {echec
          ? <Avertissement niveau="avertissement" titre="Ton plan ne s’est pas chargé">Ferme complètement l’app puis rouvre-la.</Avertissement>
          : (
            <>
              <p className="pour-lecteur" role="status">Chargement de ton plan…</p>
              <div className="silhouette grande" />
              <div className="silhouette ligne-silhouette" />
            </>
          )}
      </section>
    )
  }

  const { realisees } = donnees
  const formeDuJour = donnees.formes.find((f) => f.date === aujourdhui && !f.supprimeLe)

  // Bilan de départ ou de fin (H14) : rappelé sans jamais bloquer.
  const cycleDuBilan = plan?.cycle ?? (etat.type === 'a_venir' || etat.type === 'termine' ? etat.cycle : null)
  const typeBilan = cycleDuBilan && onOuvrirBilan ? bilanDuMoment(cycleDuBilan, aujourdhui) : null
  const testsPoses = cycleDuBilan && typeBilan ? testsPrevus?.(cycleDuBilan, typeBilan) : undefined
  const bilanAFaire = cycleDuBilan && typeBilan && !testsPoses && bilanPlusTard !== aujourdhui
    && !etatDuBilan(profil, cycleDuBilan, typeBilan, donnees.resultatsTests, realisees).termine
    ? { type: typeBilan, cycle: cycleDuBilan } : null
  const plusTard = () => { setBilanPlusTard(aujourdhui); void ecrireAppareil('bilanPlusTard', aujourdhui).catch(() => {}) }
  const ouvrirBilan = () => bilanAFaire && onOuvrirBilan?.(bilanAFaire.type, bilanAFaire.cycle)
  const placementPossible = bilanAFaire?.type === 'depart' && onPlacerTests ? placerTests?.(bilanAFaire.cycle) ?? null : null
  const placer = placementPossible && (
    <button type="button" className="bouton centre" onClick={() => setPlacement(placementPossible)}><strong>{T.bilan.placer}</strong></button>
  )
  // Avant le cycle, le bilan de départ est l'action principale : pas de second rappel en dessous.
  const bilanEnTete = etat.type === 'a_venir' && bilanAFaire !== null

  const principal = (libelle: string, onClick: () => void) => (
    <button type="button" className={discret ? 'bouton centre' : 'bouton principal centre'} onClick={onClick}><strong>{libelle}</strong></button>
  )
  const second = (libelle: string, onClick: () => void) => (
    <button type="button" className="bouton centre" onClick={onClick}><strong>{libelle}</strong></button>
  )
  const libre = (enPrincipal: boolean) => (enPrincipal ? principal : second)(T.boutons.seanceLibre, () => onSeanceLibre())
  const chiffres = (dureeMin: number, effort: number) => (
    <div className="chiffres-cles deux chiffres">
      <div><b>{dureeMin}</b><span>minutes</span></div>
      <div><b>{effort}/10</b><span>effort</span></div>
    </div>
  )

  const vue = ((): { titre: string; corps: ReactNode } => {
    switch (etat.type) {
      case 'faite':
        return {
          titre: T.faite.titre,
          corps: (
            <>
              <p className="texte-2">{etat.seance.solo.nom}</p>
              {chiffres(etat.realisee.dureeMin, etat.realisee.effortPercu)}
              {principal(T.boutons.revoirDebrief, () => onOuvrirDebrief(etat.realisee.id))}
            </>
          ),
        }
      case 'remplacee':
        return {
          titre: T.remplacee.titre,
          corps: (
            <>
              <p className="texte-2">{T.remplacee.phrase(etat.seance.solo.nom)}</p>
              {chiffres(etat.realisee.dureeMin, etat.realisee.effortPercu)}
              <div className="pile">
                {principal(T.boutons.revoirDebrief, () => onOuvrirDebrief(etat.realisee.id))}
                {second(T.boutons.quandMemeLaPrevue, () => onLancer({ type: 'plan', seance: etat.seance, mode: 'solo' }))}
              </div>
            </>
          ),
        }
      case 'libre':
        return {
          titre: T.remplacee.titre,
          corps: (
            <>
              <p className="texte-2">{T.repos.libreMalgreSaut}</p>
              {chiffres(etat.realisee.dureeMin, etat.realisee.effortPercu)}
              {principal(T.boutons.revoirDebrief, () => onOuvrirDebrief(etat.realisee.id))}
            </>
          ),
        }
      case 'repos': {
        const prochaine = plan && prochaineAVenir(plan.seances, realisees, aujourdhui)
        return {
          titre: T.repos.titre,
          corps: (
            <>
              {etat.sautee && <p className="texte-2">{T.repos.sautee}</p>}
              {prochaine ? (
                <button type="button" className="ligne-semaine prochaine" onClick={() => onVoirSeance(prochaine)}>
                  <PastilleSeance qualite={prochaine.qualite} statut="a_venir" />
                  <span className="ligne-semaine-nom">
                    <span className="mention">Prochaine séance · {libelleDuJour(prochaine.date)}</span>
                    {prochaine.solo.nom}
                  </span>
                </button>
              ) : <p className="texte-2">{T.repos.aucune}</p>}
              {libre(false)}
            </>
          ),
        }
      }
      case 'seance': {
        const { seance } = etat
        const { cycle } = plan!
        const fiches = toutesLesFiches(donnees.exercicesPerso)
        const { dureeMin: duree, cases } = resumeDeSeance(seance, fiches)
        const mot = motARelire(realisees, seance.qualite, aujourdhui)
        // Une séance « simple » tient dans sa phrase ; sans exercice, c'est aussi tout ce qu'il y a à lire.
        const enUnePhrase = niveauAffiche(seance, cycle) === 'simple' || cases.length === 0
        return {
          titre: seance.solo.nom,
          corps: (
            <>
              <div className={`fiche fiche-du-jour ${classeSeance(seance.qualite)}`}>
                <p className="fiche-du-jour-tete">
                  <EtiquettesSeance seance={seance} />
                  {duree > 0 && <span className="donnee">{formaterDuree(duree)}</span>}
                </p>
                <RangeeSeance cases={cases} onCase={() => onVoirSeance(seance)} />
                {/* Avant le contenu : sous la frise, le bouton doit se voir sans faire défiler. */}
                {principal(T.boutons.commencer, () => onLancer({ type: 'plan', seance, mode: 'solo' }))}
                {mot && <p className="mot-a-relire"><span className="mention">La dernière fois, tu as noté</span>{mot}</p>}
                {enUnePhrase
                  ? <p className="recommandation">{recommandationAffichee(seance.solo, seance.qualite, seance.solo.durete, fiches)}</p>
                  : <NomsSeance cases={cases} />}
              </div>
              <div className="pile">
                {second(T.boutons.remplacer, () => onSeanceLibre(seance))}
                <button type="button" className="bouton-texte" onClick={() => onVoirSeance(seance)}>{T.boutons.voirSeance}</button>
              </div>
            </>
          ),
        }
      }
      case 'brouillon':
        return {
          titre: T.brouillon.titre,
          corps: (
            <>
              <p className="texte-2">{T.brouillon.phrase}</p>
              <div className="pile">{onFinirCycle && principal(T.boutons.finirCycle, onFinirCycle)}{libre(false)}</div>
            </>
          ),
        }
      case 'a_venir':
        return {
          titre: T.aVenir.titre(jourMois(etat.cycle.debut)),
          corps: bilanAFaire ? (
            <>
              <p className="texte-2">{T.bilan.avantLeCycle} {T.bilan.enDeuxFois}</p>
              <div className="pile">
                {principal(T.bilan.faire, ouvrirBilan)}
                {placer}
                {libre(false)}
                <button type="button" className="bouton-texte" onClick={plusTard}>Bilan : {T.bilan.plusTard.toLowerCase()}</button>
              </div>
            </>
          ) : (
            <>
              {testsPoses && <p className="texte-2">{T.bilan.prevus(libelleDuJour(testsPoses.date))}</p>}
              <p className="texte-2">{T.aVenir.phrase}</p>
              {libre(true)}
            </>
          ),
        }
      case 'termine':
        return {
          titre: T.termine.titre,
          corps: (
            <>
              <p className="texte-2">{T.termine.phrase(jourMois(etat.fin))}</p>
              <div className="pile">{principal(T.boutons.preparerSuivant, onPreparer)}{libre(false)}</div>
            </>
          ),
        }
      case 'reception':
        return {
          titre: T.reception.titre,
          corps: (
            <>
              <p className="texte-2" role="status">{T.reception.phrase}</p>
              {libre(true)}
            </>
          ),
        }
      default:
        return {
          titre: T.aucun.titre,
          corps: (
            <>
              <p className="texte-2">{T.aucun.phrase}</p>
              <div className="pile">{principal(T.boutons.preparerCycle, onPreparer)}{libre(false)}</div>
            </>
          ),
        }
    }
  })()

  const manquee = plan && seanceManquee(plan.seances, realisees, aujourdhui)
  const afficherInvitation = comptesDisponibles && !session.chargement && session.userId === null && invitationVisible

  return (
    <section className="seance-du-jour" aria-labelledby="titre-jour">
      {seanceGardee && (
        <section className="fiche pile-large" aria-labelledby="titre-seance-gardee">
          <div className="pile">
            <h2 className="sous-titre" id="titre-seance-gardee">{T.seanceGardee.titre}</h2>
            <p className="texte-2">{T.seanceGardee.ligne(seanceGardee.nom, seanceGardee.quand)}</p>
            <p className="mention chiffres">{seanceGardee.avancement}</p>
          </div>
          <div className="pile">
            <button type="button" className="bouton-second" onClick={onTerminerSeanceGardee}>{T.seanceGardee.terminer}</button>
            {seanceGardee.peutReprendre && <button type="button" className="bouton-second" onClick={onReprendreSeanceGardee}>{T.seanceGardee.reprendre}</button>}
            <button type="button" className="bouton-texte" onClick={() => setConfirmeAbandon(true)}>{T.seanceGardee.abandonner}</button>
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
      )}

      <div>
        {/* Le nom d'une séance seul ne dit pas de quel jour on parle. */}
        {etat.type === 'seance' && <p className="mention">Séance du jour</p>}
        <h2 className="titre moyen" id="titre-jour">{vue.titre}</h2>
      </div>
      {vue.corps}

      <button type="button" className="ligne" onClick={() => setFormeOuverte(true)}>
        <span>Forme du jour</span>
        <span>{formeDuJour ? resumeForme(itemsRouges(formeDuJour)) : 'À renseigner'}</span>
      </button>
      {bilanAFaire && !bilanEnTete && (
        <div className="pile">
          <Avertissement niveau="information" titre={T.bilan[bilanAFaire.type].titre}>{T.bilan[bilanAFaire.type].phrase}</Avertissement>
          <button type="button" className="bouton centre" onClick={ouvrirBilan}><strong>{T.bilan.faire}</strong></button>
          {placer}
          <button type="button" className="bouton-texte" onClick={plusTard}>{T.bilan.plusTard}</button>
        </div>
      )}
      {manquee && (
        <div className="pile">
          <Avertissement niveau="information" titre={T.seanceManquee(majuscule(manquee.jour))} />
          <button type="button" className="bouton-texte" onClick={() => onRenseigner(manquee.seance.id)}>{T.jeLAiFaite}</button>
        </div>
      )}
      {afficherInvitation && (
        <div className="invitation-compte">
          <button type="button" className="invitation-texte" onClick={onCompte}>{T.invitationCompte}</button>
          <button type="button" className="invitation-fermer" aria-label="Masquer cette invitation" onClick={() => { invitationMasquee = true; setInvitationVisible(false) }}>×</button>
        </div>
      )}
      {/* Une donnée n'a pas été enregistrée : jamais repliée (RU-04). */}
      {reprisePerdue && <Avertissement niveau="information" titre={T.seanceGardee.illisible} />}
      {plan && !enLigne && (
        <p className="mention">Plan à jour au {jourMois(jourLocal(new Date(dateDuPlanConnu(plan.cycle, plan.seances))))}</p>
      )}

      {(placementPossible || placement) && <Confirmation
        ouverte={placement !== null}
        titre={T.bilan.confirmation.titre}
        texte={placement ? T.bilan.confirmation.texte(libelleDuJour(placement.tests.date), placement.remplacee?.solo.nom) : ''}
        libelleAction={T.bilan.confirmation.action}
        onRester={() => setPlacement(null)}
        onAction={() => { if (placement) onPlacerTests?.(placement); setPlacement(null) }}
      />}
      {formeOuverte && <FormeDuJour date={aujourdhui} {...(formeDuJour ? { initiale: formeDuJour } : {})} onFini={() => setFormeOuverte(false)} />}
    </section>
  )
}
