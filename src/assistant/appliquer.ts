// Appliquer un élément gardé au plan enregistré, et le défaire (C-07).
// Rien n’est écrit ici : `appliquerElement` rend les documents à écrire (`aEcrire`) et leur version d’avant (`avant`) ;
// l’écran (D-23) écrit `aEcrire` avec les fonctions de `src/donnees/plan.ts` après « Garder », et `annulerElement`
// dit quoi réécrire et quoi supprimer pour revenir en arrière.
// Règle de niveau (F5, F6, F-10) : on n’écrit JAMAIS le `niveauDetail` d’une séance tiré de la réponse. Une séance nouvelle
// suit son cycle ; une séance remplacée garde le niveau choisi par l’utilisateur ; seul `niveauCycle` écrit un niveau.
// Spécification : docs/specs/entrainement/assistant-ia.md (D.4, D.5) ; niveaux-de-detail.md ; backlog C-07.
import type {
  Cycle, Horodatage, NiveauDetail, ObjectifSpecifique, PhaseCycle, PhilosophieCycle, SemainePlan, SeancePlanifiee,
} from '../donnees/modele.ts'
import { objectifParId } from '../donnees/objectifsSpecifiques.ts'
import type { EtapeSeance } from '../moteur/types.ts'
import { ajouterJours, lundiDe } from '../regles/base.ts'
import type { FicheVerif } from '../regles/types.ts'
import type { ElementReponse } from './elements.ts'
import {
  allegerPlanifiee, etapeDepuis, reductionDe, seancePlanifieeDuBrouillon, type SemaineAllegee,
} from './developperBrouillon.ts'
import type { EtapeBrouillon, JourSemaine, Operation, SeanceBrouillon, SourceCitee } from './format.ts'

/** Les documents du plan déjà enregistrés, tels que l’écran les a lus (sans les supprimés si possible). */
export interface PlanActuel {
  cycles: Cycle[]
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  /** Objectifs spécifiques des phases ; facultatif. */
  objectifs?: ObjectifSpecifique[]
}

/** Ce que l’application d’un élément écrit (ou a écrasé). */
export interface Documents {
  cycles: Cycle[]
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
}

export interface Application {
  /** À écrire, dans cet ordre de listes : cycles, phases, objectifs, séances. */
  aEcrire: Documents
  /** Les versions d’avant des documents de `aEcrire` qui existaient déjà (rien pour ceux qu’on crée). */
  avant: Documents
}

export interface Annulation {
  /** Les versions d’avant, à réécrire. */
  aEcrire: Documents
  /** Les documents créés par l’élément, à supprimer (suppression douce, comme `supprimerCycle`). */
  aSupprimer: { cycles: string[]; phases: string[]; seances: string[]; objectifs: string[] }
}

/** Ce que la fonction ne peut pas deviner sans horloge ni réseau. */
export interface EnvApplication {
  fiches: Record<string, FicheVerif>
  maintenant: Horodatage
  /** La demande qui a produit la réponse : elle est gardée sur le cycle créé (affichée, jamais exécutée). */
  trace: { modele: string; demande: string; demandeLe: Horodatage }
}

const JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

const documentsVides = (): Documents => ({ cycles: [], phases: [], seances: [], objectifs: [] })

// ——— Petits outils ———

const MS_PAR_JOUR = 86_400_000
const joursEntre = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / MS_PAR_JOUR)

const TYPE_DE_SEMAINE: Record<'charge' | 'decharge' | 'affutage' | 'transition', SemainePlan['type']> = {
  charge: 'charge', decharge: 'allegee', affutage: 'affutage', transition: 'transition',
}

/** Le type allégé d’une semaine enregistrée, sinon null (charge, transition). */
function allegement(w: SemainePlan | undefined): { type: SemaineAllegee; reductionPct: number } | null {
  if (!w || (w.type !== 'allegee' && w.type !== 'affutage')) return null
  return { type: w.type === 'allegee' ? 'decharge' : 'affutage', reductionPct: reductionDe(w.reductionPct) }
}

/** Le texte des sources d’une réponse pour la trace : un livre par son titre seul. */
function texteDeSource(s: SourceCitee, fiches: Record<string, FicheVerif>): string {
  switch (s.type) {
    case 'synthese': return s.sujet
    case 'methode': return `${s.auteur} : ${s.idee}`
    case 'fiche': return `Fiche « ${fiches[s.ficheId]?.nom ?? s.ficheId} »`
    case 'livre': return s.titre
  }
}

/** La phase (et la semaine) du plan enregistré qui couvre cette date : début du cycle + 28 jours par phase. */
function phaseCouvrant(
  plan: PlanActuel, date: string, cycleId?: string,
): { cycle: Cycle; phase: PhaseCycle; semaine: 1 | 2 | 3 | 4 } | null {
  for (const cycle of plan.cycles) {
    if (cycle.supprimeLe || (cycleId !== undefined && cycle.id !== cycleId)) continue
    const jours = joursEntre(cycle.debut, date)
    if (jours < 0) continue
    const ordre = Math.floor(jours / 28) + 1
    const phase = plan.phases.find((p) => p.cycleId === cycle.id && p.ordre === ordre && !p.supprimeLe)
    if (phase) return { cycle, phase, semaine: (Math.floor((jours % 28) / 7) + 1) as 1 | 2 | 3 | 4 }
  }
  return null
}

function phaseOuErreur(plan: PlanActuel, date: string): { cycle: Cycle; phase: PhaseCycle; semaine: 1 | 2 | 3 | 4 } {
  const trouve = phaseCouvrant(plan, date)
  if (!trouve) throw new Error(`Aucune phase du plan ne couvre le ${date}.`)
  return trouve
}

function seanceOuErreur(plan: PlanActuel, id: string): SeancePlanifiee {
  const s = plan.seances.find((x) => x.id === id && !x.supprimeLe)
  if (!s) throw new Error(`Séance introuvable dans le plan : ${id}`)
  return s
}

/** Les versions d’avant des documents qu’on écrit : ceux qui existent déjà dans le plan, par identifiant. */
function versionsDAvant(aEcrire: Documents, plan: PlanActuel): Documents {
  const pris = <T extends { id: string }>(neufs: T[], existants: T[] | undefined): T[] =>
    neufs.flatMap((n) => {
      const ancien = existants?.find((e) => e.id === n.id)
      return ancien ? [structuredClone(ancien)] : []
    })
  return {
    cycles: pris(aEcrire.cycles, plan.cycles),
    phases: pris(aEcrire.phases, plan.phases),
    seances: pris(aEcrire.seances, plan.seances),
    objectifs: pris(aEcrire.objectifs, plan.objectifs),
  }
}

function resultat(aEcrire: Documents, plan: PlanActuel): Application {
  return { aEcrire, avant: versionsDAvant(aEcrire, plan) }
}

/** Une séance neuve : sans niveau (elle suit le cycle), allégée si sa semaine l’est. */
function seanceNeuve(
  b: SeanceBrouillon,
  place: { id: string; date: string; semaine: 1 | 2 | 3 | 4 },
  cycleId: string, phaseId: string, allege: { type: SemaineAllegee; reductionPct: number } | null, env: EnvApplication,
): SeancePlanifiee {
  let s = seancePlanifieeDuBrouillon(b, place, env.fiches)
  if (allege) s = allegerPlanifiee(s, allege.reductionPct, allege.type, env.fiches)
  const { niveauDetail: _niveau, ...reste } = s // une séance résumée porte le niveau de la réponse : on ne le garde jamais
  return { ...reste, cycleId, phaseId, creeLe: env.maintenant, modifieLe: env.maintenant }
}

/** Les étapes « module d’objectif » : leur objectif devient celui du document de la phase, ou disparaît s’il n’existe pas. */
function relierObjectifs(s: SeancePlanifiee, phaseId: string, existants: Set<string>): void {
  const relier = (e: EtapeSeance): void => {
    if (e.objectifSpecifiqueId === undefined) return
    const id = `${phaseId}-${e.objectifSpecifiqueId}`
    if (existants.has(id)) e.objectifSpecifiqueId = id
    else delete e.objectifSpecifiqueId
  }
  s.solo.etapes.forEach(relier)
  s.groupe?.miniBloc?.etapes.forEach(relier)
}

// ——— Un élément « phase » ———

function appliquerPhase(
  d: Extract<ElementReponse['donnees'], { genre: 'phase' }>, plan: PlanActuel, env: EnvApplication,
  niveauCycle: NiveauDetail | undefined, philosophie: PhilosophieCycle | undefined,
): Documents {
  const sortie = documentsVides()

  // Le cycle est créé par le premier élément gardé ; les suivants s’y rattachent.
  if (!plan.cycles.some((c) => c.id === d.cycleId && !c.supprimeLe)) {
    sortie.cycles.push({
      id: d.cycleId, versionFormat: 1, creeLe: env.maintenant, modifieLe: env.maintenant,
      nom: d.nomCycle, debut: d.debut, nbSemaines: d.nbSemaines, seancesParSemaine: d.seancesParSemaine,
      etat: 'brouillon',
      ...(d.objectif ? { objectif: d.objectif } : {}),
      assistant: {
        modele: env.trace.modele, demandeLe: env.trace.demandeLe, demande: env.trace.demande,
        explication: d.explication, sources: d.sources.map((s) => texteDeSource(s, env.fiches)),
      },
      ...(niveauCycle !== undefined ? { niveauDetail: niveauCycle } : {}),
      ...(philosophie !== undefined ? { philosophie } : {}),
      avertissementsGardes: [],
    })
  }

  const ordre = d.bloc.ordre as 1 | 2 | 3
  const semaines: SemainePlan[] = d.bloc.semaines.map((w, i) => ({
    numero: (i + 1) as 1 | 2 | 3 | 4,
    type: TYPE_DE_SEMAINE[w.type],
    ...(w.type !== 'charge' ? { reductionPct: reductionDe(w.reductionPct) } : {}),
  }))
  const ancienne = plan.phases.find((p) => p.id === d.phaseId)
  sortie.phases.push({
    id: d.phaseId, versionFormat: 1, creeLe: ancienne?.creeLe ?? env.maintenant, modifieLe: env.maintenant,
    cycleId: d.cycleId, ordre, accent: d.bloc.accent, semaines,
  })

  // Séances : mêmes ids que dans le plan développé (E-12), pour retrouver les avertissements du moteur.
  d.bloc.semaines.forEach((w, i) => {
    const numero = (i + 1) as 1 | 2 | 3 | 4
    const lundi = ajouterJours(d.debut, 7 * ((ordre - 1) * 4 + i))
    const allege = w.type === 'decharge' || w.type === 'affutage'
      ? { type: w.type, reductionPct: reductionDe(w.reductionPct) } : null
    for (const b of d.bloc.semaineType) {
      const place = {
        id: `${d.debut}-b${ordre}-s${numero}-${b.jour}`, semaine: numero,
        date: ajouterJours(lundi, JOURS.indexOf(b.jour)),
      }
      sortie.seances.push(seanceNeuve(b, place, d.cycleId, d.phaseId, allege, env))
    }
  })

  // Objectifs spécifiques de la phase : un document par objectif du catalogue cité (par la phase ou par un module).
  const modeles = new Set(d.bloc.objectifsPersoIds)
  for (const s of sortie.seances) {
    for (const e of [...s.solo.etapes, ...(s.groupe?.miniBloc?.etapes ?? [])]) {
      if (e.objectifSpecifiqueId !== undefined) modeles.add(e.objectifSpecifiqueId)
    }
  }
  for (const modeleId of modeles) {
    const o = objectifParId(modeleId)
    if (!o) continue
    const id = `${d.phaseId}-${modeleId}`
    const ancien = plan.objectifs?.find((x) => x.id === id)
    sortie.objectifs.push({
      id, versionFormat: 1, creeLe: ancien?.creeLe ?? env.maintenant, modifieLe: env.maintenant,
      phaseId: d.phaseId, libelle: o.nom, modeleId,
    })
  }
  const documentsObjectifs = new Set(sortie.objectifs.map((o) => o.id))
  sortie.seances.forEach((s) => relierObjectifs(s, d.phaseId, documentsObjectifs))
  return sortie
}

// ——— Un élément « semaine » (une des quatre semaines d’un brouillon de phase) ———

function appliquerSemaine(
  d: Extract<ElementReponse['donnees'], { genre: 'semaine' }>, plan: PlanActuel, env: EnvApplication,
): Documents {
  const sortie = documentsVides()
  const { cycle, phase, semaine } = phaseOuErreur(plan, d.lundi)
  const voulue: SemainePlan = {
    numero: semaine, type: TYPE_DE_SEMAINE[d.type],
    ...(d.type !== 'charge' ? { reductionPct: reductionDe(d.reductionPct) } : {}),
  }
  const actuelle = phase.semaines.find((w) => w.numero === semaine)
  if (!actuelle || actuelle.type !== voulue.type || actuelle.reductionPct !== voulue.reductionPct) {
    sortie.phases.push({
      ...structuredClone(phase), modifieLe: env.maintenant,
      semaines: [...phase.semaines.filter((w) => w.numero !== semaine), voulue].sort((a, b) => a.numero - b.numero),
    })
  }
  const allege = d.type === 'decharge' || d.type === 'affutage' ? { type: d.type, reductionPct: reductionDe(d.reductionPct) } : null
  for (const { id, brouillon } of d.seances) {
    const jour = JOURS.indexOf(brouillon.jour)
    sortie.seances.push(seanceNeuve(brouillon, { id, date: ajouterJours(d.lundi, jour), semaine }, cycle.id, phase.id, allege, env))
  }
  return sortie
}

// ——— Un élément « séance » (brouillon de semaine) ———

function appliquerSeance(
  d: Extract<ElementReponse['donnees'], { genre: 'seance' }>, plan: PlanActuel, env: EnvApplication,
): Documents {
  const sortie = documentsVides()
  const jour = JOURS.indexOf(d.brouillon.jour)
  const date = ajouterJours(d.lundi, jour)
  const { cycle, phase, semaine } = phaseOuErreur(plan, date)
  const allege = d.type === 'decharge' || d.type === 'affutage' ? { type: d.type, reductionPct: reductionDe(d.reductionPct) } : null
  sortie.seances.push(seanceNeuve(d.brouillon, { id: d.id, date, semaine }, cycle.id, phase.id, allege, env))
  return sortie
}

// ——— Un élément « opération » ———

/** La liste d’étapes d’une version, ou une erreur claire (séance résumée, version absente). */
function etapesDeLaVersion(s: SeancePlanifiee, version: 'solo' | 'groupe', creer: boolean): EtapeSeance[] {
  if (version === 'solo') {
    if (s.solo.etapes.length === 0 && (s.solo.parties?.length ?? 0) > 0) {
      throw new Error('Cette séance est résumée : elle n’a pas d’étapes à modifier.')
    }
    return s.solo.etapes
  }
  if (!s.groupe) throw new Error(`La séance ${s.id} n’a pas de version groupe.`)
  if (!s.groupe.miniBloc) {
    if (!creer) throw new Error(`La séance ${s.id} n’a pas d’étapes en version groupe.`)
    s.groupe.miniBloc = { moment: 'avant', etapes: [] }
  }
  return s.groupe.miniBloc.etapes
}

/** Une étape de plus : l’id de la fiche, suivi de -2, -3… si elle est déjà dans la liste. */
function nouvelleEtape(e: EtapeBrouillon, existantes: EtapeSeance[], version: 'solo' | 'groupe', env: EnvApplication): EtapeSeance {
  const racine = `${version === 'groupe' ? 'groupe-' : ''}${e.ficheId}`
  let id = racine
  for (let n = 2; existantes.some((x) => x.id === id); n++) id = `${racine}-${n}`
  return etapeDepuis(e, id, env.fiches)
}

function appliquerOperation(op: Operation, plan: PlanActuel, env: EnvApplication): Documents {
  const sortie = documentsVides()

  if (op.op === 'changer_semaine') {
    const { cycle, phase, semaine } = phaseOuErreur(plan, op.lundi)
    const voulue: SemainePlan = {
      numero: semaine, type: TYPE_DE_SEMAINE[op.type],
      ...(op.type === 'decharge' || op.type === 'affutage' ? { reductionPct: reductionDe(op.reductionPct) } : {}),
    }
    const avant = phase.semaines.find((w) => w.numero === semaine)
    sortie.phases.push({
      ...structuredClone(phase), modifieLe: env.maintenant,
      semaines: [...phase.semaines.filter((w) => w.numero !== semaine), voulue].sort((a, b) => a.numero - b.numero),
    })
    // Passer en semaine allégée allège ses séances (A.4) ; l’inverse ne se défait pas : le volume d’origine n’est plus connu.
    const devient = allegement(voulue)
    if (devient && !allegement(avant)) {
      for (const s of plan.seances) {
        if (s.supprimeLe || s.cycleId !== cycle.id || lundiDe(s.date) !== op.lundi) continue
        sortie.seances.push({ ...allegerPlanifiee(s, devient.reductionPct, devient.type, env.fiches), modifieLe: env.maintenant })
      }
    }
    return sortie
  }

  const ancienne = seanceOuErreur(plan, op.seanceId)
  const phase = plan.phases.find((p) => p.id === ancienne.phaseId)
  const allege = allegement(phase?.semaines.find((w) => w.numero === ancienne.semaine))
  const copie = structuredClone(ancienne)
  copie.modifieLe = env.maintenant

  switch (op.op) {
    case 'remplacer_seance': {
      // Le jour de `par` est ignoré : la date d’origine est gardée. Le niveau choisi par l’utilisateur aussi.
      const neuve = seanceNeuve(op.par, { id: ancienne.id, date: ancienne.date, semaine: ancienne.semaine }, ancienne.cycleId, ancienne.phaseId, allege, env)
      const lies = new Set((plan.objectifs ?? []).filter((o) => o.phaseId === ancienne.phaseId).map((o) => o.id))
      relierObjectifs(neuve, ancienne.phaseId, lies)
      sortie.seances.push({
        ...neuve, creeLe: ancienne.creeLe,
        ...(ancienne.niveauDetail !== undefined ? { niveauDetail: ancienne.niveauDetail } : {}),
      })
      return sortie
    }
    case 'remplacer_etape': {
      const etapes = etapesDeLaVersion(copie, op.version, false)
      if (op.index < 0 || op.index >= etapes.length) throw new Error(`Étape ${op.index} introuvable dans ${op.seanceId}.`)
      etapes[op.index] = nouvelleEtape(op.par, etapes.filter((_, i) => i !== op.index), op.version, env)
      break
    }
    case 'retirer_etape': {
      const etapes = etapesDeLaVersion(copie, op.version, false)
      if (op.index < 0 || op.index >= etapes.length) throw new Error(`Étape ${op.index} introuvable dans ${op.seanceId}.`)
      etapes.splice(op.index, 1)
      break
    }
    case 'ajouter_etape': {
      const etapes = etapesDeLaVersion(copie, op.version, true)
      if (op.index < 0 || op.index > etapes.length) throw new Error(`Place ${op.index} impossible dans ${op.seanceId}.`)
      etapes.splice(op.index, 0, nouvelleEtape(op.etape, etapes, op.version, env))
      break
    }
    case 'deplacer_seance': {
      copie.date = op.nouvelleDate
      // Le jour peut changer de semaine : la phase et le numéro de semaine suivent la date, dans le même cycle.
      const trouve = phaseCouvrant(plan, op.nouvelleDate, ancienne.cycleId)
      if (trouve) { copie.phaseId = trouve.phase.id; copie.semaine = trouve.semaine }
      break
    }
    case 'alleger_seance':
      sortie.seances.push({ ...allegerPlanifiee(copie, op.reductionPct, 'decharge', env.fiches), modifieLe: env.maintenant })
      return sortie
  }
  sortie.seances.push(copie)
  return sortie
}

// ——— Points d’entrée ———

/**
 * Applique un élément gardé au plan enregistré. Rien n’est écrit : l’écran écrit `aEcrire`, et garde `Application` pour `annulerElement`.
 * `env.trace` n’est lue que pour créer un cycle.
 * `niveauCycle` : le niveau choisi à l’écran (présélectionné par `niveauPropose(accentsDuBrouillon(reponse))`) ; il n’est écrit que sur le cycle créé.
 * `philosophie` : celle du contexte envoyé (`contexte.philosophie`) ; elle n’est écrite que sur le cycle créé par un élément « phase ».
 * Lève une erreur si l’élément ne tient plus (séance disparue, aucune phase à cette date) : rien n’est alors à écrire.
 */
export function appliquerElement(
  element: ElementReponse, planActuel: PlanActuel, env: EnvApplication,
  niveauCycle?: NiveauDetail, philosophie?: PhilosophieCycle,
): Application {
  const d = element.donnees
  let aEcrire: Documents
  switch (d.genre) {
    case 'phase':
      aEcrire = appliquerPhase(d, planActuel, env, niveauCycle, philosophie)
      break
    case 'semaine': aEcrire = appliquerSemaine(d, planActuel, env); break
    case 'seance': aEcrire = appliquerSeance(d, planActuel, env); break
    case 'operation': aEcrire = appliquerOperation(d.operation, planActuel, env); break
  }
  return resultat(aEcrire, planActuel)
}

/** Ce qu’il faut faire pour défaire une application : réécrire les versions d’avant, supprimer ce qui a été créé. */
export function annulerElement(application: Application): Annulation {
  const existaient = {
    cycles: new Set(application.avant.cycles.map((x) => x.id)),
    phases: new Set(application.avant.phases.map((x) => x.id)),
    seances: new Set(application.avant.seances.map((x) => x.id)),
    objectifs: new Set(application.avant.objectifs.map((x) => x.id)),
  }
  const neufs = (liste: { id: string }[], deja: Set<string>): string[] => liste.map((x) => x.id).filter((id) => !deja.has(id))
  return {
    aEcrire: structuredClone(application.avant),
    aSupprimer: {
      cycles: neufs(application.aEcrire.cycles, existaient.cycles),
      phases: neufs(application.aEcrire.phases, existaient.phases),
      seances: neufs(application.aEcrire.seances, existaient.seances),
      objectifs: neufs(application.aEcrire.objectifs, existaient.objectifs),
    },
  }
}
