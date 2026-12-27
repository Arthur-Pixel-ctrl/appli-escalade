import type { DateISO, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { ajouterJours, statutSeance } from '../donnees/plan.ts'
import type { Salle } from '../donnees/salles.ts'
import { effortPrevu } from '../regles/base.ts'
import { nomDuJour } from './plan/avertissementsPlan.ts'

// Ce que le débrief dit d'une séance (H49) : ce qui en ressort, l'effort comparé au prévu, un seul conseil, la suite.
// Fonctions pures : rien n'est stocké, tout se recalcule (R-8). Quand il n'y a rien à dire, rien ne s'affiche.

/** Avec moins de trois séances, « d'habitude » ne veut rien dire. */
const SEANCES_POUR_COMPARER = 3
/** « D'habitude » : les dernières séances seulement, sinon on battrait toujours sa moyenne en progressant. */
const SEANCES_COMPAREES = 6
const FAITS_MAX = 2
/** Un point d'écart sur dix, c'est du ressenti ; deux, c'est une autre séance que celle qui était prévue. */
const ECART_EFFORT = 2
/** À cinq essais, on change de méthode avant d'ajouter de la force (docs/theorie-entrainement.md, tactique en bloc). */
const ESSAIS_AVANT_DE_CHANGER = 5
/** Sous quatre blocs, « tout enchaîné » ne dit pas que la couleur est devenue facile. */
const BLOCS_POUR_MONTER = 4
/** Deux jours pleins entre deux séances dures : mardi, puis jeudi (A3-1). */
const JOURS_ENTRE_DURES = 2

type Bloc = SeanceRealisee['blocs'][number]

const enchaine = (b: Bloc) => b.resultat !== 'non_enchaine'
const combien = (s: SeanceRealisee, couleur: string) => s.blocs.filter((b) => b.couleur === couleur && enchaine(b)).length
const rang = (salle: Salle, couleur: string) => salle.couleurs.findIndex((c) => c.nom === couleur)
const plusRecente = (a: SeanceRealisee, b: SeanceRealisee) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe)

/** « 1 bloc rouge », « 3 blocs rouges ». Une couleur en deux mots (« Bleu clair ») ne s'accorde pas. */
function nBlocs(n: number, couleur: string): string {
  const pluriel = n > 1 && !/[sxz]$|\s/i.test(couleur) ? 's' : ''
  return `${n} ${n > 1 ? 'blocs' : 'bloc'} ${couleur.toLowerCase()}${pluriel}`
}

/** La couleur la plus dure essayée dans la séance. */
const plusDureEssayee = (s: SeanceRealisee, salle: Salle) => salle.couleurs.findLast((c) => s.blocs.some((b) => b.couleur === c.nom))?.nom

/**
 * Ce qui ressort des blocs, deux phrases au plus, les couleurs les plus dures d'abord : une première, un record, plus que d'habitude.
 * Jamais « moins que d'habitude » : une séance plus calme n'est pas un échec. On compare dans une même salle,
 * car le même violet n'est pas le même bloc ailleurs.
 */
export function faitsMarquants(s: SeanceRealisee, toutes: SeanceRealisee[], salle: Salle, salleHabituelleId: string | undefined): string[] {
  const avant = toutes
    .filter((x) => x.id !== s.id && !x.supprimeLe && x.blocs.length > 0 && (x.salleId ?? salleHabituelleId) === salle.id && plusRecente(s, x) < 0)
    .sort(plusRecente)
  if (avant.length === 0) return []
  const faits: string[] = []
  for (const { nom } of [...salle.couleurs].reverse()) {
    const n = combien(s, nom)
    if (n === 0) continue
    // Une première ne compte que si rien d'aussi dur n'avait été fait : un vert noté après des violets n'en est pas une.
    const dejaFait = (test: (b: Bloc) => boolean) => avant.some((x) => x.blocs.some((b) => rang(salle, b.couleur) >= rang(salle, nom) && test(b)))
    const flash = (b: Bloc) => b.resultat === 'flash'
    if (!dejaFait(enchaine)) faits.push(`Premier bloc ${nom.toLowerCase()} enchaîné à ${salle.nom}.`)
    else if (s.blocs.some((b) => b.couleur === nom && flash(b)) && !dejaFait(flash)) faits.push(`Premier bloc ${nom.toLowerCase()} flashé à ${salle.nom}.`)
    // Le reste ne se dit que de la couleur la plus dure de la séance : en dessous, c'est de l'échauffement.
    else if (nom === plusDureEssayee(s, salle) && avant.length >= SEANCES_POUR_COMPARER) {
      const recentes = avant.slice(0, SEANCES_COMPAREES)
      const habitude = recentes.reduce((total, x) => total + combien(x, nom), 0) / recentes.length
      if (n >= 2 && n > Math.max(...avant.map((x) => combien(x, nom)))) faits.push(`${nBlocs(n, nom)} enchaînés : ton record en une séance.`)
      else if (n >= habitude + 1) {
        faits.push(`${nBlocs(n, nom)} enchaîné${n > 1 ? 's' : ''}, contre ${Math.round(habitude) || 'aucun'} d’habitude.`)
      }
    }
  }
  return faits.slice(0, FAITS_MAX)
}

/** Les étapes en une phrase : seules celles qui n'ont pas été faites sont nommées. `null` : aucune étape. */
export function phraseEtapes({ etapes }: Pick<SeanceRealisee, 'etapes'>): string | null {
  if (etapes.length === 0) return null
  const pasFaites = etapes.filter((e) => e.statut !== 'faite').map((e) => e.titre)
  if (pasFaites.length === 0) return etapes.length === 1 ? 'Ton exercice est fait.' : `Tes ${etapes.length} exercices sont faits.`
  const faites = etapes.length - pasFaites.length
  return `${faites} exercice${faites > 1 ? 's' : ''} sur ${etapes.length}. Pas fait : ${pasFaites.join(', ')}.`
}

/** L'effort que demandait la version faite. Une séance libre n'avait rien de prévu. */
export function effortAttendu(s: SeanceRealisee, prevue: SeancePlanifiee | undefined): number | undefined {
  if (!prevue) return undefined
  return effortPrevu((s.mode === 'groupe' && prevue.groupe) || prevue.solo)
}

export function comparerEffort(effort: number, attendu: number): string {
  if (effort >= attendu + ECART_EFFORT) return 'Plus dure que prévu'
  if (effort <= attendu - ECART_EFFORT) return 'Plus facile que prévu'
  return 'Comme prévu'
}

/**
 * Un seul conseil, le plus utile : la récupération d'abord, puis l'effort, puis les blocs. `null` : rien de particulier.
 * Après une douleur, aucun : les mises en garde passent avant tout ce qui pousserait à grimper plus.
 */
export function conseilPourLaSuite(s: SeanceRealisee, attendu: number | undefined, salle: Salle): string | null {
  if (s.douleur) return null
  if (s.peau === 1) return 'Laisse ta peau cicatriser avant de regrimper dur.'
  if (attendu !== undefined && s.effortPercu >= attendu + ECART_EFFORT) {
    return s.durete === 'legere'
      ? 'Elle devait rester légère. La prochaine fois, garde de la marge : une séance facile se finit avec l’envie de continuer.'
      : 'Si la fatigue est encore là, garde la prochaine séance légère.'
  }
  const rates = s.blocs.filter((b) => !enchaine(b)).sort((a, b) => rang(salle, b.couleur) - rang(salle, a.couleur))
  const resistant = rates.find((b) => b.essais >= ESSAIS_AVANT_DE_CHANGER)
  if (resistant) {
    return `Ton bloc ${resistant.couleur.toLowerCase()} a résisté à ${resistant.essais} essais. La prochaine fois, change de méthode avant de forcer, et repose-toi 3 à 5 minutes entre deux essais.`
  }
  const plusDure = plusDureEssayee(s, salle)
  // Seulement la couleur la plus dure : un bloc facile raté n'est pas un projet.
  if (rates.some((b) => b.couleur === plusDure)) {
    return `Retente ton bloc ${plusDure!.toLowerCase()} juste après l’échauffement, avant que la fatigue arrive.`
  }
  const auDessus = plusDure === undefined ? undefined : salle.couleurs[rang(salle, plusDure) + 1]
  if (auDessus && s.durete === 'dure' && s.blocs.length >= BLOCS_POUR_MONTER && rates.length === 0) {
    return `Tu as tout enchaîné : essaie un bloc ${auDessus.nom.toLowerCase()} la prochaine fois.`
  }
  return null
}

/** Une séance de moins de deux jours : au-delà, la suite est derrière elle. */
export const estRecente = (s: Pick<SeanceRealisee, 'date'>, aujourdhui: DateISO) => aujourdhui < ajouterJours(s.date, JOURS_ENTRE_DURES)

export interface Suite {
  prochaine?: SeancePlanifiee
  /** Le repos à prendre d'ici là, seulement s'il change quelque chose. */
  repos?: string
  /** Le repas d'après une séance dure ne se dit que le jour même. */
  repas: boolean
}

/**
 * Ce qui vient après, tant que la séance est récente et la dernière faite. Le repos se compte en jours depuis la séance,
 * même si elle a été renseignée plus tard.
 */
export function suiteDeLaSeance(s: SeanceRealisee, toutes: SeanceRealisee[], planifiees: SeancePlanifiee[], aujourdhui: DateISO): Suite | null {
  if (!estRecente(s, aujourdhui) || toutes.some((x) => x.id !== s.id && !x.supprimeLe && x.date > s.date)) return null
  const prochaine = [...planifiees]
    .sort((a, b) => a.date.localeCompare(b.date))
    .find((p) => ['aujourdhui', 'a_venir'].includes(statutSeance(p, toutes, aujourdhui, planifiees)))
  const reprise = ajouterJours(s.date, JOURS_ENTRE_DURES)
  const dure = s.durete === 'dure'
  let repos: string | undefined
  if (dure && !prochaine) repos = `Prochaine séance dure à partir de ${nomDuJour(reprise)}.`
  else if (dure && prochaine?.solo.durete === 'dure' && prochaine.date < reprise) {
    repos = `C’est tôt après une séance dure : fais-la légère, ou attends ${nomDuJour(reprise)}.`
  }
  const repas = dure && s.date === aujourdhui
  if (!prochaine && !repos) return null
  return { ...(prochaine ? { prochaine } : {}), ...(repos ? { repos } : {}), repas }
}

// ——— « À retenir » : un mot à soi-même, relu avant la prochaine séance ———

export const LONGUEUR_A_RETENIR = 140
/** Au-delà de deux mois, le mot ne parle plus de ce qu'on va faire. */
const JOURS_DU_RAPPEL = 60

/** Le mot à relire avant une séance : le dernier noté pour ce type de séance, sinon celui de la toute dernière séance. */
export function motARelire(toutes: SeanceRealisee[], qualite: SeancePlanifiee['qualite'] | undefined, aujourdhui: DateISO): string | undefined {
  const recentes = toutes
    .filter((x) => !x.supprimeLe && x.date <= aujourdhui && x.date >= ajouterJours(aujourdhui, -JOURS_DU_RAPPEL))
    .sort(plusRecente)
  return recentes.find((x) => x.aRetenir && x.qualite === qualite)?.aRetenir ?? recentes[0]?.aRetenir
}
