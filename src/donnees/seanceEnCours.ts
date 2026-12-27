// La séance en cours, gardée sur l'appareil pour survivre à une fermeture de l'app (décision H10).
// Pourquoi la table `appareil` : une séance en cours appartient à l'appareil où elle se joue ;
// cette table n'est jamais synchronisée ni exportée, et n'a pas besoin d'une nouvelle version de la base.
import type { Lancement } from '../ecrans/lancement.ts'
import type { EtatSeanceEnBref } from '../moteur/seanceEnBref.ts'
import { dureeMinutes } from '../moteur/seanceEnBref.ts'
import type { EtatSeanceGroupe } from '../moteur/seanceGroupe.ts'
import { minutesEcoulees, type EtatSeanceSolo, type StatutEtape } from '../moteur/seanceSolo.ts'
import type { BlocGrimpe } from '../moteur/types.ts'
import { jourLocal, type Brouillon } from './base.ts'
import { ecrireAppareil, effacerAppareil, lireAppareil } from './stockage.ts'

const CLE = 'seanceEnCours'
const HEURE_MS = 3_600_000

/** En dessous de cette durée sans geste, on rouvre la séance d'office ; au-delà, on la propose. */
export const SEUIL_REOUVERTURE_MS = 3 * HEURE_MS
/** Le temps où l'app était fermée compte jusqu'à 15 min (une veille, un appel) ; au-delà, l'excédent est retiré. */
export const TEMPS_FERME_COMPTE_MS = 15 * 60_000

type LancementSolo = Extract<Lancement, { mode: 'solo' }>
type LancementGroupe = Extract<Lancement, { mode: 'groupe' }>
type LancementLibre = Extract<Lancement, { mode: 'libre' }>
type LancementEnBref = Extract<Lancement, { mode: 'en_bref' }>

/** Ce qui est commun à toutes les vues. */
interface Commun {
  versionFormat: 1
  /** Le tout premier lancement : sert au jour de la séance (D-4) et à « commencée hier ». */
  commenceeLeMs: number
  /** Le dernier changement dans la séance : sert au seuil de 3 h et à la durée d'une séance terminée après coup. */
  dernierGesteLeMs: number
  /** « Stop, ça fait mal » touché : la reprise rouvre les mises en garde (R-4). */
  douleurSignalee: boolean
}

export type SeanceEnCours = Commun & (
  | { vue: 'seance_solo'; lancement: LancementSolo; etat: EtatSeanceSolo }
  | { vue: 'seance_en_bref'; lancement: LancementEnBref; etat: EtatSeanceEnBref }
  | { vue: 'mini_bloc'; lancement: LancementGroupe; temps: 'avant' | 'apres'; blocs?: BlocGrimpe[]; minutesGroupe?: number; etat: EtatSeanceSolo }
  | { vue: 'seance_groupe'; lancement: LancementGroupe; miniAvant?: { statuts: StatutEtape[]; minutes: number }; etat: EtatSeanceGroupe }
  | { vue: 'seance_libre'; lancement: LancementLibre; etat: EtatSeanceGroupe }
  // Séance finie, trois questions pas encore répondues : les réponses ne sont pas gardées.
  | { vue: 'questions'; brouillon: Brouillon; douleurInitiale?: boolean }
)

// ——— Lecture et écriture ———

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const estNombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const estStatuts = (x: unknown, longueur?: number): boolean =>
  Array.isArray(x) && (longueur === undefined || x.length === longueur) && x.every((s) => s === 'a_faire' || s === 'faite' || s === 'passee')
const etapesDe = (l: unknown): unknown => (estObjet(l) && estObjet(l.seance) ? l.seance.etapes : undefined)

function etatSoloValide(etat: unknown, nbEtapes: unknown): boolean {
  return estObjet(etat) && estNombre(etat.debutMs) && Array.isArray(nbEtapes) && estStatuts(etat.statuts, nbEtapes.length)
}

/** Une séance où l'on note ses blocs : libre ou en groupe. */
function blocsValides(l: Record<string, unknown>, etat: unknown): etat is Record<string, unknown> {
  return estObjet(l.seance) && Array.isArray(l.seance.objectifs)
    && estObjet(etat) && estNombre(etat.debutMs) && Array.isArray(etat.blocs) && estNombre(etat.position)
}

/** Vrai si le document est une séance en cours que cette version de l'app sait reprendre (D-5). */
function estValide(d: unknown): d is SeanceEnCours {
  if (!estObjet(d)) return false
  if (d.versionFormat !== 1 || !estNombre(d.commenceeLeMs) || !estNombre(d.dernierGesteLeMs) || typeof d.douleurSignalee !== 'boolean') return false
  const { lancement: l, etat } = d
  switch (d.vue) {
    case 'seance_solo':
      return estObjet(l) && l.mode === 'solo' && etatSoloValide(etat, etapesDe(l))
    case 'seance_en_bref':
      return estObjet(l) && l.mode === 'en_bref' && estObjet(etat) && estNombre(etat.ouvertLeMs)
        && estObjet(etat.horloge) && typeof etat.horloge.marche === 'string' && Array.isArray(etat.parties)
        && estObjet(l.seance) && estObjet(l.seance.solo)
    case 'mini_bloc':
      return estObjet(l) && l.mode === 'groupe' && estObjet(l.miniBloc) && (d.temps === 'avant' || d.temps === 'apres')
        && etatSoloValide(etat, etapesDe(l.miniBloc)) && (d.blocs === undefined || Array.isArray(d.blocs))
    case 'seance_libre':
      return estObjet(l) && l.mode === 'libre' && estObjet(l.echauffement) && Array.isArray(l.echauffement.elements) && blocsValides(l, etat)
        && (etat.echauffement === undefined || estStatuts([etat.echauffement]))
    case 'seance_groupe':
      return estObjet(l) && l.mode === 'groupe' && blocsValides(l, etat)
        && (d.miniAvant === undefined || (estObjet(d.miniAvant) && estStatuts(d.miniAvant.statuts) && estNombre(d.miniAvant.minutes)))
    case 'questions':
      return estObjet(d.brouillon) && typeof d.brouillon.nom === 'string' && estNombre(d.brouillon.dureeMin)
        && Array.isArray(d.brouillon.etapes) && Array.isArray(d.brouillon.blocs)
    default:
      return false
  }
}

/**
 * La séance gardée, `undefined` s'il n'y en a pas, `'illisible'` (et elle est effacée) si elle ne peut pas être reprise.
 * Si la base elle-même ne répond pas, on ne touche à rien : mieux vaut ne pas reprendre que détruire.
 */
export async function lireSeanceEnCours(): Promise<SeanceEnCours | 'illisible' | undefined> {
  let brut: unknown
  try {
    brut = await lireAppareil<unknown>(CLE)
  } catch {
    return undefined
  }
  if (brut === undefined) return undefined
  if (estValide(brut)) return brut
  await effacerSeanceEnCours().catch(() => {})
  return 'illisible'
}

/** Écrit la séance gardée. Qui appelle décide quoi faire d'un échec : la séance, elle, ne s'interrompt jamais. */
export async function garderSeanceEnCours(s: SeanceEnCours): Promise<void> {
  await ecrireAppareil(CLE, s)
}

export async function effacerSeanceEnCours(): Promise<void> {
  await effacerAppareil(CLE)
}

// ——— Fonctions pures ———

/**
 * `'rouvrir'` : moins de 3 h depuis le dernier geste et même jour local qu'au début ; sinon `'proposer'` (R-1, R-2).
 * Une séance commencée la veille à 23 h 50 n'est pas rouverte à 0 h 10 : sa date serait fausse.
 */
export function aReprendre(s: SeanceEnCours, maintenantMs: number): 'rouvrir' | 'proposer' {
  const memeJour = jourLocal(new Date(s.commenceeLeMs)) === jourLocal(new Date(maintenantMs))
  return memeJour && maintenantMs - s.dernierGesteLeMs < SEUIL_REOUVERTURE_MS ? 'rouvrir' : 'proposer'
}

/**
 * Le temps fermé compte jusqu'à 15 min ; l'excédent est retiré en avançant l'heure de début (et le départ d'un
 * chrono libre en marche, qui se recalcule à l'heure réelle). Un chrono libre en pause ne bouge pas : rien à décaler.
 */
export function decalerApresInterruption(s: SeanceEnCours, maintenantMs: number): SeanceEnCours {
  const retire = Math.max(0, maintenantMs - s.dernierGesteLeMs - TEMPS_FERME_COMPTE_MS)
  if (retire === 0) return s
  switch (s.vue) {
    case 'seance_solo':
    case 'mini_bloc':
    case 'seance_libre':
    case 'seance_groupe':
      return { ...s, etat: { ...s.etat, debutMs: s.etat.debutMs + retire } } as SeanceEnCours
    case 'seance_en_bref': {
      const { horloge } = s.etat
      return {
        ...s,
        etat: {
          ...s.etat,
          ouvertLeMs: s.etat.ouvertLeMs + retire,
          ...(horloge.marche === 'en_cours' ? { horloge: { ...horloge, departMs: horloge.departMs + retire } } : {}),
        },
      }
    }
    case 'questions':
      return s // la durée est déjà figée dans le brouillon
  }
}

/** La durée d'une séance terminée après coup (R-2) : arrêtée au dernier geste, jamais à l'heure de l'enregistrement. */
export function dureeArreteeAuDernierGeste(s: SeanceEnCours): number {
  const ms = s.dernierGesteLeMs
  switch (s.vue) {
    case 'seance_solo':
    case 'seance_libre': return minutesEcoulees(s.etat, ms)
    case 'mini_bloc': return minutesEcoulees(s.etat, ms) + (s.minutesGroupe ?? 0)
    case 'seance_groupe': return minutesEcoulees(s.etat, ms) + (s.miniAvant?.minutes ?? 0)
    case 'seance_en_bref': return dureeMinutes(s.etat, ms)
    case 'questions': return s.brouillon.dureeMin
  }
}

/** La date de la séance réalisée : le jour local du début, pas celui de l'enregistrement (D-4). */
export function dateDeLaSeance(s: SeanceEnCours): string {
  return jourLocal(new Date(s.commenceeLeMs))
}

const nomDuJourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })

/** « aujourd'hui », « hier » ou « lundi 7 déc. », puis « à 18 h 40 ». */
function quandCommencee(commenceeLeMs: number, maintenantMs: number): string {
  const debut = new Date(commenceeLeMs)
  const hier = new Date(maintenantMs)
  hier.setDate(hier.getDate() - 1)
  const jour = jourLocal(debut)
  const libelleJour = jour === jourLocal(new Date(maintenantMs)) ? 'aujourd’hui' : jour === jourLocal(hier) ? 'hier' : nomDuJourCourt.format(debut)
  return `${libelleJour} à ${debut.getHours()} h ${String(debut.getMinutes()).padStart(2, '0')}`
}

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`

function nomDe(s: SeanceEnCours): string {
  switch (s.vue) {
    case 'seance_en_bref': return s.lancement.seance.solo.nom
    case 'questions': return s.brouillon.nom
    default: return s.lancement.seance.nom
  }
}

/** Les mots de la fiche « Séance pas terminée » : le nom, le moment du début, et la ligne chiffrée. */
export function resumeSeanceEnCours(s: SeanceEnCours, maintenantMs: number): { nom: string; quand: string; avancement: string } {
  const faites = (statuts: { statut?: StatutEtape }[] | StatutEtape[]) =>
    (statuts as (StatutEtape | { statut?: StatutEtape })[]).filter((x) => (typeof x === 'string' ? x : x.statut) === 'faite').length
  let avancement: string
  switch (s.vue) {
    case 'seance_solo':
    case 'mini_bloc':
      avancement = `${pluriel(faites(s.etat.statuts), 'étape faite', 'étapes faites')} sur ${s.etat.statuts.length}`
      break
    case 'seance_en_bref':
      avancement = `${pluriel(faites(s.etat.parties), 'étape faite', 'étapes faites')} sur ${s.etat.parties.length}`
      break
    case 'seance_libre':
    case 'seance_groupe':
      avancement = pluriel(s.etat.blocs.length, 'bloc noté', 'blocs notés')
      break
    case 'questions':
      avancement = s.brouillon.blocs.length > 0 || s.brouillon.etapes.length === 0
        ? pluriel(s.brouillon.blocs.length, 'bloc noté', 'blocs notés')
        : `${pluriel(faites(s.brouillon.etapes), 'étape faite', 'étapes faites')} sur ${s.brouillon.etapes.length}`
      break
  }
  return { nom: nomDe(s), quand: quandCommencee(s.commenceeLeMs, maintenantMs), avancement }
}
