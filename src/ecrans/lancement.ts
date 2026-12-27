// Ce qu’on lance : une version d'une séance prévue, ou une séance libre.
// Fonctions pures : l'écran lit la base, ici on prépare ce que la séance exécute et ce qu'on enregistre à la fin.
import type { Brouillon } from '../donnees/base.ts'
import type { Marqueur, Qualite } from '../donnees/bibliotheque/types.ts'
import type { Cycle, Durete, SeancePlanifiee } from '../donnees/modele.ts'
import { niveauAffiche } from '../donnees/niveaux.ts'
import type { BlocGrimpe, EtapeSeance, SeanceGroupe, SeanceGuidee } from '../moteur/types.ts'
import { dureeArreteeAuDernierGeste, type SeanceEnCours } from '../donnees/seanceEnCours.ts'
import { etapesRealisees, marquerPartie } from '../moteur/seanceEnBref.ts'
import { bilanObjectifs } from '../moteur/seanceGroupe.ts'
import { marqueursVersionPlanifiee, type FicheVerif } from '../regles/index.ts'
import type { StatutEtape } from '../moteur/seanceSolo.ts'

/** Le lien avec la séance prévue : il est écrit dans la séance réalisée (amendement 1 de D-22). */
export interface LienPlan {
  seancePlanifieeId: string
  qualite: Qualite
  /** Instantané des marqueurs de la version exécutée, calculé au lancement (jamais lu dans le plan après coup). */
  marqueurs: Marqueur[]
}

export type Lancement =
  | { mode: 'solo'; seance: SeanceGuidee; durete: Durete; lien?: LienPlan }
  | { mode: 'groupe'; seance: SeanceGroupe; durete: Durete; lien?: LienPlan; miniBloc?: MiniBlocLance }
  // Séance libre seul : un échauffement, puis les blocs notés comme en groupe. Jamais une séance du plan.
  | { mode: 'libre'; seance: SeanceGroupe; echauffement: EtapeListe; durete: Durete; lien?: undefined }
  // Simple et grandes lignes : un chrono libre et des parties (SeanceEnBref). Toujours une séance du plan.
  | { mode: 'en_bref'; seance: SeancePlanifiee; niveau: 'simple' | 'grandes_lignes'; durete: Durete; lien: LienPlan }

type EtapeListe = Extract<EtapeSeance, { forme: 'liste' }>

/** Le mini-bloc d'une version groupe : une petite séance guidée jouée avant ou après les blocs. */
export interface MiniBlocLance {
  moment: 'avant' | 'apres'
  seance: SeanceGuidee
  /** Le rappel de sécurité du bloc ne s'affiche ici que si les étapes du mini-bloc portent `bloc_limite`. */
  rappelBloc: boolean
}

/** Ce que demande un bouton : la version d'une séance du plan, ou une séance libre. */
export type DemandeLancement =
  | { type: 'plan'; seance: SeancePlanifiee; mode: 'solo' | 'groupe' }
  | { type: 'libre'; mode: 'solo' | 'groupe' }

// ——— Séances libres (pas de plan : on grimpe, on note) ———

/** Seul, l'échauffement est proposé d'abord, avec des valeurs prudentes. En groupe, on grimpe du début à la fin (H22). */
const ECHAUFFEMENT_LIBRE: EtapeListe = {
  id: 'echauffement', dureeMin: 20, forme: 'liste', titre: 'Échauffement', resume: '20 min',
  consigne: 'Monte en intensité petit à petit. Tu dois finir chaud, pas fatigué.',
  elements: [
    '5 min pour faire monter le cardio',
    'Mobilité dynamique : épaules, poignets, hanches',
    '8 à 12 blocs, du plus facile au plus dur',
  ],
}

// Sans objectif : on note juste les blocs grimpés. Même nom : « seul » ou « en groupe » est écrit à côté, partout.
const SEANCE_LIBRE_SOLO: SeanceGroupe = { nom: 'Séance libre', reposConseilleS: 180, objectifs: [] }
export const SEANCE_LIBRE_GROUPE: SeanceGroupe = { nom: 'Séance libre', reposConseilleS: 240, objectifs: [] }

export function lancementLibre(mode: 'solo' | 'groupe'): Lancement {
  return mode === 'solo'
    ? { mode: 'libre', seance: SEANCE_LIBRE_SOLO, echauffement: ECHAUFFEMENT_LIBRE, durete: 'legere' }
    : { mode, seance: SEANCE_LIBRE_GROUPE, durete: 'legere' }
}

/** À partir de cet effort, une séance hors plan est une séance dure (B17) : elle compte pour la règle des 48 h. */
export const EFFORT_SEANCE_DURE = 7

/** Une séance libre ne dit pas d'avance si elle sera dure : c'est l'effort ressenti, donné à la fin, qui le décide. */
export function avecDureteReelle(b: Brouillon, effort: number): Brouillon {
  return b.seancePlanifieeId === undefined && effort >= EFFORT_SEANCE_DURE ? { ...b, durete: 'dure' } : b
}

// ——— Séances du plan ———

/**
 * Le mode demandé n'existe pas dans cette séance (pas de version groupe) : `undefined`.
 * En solo, le niveau affiché décide de l'écran : détaillé → SeanceSolo ; simple et grandes lignes → SeanceEnBref.
 * Le cycle sert à connaître le niveau par défaut ; sans lui, on retombe sur celui de la séance seule.
 */
export function lancementDepuisPlan(
  planifiee: SeancePlanifiee, mode: 'solo' | 'groupe', fiches: Record<string, FicheVerif>, cycle?: Pick<Cycle, 'niveauDetail'>,
): Lancement | undefined {
  if (mode === 'solo') {
    const lien = { seancePlanifieeId: planifiee.id, qualite: planifiee.qualite, marqueurs: marqueursVersionPlanifiee(planifiee.solo, fiches) }
    const niveau = niveauAffiche(planifiee, cycle)
    // Détaillé : il y a des étapes par définition (niveauDisponible).
    if (niveau === 'detaille') return { mode, seance: planifiee.solo, durete: planifiee.solo.durete, lien }
    return { mode: 'en_bref', seance: planifiee, niveau, durete: planifiee.solo.durete, lien }
  }
  if (!planifiee.groupe) return undefined
  const lien = { seancePlanifieeId: planifiee.id, qualite: planifiee.qualite, marqueurs: marqueursVersionPlanifiee(planifiee.groupe, fiches) }
  // Un mini-bloc vide n'existe pas : il n'y aurait rien à jouer.
  const mini = planifiee.groupe.miniBloc
  const miniBloc: MiniBlocLance | undefined = mini && mini.etapes.length > 0
    ? {
        moment: mini.moment,
        seance: { nom: `${planifiee.groupe.nom} · ${mini.moment === 'avant' ? 'avant' : 'après'} le groupe`, etapes: mini.etapes },
        // Mêmes règles que le lien, mais seulement sur les étapes du mini-bloc (sans les objectifs du groupe).
        rappelBloc: marqueursVersionPlanifiee({ ...planifiee.groupe, objectifs: [] }, fiches).includes('bloc_limite'),
      }
    : undefined
  return { mode, seance: planifiee.groupe, durete: planifiee.groupe.durete, lien, ...(miniBloc ? { miniBloc } : {}) }
}

/** Le rappel de sécurité du bloc s'affiche pour une version qui porte `bloc_limite` (instantané de la version lancée). */
export function rappelBlocPour(l: Lancement): boolean {
  return l.lien?.marqueurs.includes('bloc_limite') === true
}

/** Les champs du lien, seulement pour une séance du plan : une séance libre n'en porte aucun. */
function champsDuLien(lien: LienPlan | undefined, salleId: string | undefined): Partial<Brouillon> {
  return {
    ...(lien ? { seancePlanifieeId: lien.seancePlanifieeId, qualite: lien.qualite, marqueurs: lien.marqueurs } : {}),
    ...(salleId !== undefined ? { salleId } : {}),
  }
}

/** Séance libre seul terminée : de mode « libre » (elle se compte comme du solo), avec ses blocs et son échauffement. */
export function brouillonLibre(
  l: Extract<Lancement, { mode: 'libre' }>, blocs: BlocGrimpe[], echauffement: StatutEtape, dureeMin: number, salleId?: string,
): Brouillon {
  return {
    mode: 'libre', nom: l.seance.nom, durete: l.durete, dureeMin,
    etapes: [{ titre: l.echauffement.titre, statut: echauffement }], blocs, objectifs: [],
    ...champsDuLien(undefined, salleId),
  }
}

/** Séance solo terminée. Sans lien : une séance libre commencée avant que « seul » note ses blocs, puis reprise. */
export function brouillonSolo(
  l: Extract<Lancement, { mode: 'solo' }>, statuts: StatutEtape[], dureeMin: number, salleId?: string,
): Brouillon {
  return {
    mode: l.lien ? 'solo' : 'libre', nom: l.seance.nom, durete: l.durete, dureeMin,
    etapes: l.seance.etapes.map((e, i) => ({
      titre: e.titre, statut: statuts[i], ...(e.origine ? { refId: e.origine.refId } : {}),
    })),
    objectifs: [], blocs: [],
    ...champsDuLien(l.lien, salleId),
  }
}

/**
 * Séance en groupe terminée : sans objectif, elle garde le mode « groupe » (les blocs sont notés comme d'habitude).
 * Avec un mini-bloc, ses étapes (jouées ou non : `a_faire` par défaut) vont dans le débrief.
 */
export function brouillonGroupe(
  l: Extract<Lancement, { mode: 'groupe' }>, blocs: BlocGrimpe[], dureeMin: number, salleId?: string,
  statutsMiniBloc?: StatutEtape[],
): Brouillon {
  const etapes = (l.miniBloc?.seance.etapes ?? []).map((e, i) => ({
    titre: e.titre, statut: statutsMiniBloc?.[i] ?? ('a_faire' as const), ...(e.origine ? { refId: e.origine.refId } : {}),
  }))
  return {
    mode: 'groupe', nom: l.seance.nom, durete: l.durete, dureeMin,
    etapes, blocs, objectifs: bilanObjectifs(l.seance, blocs),
    ...champsDuLien(l.lien, salleId),
  }
}

/** Séance en bref terminée : une entrée par partie ; la durée vient du chrono libre. */
export function brouillonEnBref(
  l: Extract<Lancement, { mode: 'en_bref' }>,
  etapes: { titre: string; statut: StatutEtape; refId?: string }[], dureeMin: number, salleId?: string,
): Brouillon {
  return {
    mode: 'solo', nom: l.seance.solo.nom, durete: l.durete, dureeMin, etapes,
    objectifs: [], blocs: [],
    ...champsDuLien(l.lien, salleId),
  }
}

/**
 * « Terminer et l'enregistrer » une séance gardée (R-2) : ce qui a été fait, durée arrêtée au dernier geste.
 * Même règle qu'à la fin d'une séance : « Stop » touché garde les statuts tels quels ; une séance simple finie est « faite ».
 */
export function brouillonDeSeanceEnCours(s: SeanceEnCours, salleId?: string): Brouillon {
  const duree = dureeArreteeAuDernierGeste(s)
  switch (s.vue) {
    case 'questions': return s.brouillon
    case 'seance_libre': return brouillonLibre(s.lancement, s.etat.blocs, s.etat.echauffement ?? 'a_faire', duree, salleId)
    case 'seance_solo': return brouillonSolo(s.lancement, s.etat.statuts, duree, salleId)
    case 'seance_en_bref': {
      const final = s.lancement.niveau === 'simple' && !s.douleurSignalee ? marquerPartie(s.etat, 0, 'faite') : s.etat
      return brouillonEnBref(s.lancement, etapesRealisees(final), duree, salleId)
    }
    case 'mini_bloc': return brouillonGroupe(s.lancement, s.blocs ?? [], duree, salleId, s.etat.statuts)
    case 'seance_groupe': return brouillonGroupe(s.lancement, s.etat.blocs, duree, salleId, s.miniAvant?.statuts)
  }
}
