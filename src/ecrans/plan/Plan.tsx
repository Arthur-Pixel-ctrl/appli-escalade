import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { jourLocal, lireProfil } from '../../donnees/base.ts'
import type { AccentPhase, Cycle, DouleurDeclaree, ExercicePerso, FormeDuJour, NiveauDetail, ObjectifSpecifique, PhaseCycle, Profil, Reglages, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { PROFIL_VIDE, poutreEffective } from '../../donnees/profil.ts'
import { niveauAffiche, niveauChoisi } from '../../donnees/niveaux.ts'
import type { CibleElement } from '../../assistant/elements.ts'
import { Assistant } from './Assistant.tsx'
import { ETAT_INITIAL, reduire } from './Assistant.outils.ts'
import { avecDate, avecSaut, enregistrerCycle, enregistrerPhase, enregistrerSeancePlanifiee, finCycle, joursPossibles, lireCycles, lireExercicesPerso, lirePlanDuCycle, sansSaut, statutSeance, supprimerBrouillon, supprimerCycle } from '../../donnees/plan.ts'
import { ecrire, lireTous, lireUn, supprimer, surDonneesChangees } from '../../donnees/stockage.ts'
import { genererCycle, toutesLesFiches } from '../../regles/index.ts'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
import type { Demande } from '../../miseEnPage/navigation.ts'
import { useCompteLie } from '../donneesDuJour.ts'
import { avantDeCommencer, rienAVoir, type ContenuAvantDeCommencer } from '../controlesDuJour.ts'
import type { DemandeLancement } from '../lancement.ts'
import { AvantDeCommencer } from './AvantDeCommencer.tsx'
import { AUCUN_AVERTISSEMENT, arretsEnPremier, avecGarde, calculerAvertissements, decalerAuLendemain, entreesDesSeances, formeDuRepere, ranger } from './avertissementsPlan.ts'
import { CommentPreparer, type CheminDePreparation } from './CommentPreparer.tsx'
import '../../styles/plan.css'
import { Bibliotheque } from '../exercices/Bibliotheque.tsx'
import { NouveauCycle } from './NouveauCycle.tsx'
import { LigneAutreCycle, MesCycles } from './MesCycles.tsx'
import { nombreDeCycles } from './MesCycles.outils.ts'
import { estPremierCycle, phraseBandeauPlanPropose } from './NouveauCycle.outils.ts'
import { cycleDuPlan, nouveauCycleVide, semaineParDefaut, type DemandeCycle } from './Plan.outils.ts'
import { positionDeLaSemaine, semaineAChange } from './VueSemaine.outils.ts'
import { joursEntre } from '../../regles/base.ts'
import { VueCycle, type ObjectifChoisi } from './VueCycle.tsx'
import { VuePhase, type ChangementSeances } from './VuePhase.tsx'
import { VueSemaine } from './VueSemaine.tsx'
import type { RetourSeance } from './ActionsSeance.tsx'
import { EditeurSeance } from './EditeurSeance.tsx'
import { PageSeance } from './PageSeance.tsx'
import { marqueDeSeance, prochaineSeance } from './seances.outils.ts'
import { ApercuSeance, SeancesVoisines } from './ApercuSeance.tsx'
import { cyclesDeLaFrise, jourEnLettres, seancesParJour, voisines, type Ouverture, type PlanDeCycle } from './frise.outils.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { DeplacerSurFrise } from './DeplacerSurFrise.tsx'
import { LegendeSeances } from './LegendePlan.tsx'
import { EtiquettesSeance } from '../../composants/EtiquettesSeance.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { Frise } from '../../composants/Frise.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import type { FamilleSeance } from '../../composants/couleursSeance.ts'
import { PhaseEtroite } from './PhaseEtroite.tsx'
import { SemaineEtroite } from './SemaineEtroite.tsx'
import { phraseSeanceDeplacee } from './semaine.outils.ts'

const DELAI_NOUVEL_ESSAI_MS = 5000

type Vue = 'cycle' | 'phase' | 'semaine'
// Ce que l'espace Plan montre : le cycle et ses vues, la page U-04 « Comment préparer », ou la page Exercices.
type Page = 'plan' | 'preparer' | 'exercices'

// L'horloge hors du rendu : « maintenant » ne se lit que dans une action (clic), jamais en affichant.
const instantMaintenant = () => new Date().toISOString()

const borner = (numero: number, max: number) => Math.min(Math.max(1, Math.round(numero)), max)

// Choix de vue (encre = sélectionné).
function SelecteurVue({ vue, onChoisir }: { vue: Vue; onChoisir: (v: Vue) => void }) {
  return (
    <div className="choix trois" role="group" aria-label="Vue du plan">
      <button type="button" aria-pressed={vue === 'cycle'} onClick={() => onChoisir('cycle')}>Cycle</button>
      <button type="button" aria-pressed={vue === 'phase'} onClick={() => onChoisir('phase')}>Phase</button>
      <button type="button" aria-pressed={vue === 'semaine'} onClick={() => onChoisir('semaine')}>Semaine</button>
    </div>
  )
}

interface Donnees {
  cycle: Cycle
  autre: Cycle | undefined // l'autre cycle utile, proposé en une ligne (cycle en cours ou brouillon)
  cycles: Cycle[] // tous les cycles : « Mes cycles » (O-14)
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  objectifs: ObjectifSpecifique[]
  voisins: PlanDeCycle[] // les cycles d'avant et d'après, montrés sur la frise
}

async function lireDonnees(choisiId: string | undefined): Promise<Donnees | null> {
  const cycles = await lireCycles()
  const { montre: cycle, autre } = cycleDuPlan(cycles, jourLocal(), choisiId)
  if (!cycle) return null
  const { phases, seances } = await lirePlanDuCycle(cycle.id)
  const ids = new Set(phases.map((p) => p.id))
  const objectifs = (await lireTous<ObjectifSpecifique>('objectifsSpecifiques')).filter((o) => ids.has(o.phaseId))
  const voisins = await Promise.all(cyclesDeLaFrise(cycle, cycles).filter((c) => c.id !== cycle.id)
    .map(async (c) => ({ cycle: c, ...await lirePlanDuCycle(c.id) })))
  return { cycle, autre, cycles, phases, seances, objectifs, voisins }
}

// Ce que le moteur a besoin de savoir en plus du plan : douleurs, forme du jour, séances faites, réglages, exercices perso.
interface DonneesMoteur {
  exercicesPerso: ExercicePerso[]
  douleurs: DouleurDeclaree[]
  formes: FormeDuJour[]
  realisees: SeanceRealisee[]
  reglages: Reglages | undefined
  maintenant: string // l'instant de la lecture : le moteur n'a pas d'horloge
}

async function lireDonneesMoteur(): Promise<DonneesMoteur> {
  const [exercicesPerso, douleurs, formes, realisees, reglages] = await Promise.all([
    lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs'), lireTous<FormeDuJour>('formes'),
    lireTous<SeanceRealisee>('seancesRealisees'), lireUn<Reglages>('reglages', 'reglages'),
  ])
  return { exercicesPerso, douleurs, formes, realisees, reglages, maintenant: new Date().toISOString() }
}

// Espace Plan (Préparer) : le cycle et ses trois vues, à toutes les largeurs. Les écritures passent par `src/donnees/plan.ts`.
// `onOuvrirProfil` : ouvre la rubrique Profil (donné par la mise en page) ; sans lui, la fenêtre n'affiche pas le lien.
// `semaineInitiale` : ouvre le Plan en vue Semaine sur ce numéro (borné au cycle) ; sans elle, il s'ouvre sur la frise (vue Cycle).
// `preparerInitial` : ouvre le Plan sur U-04 « Comment préparer » (demande venue d'un autre espace).
// `seanceInitialeId` : ouvre une séance (page U-03 sous 1 024 px ; sur large, sa semaine avec la fiche focalisée).
// `onLancer`, `onOuvrirDebrief`, `onAller` : lancer une séance, revoir un débrief, aller renseigner une séance pas faite.
export function Plan({ onOuvrirProfil, onEnregistrerProfil, semaineInitiale, preparerInitial, seanceInitialeId, onLancer, onOuvrirDebrief, onAller }: {
  onOuvrirProfil?: () => void
  /** Enregistre le profil (H11 : le choix de la poutre fait dans « Nouveau cycle » s'écrit dans le profil). */
  onEnregistrerProfil?: (p: Profil) => Promise<void>
  semaineInitiale?: number
  preparerInitial?: boolean
  seanceInitialeId?: string
  onLancer: (demande: DemandeLancement) => void
  onOuvrirDebrief: (realiseeId: string) => void
  onAller: (demande: Demande) => void
}) {
  const large = useEcranLarge()
  const compteLie = useCompteLie()
  // La page de séance (U-03), sous 1 024 px seulement : l'identifiant de la séance ouverte.
  const [pageSeance, setPageSeance] = useState<string | null>(null)
  // « Séance retirée. » : annoncé dans la zone d’état de la semaine étroite, comme sur large (même retour à toutes les largeurs).
  const [annonceRetrait, setAnnonceRetrait] = useState('')
  // L'éditeur de séance (§ 7.8) : l'identifiant de la séance qu'il modifie ; il remplace la page de cette séance.
  const [editeurId, setEditeurId] = useState<string | null>(null)
  // Au retour de l'éditeur, le focus va sur « Modifier la séance » (RU-14).
  const focusModifier = useRef(false)
  // Ce qui s'est passé après « Déplacer », « Sauter »… : porte sur une séance, comme le message l'indique.
  const [retour, setRetour] = useState<(RetourSeance & { seanceId: string }) | null>(null)
  // Séance à ouvrir dès que le plan est lu (demande d'un autre espace).
  const [seanceDemandee, setSeanceDemandee] = useState(seanceInitialeId)
  const [seanceVue, setSeanceVue] = useState(seanceInitialeId)
  if (seanceInitialeId !== seanceVue) {
    setSeanceVue(seanceInitialeId)
    if (seanceInitialeId !== undefined) setSeanceDemandee(seanceInitialeId)
  }
  // La séance qui doit recevoir le focus quand elle est à l'écran : sa ligne (étroit) ou sa fiche (large), RU-14.
  const focusSeance = useRef<string | undefined>(undefined)
  const [donnees, setDonnees] = useState<Donnees | null | undefined>(undefined) // undefined = chargement
  const [echecLecture, setEchecLecture] = useState(false)
  const [echecEcriture, setEchecEcriture] = useState(false)
  const [page, setPage] = useState<Page>(preparerInitial ? 'preparer' : 'plan')
  // Le chemin choisi dans U-04 : il ouvre la fenêtre « Nouveau cycle » (null = fermée).
  const [chemin, setChemin] = useState<CheminDePreparation | null>(null)
  // La fenêtre « Mes cycles » (O-14, M-3).
  const [mesCycles, setMesCycles] = useState(false)
  // L'entraîneur virtuel (D-23, O-10) : panneau à droite sur large, page plein écran sous 1 024 px.
  // La conversation reste ici : fermer le panneau ne l'efface pas, le Plan la garde tant qu'il est ouvert.
  const [entraineurOuvert, setEntraineurOuvert] = useState(false)
  const [conversation, envoyerAssistant] = useReducer(reduire, ETAT_INITIAL)
  const origineEntraineur = useRef('plan-entraineur')
  // La case que l'élément survolé vise (contour pointillé) et celle que « Voir dans le plan » désigne (contour plein).
  const [visee, setVisee] = useState<string | null>(null)
  const [voulue, setVoulue] = useState<string | null>(null)
  const [ficheOuverteId, setFicheOuverteId] = useState<string | undefined>(undefined)
  // Le cycle choisi dans cette visite (après une création, ou par « Ouvrir ») : une ref suffit, rien ne s'affiche avec lui.
  const choisiId = useRef<string | undefined>(undefined)
  // Vrai tant que la semaine d'ouverture reste à choisir : au premier chargement, puis quand on change de cycle.
  const vueAChoisir = useRef(semaineInitiale === undefined)
  // D'où l'on est parti vers U-04 ou Exercices : le focus y revient au retour (RU-14).
  const retourFocus = useRef<string | undefined>(undefined)
  const [vue, setVue] = useState<Vue>(semaineInitiale !== undefined ? 'semaine' : 'cycle')
  const [ordrePhase, setOrdrePhase] = useState<1 | 2 | 3>(semaineInitiale !== undefined ? positionDeLaSemaine(borner(semaineInitiale, 12)).ordre : 1)
  const [numeroSemaine, setNumeroSemaine] = useState(semaineInitiale !== undefined ? borner(semaineInitiale, 12) : 1)
  const [changeAilleurs, setChangeAilleurs] = useState(false)
  // La demande d’Aujourd’hui change alors que le Plan est déjà là : il suit. On compare pendant l'affichage
  // (et non dans un effet) pour ne pas faire un second affichage.
  const [semaineVue, setSemaineVue] = useState(semaineInitiale)
  if (semaineInitiale !== semaineVue) {
    setSemaineVue(semaineInitiale)
    if (semaineInitiale !== undefined) {
      setNumeroSemaine(borner(semaineInitiale, 12))
      setOrdrePhase(positionDeLaSemaine(borner(semaineInitiale, 12)).ordre)
      setVue('semaine')
    }
  }
  const [preparerVu, setPreparerVu] = useState(preparerInitial)
  if (preparerInitial !== preparerVu) {
    setPreparerVu(preparerInitial)
    if (preparerInitial) setPage('preparer')
  }
  const vueRef = useRef<Vue>(semaineInitiale !== undefined ? 'semaine' : 'cycle')
  const numeroRef = useRef(semaineInitiale !== undefined ? borner(semaineInitiale, 12) : 1)
  const [profil, setProfil] = useState<Profil | null>(null)
  const [moteur, setMoteur] = useState<DonneesMoteur | null>(null)
  // La feuille « Avant de commencer » : la séance qu'on veut lancer et ce qu'il y a à lire avant.
  const [avant, setAvant] = useState<{ demande: Extract<DemandeLancement, { type: 'plan' }>; contenu: ContenuAvantDeCommencer } | null>(null)
  // Ce que le générateur vient de proposer : montré en tête de la vue 12 semaines (jamais bloquant).
  const [planPropose, setPlanPropose] = useState<{ cycleId: string; phrase: string; manques: string[] } | null>(null)
  // La frise : la case ouverte, la famille de la légende montrée seule, la séance qu'on déplace.
  const [ouverture, setOuverture] = useState<Ouverture | null>(null)
  const [famille, setFamille] = useState<FamilleSeance | null>(null)
  const [deplaceeId, setDeplaceeId] = useState<string | null>(null)
  // Les écritures en attente, une par document : un changement n'est jamais perdu, il est retenté.
  const enAttente = useRef(new Map<string, () => Promise<void>>())
  const minuteur = useRef<number | undefined>(undefined)

  const recharger = useCallback(() => {
    lireDonnees(choisiId.current).then((d) => {
      // Le Plan s'ouvre sur la frise (vue Cycle) ; Phase et Semaine s'ouvriront sur la semaine du jour.
      if (d && vueAChoisir.current) {
        vueAChoisir.current = false
        const numero = semaineParDefaut(d.cycle, jourLocal())
        setNumeroSemaine(numero)
        setOrdrePhase(positionDeLaSemaine(numero).ordre)
        setVue('cycle')
      }
      setDonnees(d); setEchecLecture(false); setChangeAilleurs(false)
    }).catch(() => setEchecLecture(true))
  }, [])
  useEffect(() => {
    recharger()
    lireProfil().then(setProfil).catch(() => {})
    const lireMoteur = () => lireDonneesMoteur().then(setMoteur).catch(() => {})
    void lireMoteur()
    const arreterMoteur = surDonneesChangees(() => { void lireMoteur() })
    // Un changement venu d'un autre appareil : dans la vue Semaine, on ne remplace pas ce que tu édites,
    // on le signale si la semaine affichée a changé (la dernière modification gagne).
    const arreterPlan = surDonneesChangees(() => {
      if (enAttente.current.size > 0) return
      lireDonnees(choisiId.current).then((d) => {
        setEchecLecture(false)
        setDonnees((ancien) => {
          if (vueRef.current === 'semaine' && ancien && d && semaineAChange(ancien, d, numeroRef.current)) {
            setChangeAilleurs(true)
            return ancien
          }
          return d
        })
      }).catch(() => setEchecLecture(true))
    })
    return () => { arreterMoteur(); arreterPlan() }
  }, [recharger])
  useEffect(() => { vueRef.current = vue; numeroRef.current = numeroSemaine }, [vue, numeroSemaine])
  useEffect(() => () => window.clearTimeout(minuteur.current), [])
  // Au retour sur le plan, le focus revient au bouton qui a ouvert U-04 ou Exercices (RU-14).
  // La vue Semaine lit d'abord ses données (silhouette) : on réessaie un instant avant d'abandonner.
  useEffect(() => {
    if (page !== 'plan' || retourFocus.current === undefined) return
    let essais = 0
    const minuteurFocus = window.setInterval(() => {
      const bouton = document.getElementById(retourFocus.current ?? '')
      if (bouton) bouton.focus({ preventScroll: true })
      // Le bouton peut être dans un repli refermé (« Réglages du cycle » à l'étroit) : le focus va alors au titre de la vue.
      else if (essais === 19) document.querySelector<HTMLElement>('main h1[tabindex="-1"]')?.focus({ preventScroll: true })
      if (bouton || ++essais >= 20) { retourFocus.current = undefined; window.clearInterval(minuteurFocus) }
    }, 50)
    return () => window.clearInterval(minuteurFocus)
  }, [page])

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

  // Chaque changement s'affiche tout de suite, puis s'enregistre.
  const changerCycle = (c: Cycle) => {
    setDonnees((d) => d && { ...d, cycle: c })
    sauver(`cycle-${c.id}`, () => enregistrerCycle(c))
  }
  const changerPhase = (p: PhaseCycle) => {
    setDonnees((d) => d && { ...d, phases: d.phases.map((x) => (x.id === p.id ? p : x)) })
    sauver(`phase-${p.id}`, () => enregistrerPhase(p))
  }
  // (UX-03, 13/12) Les objectifs sont ceux du cycle : la même liste est enregistrée sur chacune de ses phases,
  // parce que le moteur de vérification les lit phase par phase (quotas, P-10 à P-12, W-18).
  const changerObjectifs = (choisis: ObjectifChoisi[]) => {
    if (!donnees) return
    const maintenant = new Date().toISOString()
    const parPhase = donnees.phases.map((phase) => {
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
    const idsPhases = new Set(donnees.phases.map((p) => p.id))
    setDonnees((d) => d && { ...d, objectifs: [...d.objectifs.filter((o) => !idsPhases.has(o.phaseId)), ...parPhase.flatMap((x) => x.nouveaux)] })
    sauver(`objectifs-${donnees.cycle.id}`, async () => {
      for (const { retires, ajoutes } of parPhase) {
        for (const o of retires) await supprimer('objectifsSpecifiques', o.id)
        for (const o of ajoutes) await ecrire('objectifsSpecifiques', o)
      }
    })
  }
  // Séances posées, copiées, déplacées ou retirées depuis la vue Phase.
  const changerSeances = ({ ecrites, retirees }: ChangementSeances) => {
    setDonnees((d) => {
      if (!d) return d
      const gardees = d.seances.filter((s) => !retirees.includes(s.id) && !ecrites.some((e) => e.id === s.id))
      return { ...d, seances: [...gardees, ...ecrites].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)) }
    })
    for (const s of ecrites) sauver(`seance-${s.id}`, () => enregistrerSeancePlanifiee(s))
    for (const id of retirees) sauver(`seance-${id}`, () => supprimer('seancesPlanifiees', id))
  }
  // R-9 : changer de niveau n'efface ni étape ni partie ; seul le champ `niveauDetail` bouge.
  const changerNiveau = (niveau: NiveauDetail, effacerNiveauxPropres: boolean) => {
    if (!donnees) return
    changerCycle({ ...donnees.cycle, niveauDetail: niveau })
    if (!effacerNiveauxPropres) return
    const aEffacer = donnees.seances.filter((s) => s.niveauDetail !== undefined)
    const misesAJour = aEffacer.map((s) => { const { niveauDetail: _retire, ...reste } = s; return reste as SeancePlanifiee })
    setDonnees((d) => d && { ...d, seances: d.seances.map((s) => misesAJour.find((m) => m.id === s.id) ?? s) })
    for (const s of misesAJour) sauver(`seance-${s.id}`, () => enregistrerSeancePlanifiee(s))
  }

  // (H11) La poutre choisie dans « Nouveau cycle » est un choix du profil : on l'y écrit s'il a changé, puis on le rend.
  const profilApresChoixPoutre = async (demande: DemandeCycle): Promise<Profil | null> => {
    if (!profil || demande.poutreChoisie === undefined || poutreEffective(profil) === demande.poutreChoisie) return profil
    const change: Profil = { ...profil, poutreChoisie: demande.poutreChoisie }
    if (onEnregistrerProfil) await onEnregistrerProfil(change)
    setProfil(change)
    return change
  }

  const creer = async (demande: DemandeCycle) => {
    await profilApresChoixPoutre(demande)
    const { cycle, phases } = nouveauCycleVide(demande, instantMaintenant(), () => crypto.randomUUID())
    await enregistrerCycle(cycle)
    for (const p of phases) await enregistrerPhase(p)
    montrerLeNouveau(cycle.id, true)
  }

  // Le cycle qu'on vient de créer devient le cycle montré, sur le plan (et non sur U-04).
  // `vueDuJour` : ouvrir la vue que la date du jour désigne (OU § 7.13) ; faux quand l'appelant a déjà choisi la vue.
  const montrerLeNouveau = (cycleId: string, vueDuJour: boolean) => {
    choisiId.current = cycleId
    vueAChoisir.current = vueDuJour
    setOuverture(null)
    setDeplaceeId(null)
    setChemin(null)
    setPage('plan')
    recharger()
  }
  // « Ouvrir » de la ligne « autre cycle » : il devient le cycle montré, avec sa vue d'ouverture.
  const ouvrirAutreCycle = (cycleId: string) => { montrerLeNouveau(cycleId, true) }
  // « Ouvrir » de « Mes cycles » : le cycle devient le cycle montré, dans la vue Cycle (O-14).
  const ouvrirDepuisMesCycles = (cycleId: string) => {
    setMesCycles(false)
    setVue('cycle')
    montrerLeNouveau(cycleId, false)
  }
  // « Supprimer » un brouillon : la suppression est écrite tout de suite (pas de file), puis le plan se relit.
  // Si c'était le cycle montré, `cycleDuPlan` reprend la main ; s'il ne reste aucun cycle, la fenêtre se ferme.
  const supprimerUnBrouillon = async (cycleId: string) => {
    await supprimerBrouillon(cycleId)
    if (choisiId.current === cycleId) choisiId.current = undefined
    for (const cle of [...enAttente.current.keys()]) if (cle === `cycle-${cycleId}`) enAttente.current.delete(cle)
    if (nombreDeCycles(await lireCycles()) === 0) setMesCycles(false)
    if (donnees?.cycle.id === cycleId) vueAChoisir.current = true // le cycle montré a disparu : on rouvre le suivant à sa vue du jour
    recharger()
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
    // Le profil qui sert à générer porte le choix de la poutre fait dans la fenêtre, même sans profil enregistré.
    const profilDuPlan = (await profilApresChoixPoutre(demande)) ?? PROFIL_VIDE
    const plan = genererCycle({
      profil: profil === null && demande.poutreChoisie !== undefined ? { ...profilDuPlan, poutreChoisie: demande.poutreChoisie } : profilDuPlan, douleurs, exercicesPerso,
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
    // Après « Proposer un plan », toujours la vue Cycle avec le bandeau du générateur, même si le cycle couvre aujourd'hui.
    setVue('cycle')
    montrerLeNouveau(plan.cycle.id, false)
  }

  // D-18 : les avertissements sont calculés ici, une seule fois, et passés aux trois vues.
  // Le calcul se refait à chaque changement du plan ; il n'empêche jamais d'enregistrer.
  const avertissements = useMemo(() => {
    if (!donnees || !moteur) return AUCUN_AVERTISSEMENT
    const brut = calculerAvertissements({
      cycle: donnees.cycle, phases: donnees.phases, seances: donnees.seances, objectifs: donnees.objectifs,
      profil: profil ?? PROFIL_VIDE, ...(moteur.reglages ? { reglages: { reglesSecurite: moteur.reglages.reglesSecurite } } : {}),
      exercicesPerso: moteur.exercicesPerso, douleurs: moteur.douleurs, formes: moteur.formes, realisees: moteur.realisees,
      aujourdhui: jourLocal(), maintenant: moteur.maintenant,
    })
    return ranger(brut, donnees.cycle.avertissementsGardes, donnees)
  }, [donnees, moteur, profil])

  // « Je garde ce choix » (ou « Revoir ») : seule la clé change dans le cycle.
  const garderAvertissement = (cle: string, garder: boolean) => {
    if (!donnees) return
    changerCycle({ ...donnees.cycle, avertissementsGardes: avecGarde(donnees.cycle.avertissementsGardes, cle, garder) })
  }
  // Correction en un clic de W-01 : la séance passe au lendemain (date + 1 jour).
  const decalerSeance = (seanceId: string): boolean => {
    const seance = donnees?.seances.find((s) => s.id === seanceId)
    const decalee = donnees && seance ? decalerAuLendemain(seance, donnees.cycle, donnees.phases) : null
    if (!decalee) return false
    changerSeances({ ecrites: [decalee], retirees: [] })
    return true
  }

  const ouvrirSemaine = (numero: number) => { setNumeroSemaine(numero); setOrdrePhase(positionDeLaSemaine(numero).ordre); setVue('semaine') }
  // Le numéro (1 à 12) de la semaine d'une séance du cycle montré.
  const numeroDeLaSeance = (s: SeancePlanifiee) => {
    const phase = donnees?.phases.find((p) => p.id === s.phaseId)
    return phase ? (phase.ordre - 1) * 4 + s.semaine : null
  }
  // Ouvrir une séance du plan : sa page sous 1 024 px ; sur large, sa semaine, avec sa fiche focalisée (OU § 4.5, § 7.13).
  const ouvrirSeance = (id: string) => {
    setAnnonceRetrait('')
    setRetour(null)
    setEditeurId(null)
    if (!large) { setPageSeance(id); return }
    const s = donnees?.seances.find((x) => x.id === id)
    const numero = s ? numeroDeLaSeance(s) : null
    if (numero === null) return
    ouvrirSemaine(numero)
    focusSeance.current = id
    setPageSeance(null)
  }
  // À la fermeture de la page, on revient d'où l'on vient : à la case de la frise, ou à la liste de la semaine, sur sa ligne.
  const fermerPage = () => {
    const s = donnees?.seances.find((x) => x.id === pageSeance)
    const numero = s ? numeroDeLaSeance(s) : null
    if (vue === 'semaine' && numero !== null && numero !== numeroSemaine) ouvrirSemaine(numero)
    focusSeance.current = pageSeance ?? undefined
    setPageSeance(null)
    setEditeurId(null)
    setRetour(null)
  }
  // Après « Retirer la séance » dans l'éditeur : elle n'existe plus, on revient à la liste, le focus sur le titre de la vue.
  const fermerApresRetrait = () => {
    const s = donnees?.seances.find((x) => x.id === pageSeance)
    const numero = s ? numeroDeLaSeance(s) : null
    if (numero !== null) ouvrirSemaine(numero)
    setOuverture(null)
    setPageSeance(null)
    setEditeurId(null)
    setRetour(null)
    setAnnonceRetrait('Séance retirée.')
    window.setTimeout(() => document.querySelector<HTMLElement>('main h1[tabindex="-1"]')?.focus({ preventScroll: true }), 100)
  }
  const fermerEditeur = () => { focusModifier.current = true; setEditeurId(null) }
  useEffect(() => {
    if (editeurId !== null || !focusModifier.current) return
    focusModifier.current = false
    document.getElementById('seance-modifier')?.focus({ preventScroll: true })
  }, [editeurId])

  // Une séance demandée par un autre espace s'ouvre dès que le plan est lu.
  useEffect(() => {
    if (seanceDemandee === undefined || !donnees) return
    setSeanceDemandee(undefined)
    ouvrirSeance(seanceDemandee)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seule la demande et la lecture du plan la déclenchent
  }, [seanceDemandee, donnees])
  // Passage à une structure large avec la page ouverte : elle se ferme, la fiche de la semaine est focalisée.
  useEffect(() => {
    if (large && pageSeance !== null) ouvrirSeance(pageSeance)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seul le changement de largeur la déclenche
  }, [large, pageSeance])
  // Le focus rejoint la ligne ou la fiche de la séance dès qu'elle est à l'écran (les vues lisent d'abord leurs données).
  useEffect(() => {
    if (focusSeance.current === undefined || pageSeance !== null || page !== 'plan') return
    let essais = 0
    // Sur la frise (vue Cycle), une séance est la case de son jour.
    const jour = donnees?.seances.find((s) => s.id === focusSeance.current)?.date
    const selecteur = vue === 'cycle' ? `[data-date="${jour}"]` : `[data-seance="${focusSeance.current}"]`
    const minuteurFocus = window.setInterval(() => {
      const cible = document.querySelector<HTMLElement>(selecteur)
      if (cible) cible.focus()
      if (cible || ++essais >= 40) { focusSeance.current = undefined; window.clearInterval(minuteurFocus) }
    }, 50)
    return () => window.clearInterval(minuteurFocus)
  }, [pageSeance, page, vue, numeroSemaine, donnees, deplaceeId])

  // ——— La frise ———
  const plans = useMemo((): PlanDeCycle[] => (donnees
    ? [...donnees.voisins, { cycle: donnees.cycle, phases: donnees.phases, seances: donnees.seances }].sort((a, b) => a.cycle.debut.localeCompare(b.cycle.debut))
    : []), [donnees])
  const parJour = useMemo(() => seancesParJour(plans, moteur?.realisees ?? [], jourLocal()), [plans, moteur])
  const semainesAvecArret = useMemo(() => new Set([...avertissements.parSemaine]
    .filter(([, entrees]) => formeDuRepere(entrees) === 'arret').map(([numero]) => `${donnees?.cycle.id}-${numero}`)), [avertissements, donnees?.cycle.id])

  // Toucher un autre cycle de la frise le montre : ses avertissements, ses réglages et ses actions suivent.
  const dansLeCycle = (cycleId: string, suite: () => void) => {
    setRetour(null)
    setDeplaceeId(null)
    if (donnees?.cycle.id === cycleId) { suite(); return }
    lireDonnees(cycleId).then((d) => { choisiId.current = cycleId; setDonnees(d); suite() }).catch(() => setEchecLecture(true))
  }
  const ouvrirCase = (seance: SeancePlanifiee) => dansLeCycle(seance.cycleId, () => setOuverture({ seanceId: seance.id }))
  const ouvrirJour = (date: string) => {
    const plan = plans.find((p) => p.cycle.debut <= date && date <= finCycle(p.cycle))
    if (!plan) return
    const lignes = parJour.get(date) ?? []
    const ligne = lignes.find((l) => l.statut === 'aujourdhui' || l.statut === 'a_venir') ?? lignes[0]
    if (vue === 'cycle') {
      if (ligne) ouvrirCase(ligne.seance)
      else dansLeCycle(plan.cycle.id, () => setOuverture({ date }))
      return
    }
    // Dans les vues Phase et Semaine, une case mène à sa semaine, et à la fiche de sa séance.
    dansLeCycle(plan.cycle.id, () => {
      ouvrirSemaine(Math.floor(joursEntre(plan.cycle.debut, date) / 7) + 1)
      focusSeance.current = ligne?.seance.id
    })
  }

  // Déplacer, sauter, annuler le saut : une seule façon d'écrire le plan, la file d'écriture (OU § 7.14).
  // Les règles (jours possibles, pas de rattrapage) viennent des fonctions pures de `src/donnees/plan.ts`.
  const modifierSeance = (id: string, changer: (s: SeancePlanifiee) => SeancePlanifiee, texteOk: string) => {
    const s = donnees?.seances.find((x) => x.id === id)
    if (!s) return
    try {
      changerSeances({ ecrites: [changer(s)], retirees: [] })
      setRetour({ seanceId: id, type: 'ok', texte: texteOk })
    } catch {
      setRetour({ seanceId: id, type: 'echec', texte: 'Le changement n’a pas été enregistré. Réessaie.' })
    }
  }
  const deplacerSeanceDuPlan = (id: string, jour: string) => modifierSeance(id, (s) => avecDate(s, jour, jourLocal()), phraseSeanceDeplacee(jour))
  const sauterSeanceDuPlan = (id: string) => modifierSeance(id, (s) => avecSaut(s, instantMaintenant()), 'Séance sautée.')
  const annulerSautDuPlan = (id: string) => modifierSeance(id, sansSaut, 'Saut annulé.')
  // (consolidation 02/12, audit phase 4 bis, I-3) Une séance lancée depuis le Plan passe par les contrôles du jour du carrefour ;
  // s'il n'y a rien à dire, elle part au premier toucher. On ne lance jamais sans avoir calculé les contrôles.
  const lancerDepuisLePlan = (d: DemandeLancement) => {
    if (d.type !== 'plan' || !donnees) { onLancer(d); return }
    const calculer = (m: DonneesMoteur) => {
      const contenu = avantDeCommencer({
        profil: profil ?? PROFIL_VIDE, ...(m.reglages ? { reglages: { reglesSecurite: m.reglages.reglesSecurite } } : {}),
        exercicesPerso: m.exercicesPerso, douleurs: m.douleurs, formes: m.formes, objectifs: donnees.objectifs,
        aujourdhui: jourLocal(), maintenant: instantMaintenant(),
      }, m.realisees, d.seance, donnees.cycle)
      if (rienAVoir(contenu)) onLancer(d)
      else setAvant({ demande: d, contenu })
    }
    if (moteur) calculer(moteur)
    // Pas encore lu : on le lit d'abord. Si la lecture échoue, on lance quand même (on avertit sans bloquer).
    else lireDonneesMoteur().then(calculer).catch(() => onLancer(d))
  }
  // ——— L'entraîneur virtuel (D-23) ———
  const ouvrirEntraineur = (origine: string) => { origineEntraineur.current = origine; setEntraineurOuvert(true) }
  const fermerEntraineur = () => { setEntraineurOuvert(false); setVisee(null) }
  // Au retour sur le plan, le focus revient au bouton qui a ouvert l'entraîneur (RU-14).
  const etaitOuvert = useRef(false)
  useEffect(() => {
    if (etaitOuvert.current && !entraineurOuvert) window.setTimeout(() => document.getElementById(origineEntraineur.current)?.focus({ preventScroll: true }), 50)
    etaitOuvert.current = entraineurOuvert
  }, [entraineurOuvert])
  // Surlignage : classes posées sur la case visée (fiche en large, ligne en étroit), sans toucher aux vues.
  useEffect(() => {
    const poser = (classe: string, seanceId: string | null) => {
      document.querySelectorAll(`.${classe}`).forEach((e) => e.classList.remove(classe))
      if (seanceId) document.querySelector(`[data-seance="${seanceId}"]`)?.classList.add(classe)
    }
    poser('zone-visee', entraineurOuvert && large ? visee : null)
    poser('zone-voulue', voulue)
  }, [visee, voulue, entraineurOuvert, large, vue, numeroSemaine, donnees, page, pageSeance])
  useEffect(() => {
    if (voulue === null) return
    const t = window.setTimeout(() => setVoulue(null), 6000)
    return () => window.clearTimeout(t)
  }, [voulue])
  // « Voir dans le plan » et « Modifier » : on relit le plan (l'élément vient peut-être d'être gardé), puis on ouvre la bonne vue.
  const voirDansLePlan = async (cible: CibleElement, options: { modifier: boolean; cycleId?: string }) => {
    if (options.cycleId !== undefined) choisiId.current = options.cycleId
    const d = await lireDonnees(choisiId.current).catch(() => null)
    if (!d) return
    setDonnees(d)
    setPage('plan'); setChemin(null)
    if (!large) setEntraineurOuvert(false) // la page se ferme : le plan s'ouvre sur la case visée
    const seance = cible.seanceId !== undefined ? d.seances.find((x) => x.id === cible.seanceId) : undefined
    const phaseDeLaSeance = seance ? d.phases.find((p) => p.id === seance.phaseId) : undefined
    if (seance && phaseDeLaSeance) {
      const numero = (phaseDeLaSeance.ordre - 1) * 4 + seance.semaine
      setVue('semaine'); setNumeroSemaine(numero); setOrdrePhase(phaseDeLaSeance.ordre)
      setVoulue(seance.id)
      focusSeance.current = seance.id
      // « Modifier » : sous 1 024 px, l'éditeur de la séance s'ouvre ; en large, la fiche de la semaine est déjà éditable.
      if (options.modifier && !large) { setPageSeance(seance.id); setEditeurId(seance.id) }
      return
    }
    if (cible.lundi !== undefined) {
      const numero = Math.floor(joursEntre(d.cycle.debut, cible.lundi) / 7) + 1
      if (numero >= 1 && numero <= d.cycle.nbSemaines) {
        setVue('semaine'); setNumeroSemaine(numero); setOrdrePhase(positionDeLaSemaine(numero).ordre)
        return
      }
    }
    if (cible.ordrePhase !== undefined) { setVue('phase'); setOrdrePhase(cible.ordrePhase); return }
    setVue('cycle')
  }
  const ouvrirFicheDeSource = (ficheId: string) => {
    retourFocus.current = 'plan-entraineur'
    setFicheOuverteId(ficheId)
    setPage('exercices')
  }
  const panneauEntraineur = entraineurOuvert && (
    <Assistant
      etat={conversation} envoyer={envoyerAssistant} large={large}
      cycleId={donnees?.cycle.id} niveauDuCycle={donnees ? niveauChoisi({}, donnees.cycle) : 'detaille'}
      premierCycle={estPremierCycle(donnees?.cycles ?? [])}
      onFermer={fermerEntraineur} onOuvrirProfil={onOuvrirProfil} onChangementPlan={recharger}
      onVoir={(cible, options) => { void voirDansLePlan(cible, options) }} onSurvol={(cible) => setVisee(cible?.seanceId ?? null)}
      onOuvrirFiche={ouvrirFicheDeSource}
    />
  )
  // Large : le panneau est à droite du plan, qui reste visible et modifiable. Étroit : une page plein écran à la place du plan.
  const avecEntraineur = (contenu: React.ReactNode) => (
    entraineurOuvert && !large
      ? <main className="ecran assistant-ecran">{panneauEntraineur}</main>
      : <div className={`plan-et-entraineur${entraineurOuvert ? ' avec-panneau' : ''}`}>{contenu}{panneauEntraineur}</div>
  )

  const habituel = profil?.grimpeSouventEnGroupe ? 'groupe' : 'solo'
  const actionsSeance = {
    habituel: habituel as 'solo' | 'groupe', compteLie, retour,
    onLancer: lancerDepuisLePlan, onRevoirDebrief: onOuvrirDebrief,
    onRenseigner: (seancePlanifieeId: string) => onAller({ espace: 'Progression', renseigner: { seancePlanifieeId } }),
    onDeplacer: deplacerSeanceDuPlan, onSauter: sauterSeanceDuPlan, onAnnulerSaut: annulerSautDuPlan,
  }

  const fenetre = chemin !== null && (
    <NouveauCycle chemin={chemin} profil={profil} premierCycle={estPremierCycle([donnees?.cycle, donnees?.autre].filter((c) => c !== undefined))} onProposer={proposer} onCommencerVide={creer} onAnnuler={() => setChemin(null)} onOuvrirProfil={onOuvrirProfil} />
  )
  // Aller sur U-04 ou sur Exercices, en retenant le bouton d'où l'on part pour lui rendre le focus au retour.
  const aller = (suite: Page, origine: string) => { retourFocus.current = origine; setPage(suite) }
  const revenir = () => { setPage('plan') }
  const aUnCycle = donnees !== null

  if (donnees === undefined) {
    return (
      <main className="ecran chargement" aria-busy={!echecLecture}>
        {echecLecture
          ? <Avertissement niveau="avertissement" titre="Ton plan ne s’est pas chargé">Recharge la page pour réessayer.</Avertissement>
          : <div className="chargement-forme"><div className="silhouette titre-silhouette" /></div>}
      </main>
    )
  }

  if (page === 'exercices') return <Bibliotheque onRetour={revenir} {...(ficheOuverteId !== undefined ? { ficheInitialeId: ficheOuverteId } : {})} />

  // U-04 : sans cycle, c'est l'écran du Plan ; avec un cycle, on y vient par « Nouveau cycle » et « ← Plan » en revient.
  if (page === 'preparer' || donnees === null) {
    return avecEntraineur(
      <>
        <CommentPreparer
          aUnCycle={aUnCycle}
          onRetour={revenir}
          // « Avec l'entraîneur » ouvre l'entraîneur virtuel (D-23) ; le générateur reste derrière « Proposer un plan » de « Sur mesure ».
          onChoisir={(c) => { if (c === 'entraineur') ouvrirEntraineur('plan-avec-entraineur'); else setChemin(c) }}
          onExercices={() => aller('exercices', aUnCycle ? 'plan-exercices' : 'plan-parcourir-exercices')}
        />
        {fenetre}
      </>,
    )
  }

  const aujourdhui = jourLocal()
  const attenteMoteur = <div className="chargement-forme"><div className="silhouette titre-silhouette" /></div>
  const deplacee = donnees.seances.find((s) => s.id === deplaceeId)
  // La case ouverte de la frise, si sa séance existe encore ; sur large, le panneau montre à défaut la prochaine séance.
  const prochaine = moteur ? prochaineSeance(donnees.seances, moteur.realisees, aujourdhui) : undefined
  const demandee: Ouverture | null = deplacee ? { seanceId: deplacee.id } : ouverture ?? (large && prochaine ? { seanceId: prochaine.id } : null)
  const seanceOuverte = demandee && 'seanceId' in demandee ? donnees.seances.find((s) => s.id === demandee.seanceId) : undefined
  const caseOuverte = demandee && 'date' in demandee ? { date: demandee.date } : seanceOuverte ? { date: seanceOuverte.date, seance: seanceOuverte } : null
  const deplacerSurLaFrise = (id: string, jour: string) => {
    deplacerSeanceDuPlan(id, jour)
    setDeplaceeId(null)
    setOuverture({ seanceId: id })
  }
  // L'autre cycle utile n'est rappelé en une ligne que si la frise ne le montre pas déjà (dates qui se chevauchent, trop loin).
  const autreHorsFrise = donnees.autre && !plans.some((p) => p.cycle.id === donnees.autre!.id) ? donnees.autre : undefined
  const outils = (
    <>
      <button type="button" id="plan-exercices" className="bouton-second" onClick={() => aller('exercices', 'plan-exercices')}>
        <Icone nom="bibliotheque" taille={20} /> Exercices
      </button>
      <button type="button" id="plan-entraineur" className="bouton-second" aria-expanded={entraineurOuvert} onClick={() => (entraineurOuvert ? fermerEntraineur() : ouvrirEntraineur('plan-entraineur'))}>
        Entraîneur
      </button>
    </>
  )
  // L'en-tête commun des trois vues, bâti une fois ici et posé par chaque vue sous son titre (OU § 7.3) :
  // la frise, sa légende, le choix de vue. « Exercices » et « Entraîneur » : à côté du choix sur large, en bas de page à l'étroit.
  const selecteurVue = (
    <div className="plan-commun">
      {autreHorsFrise && (
        <LigneAutreCycle
          autre={autreHorsFrise} aujourdhui={aujourdhui} nombreDeCycles={nombreDeCycles(donnees.cycles)}
          onOuvrir={() => ouvrirAutreCycle(autreHorsFrise.id)} onMesCycles={() => setMesCycles(true)}
        />
      )}
      <div className="plan-frise-tete">
        {/* Sans les séances faites, « pas faite » s'afficherait un instant partout : on les attend. */}
        {moteur ? (
          <Frise
            plans={plans} realisees={moteur.realisees} aujourdhui={aujourdhui}
            {...(vue === 'semaine' ? { semaineOuverte: { cycleId: donnees.cycle.id, numero: numeroSemaine } } : {})}
            {...(vue === 'phase' ? { phaseOuverte: { cycleId: donnees.cycle.id, ordre: ordrePhase } } : {})}
            {...(vue === 'cycle' && caseOuverte ? { jourOuvert: caseOuverte.date } : {})}
            {...(vue === 'cycle' ? { famille } : {})}
            {...(vue === 'cycle' && deplacee ? { joursPossibles: joursPossibles(deplacee, aujourdhui) } : {})}
            semainesAvecArret={semainesAvecArret}
            onJour={(date) => (deplacee ? deplacerSurLaFrise(deplacee.id, date) : ouvrirJour(date))}
            onSemaine={(cycleId, numero) => dansLeCycle(cycleId, () => ouvrirSemaine(numero))}
            onPhase={(cycleId, ordre) => dansLeCycle(cycleId, () => { setOrdrePhase(ordre); setVue('phase') })}
          />
        ) : <div className="frise-attente" />}
        {vue === 'cycle' && (deplacee ? (
          <DeplacerSurFrise
            key={deplacee.id} seance={deplacee} jours={joursPossibles(deplacee, aujourdhui)}
            onChoisir={(jour) => deplacerSurLaFrise(deplacee.id, jour)}
            onAnnuler={() => { focusSeance.current = deplacee.id; setDeplaceeId(null) }}
          />
        ) : <LegendeSeances plans={plans} famille={famille} onFamille={setFamille} />)}
      </div>
      <div className="plan-commun-vues">
        <SelecteurVue vue={vue} onChoisir={(v) => { setDeplaceeId(null); setVue(v) }} />
        {large && outils}
      </div>
    </div>
  )
  // La page de séance (U-03) remplace la vue sous 1 024 px ; si la séance a disparu entre-temps, on garde la liste.
  const seancePage = !large && pageSeance !== null ? donnees.seances.find((s) => s.id === pageSeance) : undefined
  const contenuSeance = () => {
    if (!seancePage) return null
    if (!moteur) return attenteMoteur
    if (editeurId === seancePage.id) {
      return (
        <EditeurSeance
          seance={seancePage} seances={donnees.seances} cycle={donnees.cycle} phases={donnees.phases} realisees={moteur.realisees} aujourdhui={aujourdhui}
          avertissements={avertissements} onChangerSeances={changerSeances} onGarder={garderAvertissement} onDecaler={decalerSeance}
          onRetour={fermerEditeur} onSeanceRetiree={fermerApresRetrait}
        />
      )
    }
    const realisee = moteur.realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seancePage.id)
    return (
      <PageSeance
        seance={seancePage} statut={statutSeance(seancePage, moteur.realisees, aujourdhui, donnees.seances)}
        marque={marqueDeSeance(seancePage, moteur.realisees, aujourdhui, donnees.seances)} cycle={donnees.cycle} phases={donnees.phases}
        origine={vue === 'semaine' ? `Semaine ${numeroDeLaSeance(seancePage) ?? numeroSemaine}` : 'Plan'} niveau={niveauAffiche(seancePage, donnees.cycle)}
        fiches={toutesLesFiches(moteur.exercicesPerso)} avertissements={avertissements} aujourdhui={aujourdhui}
        habituel={actionsSeance.habituel} compteLie={compteLie} {...(realisee ? { realiseeId: realisee.id } : {})}
        retour={retour?.seanceId === seancePage.id ? retour : null}
        onRetour={fermerPage} onLancer={lancerDepuisLePlan} onRevoirDebrief={onOuvrirDebrief}
        onRenseigner={() => actionsSeance.onRenseigner(seancePage.id)}
        onDeplacer={(jour) => deplacerSeanceDuPlan(seancePage.id, jour)} onSauter={() => sauterSeanceDuPlan(seancePage.id)}
        onAnnulerSaut={() => annulerSautDuPlan(seancePage.id)}
        onModifier={() => setEditeurId(seancePage.id)}
        onChangerSeance={(s) => changerSeances({ ecrites: [s], retirees: [] })}
        onDecaler={() => {
          const ok = decalerSeance(seancePage.id)
          if (ok) setRetour({ seanceId: seancePage.id, type: 'ok', texte: 'Séance décalée au lendemain.' })
          return ok
        }}
        onGarder={garderAvertissement}
      />
    )
  }
  // Ce que la fenêtre (étroit) ou le panneau (large) montre de la case ouverte.
  const contenuDeLaCase = () => {
    if (!caseOuverte || !moteur) return null
    const { date, seance } = caseOuverte
    const { avant: precedente, apres: suivante } = voisines(parJour, seance ? { seanceId: seance.id } : { date })
    const autres = <SeancesVoisines {...(precedente ? { avant: precedente } : {})} {...(suivante ? { apres: suivante } : {})} onOuvrir={ouvrirCase} />
    if (!seance) {
      const numero = Math.floor(joursEntre(donnees.cycle.debut, date) / 7) + 1
      return (
        <>
          <div className="apercu-tete"><p className="libelle">Repos</p>{autres}</div>
          <button type="button" className="bouton-second" onClick={() => { setOuverture(null); ouvrirSemaine(numero) }}>Ouvrir la semaine {numero}</button>
        </>
      )
    }
    const realisee = moteur.realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seance.id)
    return (
      <>
        <div className="apercu-tete"><EtiquettesSeance seance={seance} />{autres}</div>
        <ApercuSeance
          key={seance.id}
          ligne={{ seance, statut: statutSeance(seance, moteur.realisees, aujourdhui, donnees.seances) }}
          marque={marqueDeSeance(seance, moteur.realisees, aujourdhui, donnees.seances)}
          aujourdhui={aujourdhui} brouillon={donnees.cycle.etat === 'brouillon'} niveau={niveauAffiche(seance, donnees.cycle)}
          habituel={actionsSeance.habituel} compteLie={compteLie} fiches={toutesLesFiches(moteur.exercicesPerso)}
          avertissements={arretsEnPremier(entreesDesSeances(avertissements, [seance.id]))}
          actionsAvertissements={{
            propres: [], liees: [],
            peutDecaler: (e) => e.avertissement.code === 'W-01' && e.seanceId === seance.id && decalerAuLendemain(seance, donnees.cycle, donnees.phases) !== null,
            onDecaler: () => { if (decalerSeance(seance.id)) setRetour({ seanceId: seance.id, type: 'ok', texte: 'Séance décalée au lendemain.' }) },
            onGarder: (e) => garderAvertissement(e.cle, true), onRouvrir: (e) => garderAvertissement(e.cle, false),
          }}
          {...(realisee ? { realiseeId: realisee.id } : {})}
          retour={retour?.seanceId === seance.id ? retour : null}
          // Une fenêtre à la fois (RU-10) : elle se ferme avant « Avant de commencer » ou une autre page.
          onLancer={(d) => { setOuverture(null); lancerDepuisLePlan(d) }}
          onRevoirDebrief={onOuvrirDebrief} onRenseigner={() => actionsSeance.onRenseigner(seance.id)}
          onDeplacer={() => { setRetour(null); setOuverture(null); setDeplaceeId(seance.id) }}
          onAnnulerSaut={() => annulerSautDuPlan(seance.id)}
          onVoir={() => { setOuverture(null); ouvrirSeance(seance.id) }}
        />
      </>
    )
  }
  const seanceMontree = large ? (
    caseOuverte && (
      <section className="fiche apercu-panneau" aria-labelledby="titre-apercu">
        <h2 className="sous-titre" id="titre-apercu">
          {/* Rien d'ouvert : le panneau propose la prochaine séance, et le dit. */}
          {ouverture || deplacee ? majuscule(jourEnLettres(caseOuverte.date)) : `${caseOuverte.date === aujourdhui ? 'Séance du jour' : 'Prochaine séance'} · ${jourEnLettres(caseOuverte.date)}`}
        </h2>
        {contenuDeLaCase()}
      </section>
    )
  ) : prochaine && (
    <button type="button" className="carte-du-jour" aria-haspopup="dialog" onClick={() => ouvrirCase(prochaine)}>
      <PastilleSeance qualite={prochaine.qualite} />
      <span className="carte-du-jour-texte">
        <span className="mention">{prochaine.date === aujourdhui ? 'Séance du jour' : `Prochaine séance · ${jourEnLettres(prochaine.date)}`}</span>
        <strong>{prochaine.solo.nom}</strong>
      </span>
      <Icone nom="suivant" taille={24} />
    </button>
  )
  const feuilleAvant = avant && (
    <AvantDeCommencer
      nomSeance={avant.demande.seance.solo.nom} contenu={avant.contenu} onFermer={() => setAvant(null)}
      onCommencer={() => { const d = avant.demande; setAvant(null); onLancer(d) }}
    />
  )
  return avecEntraineur(
    <main className="ecran plan-ecran">
      {feuilleAvant}
      {mesCycles && (
        <MesCycles
          cycles={donnees.cycles} aujourdhui={aujourdhui} montreId={donnees.cycle.id}
          onOuvrir={ouvrirDepuisMesCycles} onSupprimer={supprimerUnBrouillon} onFermer={() => setMesCycles(false)}
        />
      )}
      {echecEcriture && (
        <Avertissement niveau="avertissement" titre="Changement pas encore enregistré">Nouvel essai dans quelques secondes. Tes changements restent à l’écran.</Avertissement>
      )}
      {planPropose && planPropose.cycleId === donnees.cycle.id && vue === 'cycle' && (
        <div className="pile">
          <Avertissement niveau="information" titre={planPropose.phrase} />
          {planPropose.manques.map((m) => <Avertissement key={m} niveau="information" titre={m} />)}
        </div>
      )}
      {seancePage ? contenuSeance() : vue === 'semaine' && !large ? (
        moteur ? (
          <SemaineEtroite
            cycle={donnees.cycle}
            phases={donnees.phases}
            seances={donnees.seances}
            realisees={moteur.realisees}
            aujourdhui={aujourdhui}
            numero={borner(numeroSemaine, donnees.cycle.nbSemaines)}
            selecteurVue={selecteurVue}
            avertissements={avertissements}
            changeAilleurs={changeAilleurs}
            onVoirNouvelle={recharger}
            onChoisirSemaine={ouvrirSemaine}
            onChangerSeances={changerSeances}
            onOuvrirSeance={ouvrirSeance}
            onGarder={garderAvertissement}
            onOuvrirProfil={onOuvrirProfil}
            annonceInitiale={annonceRetrait}
          />
        ) : attenteMoteur
      ) : vue === 'semaine' ? (
        <VueSemaine
          cycle={donnees.cycle}
          phases={donnees.phases}
          seances={donnees.seances}
          realisees={moteur?.realisees}
          aujourdhui={aujourdhui}
          numero={borner(numeroSemaine, donnees.cycle.nbSemaines)}
          selecteurVue={selecteurVue}
          changeAilleurs={changeAilleurs}
          onVoirNouvelle={recharger}
          onChoisirSemaine={ouvrirSemaine}
          onChangerSeances={changerSeances}
          avertissements={avertissements}
          onDecaler={decalerSeance}
          onGarder={garderAvertissement}
          onOuvrirProfil={onOuvrirProfil}
          actionsSeance={actionsSeance}
        />
      ) : vue === 'phase' ? (
        // Même données et mêmes fonctions des deux côtés : seule la disposition change avec la largeur.
        large ? (
          <VuePhase
            cycle={donnees.cycle}
            phases={donnees.phases}
            seances={donnees.seances}
            aujourdhui={aujourdhui}
            ordre={ordrePhase}
            selecteurVue={selecteurVue}
            onChoisirPhase={setOrdrePhase}
            onChangerSeances={changerSeances}
            avertissements={avertissements}
            onOuvrirSeance={ouvrirSeance}
          />
        ) : (
          <PhaseEtroite
            cycle={donnees.cycle}
            phases={donnees.phases}
            seances={donnees.seances}
            aujourdhui={aujourdhui}
            ordre={ordrePhase}
            selecteurVue={selecteurVue}
            onChoisirPhase={setOrdrePhase}
            onChangerSeances={changerSeances}
            avertissements={avertissements}
            onOuvrirSeance={ouvrirSeance}
            onOuvrirSemaine={ouvrirSemaine}
          />
        )
      ) : (
        <VueCycle
          cycle={donnees.cycle}
          phases={donnees.phases}
          seances={donnees.seances}
          objectifs={donnees.objectifs}
          aujourdhui={aujourdhui}
          onCycle={changerCycle}
          onPhase={changerPhase}
          onObjectifs={changerObjectifs}
          onNiveau={changerNiveau}
          onNouveauCycle={() => aller('preparer', 'plan-nouveau-cycle')}
          nombreDeCycles={nombreDeCycles(donnees.cycles)}
          onMesCycles={() => setMesCycles(true)}
          onOuvrirSemaine={ouvrirSemaine}
          selecteurVue={selecteurVue}
          seanceMontree={seanceMontree}
          avertissements={avertissements}
          onGarder={garderAvertissement}
          onOuvrirProfil={onOuvrirProfil}
        />
      )}
      {!large && !seancePage && <div className="plan-outils">{outils}</div>}
      {!large && !seancePage && vue === 'cycle' && caseOuverte && !deplacee && (
        <Feuille titre={majuscule(jourEnLettres(caseOuverte.date))} onFermer={() => { setOuverture(null); setRetour(null) }}>{contenuDeLaCase()}</Feuille>
      )}
    </main>,
  )
}
