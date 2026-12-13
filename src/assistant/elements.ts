// Découper une réponse de l’entraîneur en éléments que l’utilisateur garde, modifie ou rejette un par un (O-10).
// Un élément = une phase, une semaine, une séance ou une opération, avec sa phrase de résumé et tout ce qu’il faut
// pour l’appliquer plus tard (`appliquer.ts`). Fonctions pures : rien n’est lu ni écrit.
// Spécification : docs/specs/entrainement/assistant-ia.md (D.4, D.5, D.9) ; backlog C-07.
import type { AccentPhase } from '../donnees/modele.ts'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import { seanceTypeParId } from '../donnees/seancesTypes.ts'
import { ajouterJours } from '../regles/base.ts'
import type { PlanVerif } from '../regles/types.ts'
import type {
  BrouillonAjustement, BrouillonBloc, BrouillonCycle, BrouillonSemaine, JourSemaine, Operation, ReponseAssistant,
  SeanceBrouillon, SourceCitee, TypeSemaine,
} from './format.ts'

export type TypeElement = 'ajouter' | 'retirer' | 'deplacer' | 'remplacer' | 'regler' | 'phase' | 'semaine'
/** Le choix de l’utilisateur : l’élément reste « en attente » tant qu’il n’a rien décidé. */
export type StatutElement = 'en_attente' | 'garde' | 'rejete'

/** Ce que l’élément vise dans le plan : une séance, une semaine (son lundi) ou une phase (son ordre). */
export interface CibleElement {
  seanceId?: string
  lundi?: string
  ordrePhase?: 1 | 2 | 3
}

/** Ce qu’il faut pour appliquer l’élément ; l’écran n’a pas à le lire. */
export type DonneesElement =
  | {
      genre: 'phase'
      cycleId: string
      phaseId: string
      bloc: BrouillonBloc
      debut: string
      seancesParSemaine: number
      nbSemaines: number
      mode: 'accent_tournant' | 'objectif_date'
      objectif?: { libelle: string; date: string }
      nomCycle: string
      explication: string
      sources: SourceCitee[]
    }
  | {
      genre: 'semaine'
      lundi: string
      numero: 1 | 2 | 3 | 4
      type: 'charge' | 'decharge' | 'affutage'
      reductionPct?: number
      seances: { id: string; brouillon: SeanceBrouillon }[]
    }
  | { genre: 'seance'; id: string; lundi: string; type: TypeSemaine; reductionPct?: number; brouillon: SeanceBrouillon }
  | { genre: 'operation'; operation: Operation }

export interface ElementReponse {
  id: string
  type: TypeElement
  /** Une phrase en français : « Déplacer « Puissance au pan » de vendredi à samedi ». */
  resume: string
  /** La raison donnée par l’assistant (opérations seulement). */
  raison?: string
  /** Numéros (à partir de 1) des sources de la réponse. La réponse ne rattache pas une source à un élément : toutes sont listées. */
  sources: number[]
  cible: CibleElement
  statut: StatutElement
  /** Ids des séances du plan que l’élément crée ou touche : sert à lui rattacher les avertissements du moteur. */
  seanceIds: string[]
  donnees: DonneesElement
}

const JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

const ACCENTS: Record<AccentPhase, string> = {
  doigts: 'doigts', traction_gainage: 'traction et gainage', puissance: 'puissance',
  resistance: 'résistance', endurance: 'endurance', technique: 'technique',
}

const UNE_SEMAINE: Record<TypeSemaine, string> = {
  charge: 'de charge', decharge: 'allégée', affutage: 'd’affûtage', transition: 'de transition',
}

// ——— Petits outils de phrase ———

/** Jour de la semaine d’une date « AAAA-MM-JJ » (calcul en UTC : pas de décalage d’heure). */
function nomDuJour(date: string): JourSemaine {
  return JOURS[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7]
}

/** « 28/11 » */
function dateCourte(date: string): string {
  const [, m, j] = date.split('-')
  return `${j}/${m}`
}

const lundiDeLaDate = (date: string): string => ajouterJours(date, -JOURS.indexOf(nomDuJour(date)))

const pluriel = (n: number, mot: string): string => `${n} ${mot}${n > 1 ? 's' : ''}`

function nomDeSeance(b: SeanceBrouillon): string {
  return 'seanceTypeId' in b ? (seanceTypeParId(b.seanceTypeId)?.nom ?? b.seanceTypeId) : b.nom
}

const nomDeFiche = (ficheId: string): string => protocoleParId(ficheId)?.nom ?? ficheId

/** Le nom entre guillemets français, ou une formule neutre si la séance n’est pas dans le plan. */
function citer(plan: PlanVerif, seanceId: string): { nom: string; date?: string } {
  const s = plan.seances.find((x) => x.id === seanceId)
  return s ? { nom: `« ${s.nom} »`, date: s.date } : { nom: 'une séance' }
}

// ——— Accents (pour niveauPropose, N-01) ———

/** Les accents du brouillon, dans l’ordre des phases : ce que `niveauPropose` attend. Vide hors cycle et phase. */
export function accentsDuBrouillon(reponse: ReponseAssistant): AccentPhase[] {
  const b = reponse.brouillon
  if (reponse.type === 'cycle' && b) {
    return [...(b as BrouillonCycle).blocs].sort((x, y) => x.ordre - y.ordre).map((x) => x.accent)
  }
  if (reponse.type === 'bloc' && b) return [(b as BrouillonBloc).accent]
  return []
}

// ——— Opérations ———

function elementDOperation(op: Operation, plan: PlanVerif): Pick<ElementReponse, 'type' | 'resume' | 'cible'> {
  const cible: CibleElement = 'seanceId' in op ? { seanceId: op.seanceId } : { lundi: op.lundi }
  const s = 'seanceId' in op ? citer(plan, op.seanceId) : { nom: '' }
  switch (op.op) {
    case 'remplacer_seance':
      return { type: 'remplacer', cible, resume: `Remplacer ${s.nom} par « ${nomDeSeance(op.par)} »` }
    case 'remplacer_etape':
      return { type: 'remplacer', cible, resume: `Remplacer l’étape ${op.index + 1} de ${s.nom} par « ${nomDeFiche(op.par.ficheId)} »` }
    case 'retirer_etape':
      return { type: 'retirer', cible, resume: `Retirer l’étape ${op.index + 1} de ${s.nom}` }
    case 'ajouter_etape':
      return { type: 'ajouter', cible, resume: `Ajouter « ${nomDeFiche(op.etape.ficheId)} » à ${s.nom}` }
    case 'deplacer_seance': {
      // Dans la même semaine, les jours suffisent ; sinon on ajoute les dates.
      const de = s.date ?? ''
      const memeSemaine = de !== '' && lundiDeLaDate(de) === lundiDeLaDate(op.nouvelleDate)
      const nouveau = `${nomDuJour(op.nouvelleDate)} ${dateCourte(op.nouvelleDate)}`
      const trajet = de === '' ? `à ${nouveau}`
        : memeSemaine ? `de ${nomDuJour(de)} à ${nomDuJour(op.nouvelleDate)}`
        : `du ${nomDuJour(de)} ${dateCourte(de)} au ${nouveau}`
      return { type: 'deplacer', cible, resume: `Déplacer ${s.nom} ${trajet}` }
    }
    case 'alleger_seance':
      return { type: 'regler', cible, resume: `Alléger ${s.nom} de ${op.reductionPct} %` }
    case 'changer_semaine':
      return { type: 'regler', cible, resume: `Passer la semaine du ${dateCourte(op.lundi)} en semaine ${UNE_SEMAINE[op.type]}` }
  }
}

// ——— Découpage ———

/**
 * Découpe la réponse en éléments, dans l’ordre où l’écran les montre.
 * `planVerif` : pour un cycle, un bloc ou une semaine, le plan développé par `traiterReponse` (les ids des séances en viennent) ;
 * pour un ajustement, le plan en cours AVANT l’ajustement (les noms et les dates d’origine des séances visées en viennent).
 * Une réponse sans brouillon (explication, refus, question) n’a aucun élément.
 */
export function decouperEnElements(reponse: ReponseAssistant, planVerif: PlanVerif): ElementReponse[] {
  const b = reponse.brouillon
  if (!b) return []
  const sources = reponse.sources.map((_, i) => i + 1)
  const base = { sources, statut: 'en_attente' as const }

  if (reponse.type === 'cycle') {
    const cycle = b as BrouillonCycle
    // Le cycle et ses phases ont des ids dérivés de la date de début : garder la phase 2 puis la phase 1 retombe sur le même cycle.
    const cycleId = `assistant-${cycle.debut}`
    const explication = [reponse.resume, ...reponse.justification].join(' ')
    return [...cycle.blocs].sort((x, y) => x.ordre - y.ordre).map((bloc) => {
      const ordre = bloc.ordre as 1 | 2 | 3
      const n = bloc.semaineType.length * 4
      return {
        ...base,
        id: `phase-${ordre}`,
        type: 'phase' as const,
        resume: `Phase ${ordre} · ${ACCENTS[bloc.accent]} : ${pluriel(n, 'séance')} sur 4 semaines`,
        cible: { ordrePhase: ordre },
        seanceIds: planVerif.seances.filter((s) => s.id.startsWith(`${cycle.debut}-b${ordre}-`)).map((s) => s.id),
        donnees: {
          genre: 'phase' as const, cycleId, phaseId: `${cycleId}-p${ordre}`, bloc, debut: cycle.debut,
          seancesParSemaine: cycle.seancesParSemaine, nbSemaines: cycle.blocs.length * 4, mode: cycle.mode,
          ...(cycle.objectif ? { objectif: { libelle: cycle.objectif.libelle, date: cycle.objectif.date } } : {}),
          nomCycle: `Cycle du ${dateCourte(cycle.debut)}/${cycle.debut.slice(0, 4)}`, explication, sources: reponse.sources,
        },
      }
    })
  }

  if (reponse.type === 'bloc') {
    const bloc = b as BrouillonBloc
    const ordre = bloc.ordre as 1 | 2 | 3
    return bloc.semaines.map((w, i) => {
      const numero = (i + 1) as 1 | 2 | 3 | 4
      const lundi = ajouterJours(planVerif.debut, 7 * ((ordre - 1) * 4 + i))
      const seances = bloc.semaineType.map((s) => ({
        id: `${planVerif.debut}-b${ordre}-s${numero}-${s.jour}`, brouillon: s,
      }))
      const allegee = w.type !== 'charge' ? `, ${UNE_SEMAINE[w.type]}` : ''
      return {
        ...base,
        id: `semaine-${numero}`,
        type: 'semaine' as const,
        resume: `Semaine ${numero} de la phase ${ordre}${allegee} (du ${dateCourte(lundi)}) : ${pluriel(seances.length, 'séance')}`,
        cible: { lundi, ordrePhase: ordre },
        seanceIds: seances.map((s) => s.id),
        donnees: {
          genre: 'semaine' as const, lundi, numero, type: w.type,
          ...(w.reductionPct !== undefined ? { reductionPct: w.reductionPct } : {}), seances,
        },
      }
    })
  }

  if (reponse.type === 'semaine') {
    const sem = b as BrouillonSemaine
    return sem.seances.map((s) => {
      const date = ajouterJours(sem.lundi, JOURS.indexOf(s.jour))
      // L’id vient du plan développé (même date) ; la formule de `developperSemaine` sert de repli.
      const id = planVerif.seances.find((x) => x.date === date)?.id ?? `${sem.lundi}-b1-s1-${s.jour}`
      return {
        ...base,
        id: `seance-${s.jour}`,
        type: 'ajouter' as const,
        resume: `Ajouter « ${nomDeSeance(s)} » le ${s.jour} ${dateCourte(date)}`,
        cible: { lundi: sem.lundi, seanceId: id },
        seanceIds: [id],
        donnees: {
          genre: 'seance' as const, id, lundi: sem.lundi, type: sem.type,
          ...(sem.reductionPct !== undefined ? { reductionPct: sem.reductionPct } : {}), brouillon: s,
        },
      }
    })
  }

  if (reponse.type === 'ajustement') {
    return (b as BrouillonAjustement).operations.map((op, i) => {
      const { type, resume, cible } = elementDOperation(op, planVerif)
      return {
        ...base, id: `operation-${i + 1}`, type, resume, raison: op.raison, cible,
        seanceIds: 'seanceId' in op ? [op.seanceId] : [],
        donnees: { genre: 'operation' as const, operation: op },
      }
    })
  }
  return []
}
