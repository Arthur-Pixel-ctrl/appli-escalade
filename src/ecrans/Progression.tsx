import { useCallback, useEffect, useRef, useState } from 'react'
import { jourLocal, lireSeances, type SeanceRealisee } from '../donnees/base.ts'
import { chargeSeance } from '../donnees/debrief.ts'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { ExercicePerso, SeancePlanifiee } from '../donnees/modele.ts'
import { lireExercicesPerso, lirePlanEnCours } from '../donnees/plan.ts'
import type { Profil } from '../donnees/profil.ts'
import { surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { toutesLesFiches } from '../regles/index.ts'
import { MisesEnGarde } from './MisesEnGarde.tsx'
import { groupesParSemaine, libelleMode, phraseRegularite, phraseResume, resumeDeLaSemaine } from './Progression.outils.ts'
import { RenseignerSeance } from './RenseignerSeance.tsx'
import { seancesARenseigner, statutsDesSeances } from './RenseignerSeance.outils.ts'
import { useRetourSysteme } from '../miseEnPage/retour.ts'
import '../styles/progression.css'

const dateCourte = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const nombre = new Intl.NumberFormat('fr-FR')
// À midi : une date « 2026-11-17 » lue en heure universelle tomberait la veille à Paris.
const enDate = (jour: string) => new Date(`${jour}T12:00:00`)

const SEMAINES_AU_DEPART = 4

interface Donnees {
  seances: SeanceRealisee[]
  planifiees: SeancePlanifiee[] | null // null = pas de cycle en cours
  exercicesPerso: ExercicePerso[]
}

// Espace Progression : le résumé de la semaine, les séances rangées par date de séance, et « Renseigner une séance » (U-02).
// Toucher une séance rouvre son débrief.
// `renseigner` : une demande venue d'un autre écran ouvre U-02 déjà préremplie.
export function Progression({ profil, onOuvrir, renseigner }: {
  profil: Profil
  onOuvrir: (id: string) => void
  renseigner?: { seancePlanifieeId?: string }
}) {
  // Lu une seule fois à l'ouverture : « aujourd'hui » ne change pas pendant une saisie.
  const [aujourdhui] = useState(() => jourLocal())
  const [donnees, setDonnees] = useState<Donnees | null>(null)
  const [echec, setEchec] = useState(false)
  const [semainesAffichees, setSemainesAffichees] = useState(SEMAINES_AU_DEPART)
  const [saisie, setSaisie] = useState<{ seancePlanifieeId?: string } | null>(renseigner ?? null)
  // Séance qui vient d'être enregistrée avec une douleur : les mises en garde passent avant le débrief.
  const [apresDouleur, setApresDouleur] = useState<string | null>(null)
  const boutonRenseigner = useRef<HTMLButtonElement>(null)
  const retourAuBouton = useRef(false)

  const lire = useCallback(() => {
    return Promise.all([lireSeances(), lirePlanEnCours(aujourdhui), lireExercicesPerso()])
      .then(([seances, plan, exercicesPerso]) => { setDonnees({ seances, planifiees: plan?.seances ?? null, exercicesPerso }); setEchec(false) })
  }, [aujourdhui])
  useEffect(() => { lire().catch(() => setEchec(true)) }, [lire])
  // Des séances arrivées d'un autre appareil, ou écrites ici : on relit.
  useEffect(() => {
    const relire = () => { lire().catch(() => {}) }
    const arrets = [surDonneesChangees(relire), surEcriture(relire)]
    return () => arrets.forEach((arreter) => arreter())
  }, [lire])

  // Une nouvelle demande venue d'ailleurs ouvre la page, même si l'écran était déjà là.
  // (Ajustement pendant le rendu, comme le conseille React, plutôt que dans un effet.)
  const [demandeVue, setDemandeVue] = useState(renseigner)
  if (renseigner !== demandeVue) {
    setDemandeVue(renseigner)
    if (renseigner) setSaisie(renseigner)
  }
  // Après la fermeture de la page, le focus revient au bouton qui l'avait ouverte (RU-14).
  useEffect(() => {
    if (saisie === null && retourAuBouton.current) { retourAuBouton.current = false; boutonRenseigner.current?.focus() }
  }, [saisie])

  // Les mises en garde sont une page : le retour du système fait comme « Voir le débrief ».
  // (Page ouverte depuis RenseignerSeance, dont l'entrée d'historique est reprise dans le même tour.)
  useRetourSysteme(() => { if (apresDouleur !== null) onOuvrir(apresDouleur) }, apresDouleur !== null)

  if (apresDouleur !== null) {
    return <MisesEnGarde libelleFermer="Voir le débrief" onFermer={() => onOuvrir(apresDouleur)} />
  }

  if (saisie !== null && donnees) {
    const candidates = donnees.planifiees ? seancesARenseigner(donnees.planifiees, donnees.seances, aujourdhui) : []
    return (
      <RenseignerSeance
        profil={profil}
        candidates={candidates}
        statuts={donnees.planifiees ? statutsDesSeances(candidates, donnees.planifiees, donnees.seances, aujourdhui) : new Map()}
        demandeeId={saisie.seancePlanifieeId}
        fiches={toutesLesFiches(donnees.exercicesPerso)}
        aujourdhui={aujourdhui}
        onAnnuler={() => { retourAuBouton.current = true; setSaisie(null) }}
        onEnregistree={(id, douleur) => {
          setSaisie(null)
          if (douleur) setApresDouleur(id)
          else onOuvrir(id)
        }}
      />
    )
  }

  const groupes = donnees ? groupesParSemaine(donnees.seances) : []
  const visibles = groupes.slice(0, semainesAffichees)
  const restantes = groupes.length - visibles.length
  // Avec ou sans plan, le même résumé (H13) : le nombre de séances, la charge, puis la régularité.
  const resume = donnees === null ? null : resumeDeLaSemaine(donnees.seances, aujourdhui)
  const regularite = resume === null ? null : phraseRegularite(resume)
  const vide = donnees !== null && groupes.length === 0
  const bouton = (
    <button ref={boutonRenseigner} className="bouton principal centre" onClick={() => setSaisie({})}>
      <strong>Renseigner une séance</strong>
    </button>
  )

  return (
    <main className="ecran progression" aria-busy={donnees === null && !echec}>
      <div className="pile">
        <h1 className="titre">Progression</h1>
        {echec ? (
          <p className="texte-2">Les séances n’ont pas pu être lues. Ferme complètement l’app puis rouvre-la.</p>
        ) : donnees === null ? (
          <>
            <p className="pour-lecteur" role="status">Chargement…</p>
            <div className="silhouette ligne-silhouette" />
            <div className="silhouette ligne-silhouette" />
            <div className="silhouette ligne-silhouette" />
          </>
        ) : (
          <>
            <div className="resume-semaine">
              <p className="texte-2">{resume && phraseResume(resume)}</p>
              {regularite && <p className="texte-3">{regularite}</p>}
            </div>
            {/* L'action vient juste après le résumé : la liste dessous peut être longue (RU-01). */}
            {bouton}
            {vide && <p className="texte-2">Aucune séance enregistrée pour l’instant. Termine une séance, ou renseigne une séance faite sans l’app.</p>}
          </>
        )}
      </div>
      {visibles.map((groupe) => (
        <section key={groupe.lundi} className="pile">
          <h2 className="mention">Semaine du {jourMois.format(enDate(groupe.lundi))} · charge {nombre.format(groupe.charge)}</h2>
          <div>
            {groupe.seances.map((s) => (
              <button key={s.id} className="ligne haute" onClick={() => onOuvrir(s.id)}>
                <span className="avec-case">{s.qualite && <PastilleSeance qualite={s.qualite} />}{s.nom}<small>{dateCourte.format(enDate(s.date))} · {libelleMode(s)}</small></span>
                <span className="chiffres">charge {nombre.format(chargeSeance(s))}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
      {restantes > 0 && (
        <button className="bouton-second" onClick={() => setSemainesAffichees(groupes.length)}>
          {restantes > 1 ? `Voir les ${restantes} semaines précédentes` : 'Voir la semaine précédente'}
        </button>
      )}
    </main>
  )
}
