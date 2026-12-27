// Le graphique « Tes blocs » : combien de blocs de chaque couleur, semaine après semaine (ou mois après mois).
// Fonctions pures : rien n'est stocké, tout se calcule depuis les séances faites (R-8).
import { lundiDe } from '../../donnees/debrief.ts'
import type { DateISO, SeanceRealisee } from '../../donnees/modele.ts'
import { ajouterJours } from '../../donnees/plan.ts'
import type { Salle } from '../../donnees/salles.ts'
import { en1er } from '../plan/Plan.outils.ts'

export type Pas = 'semaine' | 'mois'

/** Une période : une semaine (son lundi) ou un mois (son 1er). */
export interface Periode {
  du: DateISO
  /** Le mois à écrire au-dessus : sur la première période, puis à chaque changement. */
  mois?: string
}

/**
 * Ce qu'on sait d'une couleur sur une période. `non_note` : des blocs ont été notés, mais pas de cette couleur, bien plus
 * facile que le niveau du moment. À ce stade on ne note plus son échauffement : ce n'est pas un zéro.
 */
export interface CaseBlocs { enchaines: number; pasEncore: number; nonNote: boolean }
export interface LigneBlocs { couleur: string; hex?: string; cases: CaseBlocs[] }
export interface GraphiqueBlocs {
  periodes: Periode[]
  lignes: LigneBlocs[] // de la couleur la plus dure, en haut, à la plus facile
  max: number // le plus grand nombre de blocs d'une case : la même échelle pour toutes les couleurs
  /** La couleur la plus dure enchaînée, et le jour de la première fois. */
  plusDure?: { couleur: string; le: DateISO }
}

/** Au-delà de deux ans, le graphique serait trop long à parcourir. */
const PERIODES_MAX: Record<Pas, number> = { semaine: 104, mois: 36 }
/** À partir de trois blocs enchaînés, une couleur compte dans le niveau : un coup de chance ne suffit pas. */
const ENCHAINES_POUR_LE_NIVEAU = 3
/** Deux couleurs sous le niveau, c'est l'échauffement : à partir du violet, le vert et le jaune. */
const ECART_ECHAUFFEMENT = 2

// Les noms de périodes et de jours, tels qu'on les lit.
const nomMois = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const nomMoisLong = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })
const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const enDate = (jour: DateISO) => new Date(`${jour}T12:00:00`)

export const debutDePeriode = (date: DateISO, pas: Pas): DateISO => (pas === 'semaine' ? lundiDe(date) : `${date.slice(0, 7)}-01`)
const suivante = (du: DateISO, pas: Pas): DateISO => (pas === 'semaine' ? ajouterJours(du, 7) : debutDePeriode(ajouterJours(du, 31), 'mois'))

/** « Semaine du 5 octobre » ou « octobre 2026 ». */
export const nomDePeriode = (du: DateISO, pas: Pas): string =>
  (pas === 'semaine' ? `Semaine du ${jourEnMots(du)}` : nomMoisLong.format(enDate(du)))

/** « 29 septembre », « 1er octobre ». */
export const jourEnMots = (jour: DateISO): string => en1er(jourMois.format(enDate(jour)))

/** La salle d'une séance : la sienne, sinon la salle habituelle. */
const salleDe = (s: SeanceRealisee, habituelle: string) => s.salleId ?? habituelle

/** Les salles où des blocs ont été notés. Le même violet n'a pas la même difficulté partout : on ne les additionne jamais. */
export function sallesAvecBlocs(realisees: SeanceRealisee[], habituelle: string): string[] {
  const ids = realisees.filter((s) => !s.supprimeLe && s.blocs.length > 0).map((s) => salleDe(s, habituelle))
  return [...new Set(ids)].sort((a, b) => Number(b === habituelle) - Number(a === habituelle) || a.localeCompare(b))
}

export function graphiqueDesBlocs(
  realisees: SeanceRealisee[], salle: Salle, habituelle: string, pas: Pas, aujourdhui: DateISO,
): GraphiqueBlocs {
  const seances = realisees
    .filter((s) => !s.supprimeLe && s.blocs.length > 0 && s.date <= aujourdhui && salleDe(s, habituelle) === salle.id)
    .sort((a, b) => a.date.localeCompare(b.date))
  if (seances.length === 0) return { periodes: [], lignes: [], max: 0 }

  const debuts: DateISO[] = []
  for (let du = debutDePeriode(seances[0].date, pas); du <= aujourdhui; du = suivante(du, pas)) debuts.push(du)
  const montres = debuts.slice(-PERIODES_MAX[pas])
  const periodes = montres.map((du, i): Periode => {
    // Le mois du dernier jour de la semaine : si le 1er tombe dedans, c'est le nouveau mois, comme sur la frise.
    const mois = (d: DateISO) => (pas === 'semaine' ? ajouterJours(d, 6) : d).slice(0, 7)
    return i === 0 || mois(du) !== mois(montres[i - 1]) ? { du, mois: nomMois.format(enDate(`${mois(du)}-01`)) } : { du }
  })

  // Un premier mois trop court : son nom marcherait sur le suivant.
  if (periodes[0].mois && pas === 'semaine' && periodes[1]?.mois) delete periodes[0].mois

  // Les couleurs de la salle, puis celles qu'elle n'a pas (une salle modifiée depuis) : on ne perd aucun bloc.
  const couleurs: { nom: string; hex?: string }[] = [...salle.couleurs]
  for (const { couleur } of seances.flatMap((s) => s.blocs)) if (!couleurs.some((c) => c.nom === couleur)) couleurs.push({ nom: couleur })

  const enchainesAvant = couleurs.map(() => 0) // depuis le début, pour connaître le niveau à chaque période
  const lignes: LigneBlocs[] = couleurs.map((c) => ({ couleur: c.nom, ...(c.hex ? { hex: c.hex } : {}), cases: [] }))
  for (const du of debuts) {
    const blocs = seances.filter((s) => debutDePeriode(s.date, pas) === du).flatMap((s) => s.blocs)
    const cases = couleurs.map(({ nom }, i): CaseBlocs => {
      const siens = blocs.filter((b) => b.couleur === nom)
      const enchaines = siens.filter((b) => b.resultat !== 'non_enchaine').length
      enchainesAvant[i] += enchaines
      return { enchaines, pasEncore: siens.length - enchaines, nonNote: false }
    })
    const niveau = enchainesAvant.slice(0, salle.couleurs.length).findLastIndex((n) => n >= ENCHAINES_POUR_LE_NIVEAU)
    if (!montres.includes(du)) continue
    cases.forEach((c, i) => {
      const rien = c.enchaines + c.pasEncore === 0
      lignes[i].cases.push({ ...c, nonNote: rien && blocs.length > 0 && i <= niveau - ECART_ECHAUFFEMENT })
    })
  }

  const premiers = seances.flatMap((s) => s.blocs.filter((b) => b.resultat !== 'non_enchaine').map((b) => ({ couleur: b.couleur, le: s.date })))
  const rang = (nom: string) => salle.couleurs.findIndex((c) => c.nom === nom)
  const rangMax = Math.max(-1, ...premiers.map((p) => rang(p.couleur)))
  const plusDure = premiers.find((p) => rangMax >= 0 && rang(p.couleur) === rangMax)
  const utiles = lignes.filter((l) => l.cases.some((c) => c.enchaines + c.pasEncore > 0))
  return {
    periodes,
    lignes: utiles.reverse(),
    max: Math.max(...utiles.flatMap((l) => l.cases.map((c) => c.enchaines + c.pasEncore))),
    ...(plusDure ? { plusDure } : {}),
  }
}

/** À côté du nom de la couleur, en court : « 5 sur 7 », « pas noté » ou « aucun ». */
export const nombresCase = ({ enchaines, pasEncore, nonNote }: CaseBlocs): string =>
  (nonNote ? 'pas noté' : enchaines + pasEncore === 0 ? 'aucun' : `${enchaines} sur ${enchaines + pasEncore}`)

/** « 5 enchaînés sur 7 », « 3 enchaînés », « 2 essayés », « pas noté » ou « aucun ». */
export function phraseCase({ enchaines, pasEncore, nonNote }: CaseBlocs): string {
  if (nonNote) return 'pas noté'
  if (enchaines + pasEncore === 0) return 'aucun'
  if (enchaines === 0) return `${pasEncore} ${pasEncore > 1 ? 'essayés' : 'essayé'}`
  const mot = `${enchaines} ${enchaines > 1 ? 'enchaînés' : 'enchaîné'}`
  return pasEncore > 0 ? `${mot} sur ${enchaines + pasEncore}` : mot
}

/** Ce qu'un lecteur d'écran dit d'une période : toutes les couleurs, de la plus dure à la plus facile. */
export function libellePeriode(g: GraphiqueBlocs, index: number, pas: Pas): string {
  const dites = g.lignes.filter((l) => l.cases[index].enchaines + l.cases[index].pasEncore > 0)
  const texte = dites.map((l) => `${l.couleur.toLowerCase()} : ${phraseCase(l.cases[index])}`).join(', ')
  return `${nomDePeriode(g.periodes[index].du, pas)}, ${texte || 'aucun bloc noté'}`
}
