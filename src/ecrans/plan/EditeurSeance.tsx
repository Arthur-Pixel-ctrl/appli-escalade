import { useEffect, useMemo, useState } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-editeur.css'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { FicheSeance, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis, etatDe, type EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { salleEffective } from '../../donnees/plan.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { toutesLesFiches } from '../../regles/index.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { FicheDetail, type DonneesFiche } from '../exercices/FicheDetail.tsx'
import { decalerAuLendemain, nomDuJour, type AvertissementsDuPlan } from './avertissementsPlan.ts'
import { dateCourte } from './Plan.outils.ts'
import { marqueDeSeance } from './seances.outils.ts'
import type { ChangementSeances } from './VuePhase.tsx'
import { ajouterEtape, etapeDepuisFiche, remplacerEtape } from './VueSemaine.outils.ts'
import { AjouterExercice, OuAjouter } from './AjouterExercice.tsx'
import { lireContexte, type ContexteSemaine } from './semaine.outils.ts'

// Éditeur de séance en page (OU § 7.8), sous 1 024 px : la même fiche que la vue Semaine (`FicheSeance`, avec `etroit`).
// Rien ne s'enregistre par un bouton : chaque changement passe tout de suite par la file d'écriture du Plan (§ 7.14),
// comme sur large. Les actions de la séance (lancer, déplacer, sauter) restent sur la page de séance (RU-07, exception c).
export function EditeurSeance({
  seance, seances, cycle, phases, realisees, aujourdhui, avertissements,
  onChangerSeances, onGarder, onDecaler, onRetour, onSeanceRetiree,
}: {
  seance: SeancePlanifiee
  /** Toutes les séances du cycle : une séance libre ne remplace que la plus ancienne (H13). */
  seances: SeancePlanifiee[]
  cycle: Cycle
  phases: PhaseCycle[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  avertissements: AvertissementsDuPlan
  onChangerSeances: (changement: ChangementSeances) => void
  onGarder: (cle: string, garder: boolean) => void
  /** « Décaler au lendemain » (W-01) : `Plan` écrit ; `false` si le lendemain sort du cycle. */
  onDecaler: (seanceId: string) => boolean
  onRetour: () => void
  /** La séance vient d'être retirée du plan : `Plan` ferme la page. */
  onSeanceRetiree: () => void
}) {
  const [contexte, setContexte] = useState<ContexteSemaine | undefined>(undefined)
  const [feuille, setFeuille] = useState(false) // la feuille « Ajouter un exercice » (ou « Remplacer… »)
  const [remplacer, setRemplacer] = useState<number | null>(null) // position de l'étape qu'on remplace
  const [choixOu, setChoixOu] = useState<EntreeBibliotheque | null>(null) // question « version seul ou mini-bloc »
  const [ficheOuverte, setFicheOuverte] = useState<string | undefined>(undefined)
  const [aRetirer, setARetirer] = useState(false)
  const [message, setMessage] = useState('')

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

  const origine = `${majuscule(nomDuJour(seance.date))} ${dateCourte(seance.date)}`
  const entete = <EnTetePage origine={origine} onRetour={onRetour} titre="Modifier la séance" />
  if (!contexte) return <>{entete}<div className="chargement-forme"><div className="silhouette titre-silhouette" /></div></>

  const ecrire = (s: SeancePlanifiee) => onChangerSeances({ ecrites: [s], retirees: [] })
  const etapes = seance.solo.etapes
  // Si l'étape à remplacer a disparu entre-temps (autre appareil), la feuille redevient « Ajouter un exercice ».
  const indexARemplacer = remplacer !== null && etapes[remplacer] !== undefined ? remplacer : null

  // Même fonction pour « Ajouter » de la feuille et « Ajouter au plan » de la fiche (§ 7.9).
  const poser = (entree: EntreeBibliotheque, ou: 'solo' | 'minibloc') => {
    const etape = etapeDepuisFiche(entree.id, contexte.persos, etapes)
    if (!etape) { setMessage('Cet exercice n’a pas pu être ajouté.'); return }
    ecrire(ajouterEtape(seance, etape, ou))
    setMessage(ou === 'minibloc' ? `« ${entree.nom} » ajoutée au mini-bloc de « ${seance.solo.nom} ».` : `« ${entree.nom} » ajoutée à « ${seance.solo.nom} ».`)
  }
  const choisir = (entree: EntreeBibliotheque) => {
    setFeuille(false)
    setFicheOuverte(undefined)
    if (indexARemplacer !== null) {
      const etape = etapeDepuisFiche(entree.id, contexte.persos, etapes)
      if (etape) {
        ecrire({ ...seance, solo: { ...seance.solo, etapes: remplacerEtape(etapes, indexARemplacer, etape) } })
        setMessage(`Étape remplacée par « ${entree.nom} ».`)
        // L'étape a un nouvel identifiant : sa ligne est recréée, le focus va à son bouton « … » (RU-14).
        const position = indexARemplacer
        window.setTimeout(() => document.querySelectorAll<HTMLElement>('.editeur-seance .menu-etape-bouton')[position]?.focus(), 50)
      }
      setRemplacer(null)
    } else if (seance.groupe?.miniBloc !== undefined) setChoixOu(entree)
    else poser(entree, 'solo')
  }

  // Les mêmes avertissements et les mêmes corrections que la fiche de la vue Semaine ; recalculés par `Plan` à chaque écriture.
  const actionsFiche: AvertissementsFiche = {
    propres: avertissements.parSeance.get(seance.id) ?? [],
    liees: avertissements.lieesParSeance.get(seance.id) ?? [],
    peutDecaler: (e) => e.avertissement.code === 'W-01' && e.seanceId === seance.id && decalerAuLendemain(seance, cycle, phases) !== null,
    onDecaler: (e) => { if (e.seanceId && onDecaler(e.seanceId)) setMessage('Séance décalée au lendemain.') },
    onGarder: (e) => onGarder(e.cle, true),
    onRouvrir: (e) => onGarder(e.cle, false),
  }

  const fiche = ficheOuverte !== undefined ? parId.get(ficheOuverte) : undefined
  const donneesFiche: DonneesFiche | undefined = fiche && {
    entree: fiche, etat: etatDe(fiche, contexte.filtre), contexte: contexte.filtre,
    forme: (BIBLIOTHEQUE.find((p) => p.id === fiche.id) ?? contexte.persos.find((p) => p.id === fiche.id))!,
    ...(() => { const p = contexte.persos.find((x) => x.id === fiche.id); return p?.reference !== undefined ? { reference: p.reference } : {} })(),
  }

  return (
    <>
      {entete}
      <div className="editeur-seance">
        <p className="mention" role="status" aria-live="polite">{message}</p>
        <FicheSeance
          etroit persos={persos} seance={seance} cycle={cycle} fiches={fiches} entrees={parId} contexte={contexte.filtre}
          couleurs={salleEffective(contexte.salleId, contexte.sallesPerso).couleurs}
          remplacement={null} marque={marqueDeSeance(seance, realisees, aujourdhui, seances)} avertissements={actionsFiche} onAnnoncer={setMessage}
          onChanger={ecrire} onSupprimer={() => setARetirer(true)}
          onVoirFiche={(id) => { setRemplacer(null); setFicheOuverte(id) }}
          onRemplacer={(index) => { setRemplacer(index); setFeuille(true) }} onAnnulerRemplacement={() => setRemplacer(null)}
          pied={(
            <button type="button" className="bouton principal centre" aria-haspopup="dialog" onClick={() => { setRemplacer(null); setFeuille(true) }}>
              <strong>Ajouter un exercice</strong>
            </button>
          )}
        />
      </div>

      {feuille && (
        <AjouterExercice
          entrees={entrees} contexte={contexte.filtre}
          remplacerNom={indexARemplacer !== null ? etapes[indexARemplacer].titre : null}
          onChoisir={choisir}
          // « Voir la fiche » ferme la feuille (une seule à la fois) ; « Ajouter au plan » de la fiche fait comme « Ajouter ».
          onVoirFiche={(id) => { setFeuille(false); setFicheOuverte(id) }}
          onFermer={() => { setFeuille(false); setRemplacer(null) }}
        />
      )}
      {choixOu && (
        <OuAjouter nom={choixOu.nom} onFermer={() => setChoixOu(null)}
          onChoisir={(ou) => { poser(choixOu, ou); setChoixOu(null) }} />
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
    </>
  )
}
