import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Frise } from '../../composants/Frise.tsx'
import { Icone } from '../../composants/Icone.tsx'
import type { FamilleSeance } from '../../composants/couleursSeance.ts'
import type { DateISO, ObjectifSpecifique, SeancePlanifiee } from '../../donnees/modele.ts'
import { niveauAffiche, niveauChoisi } from '../../donnees/niveaux.ts'
import { estSeanceDeTests } from '../../donnees/seanceTests.ts'
import { avecDate, avecSaut, estUnBilan, joursPossibles, lireSeancePlanifiee, sansSaut, statutSeance } from '../../donnees/plan.ts'
import type { Profil } from '../../donnees/profil.ts'
import { ecrireAppareil, lireAppareil } from '../../donnees/stockage.ts'
import { toutesLesFiches } from '../../regles/index.ts'
import type { CibleElement } from '../../assistant/elements.ts'
import type { Demande } from '../../miseEnPage/navigation.ts'
import { useAujourdhui } from '../../miseEnPage/useAujourdhui.ts'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { bilanDuMoment, placerTests, testsPrevus } from '../Bilan.outils.ts'
import type { BilanDeCycle } from '../bilan/tableau.outils.ts'
import { CetteSemaine } from '../CetteSemaine.tsx'
import { useCompteLie, useMentionSynchro } from '../donneesDuJour.ts'
import { Bibliotheque } from '../exercices/Bibliotheque.tsx'
import { FenetreSeanceLibre } from '../FenetreSeanceLibre.tsx'
import type { FicheSeanceGardee } from '../accueil.outils.ts'
import type { DemandeLancement } from '../lancement.ts'
import { SeanceDuJour } from '../SeanceDuJour.tsx'
import type { RetourSeance } from './ActionsSeance.tsx'
import { Assistant } from './Assistant.tsx'
import { ETAT_INITIAL, reduire } from './Assistant.outils.ts'
import { AUCUN_AVERTISSEMENT, calculerAvertissements, conseilsDuJour, decalerAuLendemain, nonRenseignesDe, ranger } from './avertissementsPlan.ts'
import { ChoisirObjectifs, objectifsDuCycle } from './ChoisirObjectifs.tsx'
import { CommentPreparer } from './CommentPreparer.tsx'
import { ComposerCycle } from './ComposerCycle.tsx'
import { copierAuJour, joursPourCopier } from './copier.outils.ts'
import { DeplacerSurFrise } from './DeplacerSurFrise.tsx'
import { EditeurSeance } from './EditeurSeance.tsx'
import { FenetreCycle } from './FenetreCycle.tsx'
import { FenetreJour } from './FenetreJour.tsx'
import { FenetrePhase } from './FenetrePhase.tsx'
import { FenetreSemaine } from './FenetreSemaine.tsx'
import type { Fenetre } from './fenetres.ts'
import { jourEnLettres } from './frise.outils.ts'
import { LegendeSeances, LireLeCalendrier, PHRASE_TOUCHER_LA_FRISE } from './LegendePlan.tsx'
import { LigneAutreCycle, MesCycles } from './MesCycles.tsx'
import { nombreDeCycles } from './MesCycles.outils.ts'
import { NouveauCycle } from './NouveauCycle.tsx'
import { estPremierCycle, joursPreselectionnes } from './NouveauCycle.outils.ts'
import { PageSeance } from './PageSeance.tsx'
import { Renseigner, type ARenseigner } from './Renseigner.tsx'
import { cycleAMontrer, semaineDuJour } from './Plan.outils.ts'
import { marqueDeSeance } from './seances.outils.ts'
import { libelleDuJour, phraseSeanceAjoutee, phraseSeanceDeplacee } from './semaine.outils.ts'
import { usePlan, type DonneesPlan } from './usePlan.ts'
import { ValiderCycle } from './ValiderCycle.tsx'
import '../../styles/plan.css'
import '../../styles/composer-cycle.css'

// Ce que l'espace Plan montre : la page elle-même, « Comment préparer » (U-04), ou les exercices.
type Page = 'plan' | 'preparer' | 'exercices'

export type DemandePlan = Extract<Demande, { espace: 'Plan' }>

interface Props {
  profil: Profil
  /** Augmente à chaque retour à l'accueil (logo ou « Plan ») : tout ce qui est ouvert ici se referme (H45). */
  retoursAccueil?: number
  onEnregistrerProfil?: (p: Profil) => Promise<void>
  onOuvrirProfil?: () => void
  onCompte: () => void
  onLancer: (demande: DemandeLancement) => void
  onOuvrirDebrief: (realiseeId: string) => void
  onOuvrirTests: (demande?: BilanDeCycle) => void
  /** Ouvrir la page sur une semaine, une séance ou « Comment préparer » (demande d'un autre écran). */
  demande?: DemandePlan
  seanceGardee?: FicheSeanceGardee
  onTerminerSeanceGardee?: () => void
  onReprendreSeanceGardee?: () => void
  onAbandonnerSeanceGardee?: () => void
  reprisePerdue?: boolean
}

const caseDuJour = (date: DateISO) => document.querySelector<HTMLElement>(`[data-date="${date}"]`)

// La page Plan (refonte-frise.md § 3) : la frise, la séance du jour, cette semaine, les outils.
// Toucher la frise ouvre une fenêtre ; une seule à la fois.
export function Plan({
  profil, retoursAccueil = 0, onEnregistrerProfil, onOuvrirProfil, onCompte, onLancer, onOuvrirDebrief, onOuvrirTests, demande,
  seanceGardee, onTerminerSeanceGardee, onReprendreSeanceGardee, onAbandonnerSeanceGardee, reprisePerdue,
}: Props) {
  const large = useEcranLarge()
  const compteLie = useCompteLie()
  const mentionSynchro = useMentionSynchro()
  const plan = usePlan(profil, onEnregistrerProfil)
  const { donnees, moteur, montrer, changerSeances } = plan
  const aujourdhui = useAujourdhui()
  // Un nouveau jour : les statuts, le cycle montré et « Cette semaine » peuvent avoir changé.
  const jourLu = useRef(aujourdhui)
  const { recharger } = plan
  useEffect(() => {
    if (jourLu.current === aujourdhui) return
    jourLu.current = aujourdhui
    recharger()
  }, [aujourdhui, recharger])

  // `cycleId` : la fenêtre d'une semaine, d'une phase ou d'un cycle touché sur la frise parle de ce cycle-là,
  // sans changer celui que la page montre. Absent : le cycle montré.
  const [fenetre, setFenetre] = useState<(Fenetre & { cycleId?: string }) | null>(null)
  const [seanceLibre, setSeanceLibre] = useState<{ seance?: SeancePlanifiee } | null>(null)
  const [deplacement, setDeplacement] = useState<{ id: string; geste: 'deplacer' | 'copier' } | null>(null)
  // La page d'une séance (U-03) ou son éditeur (§ 7.8), à toutes les largeurs.
  const [pageSeance, setPageSeance] = useState<{ id: string; editeur: boolean } | null>(null)
  // « Séance par séance » (H38) : le cycle qu'on compose et la semaine montrée. La page Plan reste dessous, cachée.
  const [composition, setComposition] = useState<{ cycleId: string; numero: number } | null>(null)
  // « Renseigner une séance » (U-02) : une page de plus au-dessus du Plan, qui reste dessous, caché (H48).
  const [aRenseigner, setARenseigner] = useState<ARenseigner | null>(null)
  const [retour, setRetour] = useState<(RetourSeance & { seanceId: string }) | null>(null)
  const [annonce, setAnnonce] = useState('')
  // « Touche un jour… » : jusqu’à la première fenêtre ouverte sur cet appareil. `undefined` : pas encore lu.
  const [friseDejaOuverte, setFriseDejaOuverte] = useState<boolean | undefined>(undefined)
  useEffect(() => { lireAppareil<boolean>('friseDejaOuverte').then((v) => setFriseDejaOuverte(v === true)).catch(() => {}) }, [])
  if (fenetre !== null && friseDejaOuverte === false) {
    setFriseDejaOuverte(true)
    void ecrireAppareil('friseDejaOuverte', true).catch(() => {})
  }
  // La case qui retrouve le focus quand « Déplacer » ou « Copier » est annulé, une fois la frise réactivée.
  const aFocaliser = useRef<DateISO | undefined>(undefined)
  useEffect(() => {
    if (deplacement !== null || aFocaliser.current === undefined) return
    caseDuJour(aFocaliser.current)?.focus({ preventScroll: true })
    aFocaliser.current = undefined
  }, [deplacement])
  // Après la création d’un cycle : le haut de la page et son titre, pas le bouton d’où l’on venait.
  const cycleCree = useRef(false)
  const [famille, setFamille] = useState<FamilleSeance | null>(null)
  const [page, setPage] = useState<Page>(demande?.preparer ? 'preparer' : 'plan')
  const [nouveauCycle, setNouveauCycle] = useState(false)
  // L'entraîneur virtuel (D-23, O-10) : panneau à droite sur large, page plein écran sous 1 024 px.
  // La conversation reste ici : fermer le panneau ne l'efface pas.
  const [entraineurOuvert, setEntraineurOuvert] = useState(false)
  const [conversation, envoyerAssistant] = useReducer(reduire, ETAT_INITIAL)
  const [visee, setVisee] = useState<string | null>(null)
  const [ficheOuverteId, setFicheOuverteId] = useState<string | undefined>(undefined)
  // Une fenêtre à ouvrir dès que la frise est à l'écran (demande, « Voir dans le plan ») : sa case reçoit d'abord
  // le focus, qui y reviendra à la fermeture (RU-14).
  const [aOuvrir, setAOuvrir] = useState<{ date: DateISO; fenetre: Fenetre; editer?: boolean } | null>(null)
  // Une demande arrive alors que la page est déjà là : on la suit (comparée pendant l'affichage, sans second tour).
  const [aTraiter, setATraiter] = useState(demande)
  const [demandeVue, setDemandeVue] = useState(demande)
  if (demande !== demandeVue) {
    setDemandeVue(demande)
    setATraiter(demande)
    if (demande?.preparer) setPage('preparer')
  }
  const origineEntraineur = useRef('plan-entraineur')
  // D'où l'on est parti vers « Comment préparer » ou les exercices : le focus y revient (RU-14).
  const retourFocus = useRef<string | undefined>(undefined)
  // Ce qui a ouvert la fenêtre d'où part une page de séance, et l'endroit où l'on en était.
  const origine = useRef<{ element: HTMLElement | null; defilement: number }>({ element: null, defilement: 0 })

  const plans = useMemo(() => donnees?.plans ?? [], [donnees])
  const montre = plans.find((p) => p.cycle.id === donnees?.montreId)
  const toutes = plans.flatMap((p) => p.seances)
  const trouver = (id: string | undefined) => toutes.find((s) => s.id === id)
  const seancesDe = (cycleId: string) => [...plans, ...(donnees?.enCours ? [donnees.enCours] : [])].find((p) => p.cycle.id === cycleId)?.seances ?? []
  const planDe = (s: SeancePlanifiee) => plans.find((p) => p.cycle.id === s.cycleId)

  // Une fenêtre, une page ou un déplacement qui porte sur une séance disparue (autre appareil) se ferme proprement.
  if (donnees !== undefined) {
    if (fenetre?.type === 'jour' && fenetre.seanceId !== undefined) {
      const s = trouver(fenetre.seanceId)
      if (!s) setFenetre(null)
      else if (s.date !== fenetre.date) setFenetre({ ...fenetre, date: s.date })
    }
    if (pageSeance && !trouver(pageSeance.id)) {
      setPageSeance(null)
      setAnnonce('Cette séance n’est plus dans le plan.')
    }
    if (deplacement && !trouver(deplacement.id)) setDeplacement(null)
    if (composition && !plans.some((p) => p.cycle.id === composition.cycleId)) setComposition(null)
  }

  // La page d'une séance disparue s'est fermée toute seule : le focus ne doit pas se perdre (RU-14).
  useEffect(() => {
    if (annonce !== '' && document.activeElement === document.body) document.querySelector<HTMLElement>('main:not([hidden]) h1')?.focus({ preventScroll: true })
  }, [annonce])

  const zone = () => document.querySelector('.zone-contenu')
  const ouvrir = (f: Fenetre & { cycleId?: string }) => {
    if (fenetre === null) origine.current = { element: document.activeElement as HTMLElement | null, defilement: zone()?.scrollTop ?? 0 }
    setRetour(null)
    // D'une fenêtre à l'autre, on reste sur le même cycle.
    setFenetre({ ...(fenetre?.cycleId !== undefined ? { cycleId: fenetre.cycleId } : {}), ...f })
  }
  const fermer = () => {
    setRetour(null)
    setFenetre(null)
    // Une fenêtre qui en remplace une autre (« Mes cycles », les points à travailler) ne sait plus d'où l'on vient :
    // si le focus s'est perdu, on le rend à ce qui avait ouvert la première (RU-14).
    requestAnimationFrame(() => {
      const { element } = origine.current
      if (document.activeElement === document.body && element?.isConnected) element.focus({ preventScroll: true })
    })
  }
  // Un cycle qui n'est pas sur la frise est d'abord montré : sans lui, la fenêtre n'aurait rien à lire.
  const ouvrirDans = (cycleId: string, f: Fenetre) => {
    setDeplacement(null)
    if (plans.some((p) => p.cycle.id === cycleId)) ouvrir({ ...f, cycleId })
    else void montrer(cycleId).then((d) => { if (d) ouvrir({ ...f, cycleId }) })
  }
  // La séance du jour et « Cette semaine » parlent du cycle en cours, qui n'est pas toujours sur la frise affichée.
  const ouvrirSeance = (s: SeancePlanifiee) => {
    const f: Fenetre = { type: 'jour', date: s.date, seanceId: s.id }
    setDeplacement(null)
    if (planDe(s)) ouvrir(f)
    else void montrer(s.cycleId).then((d) => { if (d) ouvrir(f) })
  }

  // ——— La page d'une séance ———
  const voirPage = (id: string, editeur = false) => { setFenetre(null); setRetour(null); setAnnonce(''); setPageSeance({ id, editeur }) }
  const fermerPage = () => {
    const date = trouver(pageSeance?.id)?.date
    const { element, defilement } = origine.current
    setPageSeance(null)
    setRetour(null)
    // La page Plan est restée montée, cachée : on y revient au même endroit, sur ce qui l'avait ouverte.
    requestAnimationFrame(() => {
      zone()?.scrollTo(0, defilement)
      const cible = element?.isConnected && element !== document.body ? element : date !== undefined ? caseDuJour(date) : null
      cible?.focus({ preventScroll: true })
    })
  }
  // ——— Renseigner une séance (H48) ———
  // Depuis une fenêtre, l'endroit d'où l'on vient est déjà noté : c'est la case de la frise.
  const renseigner = (d: ARenseigner) => {
    if (fenetre === null && seanceLibre === null) origine.current = { element: document.activeElement as HTMLElement | null, defilement: zone()?.scrollTop ?? 0 }
    setFenetre(null); setRetour(null); setAnnonce(''); setDeplacement(null); setARenseigner(d)
    zone()?.scrollTo(0, 0)
  }
  const annulerRenseigner = () => {
    const { element, defilement } = origine.current
    setARenseigner(null)
    requestAnimationFrame(() => {
      zone()?.scrollTo(0, defilement)
      const cible = element?.isConnected && element !== document.body ? element : document.querySelector<HTMLElement>('main:not([hidden]) h1')
      cible?.focus({ preventScroll: true })
    })
  }
  const ouvrirSeanceLibre = (seance?: SeancePlanifiee) => {
    // Depuis une fenêtre ou la page d'une séance, l'endroit d'où l'on vient est déjà noté.
    if (fenetre === null && pageSeance === null) origine.current = { element: document.activeElement as HTMLElement | null, defilement: zone()?.scrollTop ?? 0 }
    setFenetre(null)
    setSeanceLibre(seance ? { seance } : {})
  }
  const fermerApresRetrait = () => {
    setPageSeance(null)
    setRetour(null)
    if (composition) return
    setAnnonce('Séance retirée.')
  }
  // Au retour de l'éditeur, le focus va sur « Modifier la séance » (RU-14).
  const fermerEditeur = () => {
    if (composition) {
      const date = trouver(pageSeance?.id)?.date
      setPageSeance(null)
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-jour="${date}"]`)?.focus())
      return
    }
    setPageSeance((p) => p && { ...p, editeur: false })
    requestAnimationFrame(() => document.getElementById('seance-modifier')?.focus({ preventScroll: true }))
  }

  // ——— Séance par séance (H38) ———
  const composer = (cycleId: string) => {
    const p = plans.find((x) => x.cycle.id === cycleId)
    setFenetre(null); setDeplacement(null); setAnnonce('')
    setComposition({ cycleId, numero: (p && semaineDuJour(p.cycle, aujourdhui)?.numero) ?? 1 })
    zone()?.scrollTo(0, 0)
  }
  const fermerComposition = () => {
    setComposition(null)
    requestAnimationFrame(() => {
      zone()?.scrollTo(0, 0)
      document.querySelector<HTMLElement>('main:not([hidden]) h1')?.focus({ preventScroll: true })
    })
  }

  // Une séance de tests se fait dans « Mes tests » (H39), d'où qu'on la lance.
  const lancerSeance = (d: DemandeLancement) => {
    if (d.type !== 'plan' || !estSeanceDeTests(d.seance)) { onLancer(d); return }
    const c = donnees?.cycles.find((x) => x.id === d.seance.cycleId)
    const type = c && bilanDuMoment(c, aujourdhui)
    onOuvrirTests(c && type ? { type, cycle: c } : undefined)
  }

  // ——— Déplacer, copier, sauter : une seule façon d'écrire le plan, la file d'écriture (OU § 7.14) ———
  const modifierSeance = (id: string, changer: (s: SeancePlanifiee) => SeancePlanifiee, texteOk: string) => {
    const s = trouver(id)
    if (!s) return
    try {
      changerSeances({ ecrites: [changer(s)], retirees: [] })
      setRetour({ seanceId: id, type: 'ok', texte: texteOk })
    } catch {
      setRetour({ seanceId: id, type: 'echec', texte: 'Le changement n’a pas été enregistré. Réessaie.' })
    }
  }
  const deplacer = (id: string, jour: DateISO) => {
    const avant = trouver(id)?.date ?? jour
    modifierSeance(id, (s) => avecDate(s, jour, aujourdhui), phraseSeanceDeplacee(jour, avant))
  }
  const sauter = (id: string) => modifierSeance(id, (s) => avecSaut(s, new Date().toISOString()), 'Séance sautée.')
  const annulerSaut = (id: string) => modifierSeance(id, sansSaut, 'Saut annulé.')

  // « Déplacer » ou « Copier » sur la frise : le jour choisi, sa case reçoit le focus et la fenêtre montre le résultat.
  const poserSurLaFrise = (jour: DateISO) => {
    const source = trouver(deplacement?.id)
    const p = source && planDe(source)
    if (!source || !p || !deplacement) return
    let id = source.id
    if (deplacement.geste === 'deplacer') deplacer(id, jour)
    else {
      const copie = copierAuJour(source, jour, p.cycle, p.phases, new Date().toISOString(), crypto.randomUUID())
      if (!copie) return
      id = copie.id
      changerSeances({ ecrites: [copie], retirees: [] })
      setRetour({ seanceId: id, type: 'ok', texte: `Séance copiée au ${libelleDuJour(jour)}.` })
    }
    caseDuJour(jour)?.focus({ preventScroll: true })
    setDeplacement(null)
    setFenetre({ type: 'jour', date: jour, seanceId: id })
  }
  const annulerDeplacement = () => {
    // La case est encore désactivée tant que le choix est ouvert : le focus attend.
    aFocaliser.current = trouver(deplacement?.id)?.date
    setDeplacement(null)
  }

  // ——— Les demandes venues d'ailleurs ———
  useEffect(() => {
    if (aTraiter === undefined || donnees === undefined) return
    setATraiter(undefined)
    const { seanceId, semaine } = aTraiter
    if (seanceId !== undefined) {
      const s = trouver(seanceId)
      if (s) setAOuvrir({ date: s.date, fenetre: { type: 'jour', date: s.date, seanceId } })
      // La séance est d'un cycle qui n'est pas sur la frise : on le montre d'abord.
      else void lireSeancePlanifiee(seanceId).then(async (lue) => {
        if (lue && await montrer(lue.cycleId)) setAOuvrir({ date: lue.date, fenetre: { type: 'jour', date: lue.date, seanceId } })
      })
    } else if (semaine !== undefined && montre) {
      const numero = Math.min(Math.max(1, Math.round(semaine)), montre.cycle.nbSemaines)
      setAOuvrir({ date: aujourdhui, fenetre: { type: 'semaine', numero } })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seule la demande et la première lecture la déclenchent
  }, [aTraiter, donnees])
  useEffect(() => {
    if (!aOuvrir || !donnees || !moteur) return
    setAOuvrir(null)
    caseDuJour(aOuvrir.date)?.focus({ preventScroll: true })
    origine.current = { element: caseDuJour(aOuvrir.date), defilement: 0 }
    const f = aOuvrir.fenetre
    if (aOuvrir.editer && f.type === 'jour' && f.seanceId !== undefined) voirPage(f.seanceId, true)
    else setFenetre(f)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seule la frise à l'écran la déclenche
  }, [aOuvrir, donnees, moteur])

  // Au retour sur le plan, le focus revient au bouton qui a ouvert « Comment préparer » ou les exercices (RU-14).
  // La page se relit parfois d'abord (silhouette) : on réessaie un instant avant d'abandonner.
  useEffect(() => {
    // Les outils sont en bas du plan : la page qu'ils ouvrent commence en haut.
    if (page !== 'plan') { document.querySelector('.zone-contenu')?.scrollTo(0, 0); return }
    if (cycleCree.current) {
      cycleCree.current = false
      retourFocus.current = undefined
      requestAnimationFrame(() => {
        document.querySelector('.zone-contenu')?.scrollTo(0, 0)
        document.querySelector<HTMLElement>('main:not([hidden]) h1')?.focus({ preventScroll: true })
      })
      return
    }
    if (retourFocus.current === undefined) return
    let essais = 0
    const minuteur = window.setInterval(() => {
      const bouton = document.getElementById(retourFocus.current ?? '')
      if (bouton) bouton.focus()
      else if (essais === 19) document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
      if (bouton || ++essais >= 20) { retourFocus.current = undefined; window.clearInterval(minuteur) }
    }, 50)
    return () => window.clearInterval(minuteur)
  }, [page])
  const aller = (suite: Page, depuis: string) => { retourFocus.current = depuis; setFenetre(null); setPage(suite) }

  // ——— L'entraîneur virtuel (D-23) ———
  const ouvrirEntraineur = (depuis: string) => { origineEntraineur.current = depuis; setEntraineurOuvert(true) }
  const fermerEntraineur = () => { setEntraineurOuvert(false); setVisee(null) }
  // Au retour sur le plan, le focus revient au bouton qui a ouvert l'entraîneur (RU-14).
  const etaitOuvert = useRef(false)
  const voirDemande = useRef(false)
  useEffect(() => {
    if (etaitOuvert.current && !entraineurOuvert && !voirDemande.current) {
      window.setTimeout(() => document.getElementById(origineEntraineur.current)?.focus({ preventScroll: true }), 50)
    }
    etaitOuvert.current = entraineurOuvert
    voirDemande.current = false
  }, [entraineurOuvert])
  // La case de la séance survolée dans le panneau est entourée.
  const dateVisee = large && entraineurOuvert && visee !== null ? trouver(visee)?.date : undefined
  useEffect(() => {
    if (dateVisee === undefined) return
    const cible = caseDuJour(dateVisee)
    cible?.classList.add('zone-visee')
    return () => cible?.classList.remove('zone-visee')
  }, [dateVisee])
  // « Voir dans le plan » et « Modifier » : on relit le plan (l'élément vient peut-être d'être gardé),
  // puis on ouvre la bonne fenêtre, ou l'éditeur.
  const voirDansLePlan = async (cible: CibleElement, options: { modifier: boolean; cycleId?: string }) => {
    const d: DonneesPlan | null = await montrer(options.cycleId ?? donnees?.montreId ?? '')
    const vu = d?.plans.find((p) => p.cycle.id === d.montreId)
    if (!d || !vu) return
    setPage('plan'); setNouveauCycle(false); setPageSeance(null); setComposition(null)
    if (!large) { voirDemande.current = true; setEntraineurOuvert(false) }
    const seance = d.plans.flatMap((p) => p.seances).find((s) => s.id === cible.seanceId)
    if (seance) {
      setAOuvrir({ date: seance.date, fenetre: { type: 'jour', date: seance.date, seanceId: seance.id }, editer: options.modifier })
      return
    }
    const semaine = cible.lundi !== undefined ? semaineDuJour(vu.cycle, cible.lundi) : null
    if (semaine) setAOuvrir({ date: cible.lundi!, fenetre: { type: 'semaine', numero: semaine.numero } })
    else if (cible.ordrePhase !== undefined) setAOuvrir({ date: vu.cycle.debut, fenetre: { type: 'phase', ordre: cible.ordrePhase } })
    else setAOuvrir({ date: vu.cycle.debut, fenetre: { type: 'cycle' } })
  }
  // Retour à l'accueil (H45) : la page Plan telle qu'on l'ouvre, sur le cycle du jour. Rien n'est perdu : les séances
  // s'enregistrent à chaque geste, et la conversation avec l'entraîneur reste gardée.
  const retoursVus = useRef(retoursAccueil)
  useEffect(() => {
    if (retoursVus.current === retoursAccueil) return
    retoursVus.current = retoursAccueil
    // Le focus reste sur la barre : on ne le rend pas au bouton d'où l'on était parti, en bas de la page.
    retourFocus.current = undefined
    voirDemande.current = entraineurOuvert
    setPage('plan'); setNouveauCycle(false); setPageSeance(null); setComposition(null); setDeplacement(null)
    setFenetre(null); setSeanceLibre(null); setARenseigner(null); setRetour(null); setAnnonce(''); setFicheOuverteId(undefined)
    setEntraineurOuvert(false); setVisee(null)
    void montrer('')
  }, [retoursAccueil, entraineurOuvert, montrer])
  const panneauEntraineur = entraineurOuvert && (
    <Assistant
      etat={conversation} envoyer={envoyerAssistant} large={large}
      cycleId={montre?.cycle.id} niveauDuCycle={montre ? niveauChoisi({}, montre.cycle) : 'detaille'}
      premierCycle={estPremierCycle(donnees?.cycles ?? [])}
      onFermer={fermerEntraineur} onOuvrirProfil={onOuvrirProfil} onChangementPlan={plan.recharger}
      onVoir={(cible, options) => { void voirDansLePlan(cible, options) }} onSurvol={(cible) => setVisee(cible?.seanceId ?? null)}
      onOuvrirFiche={(ficheId) => { setFicheOuverteId(ficheId); aller('exercices', 'plan-entraineur') }}
    />
  )
  // Large : le panneau est à droite du plan, qui reste visible. Étroit : une page plein écran à la place du plan.
  const avecEntraineur = (contenu: ReactNode) => (
    entraineurOuvert && !large
      ? <main className="ecran assistant-ecran">{panneauEntraineur}</main>
      : <div className={`plan-et-entraineur${entraineurOuvert ? ' avec-panneau' : ''}`}>{contenu}{panneauEntraineur}</div>
  )

  if (donnees === undefined) {
    return (
      <main className="ecran chargement" aria-busy={!plan.echecLecture}>
        {plan.echecLecture
          ? <Avertissement niveau="avertissement" titre="Ton plan ne s’est pas chargé">Recharge la page pour réessayer.</Avertissement>
          : <div className="chargement-forme"><div className="silhouette titre-silhouette" /></div>}
      </main>
    )
  }

  if (page === 'exercices') {
    // Le cycle en cours n'est pas toujours sur la frise montrée : ses séances comptent aussi.
    const enCoursHorsFrise = donnees?.enCours && !plans.some((p) => p.cycle.id === donnees.enCours!.cycle.id) ? donnees.enCours.seances : []
    return (
      <Bibliotheque
        seances={[...toutes, ...enCoursHorsFrise]} realisees={moteur?.realisees ?? []} aujourdhui={aujourdhui} onChangerSeances={changerSeances}
        onRetour={() => { setFicheOuverteId(undefined); setPage('plan') }}
        {...(ficheOuverteId !== undefined ? { ficheInitialeId: ficheOuverteId } : {})}
      />
    )
  }

  if (page === 'preparer') {
    const dernierBilan = moteur?.realisees.filter((r) => !r.supprimeLe && estUnBilan(r)).map((r) => r.date).sort().at(-1)
    return avecEntraineur(
      <>
        <CommentPreparer
          onRetour={() => setPage('plan')}
          // « Avec l’entraîneur » ouvre l'entraîneur virtuel (D-23) ; le générateur reste derrière « Proposer un plan » de « Sur mesure ».
          onChoisir={(c) => { if (c === 'entraineur') ouvrirEntraineur('plan-avec-entraineur'); else setNouveauCycle(true) }}
          onExercices={() => aller('exercices', 'plan-parcourir-exercices')}
        />
        {nouveauCycle && (
          <NouveauCycle
            profil={profil} premierCycle={estPremierCycle(donnees?.cycles ?? [])}
            onProposer={async (d) => { await plan.proposer(d); cycleCree.current = true; setNouveauCycle(false); setPage('plan') }}
            onSeanceParSeance={async (d) => {
              const cycleId = await plan.creer(d)
              cycleCree.current = true
              setComposition({ cycleId, numero: 1 }); setNouveauCycle(false); setPage('plan')
            }}
            {...(dernierBilan !== undefined ? { dernierBilan } : {})}
            onAnnuler={() => setNouveauCycle(false)} onOuvrirProfil={onOuvrirProfil}
          />
        )}
      </>,
    )
  }

  const cycle = montre?.cycle
  const position = cycle ? semaineDuJour(cycle, aujourdhui) : null
  const titre = !cycle ? 'Plan' : position ? `Semaine ${position.numero} sur ${cycle.nbSemaines}` : cycle.nom
  const enCours = donnees?.enCours
  // Le brouillon montré est aussi le sujet de la fiche du jour : ses boutons sont en tête, elle ne les répète pas.
  const duJour = enCours?.cycle ?? cycleAMontrer(donnees?.cycles ?? [], aujourdhui)
  const brouillonDuJour = cycle?.etat === 'brouillon' && duJour?.id === cycle.id
  const brouillonEnTete = brouillonDuJour && deplacement === null
  const cycleVide = montre?.seances.length === 0
  const autreHorsFrise = donnees?.autre && !plans.some((p) => p.cycle.id === donnees.autre!.id) ? donnees.autre : undefined
  const deplacee = trouver(deplacement?.id)
  const planDeplace = deplacee && planDe(deplacee)
  const jours = !deplacement || !deplacee || !planDeplace ? undefined
    : deplacement.geste === 'deplacer' ? joursPossibles(deplacee, aujourdhui) : joursPourCopier(planDeplace.seances, planDeplace.cycle, aujourdhui)
  const jourOuvert = deplacee?.date ?? (fenetre?.type === 'jour' ? fenetre.date : undefined)

  // ——— La page d'une séance, ou son éditeur : la page Plan reste dessous, cachée ———
  const seancePage = trouver(pageSeance?.id)
  const compose = plans.find((p) => p.cycle.id === composition?.cycleId)
  const contenuSeance = () => {
    const p = seancePage && planDe(seancePage)
    if (!seancePage || !p || !moteur) return null
    if (pageSeance!.editeur) {
      return (
        <EditeurSeance
          seance={seancePage} seances={p.seances} cycle={p.cycle} phases={p.phases} realisees={moteur.realisees} aujourdhui={aujourdhui}
          onChangerSeances={changerSeances} onRetour={fermerEditeur} onSeanceRetiree={fermerApresRetrait}
          {...(composition ? { origine: 'Séance par séance' } : {})}
        />
      )
    }
    const realisee = moteur.realisees.find((r) => !r.supprimeLe && r.seancePlanifieeId === seancePage.id)
    const ids = new Set(p.phases.map((x) => x.id))
    const objectifs: ObjectifSpecifique[] = (donnees?.objectifs ?? []).filter((o) => ids.has(o.phaseId))
    // Ce que le moteur dit de cette séance : lu seulement sur sa page, dans « À savoir ».
    const avertissements = ranger(calculerAvertissements({
      cycle: p.cycle, phases: p.phases, seances: p.seances, objectifs, profil,
      ...(moteur.reglages ? { reglages: { reglesSecurite: moteur.reglages.reglesSecurite } } : {}),
      exercicesPerso: moteur.exercicesPerso, douleurs: moteur.douleurs, formes: moteur.formes, realisees: moteur.realisees,
      aujourdhui, maintenant: moteur.maintenant,
    }), p.cycle.avertissementsGardes, p)
    const copiable = joursPourCopier(p.seances, p.cycle, aujourdhui).length > 0
    const statut = statutSeance(seancePage, moteur.realisees, aujourdhui, p.seances)
    const conseils = seancePage.date === aujourdhui && p.cycle.etat === 'valide' && (statut === 'aujourdhui' || statut === 'remplacee')
      ? conseilsDuJour({
        cycle: p.cycle, phases: p.phases, seances: p.seances, objectifs, profil,
        ...(moteur.reglages ? { reglages: { reglesSecurite: moteur.reglages.reglesSecurite } } : {}),
        exercicesPerso: moteur.exercicesPerso, douleurs: moteur.douleurs, formes: moteur.formes, realisees: moteur.realisees,
        aujourdhui, maintenant: moteur.maintenant,
      }, seancePage)
      : []
    // « Déplacer » et « Copier » : on revient à la frise pour choisir le jour.
    const surLaFrise = (geste: 'deplacer' | 'copier') => { setPageSeance(null); setRetour(null); setDeplacement({ id: seancePage.id, geste }) }
    return (
      <PageSeance
        key={seancePage.id}
        seance={seancePage} statut={statut} conseils={conseils}
        marque={marqueDeSeance(seancePage, moteur.realisees, aujourdhui, p.seances)} cycle={p.cycle} phases={p.phases}
        origine="Plan" niveau={niveauAffiche(seancePage, p.cycle)} fiches={toutesLesFiches(moteur.exercicesPerso)}
        avertissements={avertissements} aujourdhui={aujourdhui} compteLie={compteLie}
        {...(realisee ? { realiseeId: realisee.id } : {})}
        retour={retour?.seanceId === seancePage.id ? retour : null}
        onRetour={fermerPage} onLancer={lancerSeance} onSeanceLibre={() => ouvrirSeanceLibre(seancePage)}
        onRevoirDebrief={onOuvrirDebrief}
        onDeplacer={() => surLaFrise('deplacer')} onSauter={() => sauter(seancePage.id)}
        onAnnulerSaut={() => annulerSaut(seancePage.id)}
        {...(copiable ? { onCopier: () => surLaFrise('copier') } : {})}
        onModifier={() => setPageSeance({ id: seancePage.id, editeur: true })}
        onChangerSeance={(s) => changerSeances({ ecrites: [s], retirees: [] })}
        onDecaler={() => {
          const decalee = decalerAuLendemain(seancePage, p.cycle, p.phases)
          if (!decalee) return false
          changerSeances({ ecrites: [decalee], retirees: [] })
          setRetour({ seanceId: seancePage.id, type: 'ok', texte: 'Séance décalée au lendemain.' })
          return true
        }}
      />
    )
  }

  // ——— La fenêtre ouverte ———
  // Le cycle dont parle la fenêtre.
  const vise = plans.find((p) => p.cycle.id === fenetre?.cycleId) ?? montre
  const contenuFenetre = () => {
    if (!fenetre) return null
    if (fenetre.type === 'legende') return <LireLeCalendrier onFermer={fermer} />
    if (!donnees || !vise || !moteur) return null
    const commun = { cycle: vise.cycle, phases: vise.phases, seances: vise.seances, aujourdhui }
    const objectifs = donnees.objectifs.filter((o) => vise.phases.some((p) => p.id === o.phaseId))
    switch (fenetre.type) {
      case 'jour':
        return (
          <FenetreJour
            date={fenetre.date} {...(fenetre.seanceId !== undefined ? { seanceId: fenetre.seanceId } : {})}
            plans={plans} moteur={moteur} aujourdhui={aujourdhui} compteLie={compteLie} retour={retour} onFermer={fermer}
            onChoisir={(date, seanceId) => ouvrir({ type: 'jour', date, ...(seanceId !== undefined ? { seanceId } : {}) })}
            onAjouter={(s) => {
              changerSeances({ ecrites: [s], retirees: [] })
              setRetour({ seanceId: s.id, type: 'ok', texte: phraseSeanceAjoutee(libelleDuJour(s.date)) })
              setFenetre({ type: 'jour', date: s.date, seanceId: s.id })
            }}
            // La fenêtre se ferme avant de lancer : on ne doit pas la retrouver au retour.
            onLancer={(d) => { setFenetre(null); lancerSeance(d) }}
            onSeanceLibre={ouvrirSeanceLibre}
            onRevoirDebrief={onOuvrirDebrief}
            onRenseigner={(id) => renseigner({ seancePlanifieeId: id })}
            onDeplacer={(id) => { fermer(); setDeplacement({ id, geste: 'deplacer' }) }}
            onRenseignerLibre={(date) => renseigner({ date })}
            onAnnulerSaut={annulerSaut} onVoir={(id) => voirPage(id)}
          />
        )
      case 'semaine':
        return (
          <FenetreSemaine
            {...commun} realisees={moteur.realisees} numero={fenetre.numero} onFermer={fermer}
            onSemaine={(numero) => ouvrir({ type: 'semaine', numero })}
            onJour={(date, seanceId) => ouvrir({ type: 'jour', date, ...(seanceId !== undefined ? { seanceId } : {}) })}
            onPhaseOuverte={(ordre) => ouvrir({ type: 'phase', ordre })} onChangerPhase={plan.changerPhase}
          />
        )
      case 'phase':
        return (
          <FenetrePhase
            {...commun} ordre={fenetre.ordre} onFermer={fermer}
            onOrdre={(ordre) => ouvrir({ type: 'phase', ordre })} onSemaine={(numero) => ouvrir({ type: 'semaine', numero })}
            onChangerPhase={plan.changerPhase} onChangerSeances={changerSeances}
          />
        )
      case 'cycle':
        return (
          <FenetreCycle
            {...commun} objectifs={objectifs} nombreDeCycles={nombreDeCycles(donnees.cycles)}
            champsNonRenseignes={champsNonRenseignes} onFermer={fermer} onChangerCycle={plan.changerCycle}
            onNiveau={(niveau, effacer) => plan.changerNiveau(vise, niveau, effacer)}
            onPhaseOuverte={(ordre) => ouvrir({ type: 'phase', ordre })} onSeanceParSeance={() => composer(vise.cycle.id)} onObjectifs={() => ouvrir({ type: 'objectifs' })}
            onMesCycles={() => ouvrir({ type: 'mes-cycles' })} onNouveauCycle={() => aller('preparer', 'plan-reglages')}
            {...(onOuvrirProfil ? { onOuvrirProfil } : {})}
          />
        )
      case 'objectifs':
        return (
          <ChoisirObjectifs
            accents={vise.phases.map((p) => p.accent)} actuels={objectifsDuCycle(objectifs)}
            onGarder={(choisis) => { plan.changerObjectifs(vise, choisis); ouvrir({ type: 'cycle' }) }}
            onAnnuler={() => ouvrir({ type: 'cycle' })}
          />
        )
      case 'mes-cycles':
        return (
          <MesCycles
            cycles={donnees.cycles} aujourdhui={aujourdhui} montreId={vise.cycle.id} onFermer={fermer}
            onOuvrir={(id) => { fermer(); void montrer(id) }}
            onSupprimer={async (id) => { const d = await plan.supprimerUnCycle(id); if (!d || nombreDeCycles(d.cycles) === 0) fermer() }}
          />
        )
    }
  }
  // « Ton profil ne dit pas encore… » : les S-03 du cycle, demandés seulement quand sa fenêtre est ouverte.
  const champsNonRenseignes = nonRenseignesDe(fenetre?.type === 'cycle' && vise && moteur && donnees
    ? ranger(calculerAvertissements({
      cycle: vise.cycle, phases: vise.phases, seances: vise.seances,
      objectifs: donnees.objectifs.filter((o) => vise.phases.some((p) => p.id === o.phaseId)), profil,
      ...(moteur.reglages ? { reglages: { reglesSecurite: moteur.reglages.reglesSecurite } } : {}),
      exercicesPerso: moteur.exercicesPerso, douleurs: moteur.douleurs, formes: moteur.formes, realisees: moteur.realisees,
      aujourdhui, maintenant: moteur.maintenant,
    }), vise.cycle.avertissementsGardes, vise).entrees
    : AUCUN_AVERTISSEMENT.entrees)

  const alerteEcriture = plan.echecEcriture && (
    <Avertissement niveau="avertissement" titre="Changement pas encore enregistré">Nouvel essai dans quelques secondes. Tes changements restent à l’écran.</Avertissement>
  )

  return avecEntraineur(
    <>
      {aRenseigner && moteur && (
        <Renseigner
          demande={aRenseigner} profil={profil} enCours={enCours ?? null} plans={plans} moteur={moteur} aujourdhui={aujourdhui}
          onAnnuler={annulerRenseigner} onOuvrirDebrief={onOuvrirDebrief}
        />
      )}
      {seancePage && <main className="ecran">{alerteEcriture}{contenuSeance()}</main>}
      {compose && !seancePage && moteur && (
        <main className="ecran">
          {alerteEcriture}
          <ComposerCycle
            plan={compose} numero={composition!.numero} jours={joursPreselectionnes({ ...profil, seancesParSemaine: compose.cycle.seancesParSemaine })}
            realisees={moteur.realisees} fiches={toutesLesFiches(moteur.exercicesPerso)} aujourdhui={aujourdhui}
            onNumero={(numero) => setComposition({ cycleId: compose.cycle.id, numero })} onChangerSeances={changerSeances}
            onModifier={(s) => voirPage(s.id, true)} onRetour={fermerComposition}
          />
        </main>
      )}
      <main className="ecran serre plan-ecran" hidden={!!seancePage || !!compose || (aRenseigner !== null && !!moteur)}>
        <header className="entete-page">
          <div className="ligne-date">
            <p className="mention">{majuscule(jourEnLettres(aujourdhui))}</p>
            {mentionSynchro && <p className="mention seulement-etroit" role="status" aria-live="polite">{mentionSynchro}</p>}
          </div>
          <div className="plan-titre">
            <h1 className="titre moyen" tabIndex={-1}>
              <span>{titre}</span>
              {/* « Brouillon » reste en tête, jamais dans un repli (RU-04). */}
              {cycle?.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}
            </h1>
            {cycle && <button type="button" className="bouton-discret" aria-haspopup="dialog" onClick={() => ouvrir({ type: 'legende' })}>Légende</button>}
          </div>
        </header>

        {alerteEcriture}
        <p className="mention plan-annonce" role="status" aria-live="polite">{annonce}</p>
        {plan.planPropose && plan.planPropose.cycleId === cycle?.id && (
          <div className="pile">
            <Avertissement niveau="information" titre={plan.planPropose.phrase} />
            {plan.planPropose.manques.map((m) => <Avertissement key={m} niveau="information" titre={m} />)}
          </div>
        )}
        {cycle?.etat === 'brouillon' && (
          // Tant que le cycle n'est pas validé, le bouton est là, sans rien ouvrir (H37). Vide, on commence par le remplir.
          <div className="plan-brouillon">
            {cycleVide && <button type="button" className={brouillonEnTete ? 'bouton principal centre' : 'bouton centre'} onClick={() => composer(cycle.id)}><strong>Séance par séance</strong></button>}
            <ValiderCycle cycle={cycle} principal={brouillonEnTete && !cycleVide} onChangerCycle={plan.changerCycle} />
            {!cycleVide && <button type="button" className="bouton centre" onClick={() => composer(cycle.id)}><strong>Séance par séance</strong></button>}
          </div>
        )}
        {autreHorsFrise && (
          <LigneAutreCycle
            autre={autreHorsFrise} aujourdhui={aujourdhui} nombreDeCycles={nombreDeCycles(donnees!.cycles)}
            onOuvrir={() => { void montrer(autreHorsFrise.id) }} onMesCycles={() => ouvrir({ type: 'mes-cycles' })}
          />
        )}

        {cycle && (
          <div className="plan-frise-tete">
            {/* Sans les séances faites, « pas faite » s'afficherait un instant partout : on les attend. */}
            {moteur ? (
              <Frise
                plans={plans} realisees={moteur.realisees} aujourdhui={aujourdhui} famille={famille}
                {...(jourOuvert !== undefined ? { jourOuvert } : {})}
                {...(fenetre?.type === 'semaine' ? { semaineOuverte: { cycleId: fenetre.cycleId ?? cycle.id, numero: fenetre.numero } } : {})}
                {...(fenetre?.type === 'phase' ? { phaseOuverte: { cycleId: fenetre.cycleId ?? cycle.id, ordre: fenetre.ordre } } : {})}
                {...(jours ? { joursPossibles: jours } : {})}
                onJour={(date) => (deplacement ? poserSurLaFrise(date) : ouvrir({ type: 'jour', date }))}
                onSemaine={(cycleId, numero) => ouvrirDans(cycleId, { type: 'semaine', numero })}
                onPhase={(cycleId, ordre) => ouvrirDans(cycleId, { type: 'phase', ordre })}
                onCycle={(cycleId) => ouvrirDans(cycleId, { type: 'cycle' })}
              />
            ) : <div className="frise-attente" />}
            {friseDejaOuverte === false && !deplacement && <p className="texte-3">{PHRASE_TOUCHER_LA_FRISE}</p>}
            {deplacement && deplacee && jours ? (
              <DeplacerSurFrise
                key={`${deplacement.geste}-${deplacee.id}`} seance={deplacee} geste={deplacement.geste} jours={jours}
                onChoisir={poserSurLaFrise} onAnnuler={annulerDeplacement}
              />
            ) : <LegendeSeances plans={plans} famille={famille} onFamille={setFamille} />}
          </div>
        )}

        <div className="plan-colonnes">
          <div className="plan-colonne-jour">
            <SeanceDuJour
              profil={profil} onCompte={onCompte} onLancer={lancerSeance} onOuvrirDebrief={onOuvrirDebrief}
              onOuvrirBilan={(type, c) => onOuvrirTests({ type, cycle: c })}
              onRenseigner={(id) => renseigner({ seancePlanifieeId: id })}
              onVoirSeance={ouvrirSeance}
              {...(brouillonDuJour ? {} : {
                onFinirCycle: () => { const b = cycleAMontrer(donnees?.cycles ?? []); if (b) ouvrirDans(b.id, { type: 'cycle' }) },
              })}
              testsPrevus={(c, type) => testsPrevus(c, type, seancesDe(c.id), moteur?.realisees ?? [], aujourdhui)}
              placerTests={(c) => {
                const p = [...plans, ...(enCours ? [enCours] : [])].find((x) => x.cycle.id === c.id)
                return p && moteur ? placerTests(p, {
                  realisees: moteur.realisees, jours: joursPreselectionnes(profil), aujourdhui, maintenant: new Date().toISOString(), id: crypto.randomUUID(),
                }) : null
              }}
              onPlacerTests={({ tests, remplacee }) => changerSeances({ ecrites: [tests], retirees: remplacee ? [remplacee.id] : [] })}
              onPreparer={() => aller('preparer', 'plan-reglages')}
              onSeanceLibre={ouvrirSeanceLibre}
              {...(seanceGardee ? { seanceGardee } : {})}
              {...(onTerminerSeanceGardee ? { onTerminerSeanceGardee } : {})}
              {...(onReprendreSeanceGardee ? { onReprendreSeanceGardee } : {})}
              {...(onAbandonnerSeanceGardee ? { onAbandonnerSeanceGardee } : {})}
              {...(reprisePerdue ? { reprisePerdue } : {})}
              discret={deplacement !== null}
            />
          </div>
          <div className="plan-colonne-suite">
            {enCours && moteur && (
              <CetteSemaine
                cycle={enCours.cycle} phases={enCours.phases} seances={enCours.seances} realisees={moteur.realisees}
                aujourdhui={aujourdhui} onSeance={ouvrirSeance}
              />
            )}
            <div className="plan-outils">
              <button type="button" id="plan-exercices" className="bouton-second" onClick={() => aller('exercices', 'plan-exercices')}>
                <Icone nom="bibliotheque" taille={20} /> Exercices
              </button>
              <button type="button" id="plan-tests" className="bouton-second" onClick={() => onOuvrirTests()}>
                <Icone nom="bilans" taille={20} /> Mes tests
              </button>
              <button type="button" id="plan-entraineur" className="bouton-second" aria-expanded={entraineurOuvert}
                onClick={() => (entraineurOuvert ? fermerEntraineur() : ouvrirEntraineur('plan-entraineur'))}>
                <Icone nom="assistant" taille={20} /> Entraîneur
              </button>
              {cycle && (
                <button type="button" id="plan-reglages" className="bouton-second" aria-haspopup="dialog" onClick={() => ouvrir({ type: 'cycle' })}>
                  Réglages du cycle
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {contenuFenetre()}
      {seanceLibre && (
        <FenetreSeanceLibre
          {...(seanceLibre.seance ? { seance: seanceLibre.seance } : {})}
          habituel={profil.grimpeSouventEnGroupe ? 'groupe' : 'solo'}
          onLancer={onLancer} onFermer={() => setSeanceLibre(null)}
          onRenseigner={() => { setPageSeance(null); renseigner({ date: aujourdhui }) }}
        />
      )}
    </>,
  )
}
