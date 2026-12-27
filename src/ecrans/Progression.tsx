import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { lireSeances, type SeanceRealisee } from '../donnees/base.ts'
import type { FamilleSeance } from '../composants/couleursSeance.ts'
import { Frise } from '../composants/Frise.tsx'
import { chargeSeance } from '../donnees/debrief.ts'
import { Repli } from '../composants/Repli.tsx'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { Cycle, DateISO, ExercicePerso, ResultatTest, SallePerso, SeancePlanifiee } from '../donnees/modele.ts'
import { lireCycles, lireExercicesPerso, lirePlanEnCours, lireSallesPerso, lireSeancePlanifiee } from '../donnees/plan.ts'
import type { Profil } from '../donnees/profil.ts'
import { lireTous, surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { toutesLesFiches } from '../regles/index.ts'
import { MisesEnGarde } from './MisesEnGarde.tsx'
import { jourEnLettres, type PlanDeCycle } from './plan/frise.outils.ts'
import { lirePlansDeLaFrise } from './plan/frise.donnees.ts'
import { LegendeSeances } from './plan/LegendePlan.tsx'
import { majuscule } from './Aujourdhui.outils.ts'
import { actionsDesJours, chargesParSemaine, etendueDeLaFrise, groupesParSemaine, libelleMode, phraseRegularite, phraseResume, resumeDeLaSemaine } from './Progression.outils.ts'
import { GraphiqueBlocs } from './progression/GraphiqueBlocs.tsx'
import { GraphiqueTests } from './progression/GraphiqueTests.tsx'
import { RenseignerSeance } from './RenseignerSeance.tsx'
import { seancesARenseigner, statutsDesSeances } from './RenseignerSeance.outils.ts'
import { useRetourSysteme } from '../miseEnPage/retour.ts'
import { useAujourdhui } from '../miseEnPage/useAujourdhui.ts'
import { en1er } from './plan/Plan.outils.ts'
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
  plans: PlanDeCycle[] // tous les cycles, passés et à venir, pour la frise
  cycles: Cycle[]
  resultats: ResultatTest[]
  sallesPerso: SallePerso[]
}

// Espace Progression (H46) : la frise de tout l'historique et de la suite, avec la charge de chaque semaine ; le résumé et
// « Renseigner une séance » (U-02) ; les graphiques des tests et des blocs ; puis les séances rangées par date, repliées (H47). Toucher une séance, ou sa case sur la frise, rouvre son débrief.
// `renseigner` : une demande venue d'un autre écran ouvre U-02 déjà préremplie.
export function Progression({ profil, onOuvrir, renseigner, onDemandeConsommee, onOuvrirTests }: {
  profil: Profil
  onOuvrir: (id: string) => void
  renseigner?: { seancePlanifieeId?: string; date?: DateISO }
  /** La demande est suivie : on l’oublie. */
  onDemandeConsommee?: () => void
  /** Ouvrir « Mes tests ». */
  onOuvrirTests: () => void
}) {
  const aujourdhui = useAujourdhui()
  const [donnees, setDonnees] = useState<Donnees | null>(null)
  const [echec, setEchec] = useState(false)
  const [semainesAffichees, setSemainesAffichees] = useState(SEMAINES_AU_DEPART)
  const [saisie, setSaisie] = useState<{ seancePlanifieeId?: string; date?: DateISO } | null>(renseigner ?? null)
  // Séance qui vient d'être enregistrée avec une douleur : les mises en garde passent avant le débrief.
  const [apresDouleur, setApresDouleur] = useState<string | null>(null)
  const boutonRenseigner = useRef<HTMLButtonElement>(null)
  // D'où la page U-02 a été ouverte : le bouton, ou une case de la frise (sa date).
  const origine = useRef<'bouton' | DateISO | null>(null)
  const [famille, setFamille] = useState<FamilleSeance | null>(null)

  const lire = useCallback(() => {
    return Promise.all([lireSeances(), lirePlanEnCours(aujourdhui), lireExercicesPerso(), lirePlansDeLaFrise(aujourdhui),
      lireCycles(), lireTous<ResultatTest>('resultatsTests'), lireSallesPerso()])
      .then(([seances, plan, exercicesPerso, plans, cycles, resultats, sallesPerso]) => {
        setDonnees({ seances, planifiees: plan?.seances ?? null, exercicesPerso, plans, cycles, resultats, sallesPerso })
        setEchec(false)
      })
  }, [aujourdhui])
  const etendue = useMemo(() => (donnees ? etendueDeLaFrise(donnees.plans, donnees.seances, aujourdhui) : null), [donnees, aujourdhui])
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
  // La page est ouverte : la demande a servi.
  useEffect(() => { if (renseigner) onDemandeConsommee?.() }, [renseigner, onDemandeConsommee])
  // Une séance demandée d’un cycle éloigné n’est pas sur la frise : on la lit par son identifiant.
  const [lointaine, setLointaine] = useState<{ id: string; seance?: SeancePlanifiee } | null>(null)
  const idDemande = saisie?.seancePlanifieeId
  const aLire = idDemande !== undefined && donnees !== null && !donnees.plans.some((p) => p.seances.some((s) => s.id === idDemande))
  useEffect(() => {
    if (!aLire) return
    lireSeancePlanifiee(idDemande)
      .then((seance) => setLointaine({ id: idDemande, ...(seance ? { seance } : {}) }))
      .catch(() => setLointaine({ id: idDemande }))
  }, [aLire, idDemande])
  // Après la fermeture de la page, le focus revient à ce qui l'avait ouverte (RU-14).
  useEffect(() => {
    if (saisie !== null || origine.current === null) return
    if (origine.current === 'bouton') boutonRenseigner.current?.focus()
    else document.querySelector<HTMLElement>(`[data-date="${origine.current}"]`)?.focus()
    origine.current = null
  }, [saisie])

  // Les mises en garde sont une page : le retour du système fait comme « Voir le débrief ».
  // (Page ouverte depuis RenseignerSeance, dont l'entrée d'historique est reprise dans le même tour.)
  useRetourSysteme(() => { if (apresDouleur !== null) onOuvrir(apresDouleur) }, apresDouleur !== null)

  if (apresDouleur !== null) {
    return <MisesEnGarde libelleFermer="Voir le débrief" onFermer={() => onOuvrir(apresDouleur)} />
  }

  // Le formulaire coche la séance demandée à son ouverture : il attend qu’elle soit lue.
  if (saisie !== null && donnees && (!aLire || lointaine?.id === idDemande)) {
    const candidates = donnees.planifiees ? seancesARenseigner(donnees.planifiees, donnees.seances, aujourdhui) : []
    // La frise remonte plus loin que les 7 jours proposés : la séance touchée est ajoutée à la liste.
    const toutes = [...donnees.plans.flatMap((p) => p.seances), ...(aLire && lointaine?.seance ? [lointaine.seance] : [])]
    const demandee = toutes.find((s) => s.id === saisie.seancePlanifieeId)
    if (demandee && demandee.date <= aujourdhui && !candidates.some((s) => s.id === demandee.id)
      && !donnees.seances.some((r) => !r.supprimeLe && r.seancePlanifieeId === demandee.id)) candidates.push(demandee)
    return (
      <RenseignerSeance
        profil={profil}
        candidates={candidates}
        statuts={statutsDesSeances(candidates, toutes, donnees.seances, aujourdhui)}
        demandeeId={saisie.seancePlanifieeId}
        dateLibre={saisie.date}
        fiches={toutesLesFiches(donnees.exercicesPerso)}
        aujourdhui={aujourdhui}
        onAnnuler={() => { origine.current ??= 'bouton'; setSaisie(null) }}
        onEnregistree={(id, douleur) => {
          setSaisie(null)
          if (douleur) setApresDouleur(id)
          else onOuvrir(id)
        }}
      />
    )
  }

  const groupes = donnees ? groupesParSemaine(donnees.seances) : []
  const nombreDeSeances = groupes.reduce((total, g) => total + g.seances.length, 0)
  const visibles = groupes.slice(0, semainesAffichees)
  const restantes = groupes.length - visibles.length
  // Avec ou sans plan, le même résumé (H13) : le nombre de séances, la charge, puis la régularité.
  const resume = donnees === null ? null : resumeDeLaSemaine(donnees.seances, aujourdhui)
  const regularite = resume === null ? null : phraseRegularite(resume)
  const vide = donnees !== null && groupes.length === 0
  const plans = donnees?.plans ?? []
  const actions = donnees ? actionsDesJours(plans, donnees.seances, aujourdhui) : new Map()
  const toucherJour = (date: DateISO) => {
    const action = actions.get(date)
    if (!action) return
    if ('debrief' in action) onOuvrir(action.debrief)
    else { origine.current = date; setSaisie({ seancePlanifieeId: action.renseigner }) }
  }

  return (
    <main className={`ecran serre progression${etendue ? ' avec-frise' : ''}`} aria-busy={donnees === null && !echec}>
      <header className="entete-page">
        <p className="mention">{majuscule(jourEnLettres(aujourdhui))}</p>
        <h1 className="titre moyen">Progression</h1>
      </header>
      {echec ? (
        <p className="texte-2">Les séances n’ont pas pu être lues. Ferme complètement l’app puis rouvre-la.</p>
      ) : donnees === null ? (
        <div className="pile">
          <p className="pour-lecteur" role="status">Chargement…</p>
          <div className="silhouette ligne-silhouette" />
          <div className="silhouette ligne-silhouette" />
          <div className="silhouette ligne-silhouette" />
        </div>
      ) : (
        <>
          {etendue && (
            <div className="progression-frise">
              <Frise
                plans={plans} realisees={donnees.seances} aujourdhui={aujourdhui} famille={famille}
                etendue={etendue} titre="Calendrier" joursActifs={new Set(actions.keys())} charges={chargesParSemaine(donnees.seances)} onJour={toucherJour}
              />
              <p className="texte-3">Sous les jours, la charge de chaque semaine : l’effort ressenti multiplié par la durée en minutes.</p>
              <LegendeSeances plans={plans} famille={famille} onFamille={setFamille} />
            </div>
          )}
          <div className="progression-corps">
            <div className="pile progression-resume">
              <div className="resume-semaine">
                <p className="texte-2">{resume && phraseResume(resume)}</p>
                {regularite && <p className="texte-3">{regularite}</p>}
              </div>
              {/* L'action vient juste après le résumé, avant tout ce qui se consulte (RU-01). */}
              <button ref={boutonRenseigner} className="bouton principal centre" onClick={() => setSaisie({})}>
                <strong>Renseigner une séance</strong>
              </button>
              {vide && <p className="texte-2">Aucune séance enregistrée pour l’instant. Termine une séance, ou renseigne une séance faite sans l’app.</p>}
            </div>
            {(!vide || donnees.resultats.length > 0) && (
              <div className="progression-graphiques">
                <GraphiqueTests cycles={donnees.cycles} resultats={donnees.resultats} aujourdhui={aujourdhui} onOuvrirTests={onOuvrirTests} />
                <GraphiqueBlocs seances={donnees.seances} sallesPerso={donnees.sallesPerso} salleHabituelleId={profil.salleHabituelleId} aujourdhui={aujourdhui} />
              </div>
            )}
            {/* Repliée à toutes les largeurs (H47) : une séance se retrouve d'abord sur la frise, la liste sert rarement. */}
            {!vide && <Repli pliablePartout titre="Tes séances" resume={nombre.format(nombreDeSeances)}>
              <div className="progression-liste">
                {visibles.map((groupe) => (
                  <section key={groupe.lundi} className="pile">
                    <h3 className="mention">Semaine du {en1er(jourMois.format(enDate(groupe.lundi)))} · charge{'\u00a0'}{nombre.format(groupe.charge)}</h3>
                    <div>
                      {groupe.seances.map((s) => (
                        <button key={s.id} className="ligne haute" onClick={() => onOuvrir(s.id)}>
                          <span className="avec-case">{s.qualite && <PastilleSeance qualite={s.qualite} />}{s.nom}<small>{en1er(dateCourte.format(enDate(s.date)))} · {libelleMode(s)}</small></span>
                          <span className="chiffres">charge{'\u00a0'}{nombre.format(chargeSeance(s))}</span>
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
              </div>
            </Repli>}
          </div>
        </>
      )}
    </main>
  )
}
