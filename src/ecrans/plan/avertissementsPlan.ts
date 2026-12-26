// Logique pure de D-18 : les avertissements du moteur, rangés pour les trois vues du plan.
// Rien ici n'écrit ni ne bloque : on avertit, on ne bloque jamais (CLAUDE.md).
// Le moteur (`verifierPlan`) calcule ; ce fichier regroupe par portée et par cible, compte, et applique « Je garde ce choix ».
import type { Cycle, DateISO, DouleurDeclaree, ExercicePerso, FormeDuJour, ObjectifSpecifique, PhaseCycle, Profil, Reglages, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { ajouterJours, debutSemaine } from '../../donnees/plan.ts'
import {
  cleAvertissement, contexteVerif, formeAffichage, planVersVerif, realiseeVersVerif, seanceVersVerif, toutesLesFiches, verifierJour,
  verifierPlan, type Avertissement, type PrerequisNonRenseigne,
} from '../../regles/index.ts'

export type FormeAvertissement = 'information' | 'avertissement' | 'arret'

/** Un avertissement du moteur, avec ce dont les écrans ont besoin pour le placer et le replier. */
export interface EntreeAvertissement {
  avertissement: Avertissement
  cle: string
  forme: FormeAvertissement
  /** Replié par « Je garde ce choix » : une ligne, mais toujours compté. Un signal d'arrêt n'est jamais replié. */
  garde: boolean
  /** Séance qui porte l'avertissement (celle que le moteur vise). */
  seanceId?: string
  /** Pour W-01 : l'autre séance de la paire, celle d'avant, donnée par le moteur (B.3). */
  seanceLieeId?: string
  /** Numéro de semaine du cycle (1 à 12), quand l'avertissement se rattache à une semaine. */
  semaine: number | null
  /** Ordre de la phase (1 à 3), quand il se rattache à une phase. */
  phaseOrdre: number | null
}

export interface AvertissementsDuPlan {
  entrees: EntreeAvertissement[]
  /** Séance visée (portée séance ou étape). */
  parSeance: Map<string, EntreeAvertissement[]>
  /** Séance « liée » (W-01 : la séance d'avant). Sert au repère, jamais au texte détaillé. */
  lieesParSeance: Map<string, EntreeAvertissement[]>
  /** Tout ce qui touche une semaine : portée semaine, séances de la semaine. */
  parSemaine: Map<number, EntreeAvertissement[]>
  /** Tout ce qui touche une phase (portée plan avec `mesocycleOrdre`, et ce qui tombe dans ses semaines). */
  parPhase: Map<number, EntreeAvertissement[]>
  /** Portée plan, sans phase ni semaine. */
  duPlan: EntreeAvertissement[]
}

export const AUCUN_AVERTISSEMENT: AvertissementsDuPlan = {
  entrees: [], parSeance: new Map(), lieesParSeance: new Map(), parSemaine: new Map(), parPhase: new Map(), duPlan: [],
}

// ——— Calcul ———

export interface DonneesDeVerification {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
  profil: Profil
  reglages?: Pick<Reglages, 'reglesSecurite'>
  exercicesPerso: ExercicePerso[]
  douleurs: DouleurDeclaree[]
  formes: FormeDuJour[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  maintenant: string
}

/** Le plan passe par les règles du moteur, avec l'origine « utilisateur » : c'est lui qui l'a composé à la main. */
export function calculerAvertissements(d: DonneesDeVerification): Avertissement[] {
  const ctx = contexteVerif({
    profil: d.profil, ...(d.reglages ? { reglages: d.reglages } : {}), exercicesPerso: d.exercicesPerso,
    douleurs: d.douleurs, formes: d.formes, objectifs: d.objectifs, aujourdhui: d.aujourdhui, maintenant: d.maintenant,
  })
  const plan = planVersVerif({
    cycle: d.cycle, phases: d.phases, seances: d.seances, realisees: d.realisees, objectifs: d.objectifs,
    origine: 'utilisateur', fiches: toutesLesFiches(d.exercicesPerso), aujourdhui: d.aujourdhui,
  })
  return verifierPlan(plan, ctx)
}

/** Les conseils du jour (forme du matin, 48 h, peau…) pour la séance d’aujourd’hui. Ils ne bloquent rien. */
export function conseilsDuJour(d: DonneesDeVerification, seance: SeancePlanifiee): EntreeAvertissement[] {
  const ctx = contexteVerif({
    profil: d.profil, ...(d.reglages ? { reglages: d.reglages } : {}), exercicesPerso: d.exercicesPerso,
    douleurs: d.douleurs, formes: d.formes, objectifs: d.objectifs, aujourdhui: d.aujourdhui, maintenant: d.maintenant,
  })
  const realisees = d.realisees.filter((r) => !r.supprimeLe).map(realiseeVersVerif)
  return verifierJour(seanceVersVerif(seance, ctx.fiches, undefined, d.cycle), ctx, realisees).map((a) => ({
    avertissement: a, cle: cleAvertissement(a), forme: formeAffichage(a), garde: false, seanceId: seance.id, semaine: null, phaseOrdre: null,
  }))
}

// ——— « À savoir » d’une séance ———

// Les auteurs qu’on peut aller lire. Le reste des sources (« Synthèse », « Modèle de données », « Audit »…) parle de nos documents.
const AUTEURS = /López|Hörst|BMC|Lattice|Bosquet|Bechtel|Anderson|Walsh et al\.|Gilmore et al\.|Pratique de grimpeurs/g

/** La source à montrer, ou `null` quand elle n’est qu’interne. */
export function sourceAffichee(source: string): string | null {
  const auteurs = [...new Set(source.match(AUTEURS) ?? [])]
  return auteurs.length > 0 ? auteurs.join(', ') : null
}

export interface LigneASavoir {
  entree: EntreeAvertissement
  /** La même phrase pour d’autres exercices : on ne la répète pas, on les nomme. */
  aussi: string[]
  /** Toutes les entrées réunies sur cette ligne. */
  entrees: EntreeAvertissement[]
}

const NOM_CITE = /«\s([^»]+?)\s»/

/** Une ligne par phrase, signaux d’arrêt en tête ; les phrases qui ne diffèrent que par l’exercice sont réunies. */
export function lignesASavoir(entrees: readonly EntreeAvertissement[]): LigneASavoir[] {
  const lignes = new Map<string, LigneASavoir>()
  for (const e of arretsEnPremier(entrees)) {
    const { code, message } = e.avertissement
    const nom = NOM_CITE.exec(message)?.[1]
    const cle = `${code}|${message.replace(NOM_CITE, '«»')}`
    const ligne = lignes.get(cle)
    if (!ligne) { lignes.set(cle, { entree: e, aussi: [], entrees: [e] }); continue }
    ligne.entrees.push(e)
    if (nom !== undefined && ligne.entree.avertissement.message !== message && !ligne.aussi.includes(nom)) ligne.aussi.push(nom)
  }
  return [...lignes.values()]
}

// ——— Rangement ———

/** Numéro de semaine (1 à 12) du lundi donné, `null` s'il n'est pas dans le cycle. */
function semaineDuLundi(cycle: Cycle, phases: PhaseCycle[], lundi: DateISO): number | null {
  for (const p of phases) {
    for (const w of p.semaines) if (debutSemaine(cycle, p, w.numero) === lundi) return (p.ordre - 1) * 4 + w.numero
  }
  return null
}

function ajouterA<K>(table: Map<K, EntreeAvertissement[]>, cle: K, e: EntreeAvertissement) {
  const liste = table.get(cle)
  if (liste) liste.push(e)
  else table.set(cle, [e])
}

/** Un signal d'arrêt reste toujours visible : « Je garde ce choix » ne le replie pas. Une simple information n'a pas ce bouton. */
const peutEtreGarde = (forme: FormeAvertissement) => forme === 'avertissement'

export function ranger(
  avertissements: Avertissement[],
  gardes: readonly string[],
  contexte: { cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] },
): AvertissementsDuPlan {
  const { cycle, phases, seances } = contexte
  const resultat: AvertissementsDuPlan = {
    entrees: [], parSeance: new Map(), lieesParSeance: new Map(), parSemaine: new Map(), parPhase: new Map(), duPlan: [],
  }
  const gardesSet = new Set(gardes)
  for (const a of avertissements) {
    const cle = cleAvertissement(a)
    const forme = formeAffichage(a)
    const seance = a.seanceId !== undefined ? seances.find((s) => s.id === a.seanceId) : undefined
    const phaseDeLaSeance = seance ? phases.find((p) => p.id === seance.phaseId) : undefined
    const semaine =
      a.lundi !== undefined ? semaineDuLundi(cycle, phases, a.lundi)
        : phaseDeLaSeance && seance ? (phaseDeLaSeance.ordre - 1) * 4 + seance.semaine
          : null
    const phaseOrdre = a.mesocycleOrdre ?? (semaine !== null ? Math.floor((semaine - 1) / 4) + 1 : null)
    // Le moteur donne l'identifiant ; rien si la séance d'avant a été faite hors plan.
    const liee = a.seanceLieeId !== undefined && seances.some((s) => s.id === a.seanceLieeId) ? a.seanceLieeId : undefined
    const e: EntreeAvertissement = {
      avertissement: a, cle, forme, garde: peutEtreGarde(forme) && gardesSet.has(cle), semaine, phaseOrdre,
      ...(seance ? { seanceId: seance.id } : {}),
      ...(liee ? { seanceLieeId: liee } : {}),
    }
    resultat.entrees.push(e)
    if (seance) ajouterA(resultat.parSeance, seance.id, e)
    if (liee) ajouterA(resultat.lieesParSeance, liee, e)
    if (semaine !== null) ajouterA(resultat.parSemaine, semaine, e)
    if (phaseOrdre !== null) ajouterA(resultat.parPhase, phaseOrdre, e)
    if (semaine === null && phaseOrdre === null) resultat.duPlan.push(e)
  }
  return resultat
}

// ——— Comptes ———

export interface ComptesAvertissements {
  total: number
  arrets: number
  avertissements: number
  informations: number
  /** Parmi le total : ceux que « Je garde ce choix » a repliés. Ils restent comptés. */
  gardes: number
}

export function compter(entrees: readonly EntreeAvertissement[]): ComptesAvertissements {
  return {
    total: entrees.length,
    arrets: entrees.filter((e) => e.forme === 'arret').length,
    avertissements: entrees.filter((e) => e.forme === 'avertissement').length,
    informations: entrees.filter((e) => e.forme === 'information').length,
    gardes: entrees.filter((e) => e.garde).length,
  }
}


/** Les signaux d'arrêt passent devant, le reste garde son ordre (tri stable). */
export function arretsEnPremier(entrees: readonly EntreeAvertissement[]): EntreeAvertissement[] {
  return [...entrees.filter((e) => e.forme === 'arret'), ...entrees.filter((e) => e.forme !== 'arret')]
}

// ——— « Je garde ce choix » ———

// ——— Texte ———

/** Le moteur donne un message entier ; l'écran en montre la première phrase en gras, la suite en texte courant. */
export function scinderMessage(message: string): { titre: string; suite: string } {
  const coupure = /[.!?](?=\s+[A-ZÀ-ÖØ-Þ«])/.exec(message)
  if (!coupure) return { titre: message, suite: '' }
  const fin = coupure.index + 1
  return { titre: message.slice(0, fin), suite: message.slice(fin).trim() }
}

// ——— Correction en un clic (W-01 seulement) ———

/**
 * « Décaler au lendemain » : la même séance, un jour plus tard, rangée dans la bonne phase et la bonne semaine
 * (un dimanche décalé passe au lundi suivant). `null` si le lendemain sort du cycle : on ne propose alors rien.
 */
export function decalerAuLendemain(seance: SeancePlanifiee, cycle: Cycle, phases: PhaseCycle[]): SeancePlanifiee | null {
  const date = ajouterJours(seance.date, 1)
  for (const p of phases) {
    for (const w of p.semaines) {
      const lundi = debutSemaine(cycle, p, w.numero)
      if (date >= lundi && date <= ajouterJours(lundi, 6)) return { ...seance, phaseId: p.id, semaine: w.numero, date }
    }
  }
  return null
}

/** La correction n'existe que pour W-01 ; les autres avertissements n'en ont pas. */
export function peutDecaler(e: EntreeAvertissement, cycle: Cycle, phases: PhaseCycle[], seances: SeancePlanifiee[]): boolean {
  if (e.avertissement.code !== 'W-01' || e.seanceId === undefined) return false
  const s = seances.find((x) => x.id === e.seanceId)
  return s !== undefined && decalerAuLendemain(s, cycle, phases) !== null
}

// ——— Profil et regroupement ———
// Deux règles d'affichage (M-3) : une ligne « profil non renseigné » et les S-03 identiques en une ligne.
// Rien n'est retiré du moteur : les comptes se font toujours sur les entrées d'origine.

export const LIBELLES_NON_RENSEIGNES: Record<PrerequisNonRenseigne, string> = {
  tractionsStrictesMax: 'combien de tractions strictes tu fais',
  test15sSur25mm: 'si tu tiens 15 s sur une réglette de 25 mm',
  niveauBloc: 'ton niveau en bloc',
  adulte: 'si tu as 18 ans ou plus',
}

// Ordre d'affichage voulu des prérequis.
const ORDRE_NON_RENSEIGNES: PrerequisNonRenseigne[] = ['tractionsStrictesMax', 'test15sSur25mm', 'niveauBloc', 'adulte']

/** « a », « a et b », « a, b et c ». */
export function enumerer(mots: readonly string[]): string {
  if (mots.length <= 1) return mots.join('')
  return `${mots.slice(0, -1).join(', ')} et ${mots[mots.length - 1]}`
}

/** Prérequis que le profil laisse vides, d'après les S-03 de la zone (gardés compris), sans doublon. */
export function nonRenseignesDe(entrees: readonly EntreeAvertissement[]): PrerequisNonRenseigne[] {
  const trouves = new Set<PrerequisNonRenseigne>()
  for (const e of entrees) {
    if (e.avertissement.code !== 'S-03') continue
    for (const n of e.avertissement.nonRenseignes ?? []) trouves.add(n)
  }
  return ORDRE_NON_RENSEIGNES.filter((n) => trouves.has(n))
}

export function phraseProfilIncomplet(champs: readonly PrerequisNonRenseigne[]): string {
  return `Ton profil ne dit pas encore : ${enumerer(champs.map((c) => LIBELLES_NON_RENSEIGNES[c]))}.`
}

export type LigneAvertissement =
  | { type: 'seule'; entree: EntreeAvertissement }
  | { type: 'groupe'; entrees: EntreeAvertissement[]; seanceIds: string[] }

const JOURS_SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']

/** « mardi » : le jour seul, en minuscules. */
export function nomDuJour(date: DateISO): string {
  const [a, m, j] = date.split('-').map(Number)
  return JOURS_SEMAINE[new Date(a, m - 1, j).getDay()]
}

