// La lecture et les écritures de la page Plan. Chaque changement s'affiche tout de suite, puis s'enregistre :
// les écritures passent par une file, rien n'est perdu si l'une échoue.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { jourLocal } from '../../donnees/base.ts'
import type {
  AccentPhase, Cycle, DouleurDeclaree, ExercicePerso, FormeDuJour, NiveauDetail, ObjectifSpecifique, PhaseCycle, Profil, Reglages,
  SeancePlanifiee, SeanceRealisee,
} from '../../donnees/modele.ts'
import {
  cycleEnCours, enregistrerCycle, enregistrerPhase, enregistrerSeancePlanifiee, lireCycles, lireExercicesPerso, lirePlanDuCycle,
  supprimerCycle,
} from '../../donnees/plan.ts'
import { ecrire, lireTous, lireUn, supprimer, surDonneesChangees, surEcriture } from '../../donnees/stockage.ts'
import { genererCycle } from '../../regles/index.ts'
import { placerTests } from '../Bilan.outils.ts'
import type { ObjectifChoisi } from './ChoisirObjectifs.tsx'
import { creerFileEcritures } from './fileEcritures.ts'
import { cyclesDeLaFrise, type PlanDeCycle } from './frise.outils.ts'
import { phraseBandeauPlanPropose, profilSelonDemande } from './NouveauCycle.outils.ts'
import { cycleDuPlan, nouveauCycleVide, type DemandeCycle } from './Plan.outils.ts'

// Une écriture en fait souvent suivre d’autres : le moteur relit une fois pour tout le lot.
const DELAI_RELECTURE_MOTEUR_MS = 150

export interface DonneesPlan {
  cycles: Cycle[] // tous les cycles : « Mes cycles » (O-14)
  montreId: string // le cycle dont parlent les fenêtres et « Réglages du cycle »
  autre: Cycle | undefined // l'autre cycle utile, proposé en une ligne s'il n'est pas sur la frise
  plans: PlanDeCycle[] // les cycles de la frise, dans l'ordre des dates
  enCours?: PlanDeCycle // le cycle en cours, même s’il n’est pas sur la frise montrée (« Cette semaine »)
  objectifs: ObjectifSpecifique[]
}

// Ce que le moteur a besoin de savoir en plus du plan : douleurs, forme du jour, séances faites, réglages, exercices perso.
export interface DonneesMoteur {
  exercicesPerso: ExercicePerso[]
  douleurs: DouleurDeclaree[]
  formes: FormeDuJour[]
  realisees: SeanceRealisee[]
  reglages: Reglages | undefined
  maintenant: string // l'instant de la lecture : le moteur n'a pas d'horloge
}

/** Les séances à écrire et les identifiants à retirer, en un seul changement (OU § 7.14). */
export interface ChangementSeances { ecrites: SeancePlanifiee[]; retirees: string[] }

export interface PlanPropose { cycleId: string; phrase: string; manques: string[] }

// Partagée par toutes les visites de la page : elle continue d’enregistrer quand on change d’onglet.
const file = creerFileEcritures<DonneesPlan | null>()

async function lireDonnees(choisiId: string | undefined): Promise<DonneesPlan | null> {
  const cycles = await lireCycles()
  const aujourdhui = jourLocal()
  const { montre, autre } = cycleDuPlan(cycles, aujourdhui, choisiId)
  if (!montre) return null
  const lirePlan = async (cycle: Cycle) => ({ cycle, ...await lirePlanDuCycle(cycle.id) })
  const plans = await Promise.all(cyclesDeLaFrise(montre, cycles).map(lirePlan))
  const actuel = cycleEnCours(cycles, aujourdhui)
  const enCours = actuel && (plans.find((p) => p.cycle.id === actuel.id) ?? await lirePlan(actuel))
  const objectifs = await lireTous<ObjectifSpecifique>('objectifsSpecifiques')
  return { cycles, montreId: montre.id, autre, plans, objectifs, ...(enCours ? { enCours } : {}) }
}

// ——— Un changement appliqué aux données lues : à l’écran tout de suite, et rejoué tant qu’il n’est pas enregistré ———

type Changement = (d: DonneesPlan | null) => DonneesPlan | null

const surLesPlans = (changer: (p: PlanDeCycle) => PlanDeCycle): Changement => (d) => d && {
  ...d, plans: d.plans.map(changer), ...(d.enCours ? { enCours: changer(d.enCours) } : {}),
}
const avecCycle = (c: Cycle): Changement => (d) => {
  const suite = surLesPlans((p) => (p.cycle.id === c.id ? { ...p, cycle: c } : p))(d)
  return suite && { ...suite, cycles: suite.cycles.map((x) => (x.id === c.id ? c : x)) }
}
const avecPhase = (phase: PhaseCycle): Changement =>
  surLesPlans((p) => ({ ...p, phases: p.phases.map((x) => (x.id === phase.id ? phase : x)) }))
const avecSeances = (ecrites: SeancePlanifiee[], retirees: string[]): Changement => surLesPlans((p) => {
  const gardees = p.seances.filter((s) => !retirees.includes(s.id) && !ecrites.some((e) => e.id === s.id))
  const nouvelles = ecrites.filter((s) => s.cycleId === p.cycle.id)
  return { ...p, seances: [...gardees, ...nouvelles].sort((a, b) => a.date.localeCompare(b.date)) }
})
const avecObjectifs = (idsPhases: ReadonlySet<string>, objectifs: ObjectifSpecifique[]): Changement =>
  (d) => d && { ...d, objectifs: [...d.objectifs.filter((o) => !idsPhases.has(o.phaseId)), ...objectifs] }

/** Les séances d'un cycle neuf, avec les tests physiques en tête s'ils sont demandés (H39). */
function avecTestsDeDepart(plan: PlanDeCycle, demande: DemandeCycle): SeancePlanifiee[] {
  const place = demande.testsPhysiques === true ? placerTests(plan, {
    realisees: [], jours: demande.jours ?? [], aujourdhui: jourLocal(), maintenant: plan.cycle.creeLe, id: crypto.randomUUID(),
  }) : null
  return place ? [place.tests, ...plan.seances.filter((s) => s.id !== place.remplacee?.id)] : plan.seances
}

async function lireDonneesMoteur(): Promise<DonneesMoteur> {
  const [exercicesPerso, douleurs, formes, realisees, reglages] = await Promise.all([
    lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs'), lireTous<FormeDuJour>('formes'),
    lireTous<SeanceRealisee>('seancesRealisees'), lireUn<Reglages>('reglages', 'reglages'),
  ])
  return { exercicesPerso, douleurs, formes, realisees, reglages, maintenant: new Date().toISOString() }
}

export function usePlan(profil: Profil, onEnregistrerProfil: ((p: Profil) => Promise<void>) | undefined) {
  const [donnees, setDonnees] = useState<DonneesPlan | null | undefined>(undefined) // undefined = chargement
  const [moteur, setMoteur] = useState<DonneesMoteur | null>(null)
  const [echecLecture, setEchecLecture] = useState(false)
  // Ce que le générateur vient de proposer : montré en tête de la page (jamais bloquant).
  const [planPropose, setPlanPropose] = useState<PlanPropose | null>(null)
  // Le cycle choisi dans cette visite : une ref suffit, rien ne s'affiche avec lui.
  const choisiId = useRef<string | undefined>(undefined)
  // Seule la dernière lecture demandée s’affiche.
  const derniereLecture = useRef(0)
  const echecEcriture = useSyncExternalStore(file.surChangement, file.enEchec, file.enEchec)

  // Relire attend la fin des enregistrements : on ne réaffiche jamais une version plus ancienne que ce qui vient d’être fait.
  const lire = useCallback(async () => {
    const numero = ++derniereLecture.current
    try {
      for (;;) {
        await file.quandCalme()
        const version = file.version()
        const d = file.appliquer(await lireDonnees(choisiId.current))
        if (version !== file.version()) continue
        if (numero === derniereLecture.current) { setDonnees(d); setEchecLecture(false) }
        return d
      }
    } catch {
      setEchecLecture(true)
      return null
    }
  }, [])
  const recharger = useCallback(() => { void lire() }, [lire])
  /** Montre un autre cycle (touché sur la frise, ouvert depuis « Mes cycles »…). */
  const montrer = useCallback((cycleId: string) => {
    choisiId.current = cycleId
    return lire()
  }, [lire])

  useEffect(() => {
    recharger()
    const lireMoteur = () => lireDonneesMoteur().then(setMoteur).catch(() => {})
    void lireMoteur()
    let minuteur: number | undefined
    const bientot = () => {
      window.clearTimeout(minuteur)
      minuteur = window.setTimeout(() => void lireMoteur(), DELAI_RELECTURE_MOTEUR_MS)
    }
    // Une écriture faite ici (forme du jour, douleur, séance) ou un changement venu d'un autre appareil.
    const arrets = [surEcriture(bientot), surDonneesChangees(bientot), surDonneesChangees(recharger)]
    return () => { window.clearTimeout(minuteur); arrets.forEach((arreter) => arreter()) }
  }, [recharger])

  const sauver = (cle: string, cycleId: string | undefined, ecriture: () => Promise<void>, appliquer: Changement) => {
    setDonnees((d) => d && appliquer(d))
    file.ajouter(cle, { ecrire: ecriture, appliquer, ...(cycleId !== undefined ? { cycleId } : {}) })
  }
  const changerCycle = (c: Cycle) => sauver(`cycle-${c.id}`, c.id, () => enregistrerCycle(c), avecCycle(c))
  const changerPhase = (phase: PhaseCycle) => sauver(`phase-${phase.id}`, phase.cycleId, () => enregistrerPhase(phase), avecPhase(phase))
  // Séances ajoutées, copiées, déplacées, modifiées ou retirées, dans n'importe quel cycle de la frise.
  const changerSeances = ({ ecrites, retirees }: ChangementSeances) => {
    for (const s of ecrites) sauver(`seance-${s.id}`, s.cycleId, () => enregistrerSeancePlanifiee(s), avecSeances([s], []))
    for (const id of retirees) {
      const cycleId = donnees?.plans.find((p) => p.seances.some((s) => s.id === id))?.cycle.id
      sauver(`seance-${id}`, cycleId, () => supprimer('seancesPlanifiees', id), avecSeances([], [id]))
    }
  }
  // R-9 : changer de niveau n'efface ni étape ni partie ; seul le champ `niveauDetail` bouge.
  const changerNiveau = ({ cycle, seances }: PlanDeCycle, niveau: NiveauDetail, effacerNiveauxPropres: boolean) => {
    changerCycle({ ...cycle, niveauDetail: niveau })
    if (!effacerNiveauxPropres) return
    const ecrites = seances.filter((s) => s.niveauDetail !== undefined)
      .map((s) => { const { niveauDetail: _retire, ...reste } = s; return reste as SeancePlanifiee })
    changerSeances({ ecrites, retirees: [] })
  }
  // (UX-03, 13/12) Les objectifs sont ceux du cycle : la même liste est enregistrée sur chacune de ses phases,
  // parce que le moteur de vérification les lit phase par phase (quotas, P-10 à P-12, W-18).
  const changerObjectifs = ({ cycle, phases }: PlanDeCycle, choisis: ObjectifChoisi[]) => {
    if (!donnees) return
    const maintenant = new Date().toISOString()
    const parPhase = phases.map((phase) => {
      const anciens = donnees.objectifs.filter((o) => o.phaseId === phase.id)
      // Un objectif déjà là (même fiche, même libellé) garde son identifiant ; les autres sont nouveaux.
      const nouveaux: ObjectifSpecifique[] = choisis.map((c) => anciens.find((o) => o.modeleId === c.modeleId && o.libelle === c.libelle) ?? {
        id: crypto.randomUUID(), versionFormat: 1, creeLe: maintenant, modifieLe: maintenant, phaseId: phase.id, libelle: c.libelle,
        ...(c.modeleId ? { modeleId: c.modeleId } : {}),
      })
      return { nouveaux }
    })
    const idsPhases = new Set(phases.map((p) => p.id))
    const voulus = parPhase.flatMap((x) => x.nouveaux)
    // L’écriture se compare à la base, pas à l’écran : un changement suivant peut remplacer celui-ci avant qu’il parte.
    sauver(`objectifs-${cycle.id}`, cycle.id, async () => {
      const enBase = (await lireTous<ObjectifSpecifique>('objectifsSpecifiques')).filter((o) => idsPhases.has(o.phaseId))
      for (const o of enBase) if (!voulus.some((v) => v.id === o.id)) await supprimer('objectifsSpecifiques', o.id)
      for (const o of voulus) if (!enBase.some((b) => b.id === o.id)) await ecrire('objectifsSpecifiques', o)
    }, avecObjectifs(idsPhases, voulus))
  }

  // La poutre (H11) et les jours de séance (H36) choisis dans « Nouveau cycle » sont des choix du profil : on les y écrit
  // s'ils ont changé, puis on rend le profil à jour.
  const profilApresChoix = async (demande: DemandeCycle): Promise<Profil> => {
    const change = profilSelonDemande(profil, demande)
    if (change !== profil && onEnregistrerProfil) await onEnregistrerProfil(change)
    return change
  }

  /** Un cycle vide (sauf les tests de départ, s'ils sont demandés) ; il devient le cycle montré. Rend son identifiant. */
  const creer = async (demande: DemandeCycle) => {
    await profilApresChoix(demande)
    const { cycle, phases } = nouveauCycleVide(demande, new Date().toISOString(), () => crypto.randomUUID())
    const seances = avecTestsDeDepart({ cycle, phases, seances: [] }, demande)
    await enregistrerCycle(cycle)
    for (const p of phases) await enregistrerPhase(p)
    for (const s of seances) await enregistrerSeancePlanifiee(s)
    await montrer(cycle.id)
    return cycle.id
  }

  // « Proposer un plan » : le générateur compose, puis on enregistre tout. Rien n'est écrit tant qu'il n'a pas fini.
  const proposer = async (demande: DemandeCycle) => {
    const [a, b, c] = demande.accents
    if (!a || !b || !c) throw new Error('Accents incomplets')
    const accents: [AccentPhase, AccentPhase, AccentPhase] = [a, b, c]
    const [douleurs, exercicesPerso, reglages] = await Promise.all([
      lireTous<DouleurDeclaree>('douleurs'), lireExercicesPerso(), lireUn<Reglages>('reglages', 'reglages'),
    ])
    const maintenant = new Date().toISOString()
    const plan = genererCycle({
      profil: await profilApresChoix(demande), douleurs, exercicesPerso,
      ...(reglages ? { reglages: { reglesSecurite: reglages.reglesSecurite } } : {}),
      debut: demande.debut, nom: demande.nom.trim(), seancesParSemaine: demande.seancesParSemaine,
      ...(demande.jours !== undefined ? { jours: demande.jours } : {}),
      accents, niveauDetail: demande.niveauDetail, ...(demande.philosophie !== undefined ? { philosophie: demande.philosophie } : {}),
      aujourdhui: jourLocal(), maintenant, nouvelId: () => crypto.randomUUID(),
    })
    const seances = avecTestsDeDepart(plan, demande)
    try {
      await enregistrerCycle(plan.cycle)
      for (const p of plan.phases) await enregistrerPhase(p)
      for (const s of seances) await enregistrerSeancePlanifiee(s)
    } catch (erreur) {
      // Écriture interrompue : on retire tout le cycle (phases et séances comprises), sans rien laisser d'orphelin.
      await supprimerCycle(plan.cycle.id).catch(() => {})
      throw erreur
    }
    setPlanPropose({ cycleId: plan.cycle.id, phrase: phraseBandeauPlanPropose(plan), manques: plan.manques })
    await montrer(plan.cycle.id)
  }

  // « Supprimer » un cycle : écrit tout de suite (pas de file), puis le plan se relit.
  // Si c'était le cycle montré, `cycleDuPlan` reprend la main.
  const supprimerUnCycle = async (cycleId: string) => {
    // Ses changements en attente partent d’abord, pour que rien ne réécrive une phase ou une séance supprimée.
    file.retirerCycle(cycleId)
    await file.finDuVidage()
    await supprimerCycle(cycleId)
    if (choisiId.current === cycleId) choisiId.current = undefined
    return lire()
  }

  return {
    donnees, moteur, echecLecture, echecEcriture, planPropose, recharger, montrer, changerCycle, changerPhase, changerSeances,
    changerNiveau, changerObjectifs, creer, proposer, supprimerUnCycle,
  }
}
