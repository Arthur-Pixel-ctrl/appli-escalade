// Contexte envoyé à l'assistant (D.3) : construit à partir du profil, du plan, du journal et de la banque.
// Fonctions pures : rien n'est lu en base, pas d'horloge (la date du jour arrive en entrée), aucune écriture.
// Le tri des fiches et des séances types n'est pas réécrit ici : il vient de `trierFiches` et `seancesTypesDisponibles`.
// Spécification : docs/specs/entrainement/assistant-ia.md D.3 ; docs/backlog-v2.md, E-13.
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import { douleursOuvertes } from '../donnees/douleurs.ts'
import type {
  Cycle, DateISO, DouleurDeclaree, ExercicePerso, FormeDuJour, NiveauDetail, ObjectifSpecifique, PhaseCycle,
  PhilosophieCycle, Profil, Reglages, ResultatTest, SeancePlanifiee, SeanceRealisee,
} from '../donnees/modele.ts'
import { philosophieEffective } from '../donnees/modele.ts'
import { niveauChoisi } from '../donnees/niveaux.ts'
import { OBJECTIFS_GROUPE } from '../donnees/objectifsGroupe.ts'
import { estProposeSeulementALaMain, OBJECTIFS_SPECIFIQUES, objectifVersVerif } from '../donnees/objectifsSpecifiques.ts'
import { debutSemaine, statutSeance } from '../donnees/plan.ts'
import { poutreEffective } from '../donnees/profil.ts'
import { dureeSeanceType, recommandationSeanceType } from '../donnees/seancesTypes.ts'
import { testRepere } from '../ecrans/Bilan.outils.ts'
import { ajouterJours, itemsRouges, joursEntre, lundiDe, zonesDouloureuses } from '../regles/base.ts'
import { type FicheIndisponible, seancesTypesDisponibles, trierFiches } from '../regles/banque.ts'
import { contexteVerif, ficheDepuisExercicePerso } from '../regles/passerelles.ts'
import { manquesPrerequis } from '../regles/verifSeanceProfil.ts'
import type { FicheVerif } from '../regles/types.ts'
import type { ContexteAssistant } from './format.ts'
import type { IdsAutorises } from './validerReponse.ts'

// ——— Entrées ———

/** Le plan du cycle en cours, tel qu'il est enregistré (l'appelant choisit le cycle avec `cycleEnCours`). */
export interface PlanEnCoursEntrees {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[] // les objectifs spécifiques des phases
}

export interface EntreesContexte {
  profil: Profil
  reglages?: Pick<Reglages, 'reglesSecurite'>
  plan: PlanEnCoursEntrees | null
  realisees: SeanceRealisee[] // le journal ; seules les 4 dernières semaines sont résumées
  resultatsTests: ResultatTest[]
  formes: FormeDuJour[]
  douleurs: DouleurDeclaree[]
  exercicesPerso: ExercicePerso[]
  demande: string
  /**
   * Présent quand la demande est un « Brouillon de cycle » : le niveau envoyé est alors toujours 'detaille'
   * (le niveau du nouveau cycle se choisit après la réponse), et `philosophie` est celle choisie dans
   * « Nouveau cycle » (absente : celle du cycle en cours).
   */
  brouillonDeCycle?: { philosophie?: PhilosophieCycle }
  aujourdhui: DateISO
}

// ——— Réglages du résumé ———

const SEMAINES_RESUMEES = 4
const SEANCES_RESUMEES = 6
const JOURS_A_VENIR = 14

// ——— Petits outils ———

/** Texte libre du profil découpé aux virgules et aux retours à la ligne, sans entrées vides. */
function decouper(texte: string): string[] {
  return texte.split(/[,\n]/).map((s) => s.trim()).filter((s) => s !== '')
}

/** La fiche porte-t-elle de la poutre ? Le marqueur d'abord ; le terrain couvre un exercice perso non qualifié. */
function estDePoutre(f: FicheVerif): boolean {
  return f.marqueurs?.includes('poutre') === true || f.contexte?.terrain === 'poutre'
}

const arrondi1 = (n: number): number => Math.round(n * 10) / 10

// ——— Banque : fiches, séances types, objectifs ———

/**
 * Trie toutes les fiches (bibliothèque et exercices perso) avec `trierFiches`, puis écarte la poutre quand elle n'est
 * pas choisie (H11, PHI-02). `trierFiches` ne connaît pas ce choix : le générateur le traite à part, et l'assistant doit
 * recevoir la même banque. Une fiche déjà indisponible garde sa raison ; la poutre écartée prend `contexte`, la
 * raison existante la plus proche (elle ne se fait pas « là où tu t'entraînes »). L'ordre d'entrée est conservé.
 */
function trierBanque(
  fiches: FicheVerif[], ctx: ReturnType<typeof contexteVerif>, poutre: boolean,
): { disponibles: FicheVerif[]; indisponibles: FicheIndisponible[] } {
  const zones = zonesDouloureuses(ctx, ctx.aujourdhui)
  const tri = trierFiches(fiches, ctx.profil, zones)
  if (poutre) return tri
  const raisons = new Map(tri.indisponibles.map((i) => [i.fiche.id, i.raison]))
  const disponibles: FicheVerif[] = []
  const indisponibles: FicheIndisponible[] = []
  for (const fiche of fiches) {
    const raison = raisons.get(fiche.id) ?? (estDePoutre(fiche) ? 'contexte' : null)
    if (raison === null) disponibles.push(fiche)
    else indisponibles.push({ fiche, raison })
  }
  return { disponibles, indisponibles }
}

// ——— Plan en cours ———

const TYPE_SEMAINE: Record<string, string> = { charge: 'charge', allegee: 'decharge', affutage: 'affutage', transition: 'transition' }

/** Les ids d'étapes affichés à l'assistant : la fiche citée, sinon le titre ; sans étapes, les principaux des parties. */
function etapesDe(s: SeancePlanifiee): string[] {
  if (s.solo.etapes.length > 0) return s.solo.etapes.map((e) => e.origine?.refId ?? e.titre)
  return (s.solo.parties ?? []).flatMap((p) => (p.principal ? [p.principal.refId] : []))
}

function planEnCours(entrees: EntreesContexte): ContexteAssistant['planEnCours'] {
  if (entrees.plan === null) return null
  const { cycle, seances, objectifs } = entrees.plan
  const phases = entrees.plan.phases.filter((p) => !p.supprimeLe).sort((a, b) => a.ordre - b.ordre)
  const { aujourdhui, realisees } = entrees

  // Semaine courante : celle du lundi d'aujourd'hui, sinon la dernière commencée (ou la première).
  const lundi = lundiDe(aujourdhui)
  const semaines = phases.flatMap((phase) =>
    [...phase.semaines].sort((a, b) => a.numero - b.numero).map((w) => ({ phase, w, lundi: debutSemaine(cycle, phase, w.numero) })),
  )
  const courante = semaines.find((x) => x.lundi === lundi) ?? semaines.filter((x) => x.lundi <= lundi).at(-1) ?? semaines[0]
  if (courante === undefined) return null // un cycle sans phase n'a pas de plan à montrer

  const limite = ajouterJours(aujourdhui, JOURS_A_VENIR - 1)
  const seancesAVenir = seances
    .filter((s) => !s.supprimeLe && s.date >= aujourdhui && s.date <= limite)
    .filter((s) => {
      const statut = statutSeance(s, realisees, aujourdhui, seances)
      return statut === 'aujourdhui' || statut === 'a_venir'
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map((s) => ({
      id: s.id,
      date: s.date,
      nom: s.solo.nom,
      qualite: s.qualite,
      durete: s.solo.durete,
      ...(s.seanceTypeId !== undefined ? { seanceTypeId: s.seanceTypeId } : {}),
      etapes: etapesDe(s),
      objectifsGroupe: (s.groupe?.objectifs ?? []).map((o) => o.modeleId ?? o.libelle),
      // Le niveau choisi, pas le niveau affiché : une séance qui la remplace se compose à ce niveau (F6, F-10).
      niveau: niveauChoisi(s, cycle),
    }))

  return {
    debut: cycle.debut,
    mode: cycle.objectif?.date !== undefined ? 'objectif_date' : 'accent_tournant', // comme `planVersVerif`
    ...(cycle.objectif?.date !== undefined ? { objectif: { libelle: cycle.objectif.libelle, date: cycle.objectif.date } } : {}),
    blocs: phases.map((p) => ({
      ordre: p.ordre,
      accent: p.accent ?? 'non_choisi',
      // Le modèle du catalogue quand il y en a un (c'est l'id que l'assistant peut citer), sinon le libellé.
      objectifsPerso: objectifs.filter((o) => o.phaseId === p.id && !o.supprimeLe).map((o) => o.modeleId ?? o.libelle),
    })),
    semaineCourante: {
      lundi: courante.lundi,
      numero: courante.w.numero,
      type: TYPE_SEMAINE[courante.w.type] ?? courante.w.type, // « allégée » devient `decharge` dans le JSON (R-2)
      ordreBloc: courante.phase.ordre,
    },
    seancesAVenir,
  }
}

// ——— Historique ———

function historique(entrees: EntreesContexte, ctx: ReturnType<typeof contexteVerif>): ContexteAssistant['historique'] {
  const { aujourdhui } = entrees
  const faites = entrees.realisees.filter((r) => !r.supprimeLe)

  // Les 4 dernières semaines, la semaine en cours comprise, de la plus ancienne à la plus récente.
  const semaines = Array.from({ length: SEMAINES_RESUMEES }, (_, i) => {
    const debut = ajouterJours(lundiDe(aujourdhui), -7 * (SEMAINES_RESUMEES - 1 - i))
    const dedans = faites.filter((r) => r.date >= debut && r.date <= ajouterJours(debut, 6))
    return {
      lundi: debut,
      charge: dedans.reduce((total, r) => total + r.effortPercu * r.dureeMin, 0), // effort × minutes, comme le moteur
      seances: dedans.length,
      // Dure si déclarée dure ou si elle contenait un effort maximal (comme `estDure`).
      dures: dedans.filter((r) => r.durete === 'dure' || r.marqueurs?.includes('maximale') === true).length,
      maximales: dedans.filter((r) => r.marqueurs?.includes('maximale') === true).length,
    }
  })

  const dernieresSeances = [...faites]
    .sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
    .slice(0, SEANCES_RESUMEES)
    .map((r) => {
      const nonFaites = r.etapes.filter((e) => e.statut === 'a_faire').length
      return {
        date: r.date,
        nom: r.nom,
        qualite: r.qualite ?? 'non_precisee',
        effortPercu: r.effortPercu,
        dureeMin: r.dureeMin,
        ...(nonFaites > 0 ? { finAnticipee: `${nonFaites} étape${nonFaites > 1 ? 's' : ''} non faite${nonFaites > 1 ? 's' : ''}` } : {}),
        douleur: r.douleur,
      }
    })

  // Le dernier résultat de chaque test (et de chaque côté).
  const derniers = new Map<string, ResultatTest>()
  for (const r of [...entrees.resultatsTests].filter((x) => !x.supprimeLe).sort((a, b) => a.date.localeCompare(b.date) || a.modifieLe.localeCompare(b.modifieLe))) {
    derniers.set(`${r.testId}|${r.cote ?? ''}`, r)
  }
  const tests = [...derniers.values()].map((r) => {
    const repere = testRepere(r.testId)
    return {
      nom: `${repere?.nom ?? r.testId}${r.cote !== undefined ? ` (${r.cote})` : ''}`,
      date: r.date,
      valeur: r.valeur,
      unite: repere?.unite ?? '',
    }
  })

  // Forme : voyants rouges du jour, et sommeil moyen des 3 dernières nuits renseignées.
  const duJour = ctx.formes.find((f) => f.date === aujourdhui)
  const heures = entrees.formes
    .filter((f) => !f.supprimeLe && f.heuresSommeil !== undefined && f.date <= aujourdhui && f.date >= ajouterJours(aujourdhui, -2))
    .map((f) => f.heuresSommeil as number)
  const forme: NonNullable<ContexteAssistant['historique']['forme']> = {}
  if (duJour !== undefined) forme.itemsRougesAujourdhui = itemsRouges(duJour)
  if (heures.length > 0) forme.sommeilMoyen3Nuits = arrondi1(heures.reduce((a, b) => a + b, 0) / heures.length)

  return { semaines, dernieresSeances, tests, ...(Object.keys(forme).length > 0 ? { forme } : {}) }
}

// ——— Le contexte ———

export function construireContexte(entrees: EntreesContexte): ContexteAssistant {
  const { profil, aujourdhui } = entrees
  const poutre = poutreEffective(profil)
  const ctx = contexteVerif({
    profil, reglages: entrees.reglages, exercicesPerso: entrees.exercicesPerso, douleurs: entrees.douleurs,
    formes: entrees.formes, objectifs: entrees.plan?.objectifs ?? [], aujourdhui, maintenant: `${aujourdhui}T00:00:00.000Z`,
  })
  const zones = zonesDouloureuses(ctx, aujourdhui)
  const { disponibles, indisponibles } = trierBanque(Object.values(ctx.fiches), ctx, poutre)
  const idsDisponibles = new Set(disponibles.map((f) => f.id))
  const cycle = entrees.plan?.cycle

  // Les exercices perso suivent le même tri que la bibliothèque : ceux qui restent sont dans `exercicesPerso`.
  const persoDisponibles = disponibles.filter((f) => f.origine === 'perso')
  const exercicesPersoDisponibles = new Map(persoDisponibles.map((f) => [f.id, f]))

  const objectifsPerso = OBJECTIFS_SPECIFIQUES.filter((o) => {
    if (estProposeSeulementALaMain(o)) return false // jamais choisi automatiquement (sécurité)
    const v = objectifVersVerif(o)
    if (!poutre && v.marqueurs.includes('poutre')) return false
    return manquesPrerequis(v.prerequis, ctx.profil).length === 0 && !v.contreIndications.some((z) => zones.includes(z))
  }).map((o) => ({ id: o.id, nom: o.nom }))

  return {
    aujourdhui,
    demande: entrees.demande,
    // Brouillon de cycle : toujours 'detaille', le niveau du nouveau cycle se choisit après la réponse (F6, D-23).
    niveauDetail: entrees.brouillonDeCycle !== undefined ? 'detaille' : niveauChoisi({}, cycle),
    philosophie: entrees.brouillonDeCycle?.philosophie ?? philosophieEffective(cycle ?? {}),
    profil: {
      disciplinePrincipale: ctx.profil.disciplinePrincipale,
      niveauBloc: ctx.profil.niveauBloc,
      niveauVoie: profil.niveauVoie === '' ? null : profil.niveauVoie,
      objectif: profil.objectif,
      anneesPratique: profil.anneesPratique,
      experiencePoutre: profil.experiencePoutre,
      poutreChoisie: poutre, // valeur effective (type de format.ts) ; ni poids du corps ni prénom, jamais
      tractionsStrictesMax: ctx.profil.tractionsStrictesMax,
      test15sSur25mm: ctx.profil.test15sSur25mm,
      adulte: ctx.profil.adulte,
      grimpeEnTete: ctx.profil.grimpeEnTete,
      pointsFaibles: decouper(profil.pointsFaibles),
      seancesParSemaine: profil.seancesParSemaine,
      joursDisponibles: [...profil.joursDisponibles],
      grimpeSouventEnGroupe: profil.grimpeSouventEnGroupe,
      lieux: [...ctx.profil.lieux],
    },
    regles: ctx.regles,
    planEnCours: planEnCours(entrees),
    historique: historique(entrees, ctx),
    // Elles n'arrivent à l'assistant que par ici (G2) : pas de `douleursEnCours`.
    douleursOuvertes: douleursOuvertes(entrees.douleurs, aujourdhui).map((d) => ({
      zone: d.zone, niveau: d.niveau, depuisJours: joursEntre(d.date, aujourdhui), signes: [...d.signes],
    })),
    fichesDisponibles: disponibles.filter((f) => f.origine === 'bibliotheque').map((f) => ({
      id: f.id,
      nom: f.nom,
      qualite: f.qualite,
      dureeMin: f.dureeMin,
      marqueurs: [...(f.marqueurs ?? [])],
      ...(f.maxParSemaine !== undefined ? { maxParSemaine: f.maxParSemaine } : {}),
      ...(f.contexte?.terrain !== undefined ? { terrain: f.contexte.terrain } : {}),
      resume: protocoleParId(f.id)?.resume ?? '',
    })),
    fichesIndisponibles: indisponibles.map(({ fiche, raison }) => ({ id: fiche.id, nom: fiche.nom, raison })),
    seancesTypes: seancesTypesDisponibles(disponibles).map(({ seanceType: st, variantes }) => ({
      id: st.id,
      nom: st.nom,
      qualite: st.qualite,
      role: st.role,
      durete: st.durete,
      dureeMin: dureeSeanceType(st),
      variantes,
      recommandation: recommandationSeanceType(st),
    })),
    // Un objectif de groupe dont la fiche de référence est écartée (douleur, poutre, voie…) n'est pas proposé.
    objectifsGroupe: OBJECTIFS_GROUPE.filter((o) => o.ficheReference === undefined || idsDisponibles.has(o.ficheReference)).map((o) => ({
      id: o.id, libelle: o.libelle, ...(o.ficheReference !== undefined ? { ficheReference: o.ficheReference } : {}),
    })),
    objectifsPerso,
    exercicesPerso: entrees.exercicesPerso.filter((e) => !e.supprimeLe && exercicesPersoDisponibles.has(e.id)).map((e) => {
      const f = ficheDepuisExercicePerso(e)
      return { id: f.id, nom: f.nom, qualite: f.qualite, dureeMin: f.dureeMin, marqueurs: f.marqueurs === null ? null : [...f.marqueurs] }
    }),
  }
}

// ——— Ce que l'assistant a le droit de citer ———

/** Les ids autorisés pour valider sa réponse : exactement ce que le contexte contient (E-11, E-15). */
export function idsAutorisesDepuis(c: ContexteAssistant): IdsAutorises {
  const niveaux = new Map<string, NiveauDetail>(
    (c.planEnCours?.seancesAVenir ?? []).map((s) => [s.id, s.niveau as NiveauDetail]),
  )
  return {
    fiches: new Set([...c.fichesDisponibles.map((f) => f.id), ...c.exercicesPerso.map((e) => e.id)]),
    seancesTypes: new Map(c.seancesTypes.map((s) => [s.id, s.variantes])),
    objectifsGroupe: new Set(c.objectifsGroupe.map((o) => o.id)),
    seancesAVenir: new Set(niveaux.keys()),
    objectifsPerso: new Set(c.objectifsPerso.map((o) => o.id)),
    aujourdhui: c.aujourdhui,
    niveauDetail: c.niveauDetail,
    niveauxSeancesAVenir: niveaux,
  }
}
