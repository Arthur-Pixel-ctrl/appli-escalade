// Résumés d'une séance solo pour les niveaux « grandes lignes » et « simple » (docs/specs/niveaux-de-detail.md, § 1.3 et § 1.4).
// Tout est calculé à partir des étapes : rien n'est stocké (R-8), donc rien ne peut diverger quand on retouche une étape.
// Fonctions pures : elles reçoivent les fiches, elles ne lisent pas la base.
import type { PartieSeance, SeancePlanifiee, VersionSolo } from '../donnees/modele.ts'
import { LONGUEUR_MAX_RECOMMANDATION, NB_PARTIES_MAX, dureeVersionSolo } from '../donnees/niveaux.ts'
import { dureeEtapes } from '../donnees/plan.ts'
import type { EtapeSeance } from '../moteur/types.ts'
import { estNerveuse } from './base.ts'
import { NOMS_QUALITES } from './reglesParDefaut.ts'
import type { FicheVerif, Qualite } from './types.ts'

type Fiches = Record<string, FicheVerif>

/** Les familles de parties, dans l'ordre du gabarit d'une séance (A3-7). */
export type FamillePartie = 'Échauffement' | 'Effort principal' | 'Technique' | 'Antagonistes' | 'Retour au calme' | 'Complément'
type Famille = FamillePartie

/** Une phrase tient en une ligne : on coupe proprement si elle dépasse. */
function enUneLigne(texte: string): string {
  if (texte.length <= LONGUEUR_MAX_RECOMMANDATION) return texte
  return `${texte.slice(0, LONGUEUR_MAX_RECOMMANDATION - 1).trimEnd()}…`
}

/** Famille d'une étape. Une étape sans origine ou dont la fiche est inconnue va en « Complément ». */
function familleDe(etape: EtapeSeance, qualiteSeance: Qualite, fiches: Fiches): Famille {
  const fiche = etape.origine ? fiches[etape.origine.refId] : undefined
  return fiche ? familleDeFiche(fiche, qualiteSeance) : 'Complément'
}

/** Famille d'une fiche connue : la même règle pour une étape et pour l'exercice principal d'une partie écrite. */
function familleDeFiche(fiche: FicheVerif, qualiteSeance: Qualite): Famille {
  if (fiche.qualite === 'echauffement') return 'Échauffement'
  // Une fiche nerveuse, ou de la qualité dominante de la séance, est l'effort principal.
  if (estNerveuse(fiche) || fiche.qualite === qualiteSeance) return 'Effort principal'
  if (fiche.qualite === 'technique' || fiche.qualite === 'mental') return 'Technique'
  if (fiche.qualite === 'antagonistes') return 'Antagonistes'
  if (fiche.qualite === 'mobilite') return 'Retour au calme'
  return 'Complément'
}

/** Une partie : durée = somme des étapes, exercice principal = l'étape la plus longue, consigne = leurs titres. */
function partieDepuis(titre: Famille, etapes: EtapeSeance[]): PartieSeance {
  const plusLongue = etapes.reduce((a, b) => (b.dureeMin > a.dureeMin ? b : a))
  const partie: PartieSeance = {
    titre,
    dureeMin: dureeEtapes(etapes),
    consigne: enUneLigne(etapes.map((e) => e.titre).join(', ')),
  }
  if (plusLongue.origine) partie.principal = { source: plusLongue.origine.source, refId: plusLongue.origine.refId }
  return partie
}

/**
 * Les étapes rangées par famille : chaque étape va dans sa famille, puis les étapes consécutives d'une même famille
 * fusionnent. Jamais plus de 5 groupes : au-delà, la fin est regroupée en « Complément ».
 */
export function groupesDepuisEtapes(etapes: EtapeSeance[], qualiteSeance: Qualite, fiches: Fiches): { famille: FamillePartie; etapes: EtapeSeance[] }[] {
  const groupes: { famille: Famille; etapes: EtapeSeance[] }[] = []
  for (const etape of etapes) {
    const famille = familleDe(etape, qualiteSeance, fiches)
    const dernier = groupes[groupes.length - 1]
    if (dernier && dernier.famille === famille) dernier.etapes.push(etape)
    else groupes.push({ famille, etapes: [etape] })
  }
  if (groupes.length > NB_PARTIES_MAX) {
    // Une séance retouchée à la main peut mélanger les familles : on garde les premières parties
    // et on range le reste ensemble, pour respecter la limite de 5 parties.
    const reste = groupes.splice(NB_PARTIES_MAX - 1).flatMap((g) => g.etapes)
    groupes.push({ famille: 'Complément', etapes: reste })
  }
  return groupes
}

/** Parties d'une séance qui a des étapes : un groupe d'étapes = une partie. */
export function partiesDepuisEtapes(etapes: EtapeSeance[], qualiteSeance: Qualite, fiches: Fiches): PartieSeance[] {
  return groupesDepuisEtapes(etapes, qualiteSeance, fiches).map((g) => partieDepuis(g.famille, g.etapes))
}

/**
 * Recommandation par défaut (une ligne) quand l'utilisateur n'en a pas écrit.
 * Avec des étapes : les titres de l'effort principal. Avec des parties écrites : les deux premières, reliées par « puis ».
 * Sans rien : une phrase prudente qui laisse libre.
 */
export function recommandationParDefaut(
  version: VersionSolo,
  qualite: Qualite,
  durete: 'dure' | 'legere',
  fiches: Fiches,
): string {
  if (version.etapes.length > 0) {
    const effort = version.etapes.filter((e) => familleDe(e, qualite, fiches) === 'Effort principal')
    // Sans effort principal reconnu (fiches inconnues, séance d'échauffement seul…), on cite toutes les étapes.
    return enUneLigne((effort.length > 0 ? effort : version.etapes).map((e) => e.titre).join(', '))
  }
  const parties = version.parties ?? []
  if (parties.length > 0) return enUneLigne(parties.slice(0, 2).map((p) => p.titre).join(' puis '))
  return `Séance ${NOMS_QUALITES[qualite]}, ${durete === 'dure' ? 'dure' : 'légère'} : grimpe à ton idée.`
}

/** Les parties que la séance montre : celles écrites à la main, sinon celles calculées depuis les étapes. */
export function partiesAffichees(version: VersionSolo, qualite: Qualite, fiches: Fiches): PartieSeance[] {
  if (version.parties !== undefined && version.parties.length > 0) return version.parties
  return partiesDepuisEtapes(version.etapes, qualite, fiches)
}

/** La recommandation que le niveau simple montre : celle écrite, sinon celle calculée. */
export function recommandationAffichee(
  version: VersionSolo,
  qualite: Qualite,
  durete: 'dure' | 'legere',
  fiches: Fiches,
): string {
  if (version.recommandation !== undefined && version.recommandation.trim() !== '') return version.recommandation
  return recommandationParDefaut(version, qualite, durete, fiches)
}

// ——— Le résumé d'une séance : une seule façon de la lire, quel que soit son niveau (H21), un carré par exercice (H42) ———

/** Un exercice de la séance, avec tout ce que son carré et sa ligne disent. */
export interface CaseSeance {
  titre: string
  dureeMin: number
  /** Donne sa couleur au carré, comme sur la page Exercices. */
  qualite: Qualite
  /** L'effort principal de la séance : dit en toutes lettres, la couleur ne le montre pas. */
  principal: boolean
  detail?: string
  ficheId?: string
}
export interface ResumeSeance { dureeMin: number; nbExercices: number; cases: CaseSeance[] }

const nombresDe = (texte: string) => texte.match(/\d+/g) ?? []

/**
 * Le détail d'une étape sous son titre, ou rien : une durée seule (« 35 min », « 15 à 20 min ») ou un résumé dont les nombres,
 * dans l'ordre, sont déjà ceux du titre (« 4 blocs × 4 » sous « Volume de blocs 4 × 4 ») n'apprennent rien de plus.
 */
function detailDeEtape(etape: EtapeSeance): string | undefined {
  const resume = etape.resume.trim()
  if (resume === '') return undefined
  if (/^\d+(\s*(à|-)\s*\d+)?\s*min$/i.test(resume)) return undefined
  if (resume.toLowerCase() === etape.titre.trim().toLowerCase()) return undefined
  const nombres = nombresDe(resume)
  const dejaDansLeTitre = nombres.length > 0 && nombres.join(',') === nombresDe(etape.titre).join(',')
  return dejaDansLeTitre ? undefined : resume
}

/** Un carré par étape. Une étape sans fiche connue prend la couleur de la séance. */
export function casesDepuisEtapes(etapes: EtapeSeance[], qualiteSeance: Qualite, fiches: Fiches): CaseSeance[] {
  return etapes.map((e) => {
    const detail = detailDeEtape(e)
    return {
      titre: e.titre, dureeMin: e.dureeMin, qualite: (e.origine && fiches[e.origine.refId]?.qualite) ?? qualiteSeance,
      principal: familleDe(e, qualiteSeance, fiches) === 'Effort principal',
      ...(detail !== undefined ? { detail } : {}),
      ...(e.origine ? { ficheId: e.origine.refId } : {}),
    }
  })
}

// Une partie écrite à la main sans exercice : son titre donne sa couleur, sinon elle prend celle de la séance.
const QUALITE_PAR_TITRE: Record<string, Qualite> = {
  'Échauffement': 'echauffement', 'Technique': 'technique', 'Antagonistes': 'antagonistes', 'Retour au calme': 'mobilite',
}

/** Une séance écrite en grandes lignes : un carré par partie. Le titre écrit passe devant, l'exercice et la consigne dessous. */
function casesDepuisParties(parties: PartieSeance[], qualite: Qualite, fiches: Fiches): CaseSeance[] {
  return parties.map((p) => {
    const fiche = p.principal ? fiches[p.principal.refId] : undefined
    const detail = [fiche && fiche.nom !== p.titre ? fiche.nom : '', p.consigne?.trim() ?? ''].filter((x) => x !== '').join(' · ')
    return {
      titre: p.titre, dureeMin: p.dureeMin, qualite: fiche?.qualite ?? QUALITE_PAR_TITRE[p.titre] ?? qualite,
      principal: fiche ? familleDeFiche(fiche, qualite) === 'Effort principal' : p.titre === 'Effort principal',
      ...(detail !== '' ? { detail } : {}),
      ...(p.principal && fiche ? { ficheId: p.principal.refId } : {}),
    }
  })
}

/**
 * Ce qu'on lit d'une séance, calculé et jamais stocké (R-8) : durée, nombre d'exercices et un carré par exercice.
 * Avec des étapes, les carrés viennent d'elles ; sans, ce sont les parties écrites ; sans rien, aucun carré.
 */
export function resumeDeSeance({ solo, qualite }: Pick<SeancePlanifiee, 'qualite' | 'solo'>, fiches: Fiches): ResumeSeance {
  const dureeMin = dureeVersionSolo(solo)
  if (solo.etapes.length > 0) return { dureeMin, nbExercices: solo.etapes.length, cases: casesDepuisEtapes(solo.etapes, qualite, fiches) }
  const parties = solo.parties ?? []
  return { dureeMin, nbExercices: parties.filter((p) => p.principal).length, cases: casesDepuisParties(parties, qualite, fiches) }
}
