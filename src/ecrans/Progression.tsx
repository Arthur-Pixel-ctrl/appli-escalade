import { useCallback, useEffect, useMemo, useState } from 'react'
import { lireSeances, type SeanceRealisee } from '../donnees/base.ts'
import type { FamilleSeance } from '../composants/couleursSeance.ts'
import { Frise } from '../composants/Frise.tsx'
import { chargeSeance } from '../donnees/debrief.ts'
import { Repli } from '../composants/Repli.tsx'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { Cycle, DateISO, ResultatTest, SallePerso } from '../donnees/modele.ts'
import { lireCycles, lireSallesPerso } from '../donnees/plan.ts'
import type { Profil } from '../donnees/profil.ts'
import { lireTous, surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { jourEnLettres, type PlanDeCycle } from './plan/frise.outils.ts'
import { lirePlansDeLaFrise } from './plan/frise.donnees.ts'
import { LegendeSeances } from './plan/LegendePlan.tsx'
import { majuscule } from './Aujourdhui.outils.ts'
import { chargesParSemaine, debriefsDesJours, etendueDeLaFrise, groupesParSemaine, libelleMode } from './Progression.outils.ts'
import { GraphiqueBlocs } from './progression/GraphiqueBlocs.tsx'
import { GraphiqueTests } from './progression/GraphiqueTests.tsx'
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
  plans: PlanDeCycle[] // tous les cycles, passés et à venir, pour la frise
  cycles: Cycle[]
  resultats: ResultatTest[]
  sallesPerso: SallePerso[]
}

// Espace Progression (H46) : la frise de tout l'historique et de la suite, avec la charge de chaque semaine ; les graphiques
// des tests et des blocs ; puis les séances rangées par date, repliées (H47). On n'y fait que regarder (H48) : renseigner une
// séance se fait dans le Plan. Toucher une séance, ou sa case sur la frise, rouvre son débrief.
export function Progression({ profil, onOuvrir }: { profil: Profil; onOuvrir: (id: string) => void }) {
  const aujourdhui = useAujourdhui()
  const [donnees, setDonnees] = useState<Donnees | null>(null)
  const [echec, setEchec] = useState(false)
  const [semainesAffichees, setSemainesAffichees] = useState(SEMAINES_AU_DEPART)
  const [famille, setFamille] = useState<FamilleSeance | null>(null)

  const lire = useCallback(() => {
    return Promise.all([lireSeances(), lirePlansDeLaFrise(aujourdhui), lireCycles(), lireTous<ResultatTest>('resultatsTests'), lireSallesPerso()])
      .then(([seances, plans, cycles, resultats, sallesPerso]) => {
        setDonnees({ seances, plans, cycles, resultats, sallesPerso })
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

  const groupes = donnees ? groupesParSemaine(donnees.seances) : []
  const nombreDeSeances = groupes.reduce((total, g) => total + g.seances.length, 0)
  const visibles = groupes.slice(0, semainesAffichees)
  const restantes = groupes.length - visibles.length
  const vide = donnees !== null && groupes.length === 0
  const plans = donnees?.plans ?? []
  const debriefs = donnees ? debriefsDesJours(plans, donnees.seances, aujourdhui) : new Map<DateISO, string>()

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
                etendue={etendue} titre="Calendrier" joursActifs={new Set(debriefs.keys())} charges={chargesParSemaine(donnees.seances)} onJour={(date) => { const id = debriefs.get(date); if (id !== undefined) onOuvrir(id) }}
              />
              <p className="texte-3">Sous les jours, la charge de chaque semaine : l’effort ressenti multiplié par la durée en minutes.</p>
              <LegendeSeances plans={plans} famille={famille} onFamille={setFamille} />
            </div>
          )}
          <div className="progression-corps">
            {vide && <p className="texte-2">Aucune séance enregistrée pour l’instant. Tes séances et tes progrès s’afficheront ici.</p>}
            {(!vide || donnees.resultats.length > 0) && (
              <div className="progression-graphiques">
                <GraphiqueTests cycles={donnees.cycles} resultats={donnees.resultats} aujourdhui={aujourdhui} />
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
