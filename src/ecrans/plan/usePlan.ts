// La lecture et les écritures de la page Plan. Chaque changement s'affiche tout de suite, puis s'enregistre :
// les écritures passent par une file, rien n'est perdu si l'une échoue.
import { useCallback, useEffect, useRef, useState } from 'react'
import { jourLocal } from '../../donnees/base.ts'
import type {
  AccentPhase, Cycle, DouleurDeclaree, ExercicePerso, FormeDuJour, NiveauDetail, ObjectifSpecifique, PhaseCycle, Profil, Reglages,
  SeancePlanifiee, SeanceRealisee,
} from '../../donnees/modele.ts'
import {
  enregistrerCycle, enregistrerPhase, enregistrerSeancePlanifiee, lireCycles, lireExercicesPerso, lirePlanDuCycle, supprimerBrouillon,
  supprimerCycle,
} from '../../donnees/plan.ts'
import { poutreEffective } from '../../donnees/profil.ts'
import { ecrire, lireTous, lireUn, supprimer, surDonneesChangees } from '../../donnees/stockage.ts'
import { genererCycle } from '../../regles/index.ts'
import type { ObjectifChoisi } from './ChoisirObjectifs.tsx'
import { cyclesDeLaFrise, type PlanDeCycle } from './frise.outils.ts'
import { phraseBandeauPlanPropose } from './NouveauCycle.outils.ts'
import { cycleDuPlan, nouveauCycleVide, type DemandeCycle } from './Plan.outils.ts'

const DELAI_NOUVEL_ESSAI_MS = 5000

export interface DonneesPlan {
  cycles: Cycle[] // tous les cycles : « Mes cycles » (O-14)
  montreId: string // le cycle dont parlent les fenêtres et « Réglages du cycle »
  autre: Cycle | undefined // l'autre cycle utile, proposé en une ligne s'il n'est pas sur la frise
  plans: PlanDeCycle[] // les cycles de la frise, dans l'ordre des dates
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

async function lireDonnees(choisiId: string | undefined): Promise<DonneesPlan | null> {
  const cycles = await lireCycles()
  const { montre, autre } = cycleDuPlan(cycles, jourLocal(), choisiId)
  if (!montre) return null
  const plans = await Promise.all(cyclesDeLaFrise(montre, cycles).map(async (cycle) => ({ cycle, ...await lirePlanDuCycle(cycle.id) })))
  const objectifs = await lireTous<ObjectifSpecifique>('objectifsSpecifiques')
  return { cycles, montreId: montre.id, autre, plans, objectifs }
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
  const [echecEcriture, setEchecEcriture] = useState(false)
  // Ce que le générateur vient de proposer : montré en tête de la page (jamais bloquant).
  const [planPropose, setPlanPropose] = useState<PlanPropose | null>(null)
  // Le cycle choisi dans cette visite : une ref suffit, rien ne s'affiche avec lui.
  const choisiId = useRef<string | undefined>(undefined)
  // Les écritures en attente, une par document : un changement n'est jamais perdu, il est retenté.
  const enAttente = useRef(new Map<string, () => Promise<void>>())
  const minuteur = useRef<number | undefined>(undefined)

  const lire = useCallback(async () => {
    try {
      const d = await lireDonnees(choisiId.current)
      setDonnees(d)
      setEchecLecture(false)
      return d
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
    const arreterMoteur = surDonneesChangees(() => { void lireMoteur() })
    // Un changement venu d'un autre appareil : on relit, sauf si un changement fait ici attend encore d'être
    // enregistré (on ne remplace jamais ce que la personne est en train d'éditer).
    const arreterPlan = surDonneesChangees(() => { if (enAttente.current.size === 0) recharger() })
    return () => { arreterMoteur(); arreterPlan() }
  }, [recharger])
  useEffect(() => () => window.clearTimeout(minuteur.current), [])

  const viderLaFile = useCallback(async function vider() {
    for (const [cle, ecriture] of [...enAttente.current]) {
      try { await ecriture(); enAttente.current.delete(cle) } catch { /* elle reste en file, on réessaie */ }
    }
    setEchecEcriture(enAttente.current.size > 0)
    if (enAttente.current.size > 0) minuteur.current = window.setTimeout(() => void vider(), DELAI_NOUVEL_ESSAI_MS)
  }, [])
  const sauver = (cle: string, ecriture: () => Promise<void>) => {
    enAttente.current.set(cle, ecriture)
    window.clearTimeout(minuteur.current)
    void viderLaFile()
  }

  const changerPlans = (changer: (p: PlanDeCycle) => PlanDeCycle) => setDonnees((d) => d && { ...d, plans: d.plans.map(changer) })
  const changerCycle = (c: Cycle) => {
    setDonnees((d) => d && {
      ...d, cycles: d.cycles.map((x) => (x.id === c.id ? c : x)), plans: d.plans.map((p) => (p.cycle.id === c.id ? { ...p, cycle: c } : p)),
    })
    sauver(`cycle-${c.id}`, () => enregistrerCycle(c))
  }
  const changerPhase = (phase: PhaseCycle) => {
    changerPlans((p) => ({ ...p, phases: p.phases.map((x) => (x.id === phase.id ? phase : x)) }))
    sauver(`phase-${phase.id}`, () => enregistrerPhase(phase))
  }
  // Séances ajoutées, copiées, déplacées, modifiées ou retirées, dans n'importe quel cycle de la frise.
  const changerSeances = ({ ecrites, retirees }: ChangementSeances) => {
    changerPlans((p) => {
      const gardees = p.seances.filter((s) => !retirees.includes(s.id) && !ecrites.some((e) => e.id === s.id))
      const nouvelles = ecrites.filter((s) => s.cycleId === p.cycle.id)
      return { ...p, seances: [...gardees, ...nouvelles].sort((a, b) => a.date.localeCompare(b.date)) }
    })
    for (const s of ecrites) sauver(`seance-${s.id}`, () => enregistrerSeancePlanifiee(s))
    for (const id of retirees) sauver(`seance-${id}`, () => supprimer('seancesPlanifiees', id))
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
      return {
        nouveaux,
        retires: anciens.filter((o) => !nouveaux.some((n) => n.id === o.id)),
        ajoutes: nouveaux.filter((n) => !anciens.some((o) => o.id === n.id)),
      }
    })
    const idsPhases = new Set(phases.map((p) => p.id))
    setDonnees((d) => d && { ...d, objectifs: [...d.objectifs.filter((o) => !idsPhases.has(o.phaseId)), ...parPhase.flatMap((x) => x.nouveaux)] })
    sauver(`objectifs-${cycle.id}`, async () => {
      for (const { retires, ajoutes } of parPhase) {
        for (const o of retires) await supprimer('objectifsSpecifiques', o.id)
        for (const o of ajoutes) await ecrire('objectifsSpecifiques', o)
      }
    })
  }

  // (H11) La poutre choisie dans « Nouveau cycle » est un choix du profil : on l'y écrit s'il a changé, puis on le rend.
  const profilApresChoixPoutre = async (demande: DemandeCycle): Promise<Profil> => {
    if (demande.poutreChoisie === undefined || poutreEffective(profil) === demande.poutreChoisie) return profil
    const change: Profil = { ...profil, poutreChoisie: demande.poutreChoisie }
    if (onEnregistrerProfil) await onEnregistrerProfil(change)
    return change
  }

  /** Un cycle vide ; il devient le cycle montré. */
  const creer = async (demande: DemandeCycle) => {
    await profilApresChoixPoutre(demande)
    const { cycle, phases } = nouveauCycleVide(demande, new Date().toISOString(), () => crypto.randomUUID())
    await enregistrerCycle(cycle)
    for (const p of phases) await enregistrerPhase(p)
    await montrer(cycle.id)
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
      profil: await profilApresChoixPoutre(demande), douleurs, exercicesPerso,
      ...(reglages ? { reglages: { reglesSecurite: reglages.reglesSecurite } } : {}),
      debut: demande.debut, nom: demande.nom.trim(), seancesParSemaine: demande.seancesParSemaine,
      accents, niveauDetail: demande.niveauDetail, ...(demande.philosophie !== undefined ? { philosophie: demande.philosophie } : {}),
      aujourdhui: jourLocal(), maintenant, nouvelId: () => crypto.randomUUID(),
    })
    try {
      await enregistrerCycle(plan.cycle)
      for (const p of plan.phases) await enregistrerPhase(p)
      for (const s of plan.seances) await enregistrerSeancePlanifiee(s)
    } catch (erreur) {
      // Écriture interrompue : on retire tout le cycle (phases et séances comprises), sans rien laisser d'orphelin.
      await supprimerCycle(plan.cycle.id).catch(() => {})
      throw erreur
    }
    setPlanPropose({ cycleId: plan.cycle.id, phrase: phraseBandeauPlanPropose(plan), manques: plan.manques })
    await montrer(plan.cycle.id)
  }

  // « Supprimer » un brouillon : écrit tout de suite (pas de file), puis le plan se relit.
  // Si c'était le cycle montré, `cycleDuPlan` reprend la main.
  const supprimerUnBrouillon = async (cycleId: string) => {
    await supprimerBrouillon(cycleId)
    if (choisiId.current === cycleId) choisiId.current = undefined
    enAttente.current.delete(`cycle-${cycleId}`)
    return lire()
  }

  return {
    donnees, moteur, echecLecture, echecEcriture, planPropose, recharger, montrer, changerCycle, changerPhase, changerSeances,
    changerNiveau, changerObjectifs, creer, proposer, supprimerUnBrouillon,
  }
}
