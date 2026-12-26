// Traitement complet d’une réponse de l’entraîneur virtuel (étapes 1 à 7 de D.5) : lecture et validation,
// développement en plan, vérification par le moteur, puis décision de relance. Aucun appel réseau (l’appel est C-06),
// aucune écriture : le résultat dit seulement quoi afficher, relancer ou abandonner.
// Fonctions pures. Aucune exception ne sort de `traiterReponse` : toute surprise devient une relance ou un échec.
// Spécification : docs/specs/entrainement/assistant-ia.md (D.5, D.9, D.11) ; moteur-verification.md (B.4, B.9) ; backlog E-15.
import type { PhilosophieCycle } from '../donnees/modele.ts'
import { ajouterJours, lundiDe } from '../regles/base.ts'
import { cleAvertissement, verifierPlan } from '../regles/index.ts'
import type { Avertissement, ContexteVerif, PlanVerif } from '../regles/types.ts'
import {
  appliquerAjustement, developperBloc, developperCycle, developperSemaine,
} from './developperBrouillon.ts'
import type {
  BrouillonAjustement, BrouillonBloc, BrouillonCycle, BrouillonSemaine, ReponseAssistant,
} from './format.ts'
import { validerReponse, type IdsAutorises } from './validerReponse.ts'

/** Ce qui s’affiche : la réponse, son plan développé (si elle en contient un), les avertissements du moteur. */
export interface TraitementAffichable {
  etat: 'afficher'
  reponse: ReponseAssistant
  /** Cycle, bloc et semaine : le plan développé. Ajustement : le plan en cours après les opérations. */
  plan?: PlanVerif
  /** Ceux du moteur, tous niveaux. Pour un ajustement : seulement ceux que l’ajustement fait apparaître. */
  avertissements: Avertissement[]
  /** Informations de la validation (sources retirées…). */
  informations: string[]
}

export type Traitement =
  | TraitementAffichable
  | {
      etat: 'relancer'
      messageRelance: string
      /** Première réponse lisible mais avec des avertissements forts : de quoi l’afficher si la relance échoue (`choisirMeilleure`). */
      repli?: TraitementAffichable
    }
  | { etat: 'echec'; message: string }

/** Message de A-01 (moteur-verification.md, B.9). */
export const MESSAGE_ECHEC =
  'L’entraîneur n’a pas pu proposer de brouillon. Réessaie, ou reformule ta demande.'

const ENTETE_RELANCE = 'Ta réponse précédente pose ces problèmes. Corrige-les et renvoie un seul objet JSON.'
// Un message de relance reste court : au-delà, les premiers problèmes suffisent à corriger le reste.
const LIGNES_MAX = 15

const estFort = (a: Avertissement): boolean => a.niveau === 'fort'

function messageRelance(lignes: string[]): string {
  const gardees = lignes.slice(0, LIGNES_MAX)
  const reste = lignes.length - gardees.length
  return [ENTETE_RELANCE, ...gardees, ...(reste > 0 ? [`… et ${reste} autre${reste > 1 ? 's' : ''}.`] : [])].join('\n')
}

/** Un « bloc » (brouillon de phase) n’a pas de date : il commence au prochain lundi (aujourd’hui si c’en est un). */
function debutDuBloc(aujourdhui: string): string {
  const lundi = lundiDe(aujourdhui)
  return lundi === aujourdhui ? lundi : ajouterJours(lundi, 7)
}

/** Développe le brouillon et lance le moteur. Lève une erreur si le brouillon ne tient pas (cible absente…). */
function developperEtVerifier(
  reponse: ReponseAssistant, ctx: ContexteVerif, planEnCours: PlanVerif | null, philosophie?: PhilosophieCycle,
): { plan: PlanVerif; avertissements: Avertissement[] } {
  const fiches = ctx.fiches
  let plan: PlanVerif
  switch (reponse.type) {
    case 'cycle':
      plan = developperCycle(reponse.brouillon as BrouillonCycle, fiches)
      break
    case 'bloc':
      plan = developperBloc(
        reponse.brouillon as BrouillonBloc, debutDuBloc(ctx.aujourdhui),
        planEnCours?.seancesParSemaine ?? ctx.profil.seancesParSemaine, fiches,
      )
      break
    case 'semaine':
      plan = developperSemaine(reponse.brouillon as BrouillonSemaine, fiches)
      break
    default: {
      if (!planEnCours) throw new Error('aucun plan en cours à ajuster')
      plan = appliquerAjustement(planEnCours, reponse.brouillon as BrouillonAjustement, fiches)
      // Le moteur juge l’ajustement comme une œuvre de l’assistant (S-02 passe en fort).
      plan.origine = 'assistant'
      break
    }
  }
  // Un plan neuf suit la philosophie envoyée dans le contexte : le moteur en tient compte (W-13, W-21).
  if (reponse.type !== 'ajustement' && philosophie !== undefined) plan.philosophie = philosophie

  let avertissements = verifierPlan(plan, ctx)
  if (reponse.type === 'ajustement' && planEnCours) {
    // Les avertissements déjà présents avant l’ajustement ne sont pas son fait : ni affichés ici, ni cause de relance.
    const deja = new Set(verifierPlan(planEnCours, ctx).map(cleAvertissement))
    avertissements = avertissements.filter((a) => !deja.has(cleAvertissement(a)))
  }
  return { plan, avertissements }
}

function traiterSansProtection(
  texte: string, ids: IdsAutorises, ctx: ContexteVerif, planEnCours: PlanVerif | null,
  tentative: 1 | 2, philosophie?: PhilosophieCycle,
): Traitement {
  // Réponse inutilisable : une relance à la première tentative, l’échec à la seconde (jamais plus d’une relance).
  const probleme = (lignes: string[]): Traitement =>
    tentative === 1 ? { etat: 'relancer', messageRelance: messageRelance(lignes) } : { etat: 'echec', message: MESSAGE_ECHEC }

  const v = validerReponse(texte, ids)
  if (v.etat === 'invalide') return probleme(v.erreurs.map((e) => `${v.code} : ${e}`))
  // A-07 : le refus standard remplace la réponse, sans relance.
  if (v.etat === 'interdit') return { etat: 'afficher', reponse: v.reponse, avertissements: [], informations: [] }

  const { reponse, informations } = v
  if (!['cycle', 'bloc', 'semaine', 'ajustement'].includes(reponse.type)) {
    return { etat: 'afficher', reponse, avertissements: [], informations }
  }

  let developpe: { plan: PlanVerif; avertissements: Avertissement[] }
  try {
    developpe = developperEtVerifier(reponse, ctx, planEnCours, philosophie)
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'erreur inattendue'
    return probleme([`A-01 : le brouillon n’a pas pu être développé en plan (${detail}).`])
  }
  const affichable: TraitementAffichable = {
    etat: 'afficher', reponse, plan: developpe.plan, avertissements: developpe.avertissements, informations,
  }
  const forts = developpe.avertissements.filter(estFort)
  if (tentative === 1 && forts.length > 0) {
    return { etat: 'relancer', messageRelance: messageRelance(forts.map((a) => `${a.code} : ${a.message}`)), repli: affichable }
  }
  return affichable
}

/**
 * Traite le texte renvoyé par l’assistant (déjà extrait du bloc de code en copier-coller).
 * `ids` : ce qu’on lui a envoyé (E-13, `idsAutorisesDepuis`). `planEnCours` : le plan à ajuster, `null` s’il n’y en a pas.
 * `philosophie` (facultative) : celle du contexte envoyé ; elle est posée sur le plan développé d’un cycle, d’un bloc ou d’une semaine.
 * Ne lève jamais d’exception.
 */
export function traiterReponse(
  texte: string, ids: IdsAutorises, ctxVerif: ContexteVerif, planEnCours: PlanVerif | null,
  tentative: 1 | 2, philosophie?: PhilosophieCycle,
): Traitement {
  try {
    return traiterSansProtection(texte, ids, ctxVerif, planEnCours, tentative, philosophie)
  } catch {
    return tentative === 1
      ? { etat: 'relancer', messageRelance: messageRelance(['A-01 : erreur inattendue pendant le traitement de la réponse.']) }
      : { etat: 'echec', message: MESSAGE_ECHEC }
  }
}

/** Ce qu’un traitement permet d’afficher : lui-même, ou le repli d’une relance. */
function affichable(t: Traitement): TraitementAffichable | null {
  if (t.etat === 'afficher') return t
  if (t.etat === 'relancer') return t.repli ?? null
  return null
}

/**
 * Après la relance, on garde la réponse qui a le moins d’avertissements forts ; la seconde en cas d’égalité.
 * `t1` est le résultat de la première tentative (une relance garde sa réponse en `repli`), `t2` celui de la seconde.
 * Si une des deux n’est pas affichable (illisible, échec), l’autre est rendue ; si aucune ne l’est, `t2`.
 */
export function choisirMeilleure(t1: Traitement, t2: Traitement): Traitement {
  const a = affichable(t1)
  const b = affichable(t2)
  if (!a || !b) return b ?? a ?? t2
  return a.avertissements.filter(estFort).length < b.avertissements.filter(estFort).length ? a : b
}
