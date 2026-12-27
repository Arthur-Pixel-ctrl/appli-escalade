// Générateur de plan : propose un cycle de 12 semaines (3 phases de 4 semaines) pioché dans la banque d'exercices,
// puis le fait vérifier par le moteur. Fonction pure : rien n'est lu ni écrit en base, pas d'horloge
// (dates et identifiants arrivent en entrée). Le cycle reste toujours en brouillon : l'écran (D-25) enregistre.
// Spécification : docs/specs/niveaux-de-detail.md § 2.3 à § 2.5 ; docs/backlog-v2.md, G-03.
import type {
  AccentPhase, Cycle, DateISO, PhilosophieCycle, DouleurDeclaree, ExercicePerso, Horodatage, NiveauDetail, PhaseCycle, Profil,
  Reglages, SemainePlan, SeancePlanifiee,
} from '../donnees/modele.ts'
import { poutreEffective, type JourSemaine } from '../donnees/profil.ts'
import { ORDRE_JOURS, bornerSeances, joursProposes, trierJours } from '../donnees/joursSeance.ts'
import { DERNIERE_SEANCE_VOIE, SECOURS, semaineType, type ChoixSeance } from '../donnees/semainesTypes.ts'
import { marqueursSeanceType, seanceTypeParId, type SeanceType } from '../donnees/seancesTypes.ts'
import { allegerSeance } from './allegement.ts'
import { ajouterJours, lundiDe, zonesDouloureuses } from './base.ts'
import { seancesTypesDisponibles, trierFiches } from './banque.ts'
// verifierPlan est défini dans index.ts, qui réexporte aussi ce fichier : cet import circulaire est sans risque,
// car verifierPlan n'est appelée qu'à l'exécution de genererCycle, jamais au chargement des modules.
import { verifierPlan } from './index.ts'
import { contexteVerif, planVersVerif, seanceDepuisType } from './passerelles.ts'
import { RESISTANCE_VOIE_PAR_SEMAINE } from './reglesParDefaut.ts'
import type { Avertissement } from './types.ts'

export interface EntreesGenerateur {
  profil: Profil
  douleurs: DouleurDeclaree[]
  exercicesPerso: ExercicePerso[]
  reglages?: Pick<Reglages, 'reglesSecurite'>
  debut: DateISO // un lundi ; sinon le lundi suivant (et le plan le dit)
  nom: string
  seancesParSemaine: number // 2 à 5
  // (H36) Les jours choisis dans « Nouveau cycle », 2 à 5 : une séance chacun. Absents : ceux du profil décident.
  jours?: JourSemaine[]
  accents: [AccentPhase, AccentPhase, AccentPhase]
  philosophie?: PhilosophieCycle // absente = accent tournant, comme avant PHI-03
  niveauDetail: NiveauDetail
  aujourdhui: DateISO
  maintenant: Horodatage
  nouvelId: () => string
}

export interface PlanGenere {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  avertissements: Avertissement[] // tous ceux du moteur, jamais filtrés
  manques: string[] // ce que le générateur n'a pas pu faire, en phrases courtes
}

/** La technique que le linéaire glisse au début des séances qui n'en ont pas (A1b-4) : 10 min, sans prérequis ni contre-indication. */
const TECHNIQUE_DU_FILET = 'technique-un-seul-contact'

/** Les jours de la semaine pour n séances (§ 2.4, point 2). Moins de jours que de séances : autant que de jours. */
function choisirJours(disponibles: JourSemaine[], n: 2 | 3 | 4 | 5, manques: string[]): JourSemaine[] {
  const jours = joursProposes(disponibles, n)
  if (jours.length < n) {
    manques.push(`Tu as ${jours.length} jour${jours.length > 1 ? 's' : ''} disponible${jours.length > 1 ? 's' : ''} pour ${n} séances : le plan en compte ${jours.length}.`)
  }
  return jours
}

interface Choisie { st: SeanceType; variante?: string }

/** Toutes les façons de ranger une liste ; la première est l'ordre de départ. */
function ordresPossibles<T>(liste: T[]): T[][] {
  if (liste.length <= 1) return [liste]
  return liste.flatMap((x, i) => ordresPossibles([...liste.slice(0, i), ...liste.slice(i + 1)]).map((reste) => [x, ...reste]))
}

/**
 * (H36) Range les séances d'une semaine sur ses jours pour que deux séances exigeantes ne tombent pas deux jours de suite
 * (48 h, W-01). Les jours sont libres, donc l'ordre des semaines types ne suffit plus à le garantir ; on ne le change
 * que s'il le faut. `veille` : la dernière séance de la phase d'avant, qui peut tomber un dimanche.
 */
function espacerSeances(seances: (Choisie | null)[], jours: JourSemaine[], veille: Choisie | null): (Choisie | null)[] {
  const rangs = jours.map((j) => ORDRE_JOURS.indexOf(j))
  // Deux efforts maximaux de suite pèsent bien plus que deux séances dures.
  const cout = (a: Choisie | null, b: Choisie | null): number => {
    if (a === null || b === null) return 0
    if (estMaximale(a) && estMaximale(b)) return 100
    return a.st.durete === 'dure' && b.st.durete === 'dure' ? 1 : 0
  }
  const total = (ordre: (Choisie | null)[]): number => {
    let somme = 0
    for (let i = 1; i < ordre.length; i++) if (rangs[i] - rangs[i - 1] === 1) somme += cout(ordre[i - 1], ordre[i])
    // Dimanche puis lundi : la même semaine se répète, et la phase d'avant finit juste avant.
    if (rangs[0] === 0 && rangs[rangs.length - 1] === 6) somme += cout(ordre[ordre.length - 1], ordre[0]) + cout(veille, ordre[0])
    return somme
  }
  return ordresPossibles(seances).reduce((mieux, essai) => (total(essai) < total(mieux) ? essai : mieux))
}

/** Ce qu'une séance déjà choisie compte dans les plafonds de sa semaine. */
interface Comptes { fiches: Set<string>; resistanceVoie: boolean }

/** Les fiches d'une séance (solo et mini-bloc du groupe, variante comprise) : chacune compte une fois par séance. */
function fichesDeLaSeance(st: SeanceType, variante?: string): Set<string> {
  const v = variante === undefined ? undefined : st.variantes[variante]
  const miniBloc = v?.miniBloc ?? st.groupe?.miniBloc
  return new Set([...(v?.solo ?? st.solo), ...(miniBloc?.etapes ?? [])].map((e) => e.ficheId))
}

function comptesDe(c: Choisie): Comptes {
  const marqueurs = [...marqueursSeanceType(c.st, 'solo', c.variante), ...marqueursSeanceType(c.st, 'groupe', c.variante)]
  return { fiches: fichesDeLaSeance(c.st, c.variante), resistanceVoie: marqueurs.includes('resistance_voie') }
}

/** Une séance qui contient un effort maximal, seule ou en groupe : le générateur ne sait pas laquelle sera faite. */
function estMaximale(c: Choisie): boolean {
  return (['solo', 'groupe'] as const).some((v) => marqueursSeanceType(c.st, v, c.variante).includes('maximale'))
}

export function genererCycle(e: EntreesGenerateur): PlanGenere {
  const manques: string[] = []

  // ——— Contexte du moteur et banque ———
  const ctx = contexteVerif({
    profil: e.profil, reglages: e.reglages, exercicesPerso: e.exercicesPerso, douleurs: e.douleurs,
    formes: [], objectifs: [], aujourdhui: e.aujourdhui, maintenant: e.maintenant,
  })
  const zones = zonesDouloureuses(ctx, e.aujourdhui)
  const { disponibles: fichesDisponibles } = trierFiches(Object.values(ctx.fiches), ctx.profil, zones)
  const disponibles = seancesTypesDisponibles(fichesDisponibles)
  const maxResistanceVoie = RESISTANCE_VOIE_PAR_SEMAINE[ctx.profil.disciplinePrincipale]

  // ——— Début, nombre de séances, jours ———
  let debut = e.debut
  if (lundiDe(debut) !== debut) {
    debut = ajouterJours(lundiDe(debut), 7) // un cycle commence toujours un lundi
    manques.push(`Le cycle commence un lundi : début décalé au ${debut}.`)
  }
  const choisis = trierJours(e.jours ?? [])
  const demandees = choisis.length > 0 ? choisis.length : e.seancesParSemaine
  const n = bornerSeances(demandees)
  if (n !== demandees) manques.push(`Le plan propose de 2 à 5 séances par semaine : ${n} retenues.`)
  const jours = choisirJours(choisis.length > 0 ? choisis : e.profil.joursDisponibles, n, manques)
  const aVoie = ctx.profil.disciplinePrincipale === 'voie' && ctx.profil.lieux.includes('salle_voie')
  // (H11) Sans poutre choisie, aucune séance ni étape de poutre : la semaine type remplace la poutre par du bloc à réglettes.
  const poutre = poutreEffective(e.profil)
  const lineaire = e.philosophie === 'lineaire'
  const contientPoutre = (st: SeanceType, variante?: string): boolean =>
    [...fichesDeLaSeance(st, variante)].some((id) => ctx.fiches[id]?.marqueurs?.includes('poutre') === true)

  // ——— Une semaine type par phase (semaines 1 à 3 identiques) ———
  let veille: Choisie | null = null
  const semainesParPhase: (Choisie | null)[][] = e.accents.map((accent) => {
    // Moins de jours que de séances : on prend la semaine type de ce nombre de jours (au moins 2 cases, on garde les premières).
    const cases = semaineType(accent, Math.max(2, jours.length) as 2 | 3 | 4 | 5, { poutre, discipline: ctx.profil.disciplinePrincipale, debutant: ctx.profil.anneesPratique < 1, philosophie: e.philosophie }).slice(0, jours.length)
    const choisies: (Choisie | null)[] = []
    const comptes: Comptes[] = []

    // Cette séance respecte-t-elle les plafonds de la semaine avec celles déjà choisies ?
    const respectePlafonds = (c: Choisie): boolean => {
      const nouvelle = comptesDe(c)
      for (const id of nouvelle.fiches) {
        const max = ctx.fiches[id]?.maxParSemaine
        if (max !== undefined && comptes.filter((x) => x.fiches.has(id)).length + 1 > max) return false
      }
      return !(nouvelle.resistanceVoie && comptes.filter((x) => x.resistanceVoie).length + 1 > maxResistanceVoie)
    }

    cases.forEach((cas, i) => {
      const role = seanceTypeParId(cas[0].seanceTypeId)?.role ?? 'C' // le rôle est celui de la case, pas du remplaçant
      let candidats: ChoixSeance[] = cas
      // Grimpeur de voie : la dernière séance de la semaine est la lecture voie si elle est disponible,
      // sauf si c'est la séance de doigts : elle garde les doigts entretenus (A.3.2).
      if (aVoie && i === cases.length - 1 && !cas.some((c) => c.seanceTypeId.startsWith('ST-DOI'))) candidats = [DERNIERE_SEANCE_VOIE, ...cas]
      candidats = [...candidats, ...SECOURS[role].map((seanceTypeId) => ({ seanceTypeId }))]

      for (const cand of candidats) {
        const dispo = disponibles.find((d) => d.seanceType.id === cand.seanceTypeId)
        if (!dispo) continue
        // Variante lestée de ST-DOI-02 quand elle est disponible (poutre régulière), sauf si la case demande « entretien ».
        const variantes: (string | undefined)[] =
          cand.variante !== undefined ? [cand.variante]
            : cand.seanceTypeId === 'ST-DOI-02' && dispo.variantes.includes('lestee') ? ['lestee', undefined]
              : [undefined]
        for (const variante of variantes) {
          if (variante !== undefined && !dispo.variantes.includes(variante)) continue
          const choix: Choisie = { st: dispo.seanceType, ...(variante !== undefined ? { variante } : {}) }
          if (!poutre && contientPoutre(choix.st, variante)) continue // garde-fou : jamais de poutre sans poutre choisie
          if (!respectePlafonds(choix)) continue
          choisies.push(choix)
          comptes.push(comptesDe(choix))
          return
        }
      }
      choisies.push(null)
    })
    const placees = espacerSeances(choisies, jours, veille)
    placees.forEach((c, i) => {
      if (c === null) manques.push(`Pas de séance possible le ${jours[i]} avec ton profil ou tes douleurs : repos.`)
    })
    veille = placees[placees.length - 1]
    return placees
  })

  // ——— Documents ———
  const reductionPct = ctx.regles.dechargeReductionPct
  const allegee = ctx.regles.dechargeActive
  const nbParSemaine = jours.length

  const cycle: Cycle = {
    id: e.nouvelId(), versionFormat: 1, creeLe: e.maintenant, modifieLe: e.maintenant,
    nom: e.nom, debut, nbSemaines: 12, seancesParSemaine: nbParSemaine, etat: 'brouillon',
    niveauDetail: e.niveauDetail, avertissementsGardes: [],
    ...(e.philosophie !== undefined ? { philosophie: e.philosophie } : {}),
  }
  const phases: PhaseCycle[] = e.accents.map((accent, k) => {
    const semaines: SemainePlan[] = [
      { numero: 1, type: 'charge' }, { numero: 2, type: 'charge' }, { numero: 3, type: 'charge' },
      allegee ? { numero: 4, type: 'allegee', reductionPct } : { numero: 4, type: 'charge' },
    ]
    return {
      id: e.nouvelId(), versionFormat: 1, creeLe: e.maintenant, modifieLe: e.maintenant,
      cycleId: cycle.id, ordre: (k + 1) as 1 | 2 | 3, accent, semaines,
    }
  })

  const seances: SeancePlanifiee[] = []
  phases.forEach((phase, k) => {
    for (const semaine of [1, 2, 3, 4] as const) {
      semainesParPhase[k].forEach((choix, i) => {
        if (choix === null) return
        const date = ajouterJours(debut, k * 28 + (semaine - 1) * 7 + ORDRE_JOURS.indexOf(jours[i]))
        const seance = seanceDepuisType(choix.st, choix.variante, {
          id: e.nouvelId(), cycleId: cycle.id, phaseId: phase.id, semaine, date, maintenant: e.maintenant,
          // Filet du linéaire : de la technique à chaque séance de grimpe ; la séance hors grimpe n'en a pas.
          ...(lineaire && choix.st.role !== 'H' && ctx.fiches[TECHNIQUE_DU_FILET] !== undefined ? { techniqueEnTete: TECHNIQUE_DU_FILET } : {}),
        })
        seances.push(semaine === 4 && allegee ? allegerSeance(seance, reductionPct, 'allegee', ctx.fiches) : seance)
      })
    }
  })

  // ——— Vérification : tous les avertissements sont rendus, aucun n'est masqué ———
  const avertissements = verifierPlan(
    planVersVerif({ cycle, phases, seances, realisees: [], objectifs: [], origine: 'utilisateur', fiches: ctx.fiches }),
    ctx,
  )
  return { cycle, phases, seances, avertissements, manques: [...new Set(manques)] }
}
