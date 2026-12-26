import { useLayoutEffect, useMemo, useRef, type KeyboardEvent } from 'react'
import '../styles/frise.css'
import type { DateISO, SemainePlan, SeanceRealisee } from '../donnees/modele.ts'
import { ajouterJours, finCycle } from '../donnees/plan.ts'
import { ETIQUETTES_ACCENT } from '../ecrans/plan/Plan.outils.ts'
import { colonnesDeLaFrise, couleurDuCycle, libelleCase, moisDeLaFrise, moisFonce, seancesParJour, type PlanDeCycle } from '../ecrans/plan/frise.outils.ts'
import { joursEntre } from '../regles/base.ts'
import { classeSeance, familleDe, type FamilleSeance } from './couleursSeance.ts'
import { Icone } from './Icone.tsx'

const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const NOMS_COURTS: Partial<Record<string, string>> = { traction_gainage: 'Traction' }
const TYPES: Record<SemainePlan['type'], string> = { charge: '', allegee: ', allégée', affutage: ', affûtage', transition: ', transition' }

// La frise du plan : tout le calendrier sur une ligne qui défile. En haut les mois et les semaines ; une case par jour,
// de la couleur de sa séance ; dessous, les phases puis les cycles. Le même composant sert au Plan et à Aujourd'hui.
// Elle ne modifie rien : toucher une case, une semaine ou une phase prévient l'écran.
export function Frise({ plans, realisees, aujourdhui, jourOuvert, semaineOuverte, phaseOuverte, famille = null, joursPossibles, semainesAvecArret, onJour, onSemaine, onPhase }: {
  plans: PlanDeCycle[] // dans l'ordre des dates (`cyclesDeLaFrise`)
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  jourOuvert?: DateISO
  semaineOuverte?: { cycleId: string; numero: number }
  phaseOuverte?: { cycleId: string; ordre: number }
  /** La légende : une famille de séances montrée seule. */
  famille?: FamilleSeance | null
  /** Pendant « Déplacer » : seuls ces jours répondent. */
  joursPossibles?: DateISO[]
  /** Les semaines qui portent un signal d'arrêt, « cycleId-numero » : leur numéro passe en brique (RU-04). */
  semainesAvecArret?: ReadonlySet<string>
  onJour: (date: DateISO) => void
  onSemaine: (cycleId: string, numero: number) => void
  onPhase: (cycleId: string, ordre: 1 | 2 | 3) => void
}) {
  const colonnes = useMemo(() => colonnesDeLaFrise(plans.map((p) => p.cycle)), [plans])
  const mois = useMemo(() => moisDeLaFrise(colonnes), [colonnes])
  const parJour = useMemo(() => seancesParJour(plans, realisees, aujourdhui), [plans, realisees, aujourdhui])
  const defilement = useRef<HTMLDivElement>(null)

  const debut = colonnes[0]?.lundi ?? aujourdhui
  const colonneDe = (date: DateISO) => Math.floor(joursEntre(debut, date) / 7)
  // Une seule case reçoit la tabulation ; les flèches vont d'un jour à l'autre (sinon, 250 arrêts au clavier).
  const dansLaFrise = (date: DateISO | undefined) => date !== undefined && colonnes[colonneDe(date)]?.cycleId !== undefined
  const jourAuClavier = [joursPossibles?.[0], jourOuvert, aujourdhui].find(dansLaFrise) ?? debut

  // La semaine qui compte (ouverte, ou celle du jour) est visible dès l'affichage, avec un peu de passé à sa gauche.
  // Ensuite, la frise ne bouge que si cette semaine sort de l'écran.
  const dejaPlacee = useRef(false)
  const planOuvert = semaineOuverte ?? (phaseOuverte && { cycleId: phaseOuverte.cycleId, numero: (phaseOuverte.ordre - 1) * 4 + 1 })
  const colonneVisee = planOuvert
    ? colonnes.findIndex((c) => c.cycleId === planOuvert.cycleId && c.numero === planOuvert.numero)
    : colonneDe(jourAuClavier)
  useLayoutEffect(() => {
    const zone = defilement.current
    const pas = zone ? zone.scrollWidth / colonnes.length : 0
    if (!zone || pas === 0) return
    const gauche = colonneVisee * pas
    if (!dejaPlacee.current) zone.scrollLeft = gauche - 6 * pas
    dejaPlacee.current = true
    if (gauche < zone.scrollLeft + pas || gauche > zone.scrollLeft + zone.clientWidth - 3 * pas) zone.scrollLeft = gauche - 3 * pas
  }, [colonneVisee, colonnes.length])

  const auClavier = (e: KeyboardEvent<HTMLElement>) => {
    const pas = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key]
    const date = (e.target as HTMLElement).dataset.date
    if (pas === undefined || date === undefined) return
    e.preventDefault()
    e.currentTarget.querySelector<HTMLElement>(`[data-date="${ajouterJours(date, pas)}"]`)?.focus()
  }

  return (
    <div className={`frise${joursPossibles ? ' deplacement' : ''}`} role="group" aria-label="Calendrier du plan">
      <div className="frise-taille" style={{ ['--nb-semaines' as string]: colonnes.length }}>
        <div className="frise-jours" aria-hidden="true">
          {INITIALES.map((initiale, i) => <span key={i} className={joursEntre(debut, aujourdhui) % 7 === i ? 'aujourdhui' : undefined}>{initiale}</span>)}
        </div>
        <div className="frise-defilement" ref={defilement}>
          <div className="frise-corps">
            <div className="frise-mois" aria-hidden="true">
              {mois.map((m) => <span key={m.colonne} className="mention" style={{ gridColumnStart: m.colonne + 1 }}>{m.nom}</span>)}
            </div>

            <div className="frise-semaines">
              {colonnes.map(({ lundi, cycleId, numero }) => {
                if (cycleId === undefined || numero === undefined) return <span key={lundi} />
                const enCours = lundi <= aujourdhui && aujourdhui <= ajouterJours(lundi, 6)
                const ouverte = semaineOuverte?.cycleId === cycleId && semaineOuverte.numero === numero
                const arret = semainesAvecArret?.has(`${cycleId}-${numero}`) ?? false
                const plan = plans.find((p) => p.cycle.id === cycleId)!
                const type = plan.phases.flatMap((p) => p.semaines)[numero - 1]?.type ?? 'charge'
                return (
                  <button key={lundi} type="button" className={`frise-semaine${enCours ? ' en-cours' : ''}${ouverte ? ' ouverte' : ''}${arret ? ' avec-arret' : ''}`}
                    aria-current={enCours ? 'date' : undefined}
                    aria-label={`Semaine ${numero}, ${plan.cycle.nom}${TYPES[type]}${enCours ? ', en cours' : ''}${ouverte ? ', ouverte' : ''}${arret ? ', signal d’arrêt' : ''}`}
                    onClick={() => onSemaine(cycleId, numero)}>
                    <span>{numero}</span>
                  </button>
                )
              })}
            </div>

            <div className="frise-cases" onKeyDown={auClavier}>
              {colonnes.flatMap(({ lundi, cycleId }) => INITIALES.map((_, i) => {
                const date = ajouterJours(lundi, i)
                if (cycleId === undefined) return <span key={date} />
                const lignes = parJour.get(date) ?? []
                // Deux séances le même jour : la case montre la première qui reste à faire, sinon la première.
                const ligne = lignes.find((l) => l.statut === 'aujourdhui' || l.statut === 'a_venir') ?? lignes[0]
                const classes = ['frise-case', ligne ? `case-${ligne.statut} ${classeSeance(ligne.seance.qualite)}` : 'case-repos']
                if (!ligne && moisFonce(date)) classes.push('mois-fonce')
                if (lignes.length > 1) classes.push('double')
                if (date === aujourdhui) classes.push('aujourdhui')
                if (date === jourOuvert) classes.push('ouverte')
                if (famille !== null && !lignes.some((l) => familleDe(l.seance.qualite) === famille)) classes.push('en-retrait')
                if (joursPossibles?.includes(date)) classes.push('possible')
                return (
                  <button key={date} type="button" className={classes.join(' ')} data-date={date} tabIndex={date === jourAuClavier ? 0 : -1}
                    aria-label={libelleCase(date, lignes, aujourdhui)} aria-pressed={jourOuvert === undefined ? undefined : date === jourOuvert}
                    disabled={joursPossibles !== undefined && !joursPossibles.includes(date)}
                    onClick={() => onJour(date)} />
                )
              }))}
            </div>

            <div className="frise-phases">
              {plans.flatMap(({ cycle, phases }) => phases.map((phase) => (
                <button key={phase.id} type="button"
                  className={`frise-phase ${phase.accent ? classeSeance(phase.accent) : ''}${phaseOuverte?.cycleId === cycle.id && phaseOuverte.ordre === phase.ordre ? ' ouverte' : ''}`}
                  style={{ gridColumn: `${colonneDe(cycle.debut) + (phase.ordre - 1) * 4 + 1} / span 4` }}
                  aria-label={`Phase ${phase.ordre}, ${phase.accent ? ETIQUETTES_ACCENT[phase.accent] : 'accent à choisir'}, ${cycle.nom}`}
                  onClick={() => onPhase(cycle.id, phase.ordre)}>
                  <span className="frise-phase-trait" aria-hidden="true">{phase.semaines.map((s) => <i key={s.numero} className={s.type === 'charge' ? undefined : 'allegee'} />)}</span>
                  <span className="frise-phase-nom">{phase.accent ? NOMS_COURTS[phase.accent] ?? ETIQUETTES_ACCENT[phase.accent] : 'À choisir'}<Icone nom="suivant" taille={12} /></span>
                </button>
              )))}
            </div>

            <div className="frise-cycles">
              {plans.map(({ cycle }) => (
                <p key={cycle.id} className={`frise-cycle cycle-${couleurDuCycle(cycle)}`}
                  style={{ gridColumn: `${colonneDe(cycle.debut) + 1} / span ${colonneDe(finCycle(cycle)) - colonneDe(cycle.debut) + 1}` }}>
                  <span>{cycle.nom}{cycle.etat === 'brouillon' && ', brouillon'}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
