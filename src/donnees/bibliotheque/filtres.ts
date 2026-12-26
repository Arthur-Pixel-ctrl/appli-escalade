// Filtres de la bibliothèque (écran O-06) : des fonctions pures, testées sans afficher l'écran.
// Ici rien ne décide d'une règle d'entraînement : les prérequis et les contre-indications viennent
// de `etatPrerequis` (passerelles.ts), qui s'appuie sur `manquesPrerequis` (verifSeanceProfil.ts).
import type { Contexte, Preuve, Protocole, Qualite } from './types.ts'
import type { ExercicePerso } from '../modele.ts'
import { ficheDepuisProtocole } from '../../regles/adaptateur.ts'
import { etatPrerequis, ficheDepuisExercicePerso } from '../../regles/passerelles.ts'
import { NOMS_QUALITES, NOMS_ZONES } from '../../regles/reglesParDefaut.ts'
import type { DouleurVerif, FicheVerif, ProfilVerif, ZoneDouleur } from '../../regles/types.ts'

export type Terrain = NonNullable<Contexte['terrain']>
export type PreuveAffichee = Preuve | 'Perso'
export type FiltrePrerequis = 'tous' | 'conviennent' | 'pas_encore'
export type FiltreDuree = 10 | 20 | 40 | 'plus' // « plus » = plus de 40 min
export type FiltreOrigine = 'toutes' | 'bibliotheque' | 'perso'
export type Tri = 'qualite' | 'duree' | 'nom'

export const QUALITES: Qualite[] = [
  'doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance', 'technique', 'mental', 'antagonistes', 'mobilite', 'echauffement',
]
export const TERRAINS: { valeur: Terrain; nom: string }[] = [
  { valeur: 'poutre', nom: 'Poutre' }, { valeur: 'pan', nom: 'Pan' }, { valeur: 'bloc', nom: 'Bloc' },
  { valeur: 'voie', nom: 'Voie' }, { valeur: 'barre', nom: 'Barre' }, { valeur: 'sol', nom: 'Sol' },
]
export const DUREES: { valeur: FiltreDuree; nom: string }[] = [
  { valeur: 10, nom: '10 min max' }, { valeur: 20, nom: '20 min max' }, { valeur: 40, nom: '40 min max' }, { valeur: 'plus', nom: 'Plus de 40 min' },
]

export interface Filtres {
  texte: string
  qualites: Qualite[]
  terrains: Terrain[]
  duree: FiltreDuree | null
  prerequis: FiltrePrerequis
  preuves: PreuveAffichee[]
  groupe: boolean // « Se prête au groupe »
  partenaire: boolean // « Partenaire nécessaire »
  origine: FiltreOrigine
  tri: Tri
}

export const FILTRES_VIDES: Filtres = {
  texte: '', qualites: [], terrains: [], duree: null, prerequis: 'tous', preuves: [], groupe: false, partenaire: false,
  origine: 'toutes', tri: 'qualite',
}

// ——— Les fiches affichées : un protocole de la bibliothèque ou un exercice personnel ———

export interface EntreeBibliotheque {
  id: string
  nom: string
  qualite: Qualite
  resume: string
  consigne: string
  dureeMin: number
  origine: 'bibliotheque' | 'perso'
  preuve: PreuveAffichee
  source: string // auteur et titre de la source, tels qu'ils sont écrits dans la fiche
  adresse?: string
  progression?: string
  aVerifier?: string
  terrain?: Terrain
  groupe: boolean
  partenaire: boolean
  /** Présent pour une fiche que ni le générateur ni l'assistant ne proposent : la raison, en clair. */
  aLaMain?: string
  /** La fiche vue par le moteur : sert aux prérequis et aux contre-indications. */
  fiche: FicheVerif
}

const RAISON_TEST_PAR_DEFAUT = 'Test de fin de phase : proposé seulement par « faire mes tests ».'

/** Pourquoi la fiche reste à la main, ou `undefined` si le générateur peut la proposer (même règle que `peutEtreGeneree`). */
function raisonALaMain(fiche: FicheVerif): string | undefined {
  if (fiche.exclureDeLaGeneration !== undefined) return fiche.exclureDeLaGeneration
  if (fiche.estTest) return RAISON_TEST_PAR_DEFAUT
  return undefined
}

function entreeDepuisProtocole(p: Protocole): EntreeBibliotheque {
  const fiche = ficheDepuisProtocole(p)
  const aLaMain = raisonALaMain(fiche)
  return {
    id: p.id, nom: p.nom, qualite: p.qualite, resume: p.resume, consigne: p.consigne, dureeMin: p.dureeMin,
    origine: 'bibliotheque', preuve: p.preuve, source: p.source.auteur, progression: p.progression,
    groupe: p.contexte?.groupe === 'adapte', partenaire: p.contexte?.partenaire === true, fiche,
    ...(p.source.adresse !== undefined ? { adresse: p.source.adresse } : {}),
    ...(p.aVerifier !== undefined ? { aVerifier: p.aVerifier } : {}),
    ...(p.contexte?.terrain !== undefined ? { terrain: p.contexte.terrain } : {}),
    ...(aLaMain !== undefined ? { aLaMain } : {}),
  }
}

function entreeDepuisExercicePerso(e: ExercicePerso): EntreeBibliotheque {
  return {
    id: e.id, nom: e.nom, qualite: e.qualite, resume: e.resume, consigne: e.consigne, dureeMin: e.dureeMin,
    origine: 'perso', preuve: 'Perso',
    // On n'attribue rien à un livre : la page citée par l'utilisateur reste dans sa fiche.
    source: 'Ton exercice personnel',
    groupe: e.contexte?.groupe === 'adapte', partenaire: e.contexte?.partenaire === true,
    fiche: ficheDepuisExercicePerso(e),
    ...(e.contexte?.terrain !== undefined ? { terrain: e.contexte.terrain } : {}),
  }
}

/** La bibliothèque puis les exercices personnels non supprimés. En cas d'identifiant commun, la bibliothèque l'emporte. */
export function entreesDepuis(protocoles: Protocole[], persos: ExercicePerso[]): EntreeBibliotheque[] {
  const ids = new Set(protocoles.map((p) => p.id))
  return [
    ...protocoles.map(entreeDepuisProtocole),
    ...persos.filter((e) => !e.supprimeLe && !ids.has(e.id)).map(entreeDepuisExercicePerso),
  ]
}

// ——— Prérequis et douleurs ———

export interface ContexteFiltre {
  profil: ProfilVerif
  douleurs: DouleurVerif[] // sans les douleurs supprimées
  aujourdhui: string
}

export interface EtatEntree { manques: string[]; contreIndications: ZoneDouleur[] }

export function etatDe(e: EntreeBibliotheque, c: ContexteFiltre): EtatEntree {
  return etatPrerequis(e.fiche, c.profil, c.douleurs, c.aujourdhui)
}

/** Une fiche te convient quand aucun prérequis ne manque et qu'aucune douleur déclarée ne la contre-indique. */
export function convient(e: EntreeBibliotheque, c: ContexteFiltre): boolean {
  const etat = etatDe(e, c)
  return etat.manques.length === 0 && etat.contreIndications.length === 0
}

/** Le signal d'arrêt compact d'une fiche : « Déconseillé : douleur déclarée (coude) ». */
export function texteContreIndication(zones: ZoneDouleur[]): string {
  return `Déconseillé : douleur déclarée (${zones.map((z) => NOMS_ZONES[z]).join(', ')})`
}

// ——— Filtrer et trier ———

/** Minuscules sans accents : « Échelle » et « echelle » se valent. */
export function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function correspondDuree(dureeMin: number, duree: FiltreDuree): boolean {
  return duree === 'plus' ? dureeMin > 40 : dureeMin <= duree
}

export function filtrer(entrees: EntreeBibliotheque[], f: Filtres, c: ContexteFiltre): EntreeBibliotheque[] {
  const mot = normaliser(f.texte)
  const gardees = entrees.filter((e) => {
    if (mot !== '' && !normaliser(`${e.nom} ${e.consigne} ${e.source}`).includes(mot)) return false
    if (f.qualites.length > 0 && !f.qualites.includes(e.qualite)) return false
    // Une fiche sans terrain précisé ne répond à aucun choix de terrain : on ne devine pas.
    if (f.terrains.length > 0 && (e.terrain === undefined || !f.terrains.includes(e.terrain))) return false
    if (f.duree !== null && !correspondDuree(e.dureeMin, f.duree)) return false
    if (f.preuves.length > 0 && !f.preuves.includes(e.preuve)) return false
    if (f.groupe && !e.groupe) return false
    if (f.partenaire && !e.partenaire) return false
    if (f.origine !== 'toutes' && e.origine !== f.origine) return false
    if (f.prerequis !== 'tous') {
      if (convient(e, c) !== (f.prerequis === 'conviennent')) return false
    }
    return true
  })
  return trier(gardees, f.tri)
}

/** Tri stable : à égalité on garde l'ordre de la bibliothèque. */
export function trier(entrees: EntreeBibliotheque[], tri: Tri): EntreeBibliotheque[] {
  const copie = [...entrees]
  if (tri === 'duree') return copie.sort((a, b) => a.dureeMin - b.dureeMin)
  if (tri === 'nom') return copie.sort((a, b) => normaliser(a.nom).localeCompare(normaliser(b.nom), 'fr'))
  return copie.sort((a, b) => QUALITES.indexOf(a.qualite) - QUALITES.indexOf(b.qualite))
}

/** « 12 exercices · 9 te conviennent » (annoncé à chaque changement). */
export function phraseCompteur(total: number, quiConviennent: number): string {
  const exercices = `${total} exercice${total > 1 ? 's' : ''}`
  if (total === 0) return '0 exercice'
  return `${exercices} · ${quiConviennent === 0 ? 'aucun ne te convient' : quiConviennent === 1 ? '1 te convient' : `${quiConviennent} te conviennent`}`
}

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const nomQualite = (q: Qualite) => majuscule(NOMS_QUALITES[q])
