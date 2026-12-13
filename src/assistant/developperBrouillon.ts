// Développer un brouillon de l’entraîneur virtuel en plan que le moteur peut vérifier (étape 5 de D.5).
// Le brouillon dit « quelle séance quel jour » ; ici on le transforme en séances datées, semaines allégées comprises.
// La sortie est un `PlanVerif` (vue du moteur : semaines `decharge`, R-2). Les documents enregistrés
// (`allegee`, phases, étapes recopiées) sont fabriqués plus tard, par C-07.
// Fonctions pures : pas de base, pas d’horloge, l’entrée n’est jamais modifiée.
// Spécification : docs/specs/entrainement/assistant-ia.md (D.4, D.5, D.9) ; regles-planification.md (A.1, A.4, A.6) ; backlog E-12.
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { NiveauDetail, SeancePlanifiee, VersionGroupe } from '../donnees/modele.ts'
import { objectifGroupeParId } from '../donnees/objectifsGroupe.ts'
import { seanceTypeParId } from '../donnees/seancesTypes.ts'
import type { EtapeSeance, ObjectifGroupe } from '../moteur/types.ts'
import { allegerSeance } from '../regles/allegement.ts'
import { ajouterJours, lundiDe } from '../regles/base.ts'
import { etapeDepuisProtocole, seanceDepuisType, seanceVersVerif } from '../regles/passerelles.ts'
import { REGLES_PAR_DEFAUT } from '../regles/reglesParDefaut.ts'
import type {
  EtapeVerif, FicheVerif, PlanVerif, SemaineVerif, SeanceVerif, VersionVerif,
} from '../regles/types.ts'
import type {
  BrouillonAjustement, BrouillonBloc, BrouillonCycle, BrouillonSemaine, EtapeBrouillon, GroupeBrouillon,
  JourSemaine, Operation, SeanceBrouillon,
} from './format.ts'

export type Fiches = Record<string, FicheVerif>
export type SemaineAllegee = 'decharge' | 'affutage'

const JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

// Les séances intermédiaires sont des documents jamais enregistrés : leurs dates techniques n’ont aucun sens.
const HORODATAGE_NEUTRE = '1970-01-01T00:00:00.000Z'
// Un brouillon de cycle est toujours détaillé (D.4, F-10) ; seule une séance résumée porte son propre niveau.
const NIVEAU_PAR_DEFAUT: NiveauDetail = 'detaille'
// Les modules d’objectifs spécifiques sont suspendus en semaine allégée, sauf mobilité et prévention (A4-7).
const QUALITES_GARDEES_EN_ALLEGE = ['mobilite', 'antagonistes']

const parDate = (a: SeanceVerif, b: SeanceVerif): number => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)

// ——— 1. Une séance du brouillon devient une séance planifiée (le moule de seanceDepuisType) ———

export interface PlaceSeance { id: string; date: string; semaine: 1 | 2 | 3 | 4 }

/** Une étape du brouillon (ou du plan) : recopiée depuis la fiche. Un exercice personnel n’a pas de protocole : on garde son nom et sa durée. */
export function etapeDepuis(e: EtapeBrouillon | EtapeVerif, id: string, fiches: Fiches): EtapeSeance {
  const protocole = protocoleParId(e.ficheId)
  let etape: EtapeSeance
  if (protocole) {
    etape = etapeDepuisProtocole(protocole, id, e.reglages)
  } else {
    const fiche = fiches[e.ficheId]
    if (!fiche) throw new Error(`Fiche inconnue : ${e.ficheId}`)
    const dureeMin = e.reglages?.dureeMin ?? fiche.dureeMin
    etape = {
      id, titre: fiche.nom, resume: `${dureeMin} min`, consigne: '', dureeMin, forme: 'liste', elements: [],
      origine: { source: fiche.origine, refId: fiche.id, ...(e.reglages ? { reglages: e.reglages } : {}) },
    }
  }
  if (e.moduleObjectifId !== undefined) etape.objectifSpecifiqueId = e.moduleObjectifId
  if ('note' in e && e.note !== undefined) etape.note = e.note
  return etape
}

/** Plusieurs étapes : l’identifiant est celui de la fiche, suivi de -2, -3… si elle revient. */
export function etapesDepuis(liste: (EtapeBrouillon | EtapeVerif)[], fiches: Fiches, prefixe = ''): EtapeSeance[] {
  const vus = new Map<string, number>()
  return liste.map((e) => {
    const n = (vus.get(e.ficheId) ?? 0) + 1
    vus.set(e.ficheId, n)
    return etapeDepuis(e, `${prefixe}${e.ficheId}${n > 1 ? `-${n}` : ''}`, fiches)
  })
}

/** Un objectif de groupe du brouillon : celui du catalogue (OG-xx) ou un objectif écrit par l’assistant. */
function objectifDepuis(o: GroupeBrouillon['objectifs'][number]): ObjectifGroupe {
  if ('objectifId' in o) {
    const c = objectifGroupeParId(o.objectifId)
    if (!c) throw new Error(`Objectif de groupe inconnu : ${o.objectifId}`)
    return {
      libelle: c.libelle, cible: c.cible, compte: c.compte, modeleId: c.id, accents: [...c.accents],
      ...(c.ficheReference !== undefined ? { ficheReference: c.ficheReference } : {}),
      ...(c.blocs !== undefined ? { blocs: c.blocs } : {}),
      ...(c.essaisMaxParBloc !== undefined ? { essaisMaxParBloc: c.essaisMaxParBloc } : {}),
      ...(c.ecartCotation !== undefined ? { ecartCotation: [...c.ecartCotation] as [number, number] } : {}),
      ...(c.reposConseilleS !== undefined ? { reposConseilleS: c.reposConseilleS } : {}),
    }
  }
  return { ...o, accents: [] }
}

function groupeDepuis(
  nom: string, durete: 'dure' | 'legere', effortPrevu: number, g: GroupeBrouillon, fiches: Fiches,
): VersionGroupe {
  const objectifs = g.objectifs.map(objectifDepuis)
  return {
    nom, durete, effortPrevu,
    reposConseilleS: Math.max(180, ...objectifs.map((o) => o.reposConseilleS ?? 0)), // 3 min au moins, comme les séances types
    objectifs,
    ...(g.miniBloc ? { miniBloc: { moment: g.miniBloc.moment, etapes: etapesDepuis(g.miniBloc.etapes, fiches, 'groupe-') } } : {}),
  }
}

/**
 * Une séance du brouillon en séance planifiée (document jamais enregistré, qui sert à `allegerSeance`).
 * Séance type : on réutilise `seanceDepuisType`, comme le générateur. Exportée pour les tests (notes, blocs).
 */
export function seancePlanifieeDuBrouillon(b: SeanceBrouillon, place: PlaceSeance, fiches: Fiches): SeancePlanifiee {
  const base = {
    id: place.id, cycleId: 'brouillon', phaseId: 'brouillon', semaine: place.semaine, date: place.date,
    maintenant: HORODATAGE_NEUTRE,
  }
  if ('seanceTypeId' in b) {
    const st = seanceTypeParId(b.seanceTypeId)
    if (!st) throw new Error(`Séance type inconnue : ${b.seanceTypeId}`)
    return seanceDepuisType(st, b.variante, base)
  }
  const commun = {
    id: base.id, versionFormat: 1 as const, creeLe: HORODATAGE_NEUTRE, modifieLe: HORODATAGE_NEUTRE,
    cycleId: base.cycleId, phaseId: base.phaseId, semaine: base.semaine, date: base.date, qualite: b.qualite,
    groupe: b.groupe ? groupeDepuis(b.nom, b.durete, b.effortPrevu, b.groupe, fiches) : null,
  }
  if ('solo' in b) {
    return { ...commun, solo: { nom: b.nom, etapes: etapesDepuis(b.solo.etapes, fiches), durete: b.durete, effortPrevu: b.effortPrevu } }
  }
  // Séance résumée (F-9) : pas d’étapes, des parties ; le niveau envoyé est gardé.
  return {
    ...commun,
    niveauDetail: b.niveau,
    solo: {
      nom: b.nom, etapes: [], durete: b.durete, effortPrevu: b.effortPrevu, recommandation: b.recommandation,
      parties: b.parties.map((p) => ({
        titre: p.titre, dureeMin: p.dureeMin,
        ...(p.ficheId !== undefined ? { principal: { source: fiches[p.ficheId]?.origine ?? 'bibliotheque', refId: p.ficheId } } : {}),
        ...(p.consigne !== undefined ? { consigne: p.consigne } : {}),
      })),
    },
  }
}

// ——— 2. Allègement : on appelle allegerSeance, on ajoute seulement la suspension des modules (A4-7) ———

/** Retire les étapes « module d’objectif spécifique » qui ne sont ni de la mobilité ni de la prévention. Travaille sur la copie rendue par allegerSeance. */
function suspendreModules(s: SeancePlanifiee, fiches: Fiches): SeancePlanifiee {
  const garde = (e: EtapeSeance): boolean =>
    e.objectifSpecifiqueId === undefined || QUALITES_GARDEES_EN_ALLEGE.includes(fiches[e.origine?.refId ?? '']?.qualite ?? '')
  s.solo.etapes = s.solo.etapes.filter(garde)
  if (s.groupe?.miniBloc) s.groupe.miniBloc.etapes = s.groupe.miniBloc.etapes.filter(garde)
  return s
}

export function allegerPlanifiee(s: SeancePlanifiee, pct: number, type: SemaineAllegee, fiches: Fiches): SeancePlanifiee {
  return suspendreModules(allegerSeance(s, pct, type === 'decharge' ? 'allegee' : 'affutage', fiches), fiches)
}

const versVerif = (s: SeancePlanifiee, fiches: Fiches): SeanceVerif =>
  seanceVersVerif(s, fiches, undefined, { niveauDetail: NIVEAU_PAR_DEFAUT })

/** Une semaine : ses séances datées (lundi + index du jour), allégées si la semaine l’est. */
function developperSeancesDeSemaine(
  seances: SeanceBrouillon[], lundi: string, numero: 1 | 2 | 3 | 4, prefixeId: string,
  type: SemaineVerif['type'], reductionPct: number, fiches: Fiches,
): SeanceVerif[] {
  return seances.map((b) => {
    const place: PlaceSeance = {
      id: `${prefixeId}-s${numero}-${b.jour}`, date: ajouterJours(lundi, JOURS.indexOf(b.jour)), semaine: numero,
    }
    const s = seancePlanifieeDuBrouillon(b, place, fiches)
    return versVerif(type === 'decharge' || type === 'affutage' ? allegerPlanifiee(s, reductionPct, type, fiches) : s, fiches)
  })
}

export const reductionDe = (reductionPct: number | undefined): number => reductionPct ?? REGLES_PAR_DEFAUT.dechargeReductionPct

// ——— 3. Cycle, bloc, semaine ———

/** Un bloc (l’interface dit « phase ») : 4 semaines, numérotées 1 à 4, qui commencent 4 × (ordre − 1) semaines après `debut`. */
function developperBlocDans(b: BrouillonBloc, debut: string, fiches: Fiches): { semaines: SemaineVerif[]; seances: SeanceVerif[] } {
  const semaines: SemaineVerif[] = []
  const seances: SeanceVerif[] = []
  b.semaines.forEach((w, i) => {
    const numero = (i + 1) as 1 | 2 | 3 | 4
    const lundi = ajouterJours(debut, 7 * ((b.ordre - 1) * 4 + (numero - 1)))
    const allegee = w.type === 'decharge' || w.type === 'affutage'
    const reduction = reductionDe(w.reductionPct)
    semaines.push({
      lundi, type: w.type, ...(allegee ? { reductionPct: reduction } : {}), mesocycleOrdre: b.ordre, numero,
    })
    seances.push(...developperSeancesDeSemaine(b.semaineType, lundi, numero, `${debut}-b${b.ordre}`, w.type, reduction, fiches))
  })
  return { semaines, seances }
}

const mesocycleDe = (b: BrouillonBloc): PlanVerif['mesocycles'][number] =>
  ({ ordre: b.ordre, accent: b.accent, objectifsPersoIds: [...b.objectifsPersoIds] })

/** Un brouillon de cycle complet en plan vérifiable (`origine: 'assistant'`). */
export function developperCycle(b: BrouillonCycle, fiches: Fiches): PlanVerif {
  const blocs = [...b.blocs].sort((x, y) => x.ordre - y.ordre)
  const developpes = blocs.map((bloc) => developperBlocDans(bloc, b.debut, fiches))
  return {
    origine: 'assistant',
    debut: b.debut,
    nbSemaines: blocs.length * 4,
    seancesParSemaine: b.seancesParSemaine,
    mode: b.mode,
    ...(b.objectif
      ? { objectif: { date: b.objectif.date, semainesAffutage: b.objectif.semainesAffutage, reductionVolumePct: b.objectif.reductionVolumePct } }
      : {}),
    mesocycles: blocs.map(mesocycleDe),
    semaines: developpes.flatMap((d) => d.semaines),
    seances: developpes.flatMap((d) => d.seances).sort(parDate),
  }
}

/**
 * Un seul bloc. Le brouillon d’un bloc n’a pas de date : `debut` est le lundi de la semaine 1 du bloc d’ordre 1
 * (la même règle que pour le cycle : le bloc n commence 4 × (n − 1) semaines plus tard).
 */
export function developperBloc(b: BrouillonBloc, debut: string, seancesParSemaine: number, fiches: Fiches): PlanVerif {
  const { semaines, seances } = developperBlocDans(b, debut, fiches)
  return {
    origine: 'assistant', debut, nbSemaines: 4, seancesParSemaine, mode: 'accent_tournant',
    mesocycles: [mesocycleDe(b)], semaines, seances: seances.sort(parDate),
  }
}

/** Une seule semaine : un plan d’une semaine, sans accent (la phase n’est pas connue). */
export function developperSemaine(b: BrouillonSemaine, fiches: Fiches): PlanVerif {
  const allegee = b.type === 'decharge' || b.type === 'affutage'
  const reduction = reductionDe(b.reductionPct)
  const seances = developperSeancesDeSemaine(b.seances, b.lundi, 1, `${b.lundi}-b1`, b.type, reduction, fiches)
  return {
    origine: 'assistant', debut: b.lundi, nbSemaines: 1, seancesParSemaine: b.seances.length, mode: 'accent_tournant',
    mesocycles: [{ ordre: 1, accent: null, objectifsPersoIds: [] }],
    semaines: [{ lundi: b.lundi, type: b.type, ...(allegee ? { reductionPct: reduction } : {}), mesocycleOrdre: 1, numero: 1 }],
    seances: seances.sort(parDate),
  }
}

// ——— 4. Ajustement d’un plan existant ———

/**
 * Alléger une séance déjà dans la vue du moteur : on la remet en séance planifiée de fortune (les étapes sont
 * refaites depuis les fiches), on appelle `allegerSeance`, puis on ne reprend que ce qui a changé
 * (étapes, durées, nombre de blocs). Le reste de la séance (marqueurs des objectifs…) est gardé tel quel.
 */
function allegerSeanceVerif(s: SeanceVerif, pct: number, type: SemaineAllegee, fiches: Fiches): SeanceVerif {
  const copie = structuredClone(s)
  const solo = copie.solo
  const resume = solo.etapesDetaillees === false // étapes résumées : une par partie qui a une fiche

  const parties = resume
    ? solo.etapes.map((e) => ({
        titre: fiches[e.ficheId]?.nom ?? e.ficheId,
        dureeMin: e.reglages?.dureeMin ?? fiches[e.ficheId]?.dureeMin ?? 1,
        principal: { source: fiches[e.ficheId]?.origine ?? ('bibliotheque' as const), refId: e.ficheId },
      }))
    : undefined
  if (parties && solo.dureeMin !== undefined) {
    // Les parties sans fiche n’ont pas d’étape : leur durée reste dans le total.
    const reste = solo.dureeMin - parties.reduce((t, p) => t + p.dureeMin, 0)
    if (reste > 0) parties.push({ titre: 'Autres parties', dureeMin: reste, principal: undefined as never })
  }

  const planifiee: SeancePlanifiee = {
    id: s.id, versionFormat: 1, creeLe: HORODATAGE_NEUTRE, modifieLe: HORODATAGE_NEUTRE, cycleId: 'brouillon',
    phaseId: 'brouillon', semaine: 1, date: s.date, qualite: s.qualite,
    solo: {
      nom: s.nom, durete: solo.durete, etapes: resume ? [] : etapesDepuis(solo.etapes, fiches),
      ...(parties ? { parties: parties.map((p) => (p.principal ? p : { titre: p.titre, dureeMin: p.dureeMin })) } : {}),
    },
    groupe: s.groupe
      ? {
          nom: s.nom, durete: s.groupe.durete, reposConseilleS: 180,
          objectifs: (s.groupe.objectifs ?? []).map((o) => ({
            libelle: o.libelle, cible: o.blocs ?? 1, compte: 'blocs_notes' as const, ...(o.blocs !== undefined ? { blocs: o.blocs } : {}),
          })),
          miniBloc: { moment: 'avant', etapes: etapesDepuis(s.groupe.etapes, fiches, 'groupe-') },
          ...(s.groupe.dureeMin !== undefined ? { dureeMin: s.groupe.dureeMin } : {}),
        }
      : null,
  }

  const allegee = allegerPlanifiee(planifiee, pct, type, fiches)
  const apres = versVerif(allegee, fiches)

  if (resume) {
    const nouvelles = allegee.solo.parties ?? []
    solo.etapes.forEach((e, i) => { e.reglages = { ...e.reglages, dureeMin: nouvelles[i].dureeMin } })
    solo.dureeMin = nouvelles.reduce((t, p) => t + p.dureeMin, 0)
  } else {
    solo.etapes = apres.solo.etapes
  }
  if (copie.groupe && apres.groupe) {
    copie.groupe.etapes = apres.groupe.etapes
    copie.groupe.objectifs?.forEach((o, i) => {
      const blocs = apres.groupe?.objectifs?.[i]?.blocs
      if (blocs !== undefined) o.blocs = blocs
    })
    if (apres.groupe.dureeMin !== undefined) copie.groupe.dureeMin = apres.groupe.dureeMin
  }
  return copie
}

const etapeVerifDe = (e: EtapeBrouillon): EtapeVerif => ({
  ficheId: e.ficheId,
  ...(e.reglages ? { reglages: { ...e.reglages } } : {}),
  ...(e.moduleObjectifId !== undefined ? { moduleObjectifId: e.moduleObjectifId } : {}),
})

function trouverSeance(plan: PlanVerif, seanceId: string): number {
  const i = plan.seances.findIndex((s) => s.id === seanceId)
  if (i < 0) throw new Error(`Séance introuvable dans le plan : ${seanceId}`)
  return i
}

function etapesDeLaVersion(s: SeanceVerif, version: 'solo' | 'groupe'): EtapeVerif[] {
  const v: VersionVerif | undefined = version === 'solo' ? s.solo : s.groupe
  if (!v) throw new Error(`La séance ${s.id} n’a pas de version ${version}.`)
  return v.etapes
}

/** La semaine du plan qui contient cette date (pour savoir si elle est allégée). */
const semaineDe = (plan: PlanVerif, date: string): SemaineVerif | undefined =>
  plan.semaines.find((w) => w.lundi === lundiDe(date))

function appliquerOperation(plan: PlanVerif, op: Operation, fiches: Fiches): void {
  switch (op.op) {
    case 'remplacer_seance': {
      const i = trouverSeance(plan, op.seanceId)
      const ancienne = plan.seances[i]
      const semaine = semaineDe(plan, ancienne.date)
      // Le jour de `par` est ignoré : la date d’origine est gardée.
      const s = seancePlanifieeDuBrouillon(
        op.par, { id: ancienne.id, date: ancienne.date, semaine: (semaine?.numero ?? 1) as 1 | 2 | 3 | 4 }, fiches,
      )
      const allegee = semaine?.type === 'decharge' || semaine?.type === 'affutage'
      plan.seances[i] = versVerif(allegee ? allegerPlanifiee(s, reductionDe(semaine.reductionPct), semaine.type as SemaineAllegee, fiches) : s, fiches)
      return
    }
    case 'remplacer_etape': {
      const etapes = etapesDeLaVersion(plan.seances[trouverSeance(plan, op.seanceId)], op.version)
      if (op.index < 0 || op.index >= etapes.length) throw new Error(`Étape ${op.index} introuvable dans ${op.seanceId}.`)
      etapes[op.index] = etapeVerifDe(op.par)
      return
    }
    case 'retirer_etape': {
      const etapes = etapesDeLaVersion(plan.seances[trouverSeance(plan, op.seanceId)], op.version)
      if (op.index < 0 || op.index >= etapes.length) throw new Error(`Étape ${op.index} introuvable dans ${op.seanceId}.`)
      etapes.splice(op.index, 1)
      return
    }
    case 'ajouter_etape': {
      const etapes = etapesDeLaVersion(plan.seances[trouverSeance(plan, op.seanceId)], op.version)
      if (op.index < 0 || op.index > etapes.length) throw new Error(`Place ${op.index} impossible dans ${op.seanceId}.`)
      etapes.splice(op.index, 0, etapeVerifDe(op.etape))
      return
    }
    case 'deplacer_seance': {
      plan.seances[trouverSeance(plan, op.seanceId)].date = op.nouvelleDate
      plan.seances.sort(parDate)
      return
    }
    case 'alleger_seance': {
      const i = trouverSeance(plan, op.seanceId)
      plan.seances[i] = allegerSeanceVerif(plan.seances[i], op.reductionPct, 'decharge', fiches)
      return
    }
    case 'changer_semaine': {
      const semaine = plan.semaines.find((w) => w.lundi === op.lundi)
      if (!semaine) throw new Error(`Semaine introuvable dans le plan : ${op.lundi}`)
      const dejaAllegee = semaine.type === 'decharge' || semaine.type === 'affutage'
      const devientAllegee = op.type === 'decharge' || op.type === 'affutage'
      semaine.type = op.type
      if (devientAllegee) semaine.reductionPct = reductionDe(op.reductionPct)
      else delete semaine.reductionPct
      // Passer en semaine allégée allège ses séances (A.4) ; l’inverse ne peut pas se défaire : le volume d’origine n’est plus connu.
      if (devientAllegee && !dejaAllegee) {
        plan.seances = plan.seances.map((s) =>
          lundiDe(s.date) === op.lundi ? allegerSeanceVerif(s, semaine.reductionPct as number, op.type as SemaineAllegee, fiches) : s)
      }
      return
    }
  }
}

/**
 * Applique les opérations d’un ajustement, dans l’ordre, sur une copie du plan (l’entrée n’est jamais modifiée).
 * `fiches` sert à refaire les étapes des séances allégées. Une opération qui vise une séance, une semaine ou
 * une étape absente lève une erreur : rien n’est appliqué en silence.
 */
export function appliquerAjustement(plan: PlanVerif, a: BrouillonAjustement, fiches: Fiches): PlanVerif {
  const copie = structuredClone(plan)
  for (const op of a.operations) appliquerOperation(copie, op, fiches)
  return copie
}
