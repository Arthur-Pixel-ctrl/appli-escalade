// Ce que le panneau de l’entraîneur lit et écrit (D-23) : le contexte envoyé, la demande en attente, la réponse traitée,
// « Garder » et « Annuler » sur les documents du plan. Les choix de logique sont dans `Assistant.outils.ts` (pur) ;
// ici on touche à la base, mais ni au presse-papiers ni à l’écran (ils sont dans `Assistant.tsx`).
import { appelerAssistant, ErreurAssistant, type DemandeAssistant, type ReponseAssistant as ReponseAppel } from '../../assistant/appel.ts'
import {
  annulerElement, appliquerElement, type Application, type Documents, type EnvApplication, type PlanActuel,
} from '../../assistant/appliquer.ts'
import { construireContexte, idsAutorisesDepuis, type EntreesContexte } from '../../assistant/contexte.ts'
import { assemblerDemande, extraireReponse, messageDeCorrection } from '../../assistant/copierColler.ts'
import {
  effacerDemandeEnAttente, enregistrerDemandeEnAttente, passerATentative2, type DemandeEnAttente,
} from '../../assistant/demandeEnAttente.ts'
import { accentsDuBrouillon, decouperEnElements, type ElementReponse } from '../../assistant/elements.ts'
import type { ContexteAssistant } from '../../assistant/format.ts'
import { PROMPT_SYSTEME } from '../../assistant/promptSysteme.ts'
import { choisirMeilleure, traiterReponse, type Traitement, type TraitementAffichable } from '../../assistant/traiterReponse.ts'
import type { IdsAutorises } from '../../assistant/validerReponse.ts'
import { lireProfil } from '../../donnees/base.ts'
import type {
  Cycle, DateISO, DouleurDeclaree, ExercicePerso, FormeDuJour, Horodatage, NiveauDetail, ObjectifSpecifique, PhaseCycle,
  PhilosophieCycle, Profil, Reglages, ResultatTest, SeancePlanifiee, SeanceRealisee,
} from '../../donnees/modele.ts'
import { niveauPropose } from '../../donnees/niveaux.ts'
import { lireExercicesPerso } from '../../donnees/plan.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { ecrire, lireAppareil, ecrireAppareil, lireTous, supprimer } from '../../donnees/stockage.ts'
import { contexteVerif, planVersVerif, toutesLesFiches } from '../../regles/passerelles.ts'
import type { ContexteVerif, PlanVerif } from '../../regles/types.ts'
import { lireReglages } from '../Reglages.outils.ts'
import type { ElementEtat, MessageEntraineur, TypeDemande } from './Assistant.outils.ts'

/** Tout ce que le contexte et le moteur ont besoin de lire : relu avant chaque demande et chaque « Garder ». */
export interface DonneesAssistant {
  profil: Profil
  reglages: Reglages | undefined
  cycles: Cycle[]
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
  realisees: SeanceRealisee[]
  resultatsTests: ResultatTest[]
  formes: FormeDuJour[]
  douleurs: DouleurDeclaree[]
  exercicesPerso: ExercicePerso[]
}

export async function lireDonneesAssistant(): Promise<DonneesAssistant> {
  const [profil, reglages, cycles, phases, seances, objectifs, realisees, resultatsTests, formes, douleurs, exercicesPerso] = await Promise.all([
    lireProfil(), lireReglages(), lireTous<Cycle>('cycles'), lireTous<PhaseCycle>('phases'), lireTous<SeancePlanifiee>('seancesPlanifiees'),
    lireTous<ObjectifSpecifique>('objectifsSpecifiques'), lireTous<SeanceRealisee>('seancesRealisees'),
    lireTous<ResultatTest>('resultatsTests'), lireTous<FormeDuJour>('formes'), lireTous<DouleurDeclaree>('douleurs'), lireExercicesPerso(),
  ])
  return { profil: profil ?? PROFIL_VIDE, reglages, cycles, phases, seances, objectifs, realisees, resultatsTests, formes, douleurs, exercicesPerso }
}

/** Les documents du plan, tels que `appliquerElement` les attend. */
export function planActuelDe(d: DonneesAssistant): PlanActuel {
  return { cycles: d.cycles, phases: d.phases, seances: d.seances, objectifs: d.objectifs }
}

export function envApplication(d: DonneesAssistant, maintenant: Horodatage, trace: EnvApplication['trace']): EnvApplication {
  return { fiches: toutesLesFiches(d.exercicesPerso), maintenant, trace }
}

/** Le plan que l’entraîneur voit : le cycle montré dans le Plan, avec ses phases, ses séances et ses objectifs. */
function planEnCoursEntrees(d: DonneesAssistant, cycleId: string | undefined): EntreesContexte['plan'] {
  const cycle = cycleId === undefined ? undefined : d.cycles.find((c) => c.id === cycleId)
  if (!cycle) return null
  const phases = d.phases.filter((p) => p.cycleId === cycle.id)
  const idsPhases = new Set(phases.map((p) => p.id))
  return {
    cycle, phases, seances: d.seances.filter((s) => s.cycleId === cycle.id && idsPhases.has(s.phaseId)),
    objectifs: d.objectifs.filter((o) => idsPhases.has(o.phaseId)),
  }
}

function entreesContexte(
  d: DonneesAssistant, cycleId: string | undefined, demande: string, aujourdhui: DateISO, philosophieDuBrouillon?: PhilosophieCycle,
): EntreesContexte {
  return {
    profil: d.profil, ...(d.reglages ? { reglages: d.reglages } : {}), plan: planEnCoursEntrees(d, cycleId), realisees: d.realisees,
    resultatsTests: d.resultatsTests, formes: d.formes, douleurs: d.douleurs, exercicesPerso: d.exercicesPerso, demande, aujourdhui,
    // Brouillon de cycle : le niveau part toujours en 'detaille' et l’organisation est celle choisie dans le panneau (E-13, F6).
    ...(philosophieDuBrouillon !== undefined ? { brouillonDeCycle: { philosophie: philosophieDuBrouillon } } : {}),
  }
}

export interface DemandePreparee {
  contexte: ContexteAssistant
  ids: IdsAutorises
  /** Ce qui part : le prompt système et le contexte en JSON (la demande y est). */
  messageCle: string
  texteACopier: string
}

/** Construit le contexte d’une demande (E-13). `philosophie` : seulement pour un « Brouillon de cycle ». */
export function preparerDemande(
  d: DonneesAssistant, cycleId: string | undefined, texte: string, type: TypeDemande, philosophie: PhilosophieCycle | null, aujourdhui: DateISO,
): DemandePreparee {
  const brouillonDeCycle = type === 'cycle' && philosophie !== null ? philosophie : undefined
  const contexte = construireContexte(entreesContexte(d, cycleId, texte, aujourdhui, brouillonDeCycle))
  const messageCle = JSON.stringify(contexte)
  return {
    contexte, ids: idsAutorisesDepuis(contexte), messageCle,
    texteACopier: assemblerDemande({ systeme: PROMPT_SYSTEME, contexte, demande: texte }),
  }
}

/** Copier-coller : prépare le texte à copier et enregistre la demande en attente (elle survit à la fermeture de l’app). */
export async function preparerEtEnregistrer(
  d: DonneesAssistant, cycleId: string | undefined, texte: string, type: TypeDemande, philosophie: PhilosophieCycle | null,
  aujourdhui: DateISO, id: string, maintenant: Horodatage,
): Promise<{ demande: DemandeEnAttente; texteACopier: string }> {
  const p = preparerDemande(d, cycleId, texte, type, philosophie, aujourdhui)
  const demande: DemandeEnAttente = {
    id, creeLe: maintenant, typeDemande: type, texteDemande: texte, ids: p.ids, tentative: 1,
    ...(type === 'cycle' && philosophie !== null ? { philosophie } : {}),
  }
  await enregistrerDemandeEnAttente(demande)
  return { demande, texteACopier: p.texteACopier }
}

// ——— Traiter une réponse ———

function contexteEtPlan(d: DonneesAssistant, cycleId: string | undefined, aujourdhui: DateISO): { ctx: ContexteVerif; planEnCours: PlanVerif | null } {
  const ctx = contexteVerif({
    profil: d.profil, ...(d.reglages ? { reglages: d.reglages } : {}), exercicesPerso: d.exercicesPerso, douleurs: d.douleurs,
    formes: d.formes, objectifs: d.objectifs, aujourdhui, maintenant: `${aujourdhui}T00:00:00.000Z`,
  })
  const plan = planEnCoursEntrees(d, cycleId)
  const planEnCours = plan
    ? planVersVerif({
        cycle: plan.cycle, phases: plan.phases, seances: plan.seances, realisees: d.realisees, objectifs: plan.objectifs,
        origine: 'utilisateur', fiches: ctx.fiches, aujourdhui,
      })
    : null
  return { ctx, planEnCours }
}

/** Le message à afficher pour une réponse traitée : ses éléments, ses avertissements, le niveau proposé d’un cycle. */
export function messageDepuis(
  t: TraitementAffichable, planEnCours: PlanVerif | null, id: string,
  trace: MessageEntraineur['trace'], philosophie: PhilosophieCycle | undefined,
): MessageEntraineur {
  const { reponse } = t
  // Un ajustement se découpe sur le plan d’avant (noms et dates d’origine) ; le reste sur le plan développé.
  const base = reponse.type === 'ajustement' ? planEnCours : (t.plan ?? null)
  const elements: ElementEtat[] = base ? decouperEnElements(reponse, base) : []
  const niveau = reponse.type === 'cycle' ? niveauPropose(accentsDuBrouillon(reponse)) : undefined
  return {
    genre: 'entraineur', id, reponse, elements, avertissements: t.avertissements, informations: t.informations,
    ...(niveau ? { niveau: { choisi: niveau.niveau as NiveauDetail, pourquoi: niveau.pourquoi } } : {}),
    ...(philosophie !== undefined ? { philosophie } : {}),
    trace,
  }
}

export type ResultatLecture =
  | { etat: 'afficher'; message: MessageEntraineur }
  /** Copier-coller : un message de correction à coller dans la même conversation ; la demande passe à la tentative 2. */
  | { etat: 'correction'; demande: DemandeEnAttente; message: string }
  | { etat: 'echec'; message: string }

export const MESSAGE_ILLISIBLE = 'La réponse n’a pas pu être lue. Rien n’a été changé dans ton plan.'

/**
 * Copier-coller : lit le texte collé (CC-01), le traite (E-15) et met la demande en attente à jour.
 * Tentative 1 avec problème : correction à copier. Tentative 2 : la meilleure des deux réponses, ou l’échec.
 */
export async function lireLaReponseCollee(
  texteColle: string, demande: DemandeEnAttente, d: DonneesAssistant, cycleId: string | undefined, aujourdhui: DateISO, maintenant: Horodatage,
  nom = 'copier-coller',
): Promise<ResultatLecture> {
  const { ctx, planEnCours } = contexteEtPlan(d, cycleId, aujourdhui)
  const brut = extraireReponse(texteColle) ?? texteColle
  const trace = { modele: nom, demande: demande.texteDemande, demandeLe: demande.creeLe }
  const t = traiterReponse(brut, demande.ids, ctx, planEnCours, demande.tentative, demande.philosophie)

  if (demande.tentative === 1) {
    if (t.etat === 'relancer') {
      const suite = await passerATentative2(brut)
      return { etat: 'correction', demande: suite ?? { ...demande, tentative: 2, premiereReponse: brut }, message: messageDeCorrection(t.messageRelance) }
    }
    await effacerDemandeEnAttente()
    return t.etat === 'afficher'
      ? { etat: 'afficher', message: messageDepuis(t, planEnCours, `reponse-${maintenant}`, trace, demande.philosophie) }
      : { etat: 'echec', message: t.message }
  }

  // Tentative 2 : on compare avec la première réponse, retraitée comme à la première tentative.
  const premiere: Traitement = demande.premiereReponse !== undefined
    ? traiterReponse(demande.premiereReponse, demande.ids, ctx, planEnCours, 1, demande.philosophie)
    : { etat: 'echec', message: '' }
  const meilleure = choisirMeilleure(premiere, t)
  await effacerDemandeEnAttente()
  return meilleure.etat === 'afficher'
    ? { etat: 'afficher', message: messageDepuis(meilleure, planEnCours, `reponse-${maintenant}`, trace, demande.philosophie) }
    : { etat: 'echec', message: MESSAGE_ILLISIBLE }
}

/**
 * Mode clé : l’appel, puis le traitement, avec au plus une relance automatique (D.5, étape 7).
 * `appeler` se remplace dans les tests. Lève `ErreurAssistant` (clé refusée, crédit…) telle quelle.
 */
export async function demanderAvecCle(
  p: { cle: string; modele: string; messageCle: string; ids: IdsAutorises; texteDemande: string; philosophie?: PhilosophieCycle; signal?: AbortSignal },
  d: DonneesAssistant, cycleId: string | undefined, aujourdhui: DateISO, maintenant: Horodatage,
  surRelance: () => void = () => {}, appeler: (demande: DemandeAssistant) => Promise<ReponseAppel> = appelerAssistant,
): Promise<ResultatLecture> {
  const { ctx, planEnCours } = contexteEtPlan(d, cycleId, aujourdhui)
  const trace = { modele: p.modele, demande: p.texteDemande, demandeLe: maintenant }
  const premiere = await appeler({ cle: p.cle, modele: p.modele, systeme: PROMPT_SYSTEME, message: p.messageCle, ...(p.signal ? { signal: p.signal } : {}) })
  const t1 = traiterReponse(premiere.texte, p.ids, ctx, planEnCours, 1, p.philosophie)
  if (t1.etat === 'afficher') return { etat: 'afficher', message: messageDepuis(t1, planEnCours, `reponse-${maintenant}`, trace, p.philosophie) }
  if (t1.etat === 'echec') return { etat: 'echec', message: MESSAGE_ILLISIBLE }

  surRelance()
  // La relance rappelle la demande et la réponse à corriger : le service ne garde pas la conversation.
  const message = `${p.messageCle}\n\n<reponse_precedente>\n${premiere.texte}\n</reponse_precedente>\n\n${t1.messageRelance}`
  const seconde = await appeler({ cle: p.cle, modele: p.modele, systeme: PROMPT_SYSTEME, message, ...(p.signal ? { signal: p.signal } : {}) })
  const t2 = traiterReponse(seconde.texte, p.ids, ctx, planEnCours, 2, p.philosophie)
  const meilleure = choisirMeilleure(t1, t2)
  return meilleure.etat === 'afficher'
    ? { etat: 'afficher', message: messageDepuis(meilleure, planEnCours, `reponse-${maintenant}`, trace, p.philosophie) }
    : { etat: 'echec', message: MESSAGE_ILLISIBLE }
}

export { ErreurAssistant }

// ——— Garder, annuler ———

const TABLES: [keyof Documents, 'cycles' | 'phases' | 'objectifsSpecifiques' | 'seancesPlanifiees'][] = [
  ['cycles', 'cycles'], ['phases', 'phases'], ['objectifs', 'objectifsSpecifiques'], ['seances', 'seancesPlanifiees'],
]

async function ecrireDocuments(docs: Documents): Promise<void> {
  for (const [cle, table] of TABLES) for (const doc of docs[cle]) await ecrire(table, doc)
}

/**
 * « Garder » : applique l’élément au plan enregistré et l’écrit. Lève une phrase française si l’élément ne tient plus
 * (rien n’est alors écrit). Rend l’application, gardée pour « Annuler ».
 */
export async function garderElement(
  element: ElementReponse, trace: EnvApplication['trace'], maintenant: Horodatage,
  niveauCycle: NiveauDetail | undefined, philosophie: PhilosophieCycle | undefined,
): Promise<Application> {
  const d = await lireDonneesAssistant()
  const application = appliquerElement(element, planActuelDe(d), envApplication(d, maintenant, trace), niveauCycle, philosophie)
  await ecrireDocuments(application.aEcrire)
  return application
}

/** « Annuler » : les versions d’avant sont réécrites, ce que l’élément a créé est supprimé (suppression douce). */
export async function annulerGarde(application: Application): Promise<void> {
  const annulation = annulerElement(application)
  await ecrireDocuments(annulation.aEcrire)
  const s = annulation.aSupprimer
  for (const id of s.seances) await supprimer('seancesPlanifiees', id)
  for (const id of s.objectifs) await supprimer('objectifsSpecifiques', id)
  for (const id of s.phases) await supprimer('phases', id)
  for (const id of s.cycles) await supprimer('cycles', id)
}

// ——— Première demande en copier-coller ———

const CLE_EXPLIQUEE = 'demandeExpliquee'
export async function demandeDejaExpliquee(): Promise<boolean> {
  return (await lireAppareil<boolean>(CLE_EXPLIQUEE)) === true
}
export async function noterDemandeExpliquee(): Promise<void> {
  await ecrireAppareil(CLE_EXPLIQUEE, true)
}
