import type { SeanceRealisee } from '../donnees/base.ts'
import { chargeSeance, lundiDe } from '../donnees/debrief.ts'
import type { DateISO } from '../donnees/modele.ts'
import { ajouterJours } from '../donnees/plan.ts'

// Fonctions pures de l'écran Progression : rien n'est stocké, tout se recalcule à l'affichage (R-8).

const nombre = new Intl.NumberFormat('fr-FR')

export interface ResumeSemaine {
  faites: number
  charge: number
  /** Semaines d'affilée avec au moins une séance (`semainesDAffilee`). */
  affilee: number
}

/**
 * La semaine en cours, du lundi au dimanche, avec ou sans plan (H13) : on compte ce qui a été fait, jamais un ratio
 * sur le prévu. « Faites » compte toutes les séances réalisées (du plan ou libres). Les supprimées ne comptent pas.
 */
export function resumeDeLaSemaine(realisees: SeanceRealisee[], aujourdhui: DateISO): ResumeSemaine {
  const lundi = lundiDe(aujourdhui)
  const dimanche = ajouterJours(lundi, 6)
  const faites = realisees.filter((r) => !r.supprimeLe && r.date >= lundi && r.date <= dimanche)
  return {
    faites: faites.length,
    charge: faites.reduce((total, s) => total + chargeSeance(s), 0),
    affilee: semainesDAffilee(realisees, aujourdhui),
  }
}

/**
 * Le nombre de semaines consécutives (lundi à dimanche) qui ont au moins une séance réalisée, avec ou sans plan.
 * On compte la semaine en cours si elle en a une, sinon on part de la semaine précédente : une semaine commencée
 * ne casse rien. Calculé, jamais stocké (R-8). Aucun écran ne dit qu'une série s'est arrêtée (H13).
 */
export function semainesDAffilee(realisees: SeanceRealisee[], aujourdhui: DateISO): number {
  const lundis = new Set(realisees.filter((r) => !r.supprimeLe && r.date <= aujourdhui).map((r) => lundiDe(r.date)))
  let lundi = lundiDe(aujourdhui)
  if (!lundis.has(lundi)) lundi = ajouterJours(lundi, -7)
  let n = 0
  while (lundis.has(lundi)) {
    n += 1
    lundi = ajouterJours(lundi, -7)
  }
  return n
}

/** « Cette semaine : 2 séances · charge 1 240 ». Sans séance, la charge vaut 0 : inutile de la dire. */
export function phraseResume(r: Pick<ResumeSemaine, 'faites' | 'charge'>): string {
  const { faites, charge } = r
  const seances = faites === 0 ? 'aucune séance' : faites === 1 ? '1 séance' : `${faites} séances`
  return faites > 0 ? `Cette semaine : ${seances} · charge ${nombre.format(charge)}` : `Cette semaine : ${seances}`
}

/** « 3 semaines d’affilée avec au moins une séance », à partir de 2 ; `null` en dessous (rien n'est dit). */
export function phraseRegularite(r: Pick<ResumeSemaine, 'affilee'>): string | null {
  return r.affilee >= 2 ? `${r.affilee} semaines d’affilée avec au moins une séance` : null
}

export interface GroupeSemaine { lundi: DateISO; charge: number; seances: SeanceRealisee[] }

/**
 * Les séances rangées par date de séance (puis par heure d'enregistrement), groupées par semaine.
 * Une séance du lundi renseignée le mercredi est donc rangée au lundi.
 */
export function groupesParSemaine(realisees: SeanceRealisee[]): GroupeSemaine[] {
  const triees = realisees
    .filter((s) => !s.supprimeLe)
    .sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
  const groupes = new Map<DateISO, GroupeSemaine>()
  for (const s of triees) {
    const lundi = lundiDe(s.date)
    const groupe = groupes.get(lundi) ?? { lundi, charge: 0, seances: [] }
    groupe.seances.push(s)
    groupe.charge += chargeSeance(s)
    groupes.set(lundi, groupe)
  }
  return [...groupes.values()]
}

/** « seul », « en groupe » ou « libre ». */
export function libelleMode(r: Pick<SeanceRealisee, 'mode'>): string {
  return r.mode === 'solo' ? 'seul' : r.mode === 'groupe' ? 'en groupe' : 'libre'
}
