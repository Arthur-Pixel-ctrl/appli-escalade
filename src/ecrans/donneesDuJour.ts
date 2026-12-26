// Lecture du plan en cours et de ce qui sert à la séance du jour, et l'état du compte et de la synchronisation.
// Un seul chemin vers le plan : `lirePlanEnCours` (amendement 7 de D-22), jamais `lireSeancesEntre`.
import { useCallback, useEffect, useState } from 'react'
import type {
  Cycle, DateISO, DouleurDeclaree, ExercicePerso, FormeDuJour, ObjectifSpecifique, PhaseCycle, Reglages, ResultatTest,
  SeancePlanifiee, SeanceRealisee,
} from '../donnees/modele.ts'
import { comptesDisponibles } from '../compte/client.ts'
import { useSession } from '../compte/session.ts'
import { useEnLigne } from '../compte/useEnLigne.ts'
import { lireCycles, lireExercicesPerso, lirePlanEnCours } from '../donnees/plan.ts'
import { lireEtat, lireTous, lireUn, surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { etatSynchroCourt, surEtatSynchro, synchroEnCours } from '../synchro/automatique.ts'
import { compterEnAttente } from '../synchro/synchro.ts'

export interface DonneesDuJour {
  /** Tous les cycles non supprimés : l'accueil en tire son état quand aucun plan ne couvre aujourd'hui. */
  cycles: Cycle[]
  plan: { cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] } | null
  realisees: SeanceRealisee[]
  exercicesPerso: ExercicePerso[]
  douleurs: DouleurDeclaree[]
  formes: FormeDuJour[]
  objectifs: ObjectifSpecifique[]
  reglages: Reglages | undefined
  /** Les résultats de tests : servent au rappel du bilan de départ et de fin (H14). */
  resultatsTests: ResultatTest[]
}

async function lire(aujourdhui: DateISO): Promise<DonneesDuJour> {
  const plan = await lirePlanEnCours(aujourdhui)
  const cycles = (await lireCycles()).filter((c) => !c.supprimeLe)
  const [realisees, exercicesPerso, douleurs, formes, objectifs, reglages, resultatsTests] = await Promise.all([
    lireTous<SeanceRealisee>('seancesRealisees'), lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs'),
    lireTous<FormeDuJour>('formes'), lireTous<ObjectifSpecifique>('objectifsSpecifiques'), lireUn<Reglages>('reglages', 'reglages'),
    lireTous<ResultatTest>('resultatsTests'),
  ])
  const idsPhases = new Set(plan?.phases.map((p) => p.id))
  return { cycles, plan, realisees, exercicesPerso, douleurs, formes, objectifs: objectifs.filter((o) => idsPhases.has(o.phaseId)), reglages, resultatsTests }
}

/** Les données du plan en cours ; `donnees` reste `undefined` pendant la première lecture. Relues après chaque écriture ou arrivée du serveur. */
export function useDonneesDuJour(aujourdhui: DateISO): { donnees: DonneesDuJour | undefined; echec: boolean } {
  const [donnees, setDonnees] = useState<DonneesDuJour | undefined>(undefined)
  const [echec, setEchec] = useState(false)
  const relire = useCallback(
    () => lire(aujourdhui).then((d) => { setDonnees(d); setEchec(false) }).catch(() => setEchec(true)),
    [aujourdhui],
  )
  useEffect(() => {
    void relire()
    const arrets = [surDonneesChangees(() => { void relire() }), surEcriture(() => { void relire() })]
    return () => arrets.forEach((arreter) => arreter())
  }, [relire])
  return { donnees, echec }
}

/** Vrai pendant qu'une synchronisation tourne : sans plan encore, l'écran dit « Ton plan arrive… ». */
export function useSynchroEnCours(): boolean {
  const [enCours, setEnCours] = useState(synchroEnCours())
  useEffect(() => surEtatSynchro(() => setEnCours(synchroEnCours())), [])
  return enCours
}

/** Vrai quand cet appareil est lié au compte connecté : seulement alors, les séances partent au serveur. */
export function useCompteLie(): boolean {
  const session = useSession()
  const [lie, setLie] = useState(false)
  useEffect(() => {
    if (!comptesDisponibles || !session.userId) return
    let actif = true
    lireEtat<string | null>('compteId').then((id) => { if (actif) setLie(id === session.userId) }).catch(() => {})
    return () => { actif = false }
  }, [session.userId])
  return comptesDisponibles && session.userId !== null && lie
}

/** La mention « À JOUR », « HORS LIGNE »… : seulement si l'appareil est lié à un compte (sinon rien n'est envoyé). */
export function useMentionSynchro(): string | null {
  const { userId } = useSession()
  const enLigne = useEnLigne()
  const lie = useCompteLie()
  const enCours = useSynchroEnCours()
  const [enAttente, setEnAttente] = useState(0)
  useEffect(() => {
    if (!comptesDisponibles || !userId) return
    let actif = true
    const relire = () => { compterEnAttente().then((n) => { if (actif) setEnAttente(n) }).catch(() => {}) }
    relire()
    const arrets = [surEtatSynchro(relire), surEcriture(relire), surDonneesChangees(relire)]
    return () => { actif = false; arrets.forEach((arreter) => arreter()) }
  }, [userId])
  return lie ? etatSynchroCourt({ enLigne, enCours, enAttente }) : null
}
