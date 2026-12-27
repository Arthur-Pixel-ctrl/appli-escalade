import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import '../styles/frise.css'
import type { DateISO, SemainePlan, SeanceRealisee } from '../donnees/modele.ts'
import { ajouterJours, debutPhase, finCycle } from '../donnees/plan.ts'
import { en1er, ETIQUETTES_ACCENT } from '../ecrans/plan/Plan.outils.ts'
import { colonnesDeLaFrise, couleurDuCycle, libelleCase, ligneDeLaCase, moisDeLaFrise, moisFonce, seancesLibresParJour, seancesParJour, type Etendue, type PlanDeCycle } from '../ecrans/plan/frise.outils.ts'
import { joursEntre } from '../regles/base.ts'
import { classeSeance, familleDe, type FamilleSeance } from './couleursSeance.ts'
import { FlechesTemps } from './FlechesTemps.tsx'
import { Icone } from './Icone.tsx'
import { useDefilement } from './useDefilement.ts'

const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const NOMS_COURTS: Partial<Record<string, string>> = { traction_gainage: 'Traction' }
const charge = new Intl.NumberFormat('fr-FR')
const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const TYPES: Record<SemainePlan['type'], string> = { charge: '', allegee: ', allégée', affutage: ', affûtage', transition: ', transition' }

// La frise du plan : tout le calendrier sur une ligne qui défile. En haut les mois et les semaines ; une case par jour,
// de la couleur de sa séance ; dessous, les phases puis les cycles. Le même composant sert au Plan et à Progression.
// Elle ne modifie rien : toucher une case, une semaine, une phase ou un cycle prévient l'écran.
export function Frise({ plans, realisees, aujourdhui, jourOuvert, semaineOuverte, phaseOuverte, famille = null, joursPossibles, joursActifs, charges, etendue, titre, onJour, onSemaine, onPhase, onCycle }: {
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
  /** Seuls ces jours répondent. Les autres ne sont pas grisés : on les lit toujours, à l'œil comme au clavier. */
  joursActifs?: ReadonlySet<DateISO>
  /** Lundi → charge de la semaine : une barre sous les cases. */
  charges?: ReadonlyMap<DateISO, number>
  /** Le calendrier continue avant et après les cycles, avec des flèches pour s'y déplacer (Progression). */
  etendue?: Etendue
  /** Le titre à gauche des flèches. */
  titre?: string
  onJour: (date: DateISO) => void
  /** Sans `onSemaine`, `onPhase` ou `onCycle`, l'élément est du texte et non un bouton. */
  onSemaine?: (cycleId: string, numero: number) => void
  onPhase?: (cycleId: string, ordre: 1 | 2 | 3) => void
  onCycle?: (cycleId: string) => void
}) {
  const colonnes = useMemo(() => colonnesDeLaFrise(plans.map((p) => p.cycle), etendue), [plans, etendue])
  const mois = useMemo(() => moisDeLaFrise(colonnes), [colonnes])
  const parJour = useMemo(() => seancesParJour(plans, realisees, aujourdhui), [plans, realisees, aujourdhui])
  const libres = useMemo(() => seancesLibresParJour(plans, realisees, aujourdhui), [plans, realisees, aujourdhui])
  const chargeMax = Math.max(0, ...colonnes.map((c) => charges?.get(c.lundi) ?? 0))
  const defilement = useRef<HTMLDivElement>(null)

  const debut = colonnes[0]?.lundi ?? aujourdhui
  const colonneDe = (date: DateISO) => Math.floor(joursEntre(debut, date) / 7)
  // Une seule case reçoit la tabulation ; les flèches vont d'un jour à l'autre (sinon, 250 arrêts au clavier).
  const dansLaFrise = (date: DateISO | undefined) => {
    const colonne = date === undefined ? undefined : colonnes[colonneDe(date)]
    return colonne !== undefined && (etendue !== undefined || colonne.cycleId !== undefined)
  }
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

  const { bords, avancer, montrer } = useDefilement(defilement, colonnes.length)
  const pasDUneSemaine = () => (defilement.current?.scrollWidth ?? 0) / colonnes.length
  const finDesCycles = plans.length > 0 ? colonneDe(finCycle(plans[plans.length - 1].cycle)) + 1 : 0

  const auClavier = (e: KeyboardEvent<HTMLElement>) => {
    const pas = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 }[e.key]
    const date = (e.target as HTMLElement).dataset.date
    if (pas === undefined || date === undefined) return
    e.preventDefault()
    e.currentTarget.querySelector<HTMLElement>(`[data-date="${ajouterJours(date, pas)}"]`)?.focus()
  }

  // Les semaines, les phases et les cycles : chaque rangée est un seul arrêt de tabulation, comme les jours.
  // `clavier` retient le dernier élément atteint ; sinon, celui du jour, sinon le premier.
  const [clavier, setClavier] = useState<{ semaine?: string; phase?: string; cycle?: string }>({})
  const arret = (rangee: 'semaine' | 'phase' | 'cycle', cles: string[], duJour: string | undefined) =>
    [clavier[rangee], duJour].find((c) => c !== undefined && cles.includes(c)) ?? cles[0]
  const semaines = colonnes.filter((c) => c.cycleId !== undefined)
  const semaineAuClavier = arret('semaine', semaines.map((c) => c.lundi), semaines.find((c) => c.lundi <= aujourdhui && aujourdhui <= ajouterJours(c.lundi, 6))?.lundi)
  const phaseAuClavier = arret('phase', plans.flatMap((p) => p.phases.map((x) => x.id)), plans.flatMap(({ cycle, phases }) => phases.filter((x) => {
    const debutDeLaPhase = debutPhase(cycle, x)
    return debutDeLaPhase <= aujourdhui && aujourdhui <= ajouterJours(debutDeLaPhase, 27)
  }))[0]?.id)
  const cycleAuClavier = arret('cycle', plans.map((p) => p.cycle.id), plans.find((p) => p.cycle.debut <= aujourdhui && aujourdhui <= finCycle(p.cycle))?.cycle.id)

  const dansLaRangee = (e: KeyboardEvent<HTMLElement>) => {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (pas === undefined) return
    e.preventDefault()
    const boutons = [...e.currentTarget.querySelectorAll('button')]
    boutons[boutons.indexOf(e.target as HTMLButtonElement) + pas]?.focus()
  }

  return (
    <div className={`frise${joursPossibles ? ' deplacement' : ''}`} role="group" aria-label="Calendrier du plan"
      style={{ ['--nb-semaines' as string]: colonnes.length }}>
      {titre && (
        <div className="tete-temps">
          <h2 className="sous-titre">{titre}</h2>
          <FlechesTemps bords={bords} onAvancer={avancer} onAujourdhui={() => montrer((colonneDe(aujourdhui) + 0.5) * pasDUneSemaine())} />
        </div>
      )}
      <div className="frise-taille">
        <div className="frise-jours" aria-hidden="true">
          {INITIALES.map((initiale, i) => <span key={i} className={joursEntre(debut, aujourdhui) % 7 === i ? 'aujourdhui' : undefined}>{initiale}</span>)}
        </div>
        <div className="frise-defilement" ref={defilement}>
          <div className="frise-corps">
            <div className="frise-mois" aria-hidden="true">
              {mois.map((m) => <span key={m.colonne} className="mention" style={{ gridColumnStart: m.colonne + 1 }}>{m.nom}</span>)}
            </div>

            <div className="frise-semaines" onKeyDown={dansLaRangee}>
              {colonnes.map(({ lundi, cycleId, numero }) => {
                if (cycleId === undefined || numero === undefined) return <span key={lundi} />
                const enCours = lundi <= aujourdhui && aujourdhui <= ajouterJours(lundi, 6)
                const ouverte = semaineOuverte?.cycleId === cycleId && semaineOuverte.numero === numero
                const plan = plans.find((p) => p.cycle.id === cycleId)!
                const type = plan.phases.flatMap((p) => p.semaines)[numero - 1]?.type ?? 'charge'
                const classes = `frise-semaine${enCours ? ' en-cours' : ''}${ouverte ? ' ouverte' : ''}`
                const nom = `Semaine ${numero}, ${plan.cycle.nom}${TYPES[type]}${enCours ? ', en cours' : ''}${ouverte ? ', ouverte' : ''}`
                if (!onSemaine) {
                  return (
                    <span key={lundi} className={classes}>
                      <span aria-hidden="true">{numero}</span><span className="pour-lecteur">{nom}</span>
                    </span>
                  )
                }
                return (
                  <button key={lundi} type="button" className={classes} aria-current={enCours ? 'date' : undefined} aria-label={nom}
                    tabIndex={lundi === semaineAuClavier ? 0 : -1} onFocus={() => setClavier((c) => ({ ...c, semaine: lundi }))}
                    onClick={() => onSemaine(cycleId, numero)}>
                    <span>{numero}</span>
                  </button>
                )
              })}
            </div>

            <div className="frise-cases" onKeyDown={auClavier}>
              {colonnes.flatMap(({ lundi, cycleId }) => INITIALES.map((_, i) => {
                const date = ajouterJours(lundi, i)
                if (cycleId === undefined && !etendue) return <span key={date} />
                const lignes = parJour.get(date) ?? []
                const ligne = ligneDeLaCase(lignes)
                const libre = libres.has(date)
                const inactive = joursActifs !== undefined && !joursActifs.has(date)
                const classes = ['frise-case', ligne ? `case-${ligne.statut} ${classeSeance(ligne.seance.qualite)}` : libre ? 'case-libre' : 'case-repos']
                if (!ligne && !libre && moisFonce(date)) classes.push('mois-fonce')
                if (cycleId === undefined) classes.push('hors-cycle')
                if (inactive) classes.push('inactive')
                if (lignes.length > 1) classes.push('double')
                if (date === aujourdhui) classes.push('aujourdhui')
                if (date === jourOuvert) classes.push('ouverte')
                if (famille !== null && !lignes.some((l) => familleDe(l.seance.qualite) === famille)) classes.push('en-retrait')
                if (joursPossibles?.includes(date)) classes.push('possible')
                return (
                  <button key={date} type="button" className={classes.join(' ')} data-date={date} tabIndex={date === jourAuClavier ? 0 : -1}
                    aria-label={libelleCase(date, lignes, aujourdhui, libre)} aria-pressed={jourOuvert === undefined ? undefined : date === jourOuvert}
                    disabled={joursPossibles !== undefined && !joursPossibles.includes(date)}
                    // `aria-disabled` et non `disabled` : la case reste atteinte par les flèches et lue.
                    aria-disabled={inactive || undefined}
                    onClick={() => { if (!inactive) onJour(date) }} />
                )
              }))}
            </div>

            {charges && (
              <div className="frise-charges">
                {colonnes.map(({ lundi, numero }) => {
                  const valeur = charges.get(lundi) ?? 0
                  if (valeur === 0) return <span key={lundi} />
                  const semaine = numero ?? `du ${en1er(jourMois.format(new Date(`${lundi}T12:00:00`)))}`
                  return (
                    <span key={lundi} role="img" aria-label={`Semaine ${semaine} : charge ${charge.format(valeur)}`}
                      className={lundi <= aujourdhui && aujourdhui <= ajouterJours(lundi, 6) ? 'en-cours' : undefined}>
                      <i style={{ height: `${Math.round((valeur / chargeMax) * 100)}%` }} />
                    </span>
                  )
                })}
              </div>
            )}

            <div className="frise-phases" onKeyDown={dansLaRangee}>
              {plans.flatMap(({ cycle, phases }) => phases.map((phase) => {
                const classes = `frise-phase ${phase.accent ? classeSeance(phase.accent) : ''}${phaseOuverte?.cycleId === cycle.id && phaseOuverte.ordre === phase.ordre ? ' ouverte' : ''}`
                const style = { gridColumn: `${colonneDe(cycle.debut) + (phase.ordre - 1) * 4 + 1} / span 4` }
                const nom = `Phase ${phase.ordre}, ${phase.accent ? ETIQUETTES_ACCENT[phase.accent] : 'accent à choisir'}, ${cycle.nom}`
                const dessin = (
                  <>
                    <span className="frise-phase-trait" aria-hidden="true">{phase.semaines.map((s) => <i key={s.numero} className={s.type === 'charge' ? undefined : 'allegee'} />)}</span>
                    <span className="frise-phase-nom" aria-hidden={onPhase ? undefined : true}>
                      {phase.accent ? NOMS_COURTS[phase.accent] ?? ETIQUETTES_ACCENT[phase.accent] : 'À choisir'}
                      {onPhase && <Icone nom="suivant" taille={12} />}
                    </span>
                  </>
                )
                return onPhase ? (
                  <button key={phase.id} type="button" className={classes} style={style} aria-label={nom} tabIndex={phase.id === phaseAuClavier ? 0 : -1}
                    onFocus={() => setClavier((c) => ({ ...c, phase: phase.id }))} onClick={() => onPhase(cycle.id, phase.ordre)}>{dessin}</button>
                ) : (
                  <span key={phase.id} className={classes} style={style}>{dessin}<span className="pour-lecteur">{nom}</span></span>
                )
              }))}
            </div>

            <div className="frise-cycles" onKeyDown={dansLaRangee}>
              {/* La suite est vide : on le dit, plutôt que de laisser croire à un oubli. */}
              {etendue && finDesCycles > 0 && finDesCycles < colonnes.length && (
                <p className="frise-suite" style={{ gridColumn: `${finDesCycles + 1} / -1` }}>Rien de prévu après</p>
              )}
              {plans.map(({ cycle }) => {
                const nom = `${cycle.nom}${cycle.etat === 'brouillon' ? ', brouillon' : ''}`
                return (
                  <p key={cycle.id} className={`frise-cycle cycle-${couleurDuCycle(cycle)}${onCycle ? ' touchable' : ''}`}
                    style={{ gridColumn: `${colonneDe(cycle.debut) + 1} / span ${colonneDe(finCycle(cycle)) - colonneDe(cycle.debut) + 1}` }}>
                    {onCycle ? (
                      <button type="button" className="frise-cycle-nom" aria-label={`Cycle ${nom}`} tabIndex={cycle.id === cycleAuClavier ? 0 : -1}
                        onFocus={() => setClavier((c) => ({ ...c, cycle: cycle.id }))} onClick={() => onCycle(cycle.id)}>
                        <span>{nom}</span><Icone nom="suivant" taille={12} />
                      </button>
                    ) : <span className="frise-cycle-nom"><span>{nom}</span></span>}
                  </p>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
