// Les exercices tels que l'écran les montre (O-06) : des fonctions pures, testées sans l'afficher. Les filtres sont ceux de la
// carte (`src/ecrans/exercices/carte.outils.ts`).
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

export const QUALITES: Qualite[] = [
  'doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance', 'technique', 'mental', 'antagonistes', 'mobilite', 'echauffement',
]
export const TERRAINS: { valeur: Terrain; nom: string }[] = [
  { valeur: 'poutre', nom: 'Poutre' }, { valeur: 'pan', nom: 'Pan' }, { valeur: 'bloc', nom: 'Bloc' },
  { valeur: 'voie', nom: 'Voie' }, { valeur: 'barre', nom: 'Barre' }, { valeur: 'sol', nom: 'Sol' },
]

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

/** Le signal d'arrêt compact d'une fiche : « Déconseillé : douleur déclarée (coude) ». */
export function texteContreIndication(zones: ZoneDouleur[]): string {
  return `Déconseillé : douleur déclarée (${zones.map((z) => NOMS_ZONES[z]).join(', ')})`
}

/** Minuscules sans accents : « Échelle » et « echelle » se valent. */
export function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const nomQualite = (q: Qualite) => majuscule(NOMS_QUALITES[q])
