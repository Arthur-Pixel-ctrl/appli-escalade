// L'espace ouvert est gardé dans l'adresse, pour qu'un rechargement revienne au même écran.
// Il vit dans la partie après « # » (#espace=Plan) et non dans « ? » : la page Exercices réécrit
// tout le « ? » à chaque filtre (elle y garde ses filtres) et effacerait l'espace.
import { ESPACES, type Espace } from './navigation.ts'

const CLE = 'espace'
// L'ancien onglet, encore écrit dans des adresses gardées.
const ANCIEN_ESPACE: Record<string, Espace> = { 'Aujourd’hui': 'Plan' }
const ANCIENNE_CLE = 'rubrique'

// Les anciennes adresses (avant le pivot « par usage ») : chaque rubrique retrouve son espace.
const ANCIENNES_RUBRIQUES: Record<string, Espace> = {
  // « Aujourd’hui » et le tableau de bord sont devenus la page Plan (refonte autour de la frise).
  'Tableau de bord': 'Plan',
  Plan: 'Plan',
  'Bibliothèque': 'Plan',
  Bilans: 'Progression',
  Profil: 'Profil',
}

/** L'espace écrit dans l'adresse (ou l'ancienne rubrique) ; `null` si rien de connu (on retombe sur Plan). */
export function espaceDepuisAdresse(hash: string): Espace | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const espace = ESPACES.find((e) => e.nom === params.get(CLE))
  if (espace) return espace.nom
  const retire = params.get(CLE)
  if (retire !== null && Object.hasOwn(ANCIEN_ESPACE, retire)) return ANCIEN_ESPACE[retire]!
  const ancienne = params.get(ANCIENNE_CLE)
  return ancienne !== null && Object.hasOwn(ANCIENNES_RUBRIQUES, ancienne) ? ANCIENNES_RUBRIQUES[ancienne]! : null
}

/** Le « # » à écrire pour cet espace, en gardant les autres paramètres du « # » (s'il y en a). */
export function hashAvecEspace(hash: string, espace: Espace): string {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  params.delete(ANCIENNE_CLE)
  params.set(CLE, espace)
  return `#${params.toString()}`
}
