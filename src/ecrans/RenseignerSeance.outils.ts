import type { Brouillon } from '../donnees/base.ts'
import type { DateISO, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { dureeVersionSolo } from '../donnees/niveaux.ts'
import { ajouterJours, statutSeance, type StatutSeance } from '../donnees/plan.ts'
import type { BlocGrimpe } from '../moteur/types.ts'
import { marqueursVersionPlanifiee, type FicheVerif } from '../regles/index.ts'
import { EFFORT_SEANCE_DURE } from './lancement.ts'

// Fonctions pures de « Renseigner une séance » (U-02) : l'écran lit la base, ici on décide quoi proposer et quoi enregistrer.

export const DUREE_MIN = 5
export const DUREE_MAX = 300
export const NOM_MAX = 60

/**
 * Les séances du plan qu'on peut encore renseigner : pas faites, remplacées, d'aujourd'hui ou sautées,
 * des 7 derniers jours et d'aujourd'hui, de la plus récente à la plus ancienne. Une séance remplacée reste proposée :
 * la séance libre a pu être autre chose, et « Je l’ai faite : la renseigner » y mène aussi (§ 7.7).
 * Une séance déjà faite n'est jamais proposée : elle compterait deux fois.
 */
export function seancesARenseigner(
  seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): SeancePlanifiee[] {
  const debut = ajouterJours(aujourdhui, -7)
  return seances
    .filter((s) => !s.supprimeLe && s.date >= debut && s.date <= aujourdhui)
    .filter((s) => ['manquee', 'remplacee', 'aujourdhui', 'sautee'].includes(statutSeance(s, realisees, aujourdhui, seances)))
    .sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Les séances proposées, avec celle qu'on a touchée. La frise remonte plus loin que 7 jours : une séance plus ancienne
 * s'ajoute à la liste, sauf si elle est à venir ou déjà faite.
 */
export function candidatesAvec(
  duCycle: SeancePlanifiee[], toutes: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO, demandeeId?: string,
): SeancePlanifiee[] {
  const candidates = seancesARenseigner(duCycle, realisees, aujourdhui)
  const demandee = toutes.find((s) => s.id === demandeeId)
  const aAjouter = demandee && demandee.date <= aujourdhui && !candidates.some((s) => s.id === demandee.id)
    && !realisees.some((r) => !r.supprimeLe && r.seancePlanifieeId === demandee.id)
  return aAjouter ? [...candidates, demandee] : candidates
}

/** Le statut de chaque séance proposée, pour le dire à côté de son nom (« Pas faite », « Remplacée »…). */
export function statutsDesSeances(
  candidates: SeancePlanifiee[], seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): Map<string, StatutSeance> {
  return new Map(candidates.map((s) => [s.id, statutSeance(s, realisees, aujourdhui, seances)]))
}

/** Aujourd'hui et les 7 jours d'avant, du plus récent au plus ancien : jamais le futur. */
export function datesPossibles(aujourdhui: DateISO): DateISO[] {
  return Array.from({ length: 8 }, (_, i) => ajouterJours(aujourdhui, -i))
}

/**
 * Ce qui est coché à l'ouverture : la séance demandée ; sinon celle d'aujourd'hui si elle est à faire ;
 * sinon la plus récente passée (pas faite ou remplacée) ; sinon « hors plan ». La date suit la séance (hors plan : aujourd'hui).
 * `candidates` est déjà rangée de la plus récente à la plus ancienne.
 */
export function choixParDefaut(
  candidates: SeancePlanifiee[], aujourdhui: DateISO, demandeeId?: string, dateLibre?: DateISO,
): { seanceId: string | null; date: DateISO } {
  // Un jour de repos touché sur la frise : une séance libre, ce jour-là.
  if (dateLibre) return { seanceId: null, date: dateLibre }
  const demandee = candidates.find((s) => s.id === demandeeId)
  const duJour = candidates.find((s) => s.date === aujourdhui && !s.sauteeLe)
  const passee = candidates.find((s) => s.date < aujourdhui && !s.sauteeLe)
  const choisie = demandee ?? duJour ?? passee
  return choisie ? { seanceId: choisie.id, date: choisie.date } : { seanceId: null, date: aujourdhui }
}

/** Une séance du plan se renseigne comme « Commencer la séance » la lance : seul. Une séance libre suit l'habitude du profil. */
export function modeParDefaut(seance: SeancePlanifiee | null, grimpeSouventEnGroupe: boolean): 'solo' | 'groupe' {
  if (seance) return 'solo'
  return grimpeSouventEnGroupe ? 'groupe' : 'solo'
}

/** La durée prévue de la version choisie, ou `null` si elle n'est pas connue ou hors bornes (champ laissé vide). */
export function dureeParDefaut(seance: SeancePlanifiee | null, mode: 'solo' | 'groupe'): number | null {
  if (!seance) return null
  const prevue = mode === 'groupe' ? seance.groupe?.dureeMin : dureeVersionSolo(seance.solo)
  return prevue !== undefined && prevue >= DUREE_MIN && prevue <= DUREE_MAX ? prevue : null
}

/** Une durée entière de 5 à 300 minutes ; une virgule ou un nombre hors bornes ne passe pas. */
export function lireDuree(texte: string): number | 'vide' | 'hors_bornes' {
  const t = texte.trim()
  if (t === '') return 'vide'
  if (!/^\d+$/.test(t)) return 'hors_bornes'
  const n = Number(t)
  return n >= DUREE_MIN && n <= DUREE_MAX ? n : 'hors_bornes'
}

/**
 * Ce qu'on sait de la séance avant les trois questions.
 * Séance du plan : version, marqueurs, qualité et lien, calculés comme au lancement : elle compte dans les quotas
 * et la règle des 48 h comme si elle avait été faite en entier (H5, par prudence).
 * Les blocs notés sont gardés dans les deux cas : le débrief et « Tes blocs » en vivent (H50).
 * Hors plan : ni marqueurs ni lien ; l'effort de 7 ou plus en fait une séance dure (B17).
 */
export function brouillonRenseigne(
  choix: { seance: SeancePlanifiee | null; mode: 'solo' | 'groupe'; dureeMin: number; nom?: string; blocs?: BlocGrimpe[] },
  fiches: Record<string, FicheVerif>, effort: number, salleId?: string,
): Brouillon {
  const { seance, dureeMin } = choix
  // Rien n'a été fait pas à pas : ni étapes, ni objectifs.
  const commun = { etapes: [], objectifs: [], blocs: choix.blocs ?? [], dureeMin, ...(salleId !== undefined ? { salleId } : {}) }
  if (seance) {
    // Une version groupe absente retombe sur le solo : on n'invente pas de séance de groupe.
    const groupe = choix.mode === 'groupe' ? seance.groupe : null
    const version = groupe ?? seance.solo
    return {
      mode: groupe ? 'groupe' : 'solo', nom: version.nom, durete: version.durete,
      seancePlanifieeId: seance.id, qualite: seance.qualite, marqueurs: marqueursVersionPlanifiee(version, fiches),
      ...commun,
    }
  }
  return {
    mode: choix.mode === 'groupe' ? 'groupe' : 'libre',
    nom: choix.nom?.trim().slice(0, NOM_MAX) || 'Séance libre',
    durete: effort >= EFFORT_SEANCE_DURE ? 'dure' : 'legere',
    ...commun,
  }
}
