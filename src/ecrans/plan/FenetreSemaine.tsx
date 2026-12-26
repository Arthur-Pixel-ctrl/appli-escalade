import { useId, useState } from 'react'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee, SemainePlan } from '../../donnees/modele.ts'
import { debutSemaine } from '../../donnees/plan.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { ChiffresSemaine } from './ChiffresSemaine.tsx'
import { Fleches } from './Fleches.tsx'
import { ETIQUETTES_ACCENT, ETIQUETTES_TYPE_SEMAINE, REDUCTIONS_ALLEGEE, REDUCTION_PAR_DEFAUT, resumeSemaine } from './Plan.outils.ts'
import { ETIQUETTES_STATUT } from './seances.outils.ts'
import { TYPES_CHOISIS, reglerSemaine } from './semainesPhase.outils.ts'
import { PHRASES_TYPE_SEMAINE, intervalleDeLaSemaine, joursDeLaSemaineOuverte, peutAjouterCeJour } from './semaine.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'
import '../../styles/plan-fenetres.css'

// La fenêtre d'une semaine : ce qu'elle contient, jour par jour. Elle ne porte aucun avertissement.
export function FenetreSemaine({ cycle, phases, seances, realisees, aujourdhui, numero, onFermer, onSemaine, onJour, onPhaseOuverte, onChangerPhase }: {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  numero: number // 1 à 12
  onFermer: () => void
  onSemaine: (numero: number) => void
  onJour: (date: DateISO, seanceId?: string) => void
  onPhaseOuverte: (ordre: 1 | 2 | 3) => void
  onChangerPhase: (phase: PhaseCycle) => void
}) {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return null
  const type = phase.semaines.find((s) => s.numero === semaine)?.type ?? 'charge'
  const jours = joursDeLaSemaineOuverte(cycle, phases, seances, realisees, numero, aujourdhui)
  const resume = resumeSemaine(seances, phase.id, semaine)
  const faites = jours.reduce((total, j) => total + j.lignes.filter((l) => l.statut === 'faite').length, 0)

  return (
    <Feuille cote titre={`Semaine ${numero} · ${intervalleDeLaSemaine(debutSemaine(cycle, phase, semaine))}`} onFermer={onFermer}>
      <div className="fenetre-plan pile-large">
        <div className="fenetre-tete">
          <div>
            <p>{majuscule(PHRASES_TYPE_SEMAINE[type])}</p>
            <button type="button" className="bouton-texte bouton-aligne" onClick={() => onPhaseOuverte(ordre)}>
              Phase {ordre}{phase.accent ? ` · ${ETIQUETTES_ACCENT[phase.accent]}` : ''}
            </button>
          </div>
          <Fleches libellePrecedent="Semaine précédente" libelleSuivant="Semaine suivante"
            precedent={numero > 1 ? () => onSemaine(numero - 1) : undefined}
            suivant={numero < cycle.nbSemaines ? () => onSemaine(numero + 1) : undefined} />
        </div>

        <ChiffresSemaine nb={resume.nb} minutes={resume.minutes} faites={faites} />

        <ul className="lignes">
          {jours.flatMap((j) => {
            const duJour = j.date === aujourdhui ? 'date' as const : undefined
            const nom = <span className="ligne-jour">{j.nom} {Number(j.date.slice(8, 10))}</span>
            if (j.lignes.length === 0) {
              return [(
                <li key={j.date}>
                  <button type="button" className="ligne-bouton repos" aria-current={duJour} onClick={() => onJour(j.date)}>
                    {nom}
                    <span className="ligne-texte">Repos</span>
                    {peutAjouterCeJour(j.date, aujourdhui) && <span className="ligne-ajouter"><Icone nom="ajouter" taille={20} />Ajouter</span>}
                  </button>
                </li>
              )]
            }
            return j.lignes.map(({ seance, statut }) => (
              <li key={seance.id}>
                <button type="button" className="ligne-bouton" aria-current={duJour} onClick={() => onJour(j.date, seance.id)}>
                  {nom}
                  <PastilleSeance qualite={seance.qualite} statut={statut} />
                  <span className="ligne-texte"><strong>{seance.solo.nom}</strong><small>{ETIQUETTES_STATUT[statut]}</small></span>
                  <Icone nom="suivant" taille={20} />
                </button>
              </li>
            ))
          })}
        </ul>

        {/* La clé referme le réglage quand on passe à une autre semaine. */}
        <ReglerLaSemaine key={numero} phase={phase} semaine={semaine} onChangerPhase={onChangerPhase} />
      </div>
    </Feuille>
  )
}

// Le type et la réduction sont déjà proposés : on les règle à la demande.
function ReglerLaSemaine({ phase, semaine, onChangerPhase }: { phase: PhaseCycle; semaine: number; onChangerPhase: (p: PhaseCycle) => void }) {
  const [ouvert, setOuvert] = useState(false)
  const idZone = useId()
  const reglee = phase.semaines.find((s) => s.numero === semaine)
  if (!reglee) return null
  const changer = (modif: Partial<SemainePlan>) => onChangerPhase(reglerSemaine(phase, semaine, modif))
  return (
    <div>
      <button type="button" className="bouton-texte bouton-aligne" aria-expanded={ouvert} aria-controls={idZone} onClick={() => setOuvert(!ouvert)}>
        Régler la semaine
      </button>
      <div className="pile-large" id={idZone} hidden={!ouvert}>
        {ouvert && <>
          <label className="champ">Type de semaine
            <select value={reglee.type} onChange={(e) => changer({ type: e.target.value as SemainePlan['type'] })}>
              {TYPES_CHOISIS.concat(reglee.type === 'transition' ? ['transition'] : []).map((t) => (
                <option key={t} value={t}>{ETIQUETTES_TYPE_SEMAINE[t]}</option>
              ))}
            </select>
          </label>
          {reglee.type !== 'charge' && (
            <fieldset className="question">
              <legend className="libelle">Réduction de la charge</legend>
              <div className="choix trois">
                {REDUCTIONS_ALLEGEE.map((r) => (
                  <button key={r} type="button" aria-pressed={(reglee.reductionPct ?? REDUCTION_PAR_DEFAUT) === r}
                    onClick={() => changer({ reductionPct: r })}>{r} %</button>
                ))}
              </div>
            </fieldset>
          )}
        </>}
      </div>
    </div>
  )
}
