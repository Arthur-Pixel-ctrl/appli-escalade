import { useEffect, useMemo, useRef, useState } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-editeur.css'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { FicheSeance, type AGlisser } from '../../composants/FicheSeance.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
import { useGlisser, type Depot } from '../../composants/useGlisser.ts'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis, etatDe, type EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { salleEffective } from '../../donnees/plan.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { toutesLesFiches } from '../../regles/index.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { Bibliotheque } from '../exercices/Bibliotheque.tsx'
import { FicheDetail, type DonneesFiche } from '../exercices/FicheDetail.tsx'
import { nomDuJour } from './avertissementsPlan.ts'
import { dateCourte } from './Plan.outils.ts'
import { marqueDeSeance } from './seances.outils.ts'
import type { ChangementSeances } from './usePlan.ts'
import { ajouterEtape, deplacerEtape, etapeDepuisFiche, remplacerEtape } from './VueSemaine.outils.ts'
import { OuAjouter } from './OuAjouter.tsx'
import { lireContexte, type ContexteSemaine } from './semaine.outils.ts'

// Éditeur de séance en page (OU § 7.8, H40) : la séance (`FicheSeance`) et, sur large, les exercices ouverts à sa droite,
// à glisser dans la séance ou à ajouter d'un toucher. Sur étroit, ils s'ouvrent dans une feuille qui reste ouverte.
// Rien ne s'enregistre par un bouton : chaque changement passe tout de suite par la file d'écriture du Plan (§ 7.14),
// dans toutes les largeurs. Les actions de la séance (lancer, déplacer, sauter) restent sur la page de séance (RU-07, exception c).
export function EditeurSeance({
  seance, seances, cycle, realisees, aujourdhui, origine: retourVers, onChangerSeances, onRetour, onSeanceRetiree,
}: {
  seance: SeancePlanifiee
  /** Toutes les séances du cycle : une séance libre ne remplace que la plus ancienne (H13). */
  seances: SeancePlanifiee[]
  cycle: Cycle
  phases: PhaseCycle[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  /** Où ramène « ← » ; absent : la page de la séance, nommée par son jour. */
  origine?: string
  onChangerSeances: (changement: ChangementSeances) => void
  onRetour: () => void
  /** La séance vient d'être retirée du plan : `Plan` ferme la page. */
  onSeanceRetiree: () => void
}) {
  const [contexte, setContexte] = useState<ContexteSemaine | undefined>(undefined)
  const large = useEcranLarge()
  const [feuille, setFeuille] = useState(false) // étroit : la feuille « Ajouter un exercice » (ou « Remplacer… »)
  const [panneau, setPanneau] = useState(true) // large : le panneau « Exercices », ouvert d'office
  const [remplacer, setRemplacer] = useState<number | null>(null) // position de l'étape qu'on remplace
  const [choixOu, setChoixOu] = useState<EntreeBibliotheque | null>(null) // question « version seul ou mini-bloc »
  const [ficheOuverte, setFicheOuverte] = useState<string | undefined>(undefined)
  const [aRetirer, setARetirer] = useState(false)
  const [message, setMessage] = useState('')
  const [avant, setAvant] = useState<SeancePlanifiee | null>(null) // la séance d'avant le dernier geste, pour « Annuler »
  const [nouvelle, setNouvelle] = useState<string | undefined>(undefined) // l'étape qui vient d'être posée
  const [choisie, setChoisie] = useState<string | undefined>(undefined) // l'étape touchée, dont les actions sont ouvertes
  const page = useRef<HTMLDivElement>(null)

  // La page remplace la précédente dans la même zone défilante : on repart du haut.
  useEffect(() => { document.querySelector('.zone-contenu')?.scrollTo(0, 0) }, [])
  useEffect(() => {
    const lire = () => lireContexte().then(setContexte).catch(() => {})
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [])

  const persos = contexte?.persos
  const entrees = useMemo(() => entreesDepuis(BIBLIOTHEQUE, persos ?? []), [persos])
  const parId = useMemo(() => new Map(entrees.map((e) => [e.id, e])), [entrees])
  const fiches = useMemo(() => toutesLesFiches(persos ?? []), [persos])

  const etapes = seance.solo.etapes
  const ecrire = (s: SeancePlanifiee) => {
    setAvant(seance)
    setMessage('')
    setNouvelle(undefined)
    setRemplacer(null)
    onChangerSeances({ ecrites: [s], retirees: [] })
  }
  const annuler = () => {
    if (avant) onChangerSeances({ ecrites: [avant], retirees: [] })
    setAvant(null)
    setMessage('C’est annulé.')
  }
  const listeDe = (depot: Depot) => (depot.liste === 'minibloc' ? 'minibloc' : 'solo')
  // Même fonction pour « Ajouter », « Ajouter au plan » de la fiche (§ 7.9) et l'exercice glissé, qui a sa place.
  const poser = (entree: EntreeBibliotheque, ou: 'solo' | 'minibloc', position?: number) => {
    const etape = etapeDepuisFiche(entree.id, persos ?? [], etapes)
    if (!etape) { setAvant(null); setMessage('Cet exercice n’a pas pu être ajouté.'); return }
    const suite = ajouterEtape(seance, etape, ou, position)
    ecrire(suite)
    setNouvelle((ou === 'minibloc' ? suite.groupe?.miniBloc?.etapes : suite.solo.etapes)?.at(position ?? -1)?.id)
    setMessage(ou === 'minibloc' ? `« ${entree.nom} » est dans le mini-bloc.` : `« ${entree.nom} » est dans ta séance.`)
  }
  const deplacer = (index: number, depot: Depot) => {
    const mini = seance.groupe?.miniBloc
    const liste = listeDe(depot) === 'minibloc' ? mini?.etapes ?? [] : etapes
    const suite = deplacerEtape(liste, index, depot.position)
    ecrire(listeDe(depot) === 'solo' ? { ...seance, solo: { ...seance.solo, etapes: suite } }
      : { ...seance, groupe: { ...seance.groupe!, miniBloc: { ...mini!, etapes: suite } } })
    setNouvelle(liste[index].id)
    setMessage(`« ${liste[index].titre} » est maintenant en position ${suite.indexOf(liste[index]) + 1}.`)
  }
  /** « Choisir » dans la page Exercices, ou un exercice lâché sur un carré : il prend sa place (H42). */
  const remplacerPar = (index: number, entree: EntreeBibliotheque) => {
    const etape = etapeDepuisFiche(entree.id, persos ?? [], etapes)
    if (!etape) { setAvant(null); setMessage('Cet exercice n’a pas pu être ajouté.'); return }
    ecrire({ ...seance, solo: { ...seance.solo, etapes: remplacerEtape(etapes, index, etape) } })
    setNouvelle(etape.id)
    setChoisie(etape.id)
    setMessage(`« ${entree.nom} » remplace « ${etapes[index].titre} ».`)
  }
  const glisser = useGlisser<AGlisser>(
    (objet, depot) => (objet.type === 'etape' ? deplacer(objet.index, depot) : depot.sur ? remplacerPar(depot.position, objet.entree) : poser(objet.entree, listeDe(depot), depot.position)),
    (objet, depot) => objet.type === 'exercice'
      || (objet.liste === depot.liste && depot.position !== objet.index && depot.position !== objet.index + 1),
    // Dans le mini-bloc, un exercice s'ajoute seulement.
    (objet, liste) => objet.type === 'exercice' && liste === 'solo',
  )

  const origine = retourVers ?? `${majuscule(nomDuJour(seance.date))} ${dateCourte(seance.date)}`
  const entete = <EnTetePage origine={origine} onRetour={onRetour} titre="Modifier la séance" />
  if (!contexte) return <>{entete}<div className="chargement-forme"><div className="silhouette titre-silhouette" /></div></>

  // Si l'étape à remplacer a disparu entre-temps (autre appareil), la feuille redevient « Ajouter un exercice ».
  const indexARemplacer = remplacer !== null && etapes[remplacer] !== undefined ? remplacer : null

  // Sans « Terminé », la feuille reste ouverte : on ajoute souvent plusieurs exercices de suite.
  const choisir = (entree: EntreeBibliotheque) => {
    setFicheOuverte(undefined)
    if (indexARemplacer !== null) {
      remplacerPar(indexARemplacer, entree)
      setRemplacer(null)
      setFeuille(false)
      // Le carré est recréé : le focus va au nouveau, à la même place (RU-14).
      const position = indexARemplacer
      window.setTimeout(() => document.querySelectorAll<HTMLElement>('.editeur-seance .rangee-case')[position]?.focus(), 50)
    } else if (seance.groupe?.miniBloc !== undefined) { setFeuille(false); setChoixOu(entree) }
    else poser(entree, 'solo')
  }

  const fiche = ficheOuverte !== undefined ? parId.get(ficheOuverte) : undefined
  const donneesFiche: DonneesFiche | undefined = fiche && {
    entree: fiche, etat: etatDe(fiche, contexte.filtre), contexte: contexte.filtre,
    forme: (BIBLIOTHEQUE.find((p) => p.id === fiche.id) ?? contexte.persos.find((p) => p.id === fiche.id))!,
    ...(() => { const p = contexte.persos.find((x) => x.id === fiche.id); return p?.reference !== undefined ? { reference: p.reference } : {} })(),
  }

  const enPanneau = large && panneau
  const nomARemplacer = indexARemplacer !== null ? etapes[indexARemplacer].titre : null
  const aRemplacer = indexARemplacer === null ? null : {
    nom: etapes[indexARemplacer].titre, refId: etapes[indexARemplacer].origine?.refId, dejaLa: etapes.flatMap((e) => e.origine?.refId ?? []),
  }
  const fermerFeuille = () => { setFeuille(false); setRemplacer(null) }
  // La page Exercices, ouverte pour cette séance (H41) : la même à droite sur large et dans la feuille sur étroit.
  const pourLaSeance = {
    remplacer: aRemplacer, onAjouter: choisir,
    onCree: () => { void lireContexte().then(setContexte).catch(() => {}) },
  }
  const ouvrirExercices = (index: number | null) => {
    setRemplacer(index)
    setMessage('')
    if (large) { setPanneau(true); window.setTimeout(() => page.current?.querySelector<HTMLElement>('.exercices-tete h2')?.focus(), 0) } else setFeuille(true)
  }

  const choisirEtape = (id: string | undefined) => {
    setChoisie(id)
    setMessage('')
    // Pendant qu'on remplace, toucher un autre carré change celui qu'on remplace ; le retoucher arrête.
    if (remplacer !== null) setRemplacer(id === undefined ? null : etapes.findIndex((e) => e.id === id))
  }
  const consigne = choisie === undefined && etapes.length > 0 ? 'Touche un exercice pour le changer. Garde l’appui et glisse pour le déplacer.' : ''
  const ligneMessage = (
    <div className={`editeur-message${message === '' && consigne === '' ? ' vide' : ''}`}>
      <p role="status" aria-live="polite">{message}</p>
      {message === '' && <p className="texte-3">{consigne}</p>}
      {avant && message !== '' && <button type="button" className="bouton-texte" onClick={annuler}>Annuler</button>}
    </div>
  )

  return (
    <div className={`editeur-page${enPanneau ? ' avec-exercices' : ''}`} ref={page}>
      <div className="editeur-colonnes">
        <div className="editeur-seance">
          {entete}
          <FicheSeance
            seance={seance} cycle={cycle} fiches={fiches} entrees={parId} contexte={contexte.filtre}
            couleurs={salleEffective(contexte.salleId, contexte.sallesPerso).couleurs}
            marque={marqueDeSeance(seance, realisees, aujourdhui, seances)} onAnnoncer={setMessage} message={ligneMessage}
            choisie={choisie} onChoisir={choisirEtape} onAjouter={() => ouvrirExercices(null)}
            glisser={glisser} {...(nouvelle !== undefined ? { nouvelle } : {})}
            phraseVide={enPanneau ? 'Glisse ici ton premier exercice, ou touche Ajouter, à droite.' : 'Ta séance est vide : ajoute ton premier exercice.'}
            onChanger={ecrire} onSupprimer={() => setARetirer(true)}
            onVoirFiche={(id) => { setRemplacer(null); setFicheOuverte(id) }}
            onRemplacer={ouvrirExercices}
            pied={(
              <div className="editeur-pied">
                {enPanneau
                  ? <button type="button" className="bouton principal centre" onClick={onRetour}><strong>Terminé</strong></button>
                  : (
                    <button type="button" className="bouton principal centre" {...(large ? {} : { 'aria-haspopup': 'dialog' as const })} onClick={() => ouvrirExercices(null)}>
                      <strong>Ajouter un exercice</strong>
                    </button>
                  )}
                <p className="texte-3">Tout s’enregistre au fur et à mesure.</p>
              </div>
            )}
          />
        </div>

        {enPanneau && (
          <Bibliotheque
            seances={seances} realisees={realisees} aujourdhui={aujourdhui} onChangerSeances={onChangerSeances}
            onRetour={() => { if (nomARemplacer === null) setPanneau(false); else setRemplacer(null) }}
            dansSeance={{
              forme: 'panneau', ...pourLaSeance, prise: (entree) => glisser.prise({ type: 'exercice', entree }, entree.nom),
            }}
          />
        )}
      </div>

      {glisser.enCours && <div ref={glisser.refApercu} className="glisser-apercu" aria-hidden="true">{glisser.enCours.nom}</div>}

      {feuille && !large && (
        <Feuille titre={nomARemplacer === null ? 'Ajouter un exercice' : `Remplacer « ${nomARemplacer} » par…`} onFermer={fermerFeuille}
          {...(nomARemplacer === null ? {
            pied: (
              <div className="ajout-pied">
                <p role="status" aria-live="polite">{message}</p>
                <button type="button" className="bouton principal centre" onClick={fermerFeuille}><strong>Terminé</strong></button>
              </div>
            ),
          } : {})}>
          <Bibliotheque
            seances={seances} realisees={realisees} aujourdhui={aujourdhui} onChangerSeances={onChangerSeances}
            onRetour={fermerFeuille} dansSeance={{ forme: 'feuille', ...pourLaSeance }}
          />
        </Feuille>
      )}
      {choixOu && (
        <OuAjouter nom={choixOu.nom} onFermer={() => setChoixOu(null)}
          onChoisir={(ou) => { poser(choixOu, ou); setChoixOu(null); setFeuille(!large) }} />
      )}
      {donneesFiche && <FicheDetail donnees={donneesFiche} onFermer={() => setFicheOuverte(undefined)} onAjouter={() => choisir(donneesFiche.entree)} />}

      <Confirmation
        ouverte={aRetirer}
        titre="Retirer la séance ?"
        texte={`« ${seance.solo.nom} » sera retirée du plan. Les séances déjà faites ne bougent pas.`}
        libelleAction="Retirer la séance"
        onRester={() => setARetirer(false)}
        onAction={() => { setARetirer(false); onChangerSeances({ ecrites: [], retirees: [seance.id] }); onSeanceRetiree() }}
      />
    </div>
  )
}
