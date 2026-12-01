import type { SeanceRealisee } from '../donnees/base.ts'
import { chargeSeance, lundiDe } from '../donnees/debrief.ts'
import type { DateISO, SeancePlanifiee } from '../donnees/modele.ts'
import { ajouterJours } from '../donnees/plan.ts'

// Fonctions pures de l'écran Progression : rien n'est stocké, tout se recalcule à l'affichage (R-8).

const nombre = new Intl.NumberFormat('fr-FR')

export interface ResumeSemaine {
  faites: number
  /** `null` sans plan en cours : on ne parle alors pas de séances prévues. */
  prevues: number | null
  charge: number
}

/**
 * La semaine en cours, du lundi au dimanche.
 * « Faites » compte toutes les séances réalisées (avec ou sans plan) ; « prévues » celles du cycle, sautées exclues.
 * Les séances supprimées ne comptent nulle part.
 */
export function resumeDeLaSemaine(
  seancesDuPlan: SeancePlanifiee[] | null, realisees: SeanceRealisee[], aujourdhui: DateISO,
): ResumeSemaine {
  const lundi = lundiDe(aujourdhui)
  const dimanche = ajouterJours(lundi, 6)
  const dansLaSemaine = (date: DateISO) => date >= lundi && date <= dimanche
  const faites = realisees.filter((r) => !r.supprimeLe && dansLaSemaine(r.date))
  const prevues = seancesDuPlan === null
    ? null
    : seancesDuPlan.filter((s) => !s.supprimeLe && !s.sauteeLe && dansLaSemaine(s.date)).length
  return { faites: faites.length, prevues, charge: faites.reduce((total, s) => total + chargeSeance(s), 0) }
}

/** « Cette semaine : 2 séances faites sur 4 prévues · charge 1 240 ». */
export function phraseResume(r: ResumeSemaine): string {
  const { faites, prevues, charge } = r
  // Avec un plan : « sur 4 prévues ». Sans plan, ou si tout est sauté : on ne dit que ce qui est fait.
  const avecPlan = prevues !== null && prevues > 0
  const seances = faites === 0 ? 'aucune séance' : faites === 1 ? '1 séance' : `${faites} séances`
  let phrase = `Cette semaine : ${seances}`
  if (avecPlan) phrase += `${faites > 1 ? ' faites' : ' faite'} sur ${prevues} prévue${prevues > 1 ? 's' : ''}`
  // Sans séance faite, la charge vaut 0 : inutile de le dire.
  if (faites > 0) phrase += ` · charge ${nombre.format(charge)}`
  return phrase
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
