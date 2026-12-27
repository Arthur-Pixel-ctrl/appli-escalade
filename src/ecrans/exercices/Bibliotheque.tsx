import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { FAMILLES, familleDe, type FamilleSeance } from '../../composants/couleursSeance.ts'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { Icone } from '../../composants/Icone.tsx'
import type { Prise } from '../../composants/useGlisser.ts'
import { jourLocal, lireProfil } from '../../donnees/base.ts'
import { entreesDepuis, type ContexteFiltre, type EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import type { DateISO, DouleurDeclaree, ExercicePerso, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { lireExercicesPerso } from '../../donnees/plan.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { lireTous, surDonneesChangees } from '../../donnees/stockage.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import type { DouleurVerif } from '../../regles/types.ts'
import { OuAjouter } from '../plan/OuAjouter.tsx'
import { jourEnLettres } from '../plan/frise.outils.ts'
import { libelleDuJourLoin } from '../plan/semaine.outils.ts'
import type { ChangementSeances } from '../plan/usePlan.ts'
import { etapeDepuisFiche } from '../plan/VueSemaine.outils.ts'
import {
  COLONNES, FILTRES, adresseDepuisVue, basculerFiltre, casesDepuis, chercher, colonneDe, compterAvec, exercicesDeLaCarte, exercicesFaits, exercicesPrevus, exercicesProches,
  nombreExercices, parFamille, parQualite, passeFiltres, phraseCarte, poserExercice, retirerExercice, seancesAVenir, situationDe, vueDepuisAdresse,
  type CaseExercice, type IdFiltre,
} from './carte.outils.ts'
import { CarteExercices } from './CarteExercices.tsx'
import { ExercicePerso as FormulaireExercicePerso } from './ExercicePerso.tsx'
import { ChoisirSeance, FenetreDuree, FenetreFamille, FenetreTests, LegendeCarte } from './FenetresCarte.tsx'
import { FicheDetail, type DonneesFiche } from './FicheDetail.tsx'
import { ListeExercices, ListeRangee } from './ListeExercices.tsx'
import '../../styles/exercices.css'

interface Donnees { persos: ExercicePerso[]; contexte: ContexteFiltre }

async function lireDonnees(): Promise<Donnees> {
  const [profil, persos, douleurs] = await Promise.all([lireProfil(), lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs')])
  const vues: DouleurVerif[] = douleurs.filter((d) => !d.supprimeLe).map((d) => ({
    date: d.date, zone: d.zone, niveau: d.niveau, signes: [...d.signes], ...(d.resolueLe !== undefined ? { resolueLe: d.resolueLe } : {}),
  }))
  // Sans profil, on compare avec un profil vide : tout ce qui est exigeant « manque », par prudence.
  return { persos, contexte: { profil: profilVersVerif(profil ?? PROFIL_VIDE), douleurs: vues, aujourdhui: jourLocal() } }
}

// La fenêtre ouverte : une seule à la fois (RU-10). `suite` : les exercices que ‹ › parcourent, dans l'ordre où on les voyait.
type Fenetre =
  | { type: 'exercice'; id: string; suite: string[] }
  | { type: 'seance'; id: string; suite: string[] }
  | { type: 'ou'; id: string; suite: string[]; seanceId: string }
  | { type: 'famille'; famille: FamilleSeance }
  | { type: 'duree'; colonne: number }
  | { type: 'tests' }
  | { type: 'legende' }

/** Ce qui vient d'être ajouté : dit dans la fiche, avec « Annuler ». */
interface Ajout { exerciceId: string; seanceId: string; etapeId: string; ou: 'solo' | 'minibloc'; texte: string }

/** La même page, ouverte à côté d'une séance qu'on modifie (H41) : ses exercices s'ajoutent à cette séance-là. */
export interface DansUneSeance {
  /** `panneau` : à droite de la séance, avec son titre et sa croix. `feuille` : la feuille a déjà les siens. */
  forme: 'panneau' | 'feuille'
  /** L'étape à remplacer : les exercices proches d'elle passent devant (H42). `refId` absent : elle ne vient pas d'une fiche. */
  remplacer: { nom: string; refId: string | undefined; dejaLa: string[] } | null
  prise?: (entree: EntreeBibliotheque) => Prise
  onAjouter: (entree: EntreeBibliotheque) => void
  /** Un exercice perso vient d'être créé : la séance doit le connaître pour pouvoir l'accueillir. */
  onCree: () => void
}

const idsDe = (cases: CaseExercice[]) => cases.map((c) => c.entree.id)

// Écran O-06 : les exercices, page de l'espace Plan. Une carte sur le modèle de la frise (`CarteExercices`), des filtres
// d'un toucher, puis des noms. Toucher la carte ouvre une fenêtre, d'où l'exercice s'ajoute à une séance.
// Les filtres et la recherche vivent dans l'adresse (?montrer=pour_toi,poutre) pour retrouver la même vue.
// `dansSeance` : la même page à côté d'une séance. Un type ou une durée s'ouvre alors dans la liste, pas dans une fenêtre qui
// couvrirait la séance, et l'adresse ne bouge pas.
export function Bibliotheque({ seances, realisees, aujourdhui, onChangerSeances, onRetour, ficheInitialeId, dansSeance }: {
  seances: SeancePlanifiee[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  onChangerSeances: (c: ChangementSeances) => void
  onRetour: () => void
  ficheInitialeId?: string
  dansSeance?: DansUneSeance
}) {
  const enPage = dansSeance === undefined
  const [donnees, setDonnees] = useState<Donnees | undefined>(undefined)
  const [echec, setEchec] = useState(false)
  const [vueInitiale] = useState(() => vueDepuisAdresse(enPage ? window.location.search : ''))
  const [actifs, setActifs] = useState<IdFiltre[]>(vueInitiale.actifs)
  const [texte, setTexte] = useState(vueInitiale.texte)
  const [recherche, setRecherche] = useState(vueInitiale.texte !== '') // le champ est ouvert
  const [toutVoir, setToutVoir] = useState(false)
  const [fenetre, setFenetre] = useState<Fenetre | null>(ficheInitialeId !== undefined ? { type: 'exercice', id: ficheInitialeId, suite: [] } : null)
  const [ajout, setAjout] = useState<Ajout | null>(null)
  const [message, setMessage] = useState('')
  const [creation, setCreation] = useState(false) // écran O-08 affiché à la place de la carte
  const [creeNom, setCreeNom] = useState<string | undefined>(undefined)
  const messageCree = useRef<HTMLParagraphElement>(null)
  const champ = useRef<HTMLInputElement>(null)
  const boutonChercher = useRef<HTMLButtonElement>(null)
  const titreListe = useRef<HTMLHeadingElement>(null)

  const lire = useCallback(
    () => lireDonnees().then((d) => { setDonnees(d); setEchec(false) }).catch(() => setEchec(true)),
    [],
  )
  useEffect(() => {
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [lire])

  // Après une création, le focus va au message qui confirme : le clavier ne se perd pas.
  useEffect(() => { if (!creation && creeNom !== undefined) messageCree.current?.focus() }, [creation, creeNom])

  // À côté d'une séance, le formulaire remplace la carte dans la même zone défilante : on repart du haut.
  useEffect(() => { if (!enPage) document.querySelector('.exercices-panneau, .feuille-corps')?.scrollTo(0, 0) }, [enPage, creation])

  // L'adresse suit la vue, sans ajouter d'entrée à l'historique.
  // Fermer une fenêtre défait une entrée d'historique, qui rend l'ancienne adresse : on remet alors celle de la vue.
  useEffect(() => {
    if (!enPage) return
    const ecrire = () => {
      const url = `${window.location.pathname}${adresseDepuisVue(actifs, texte)}${window.location.hash}`
      window.history.replaceState(window.history.state, '', url)
    }
    ecrire()
    window.addEventListener('popstate', ecrire)
    return () => window.removeEventListener('popstate', ecrire)
  }, [enPage, actifs, texte])

  const entrees = useMemo(() => entreesDepuis(BIBLIOTHEQUE, donnees?.persos ?? []), [donnees])
  const aVenir = useMemo(() => seancesAVenir(seances, realisees, aujourdhui), [seances, realisees, aujourdhui])
  const { carte, tests } = useMemo(() => {
    if (!donnees) return { carte: [], tests: [] }
    const cases = (liste: typeof entrees) => casesDepuis(liste, donnees.contexte, exercicesFaits(realisees), exercicesPrevus(aVenir))
    return { carte: cases(exercicesDeLaCarte(entrees)), tests: cases(entrees.filter((e) => e.fiche.estTest)) }
  }, [donnees, entrees, realisees, aVenir])

  // Sur un petit écran, la fenêtre couvre le bas : la case ouverte reste visible au-dessus.
  const exerciceOuvert = fenetre?.type === 'exercice' ? fenetre.id : undefined
  useEffect(() => {
    if (!enPage || exerciceOuvert === undefined || window.innerWidth >= 1024) return
    const place = document.querySelector(`[data-exercice="${CSS.escape(exerciceOuvert)}"]`)?.getBoundingClientRect()
    const haut = document.querySelector('.panneau.bas')?.getBoundingClientRect().top ?? window.innerHeight
    if (place && (place.bottom > haut - 8 || place.top < 64)) document.querySelector('.zone-contenu')?.scrollBy({ top: place.top - haut / 2 })
  }, [enPage, exerciceOuvert])

  if (donnees === undefined) {
    const attente = echec
      ? <Avertissement niveau="avertissement" titre="Les exercices ne se sont pas chargés">Recharge la page pour réessayer.</Avertissement>
      : <div className="silhouette grande" aria-hidden="true" />
    return dansSeance ? <Cadre forme={dansSeance.forme}>{attente}</Cadre> : <main className="ecran chargement biblio" aria-busy={!echec}>{attente}</main>
  }

  if (creation) {
    const formulaire = (
      <FormulaireExercicePerso
        contexte={donnees.contexte}
        onQuitter={() => setCreation(false)}
        onCree={(e) => {
          // On relit tout de suite : l'écriture locale ne prévient pas cet écran.
          void lire().then(() => { setCreeNom(e.nom); setCreation(false) })
          dansSeance?.onCree()
        }}
      />
    )
    return dansSeance ? <Cadre forme={dansSeance.forme}>{formulaire}</Cadre> : formulaire
  }

  // ——— Ce qu'on voit ———
  const trouver = (id: string) => [...carte, ...tests].find((c) => c.entree.id === id)
  const enRecherche = recherche && texte.trim() !== ''
  const gardees = carte.filter((c) => passeFiltres(c, actifs))
  const trouvees = chercher([...carte, ...tests], texte)
  // Une fenêtre de type ou de durée ouverte met ses cases en avant, comme un filtre.
  const visible = (c: CaseExercice) => passeFiltres(c, actifs)
    && (fenetre?.type !== 'famille' || familleDe(c.entree.qualite) === fenetre.famille)
    && (fenetre?.type !== 'duree' || colonneDe(c.entree.dureeMin) === fenetre.colonne)
  const prevues = aVenir.flatMap((s) => carte.filter((c) => c.prevuLe === s.date)).filter((c, i, liste) => liste.indexOf(c) === i)

  const ouvrirExercice = (id: string, liste: CaseExercice[]) => { setAjout(null); setMessage(''); setFenetre({ type: 'exercice', id, suite: idsDe(liste) }) }
  const fermer = () => { setAjout(null); setMessage(''); setFenetre(null) }
  // Une case estompée s'ouvre aussi : ‹ › parcourent alors toute la carte.
  const depuisLaCarte = (id: string) => ouvrirExercice(id, gardees.some((c) => c.entree.id === id) ? gardees : carte)

  const fermerRecherche = () => { setRecherche(false); setTexte(''); requestAnimationFrame(() => boutonChercher.current?.focus()) }
  const voirTout = () => { setToutVoir(true); montrerListe() }
  const montrerListe = () => {
    requestAnimationFrame(() => {
      const titre = titreListe.current
      titre?.focus({ preventScroll: true })
      // À côté d'une séance, seule la zone des exercices défile : la séance et la feuille ne bougent pas.
      const zone = titre?.closest('.exercices-panneau, .feuille-corps')
      if (titre && zone) zone.scrollBy(0, titre.getBoundingClientRect().top - zone.getBoundingClientRect().top - 16)
      else titre?.scrollIntoView({ block: 'start' })
    })
  }

  // ——— Ajouter à une séance ———
  const ajouter = (id: string, suite: string[], seance: SeancePlanifiee, ou: 'solo' | 'minibloc') => {
    const c = trouver(id)
    const etape = etapeDepuisFiche(id, donnees.persos, seance.solo.etapes)
    const retour: Fenetre = { type: 'exercice', id, suite }
    if (!c || !etape) { setMessage('Cet exercice n’a pas pu être ajouté.'); setFenetre(retour); return }
    const pose = poserExercice(seance, etape, ou)
    onChangerSeances({ ecrites: [pose.seance], retirees: [] })
    const jour = seance.date === aujourdhui ? 'd’aujourd’hui' : `du ${jourEnLettres(seance.date)}`
    setAjout({ exerciceId: id, seanceId: seance.id, etapeId: pose.etapeId, ou, texte: `Ajouté à ta séance ${jour}.` })
    setMessage('')
    setFenetre(retour)
  }
  const annulerAjout = () => {
    const seance = seances.find((s) => s.id === ajout?.seanceId)
    if (seance && ajout) onChangerSeances({ ecrites: [retirerExercice(seance, ajout.etapeId, ajout.ou)], retirees: [] })
    setAjout(null)
    setMessage('Ajout annulé.')
  }

  // ——— À côté d'une séance ———
  const gestes = dansSeance && {
    libelle: dansSeance.remplacer === null ? 'Ajouter' : 'Choisir', onAjouter: dansSeance.onAjouter,
    ...(dansSeance.prise ? { prise: dansSeance.prise } : {}),
  }
  const avecGestes = gestes ? { gestes } : {}
  const cible = dansSeance?.remplacer?.refId !== undefined ? trouver(dansSeance.remplacer.refId) : undefined
  const proches = cible && !enRecherche ? exercicesProches(carte, cible, dansSeance!.remplacer!.dejaLa) : []
  // Pendant qu'on remplace, les autres types s'estompent, sans disparaître.
  const surLaCarte = (c: CaseExercice) => visible(c)
    && (cible === undefined || fenetre !== null || familleDe(c.entree.qualite) === familleDe(cible.entree.qualite))
  /** Un type, une durée ou les tests : une fenêtre sur la page ; à côté d'une séance, la liste, qu'un second toucher referme. */
  const ouvrirGroupe = (f: Extract<Fenetre, { type: 'famille' | 'duree' | 'tests' }>) => {
    if (enPage) { setFenetre(f); return }
    if (JSON.stringify(fenetre) === JSON.stringify(f)) { fermer(); return }
    setFenetre(f)
    montrerListe()
  }

  // ——— La liste sous la carte (à droite sur large) ———
  const ouvrirDepuis = (liste: CaseExercice[]) => (id: string) => ouvrirExercice(id, liste)
  const liste = () => {
    if (!enPage && (fenetre?.type === 'famille' || fenetre?.type === 'duree' || fenetre?.type === 'tests')) {
      const cases = fenetre.type === 'tests' ? tests : carte.filter(visible)
      const groupes = fenetre.type === 'famille' ? parQualite(cases, fenetre.famille) : parFamille(cases)
      return {
        titre: fenetre.type === 'tests' ? 'Les tests' : fenetre.type === 'duree' ? COLONNES[fenetre.colonne].titre : FAMILLES.find((f) => f.id === fenetre.famille)!.nom,
        action: <button type="button" className="bouton-discret" onClick={fermer}>Replier</button>,
        contenu: cases.length > 0
          ? <ListeRangee groupes={groupes} {...avecGestes} onExercice={ouvrirDepuis(cases)} />
          : <p className="texte-2">Retire un filtre pour en voir d’autres.</p>,
      }
    }
    if (enRecherche) {
      return {
        titre: nombreExercices(trouvees.length),
        contenu: trouvees.length > 0
          ? <ListeExercices cases={trouvees} {...avecGestes} onExercice={ouvrirDepuis(trouvees)} />
          : <p className="texte-2">Essaie un autre mot, par exemple « gainage » ou « poutre ».</p>,
      }
    }
    if (actifs.length > 0) {
      return {
        titre: nombreExercices(gardees.length),
        action: <button type="button" className="bouton-discret" onClick={() => setActifs([])}>Tout retirer</button>,
        contenu: gardees.length > 0
          ? <ListeRangee groupes={parFamille(gardees)} {...avecGestes} onExercice={ouvrirDepuis(gardees)} />
          : <p className="texte-2">Retire un filtre pour en voir d’autres.</p>,
      }
    }
    if (toutVoir) {
      return {
        titre: 'Tous les exercices',
        action: <button type="button" className="bouton-discret" onClick={() => setToutVoir(false)}>Replier</button>,
        contenu: <ListeRangee groupes={parFamille(carte)} {...avecGestes} onExercice={ouvrirDepuis(carte)} />,
      }
    }
    if (prevues.length === 0) return undefined
    return {
      titre: 'Dans tes prochaines séances',
      contenu: <ListeExercices cases={prevues} {...avecGestes} bout={(c) => (c.prevuLe === aujourdhui ? 'auj.' : libelleDuJourLoin(c.prevuLe!))} onExercice={ouvrirDepuis(prevues)} />,
    }
  }
  const sousLaCarte = liste()

  // ——— La fenêtre ———
  const contenuFenetre = () => {
    if (!fenetre || (!enPage && ['famille', 'duree', 'tests'].includes(fenetre.type))) return null
    const filtree = actifs.length > 0
    switch (fenetre.type) {
      case 'legende': return <LegendeCarte onFermer={fermer} />
      case 'tests': return <FenetreTests cases={tests} onFermer={fermer} onExercice={ouvrirDepuis(tests)} />
      case 'famille': {
        const cases = carte.filter(visible)
        return <FenetreFamille famille={fenetre.famille} cases={cases} filtree={filtree} onFermer={fermer} onExercice={ouvrirDepuis(cases)} />
      }
      case 'duree': {
        const cases = carte.filter(visible)
        return <FenetreDuree colonne={fenetre.colonne} cases={cases} filtree={filtree} onFermer={fermer} onExercice={ouvrirDepuis(cases)} />
      }
      default: return fenetreExercice(fenetre)
    }
  }
  const fenetreExercice = (f: Extract<Fenetre, { id: string }>) => {
    const { id, suite } = f
    const c = trouver(id)
    const forme = BIBLIOTHEQUE.find((p) => p.id === id) ?? donnees.persos.find((p) => p.id === id)
    if (!c || !forme) return null
    const revenir = () => setFenetre({ type: 'exercice', id, suite })
    if (f.type === 'seance') {
      return (
        <ChoisirSeance entree={c.entree} seances={aVenir} aujourdhui={aujourdhui} onFermer={revenir}
          onChoisir={(s) => (s.groupe?.miniBloc !== undefined ? setFenetre({ type: 'ou', id, suite, seanceId: s.id }) : ajouter(id, suite, s, 'solo'))} />
      )
    }
    if (f.type === 'ou') {
      const seance = seances.find((s) => s.id === f.seanceId)
      return seance ? <OuAjouter nom={c.entree.nom} onFermer={revenir} onChoisir={(ou) => ajouter(id, suite, seance, ou)} /> : null
    }
    const rang = suite.indexOf(id)
    const aller = (cible: string | undefined) => (cible === undefined ? undefined : () => { setAjout(null); setMessage(''); setFenetre({ type: 'exercice', id: cible, suite }) })
    const fiche: DonneesFiche = {
      entree: c.entree, etat: c.etat, forme, contexte: donnees.contexte,
      ...('reference' in forme && forme.reference !== undefined ? { reference: forme.reference } : {}),
    }
    const ajoute = ajout?.exerciceId === id ? ajout : null
    return (
      <FicheDetail
        donnees={fiche} onFermer={fermer}
        // Sans séance à venir, le bouton n'existe pas : il ne ferait rien (H2).
        {...(dansSeance ? {
          libelleAjouter: dansSeance.remplacer === null ? 'Ajouter à ma séance' : 'Choisir cet exercice',
          onAjouter: () => { fermer(); dansSeance.onAjouter(c.entree) },
        } : aVenir.length > 0 ? { onAjouter: () => setFenetre({ type: 'seance', id, suite }) } : {})}
        carte={{
          situation: `${situationDe(c)}${c.prevuLe !== undefined ? `, prévu ${c.prevuLe === aujourdhui ? 'aujourd’hui' : jourEnLettres(c.prevuLe)}` : ''}`,
          ...(rang !== -1 && suite.length > 1 ? { position: { rang: rang + 1, total: suite.length, precedent: aller(suite[rang - 1]), suivant: aller(suite[rang + 1]) } } : {}),
          message: (ajoute || message !== '') && (
            <div className="carte-message" role="status">
              <p>{ajoute ? ajoute.texte : message}</p>
              {ajoute && <button type="button" className="bouton-discret" onClick={annulerAjout}>Annuler</button>}
            </div>
          ),
        }}
      />
    )
  }

  const zoneRecherche = recherche ? (
    <div className="carte-recherche">
      <input ref={champ} type="search" value={texte} placeholder="Nom, consigne, auteur" aria-label="Chercher un exercice" autoComplete="off"
        onChange={(e) => setTexte(e.target.value)} />
      <button type="button" className="bouton-discret" onClick={fermerRecherche}>Annuler</button>
    </div>
  ) : (
    <button ref={boutonChercher} type="button" className="bouton-discret carte-chercher"
      onClick={() => { setRecherche(true); requestAnimationFrame(() => champ.current?.focus()) }}>
      <Icone nom="recherche" taille={20} /> Chercher
    </button>
  )
  const contenu = (
    <>
      {creeNom !== undefined && (
        <p className="texte-2 biblio-cree" role="status" tabIndex={-1} ref={messageCree}>« {creeNom} » a sa case sur la carte. « Les miens » montre tous tes exercices.</p>
      )}

      <div className={`carte-corps${enRecherche ? ' en-recherche' : ''}`}>
        {!enRecherche && (
          <div className="carte-gauche">
            <CarteExercices
              cases={carte} visible={surLaCarte} onExercice={depuisLaCarte}
              {...(exerciceOuvert !== undefined ? { exerciceOuvert } : {})}
              {...(fenetre?.type === 'famille' ? { familleOuverte: fenetre.famille } : {})}
              {...(fenetre?.type === 'duree' ? { colonneOuverte: fenetre.colonne } : {})}
              {...(dansSeance?.prise ? { prise: dansSeance.prise } : {})}
              onFamille={(famille) => ouvrirGroupe({ type: 'famille', famille })} onColonne={(colonne) => ouvrirGroupe({ type: 'duree', colonne })}
            />
            <div className="carte-aide">
              <p className="texte-3">Touche une case, un type ou une durée.</p>
              <button type="button" className="bouton-discret" aria-haspopup="dialog" onClick={() => setFenetre({ type: 'legende' })}>Légende</button>
            </div>
            <div className="carte-filtres" role="group" aria-label="Filtrer les exercices">
              {FILTRES.filter((f) => f.id !== 'les_miens' || carte.some(f.garde)).map((f) => (
                <button key={f.id} type="button" aria-pressed={actifs.includes(f.id)} onClick={() => { setToutVoir(false); setActifs(basculerFiltre(actifs, f.id)) }}>
                  {f.nom} <span className="donnee">{compterAvec(carte, actifs, f.id)}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="carte-droite">
          {sousLaCarte && (
            <section aria-labelledby="titre-liste-exercices">
              <div className="carte-liste-tete">
                <h2 id="titre-liste-exercices" className="sous-titre" tabIndex={-1} ref={titreListe} aria-live="polite">{sousLaCarte.titre}</h2>
                {sousLaCarte.action}
              </div>
              {sousLaCarte.contenu}
            </section>
          )}
          <div className="carte-outils">
            {!toutVoir && actifs.length === 0 && !enRecherche && (
              <button type="button" className="bouton-second" onClick={voirTout}>Voir les {carte.length} par leur nom</button>
            )}
            <button type="button" className="bouton-second" {...(enPage ? { 'aria-haspopup': 'dialog' as const } : {})} onClick={() => ouvrirGroupe({ type: 'tests' })}>Tests ({tests.length})</button>
            <button type="button" className="bouton-second" onClick={() => { setCreeNom(undefined); setCreation(true) }}>Créer un exercice</button>
          </div>
        </div>
      </div>

      {contenuFenetre()}
    </>
  )

  if (dansSeance) {
    const { forme, remplacer } = dansSeance
    return (
      <Cadre forme={forme} glissable={dansSeance.prise !== undefined}>
        <header className="carte-entete">
          {forme === 'panneau' && (
            <div className="exercices-tete">
              <h2 className="titre moyen" tabIndex={-1}>{remplacer === null ? 'Les exercices' : `Remplacer « ${remplacer.nom} »`}</h2>
              {remplacer === null
                ? <button type="button" className="exercices-fermer" aria-label="Fermer les exercices" onClick={onRetour}><Icone nom="fermer" taille={24} /></button>
                : <button type="button" className="bouton-discret" onClick={onRetour}>Annuler</button>}
            </div>
          )}
          <div className="exercices-aide">
            <p className="texte-2 carte-compte">
              {remplacer !== null ? 'Choisis celui qui prend sa place.' : dansSeance.prise ? 'Glisse une case ou un nom dans ta séance, ou touche +.' : phraseCarte(carte)}
            </p>
            {zoneRecherche}
          </div>
        </header>
        {proches.length > 0 && (
          <section aria-labelledby="titre-proches">
            <h3 id="titre-proches" className="mention">Les plus proches</h3>
            <ListeExercices cases={proches} {...avecGestes} onExercice={ouvrirDepuis(proches)} />
          </section>
        )}
        {contenu}
      </Cadre>
    )
  }
  return (
    <main className="ecran biblio">
      <header className="carte-entete">
        <EnTetePage origine="Plan" onRetour={onRetour} titre="Les exercices" />
        {zoneRecherche}
        <p className="texte-2 carte-compte">{phraseCarte(carte)}</p>
      </header>
      {contenu}
    </main>
  )
}

/** Ce qui entoure la page quand elle s'ouvre à côté d'une séance. */
function Cadre({ forme, glissable = false, children }: { forme: DansUneSeance['forme']; glissable?: boolean; children: ReactNode }) {
  return <aside className={`biblio dans-seance${forme === 'panneau' ? ' exercices-panneau' : ''}${glissable ? ' glissable' : ''}`} aria-label="Exercices">{children}</aside>
}
