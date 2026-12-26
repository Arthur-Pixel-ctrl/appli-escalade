import { useState } from 'react'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import type { AccentPhase, Cycle, DateISO, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { debutSemaine } from '../../donnees/plan.ts'
import { Fleches } from './Fleches.tsx'
import { phraseEnsuite, phrasesDeLaMethode } from './methode.ts'
import {
  ACCENTS, ETIQUETTES_ACCENT, ETIQUETTES_TYPE_SEMAINE, chargeRelative, resumeSemaine, semaineDuJour,
} from './Plan.outils.ts'
import { Reglage } from './Reglage.tsx'
import { intervalleDeLaSemaine, peutAjouterCeJour } from './semaine.outils.ts'
import { SEMAINES_DE_PHASE, TEXTE_COPIE_IDENTIQUE, numerosDeRecopie, phraseRecopie, recopierSemaine1 } from './VuePhase.outils.ts'
import '../../styles/plan-fenetres.css'

const horodatage = () => new Date().toISOString()

// La fenêtre d'une phase : la méthode, ses 4 semaines et leur charge, l'accent, la recopie de sa première semaine.
export function FenetrePhase({ cycle, phases, seances, aujourdhui, ordre, onFermer, onOrdre, onSemaine, onChangerPhase, onChangerSeances }: {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  aujourdhui: DateISO
  ordre: 1 | 2 | 3
  onFermer: () => void
  onOrdre: (ordre: 1 | 2 | 3) => void
  onSemaine: (numero: number) => void
  onChangerPhase: (phase: PhaseCycle) => void
  onChangerSeances: (changement: { ecrites: SeancePlanifiee[]; retirees: string[] }) => void
}) {
  // Le résultat de la recopie est rattaché à sa phase : en changeant de phase, il ne suit pas.
  const [resultat, setResultat] = useState<{ ordre: number; texte: string } | null>(null)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return null
  const minutesMax = Math.max(0, ...phases.flatMap((p) => p.semaines.map((s) => resumeSemaine(seances, p.id, s.numero).minutes)))
  const numeroEnCours = semaineDuJour(cycle, aujourdhui)?.numero
  const semaine1Vide = !seances.some((s) => s.phaseId === phase.id && s.semaine === 1)
  const { source, cibles } = numerosDeRecopie(ordre)

  const recopier = () => {
    const { nouvelles, ignorees } = recopierSemaine1(seances, phase, cycle, horodatage(), () => crypto.randomUUID())
    // Jamais un jour passé : la séance y naîtrait « Pas faite ».
    const aVenir = nouvelles.filter((s) => peutAjouterCeJour(s.date, aujourdhui))
    if (aVenir.length > 0) onChangerSeances({ ecrites: aVenir, retirees: [] })
    const passes = nouvelles.length - aVenir.length
    setResultat({
      ordre,
      texte: phraseRecopie(aVenir.length, ignorees, ordre) + (passes > 0 ? ` ${passes} jour${passes > 1 ? 's déjà passés n’ont' : ' déjà passé n’a'} rien reçu.` : ''),
    })
  }

  return (
    <Feuille cote titre={`Phase ${ordre} · ${phase.accent ? ETIQUETTES_ACCENT[phase.accent] : 'accent à choisir'}`} onFermer={onFermer}>
      <div className="fenetre-plan pile-large">
        <div className="fenetre-tete">
          <p>Semaines {(ordre - 1) * 4 + 1} à {ordre * 4}</p>
          <Fleches libellePrecedent="Phase précédente" libelleSuivant="Phase suivante"
            precedent={ordre > 1 ? () => onOrdre((ordre - 1) as 1 | 2) : undefined}
            suivant={ordre < 3 ? () => onOrdre((ordre + 1) as 2 | 3) : undefined} />
        </div>

        <section className="pile">
          <h3 className="surtitre">La méthode</h3>
          {phrasesDeLaMethode(phase).map((p) => <p key={p}>{p}</p>)}
          <p className="texte-2">{phraseEnsuite(phases, ordre)}</p>
        </section>

        <ul className="lignes">
          {SEMAINES_DE_PHASE.map((s) => {
            const numero = (ordre - 1) * 4 + s
            const resume = resumeSemaine(seances, phase.id, s)
            const type = phase.semaines.find((x) => x.numero === s)?.type ?? 'charge'
            return (
              <li key={s}>
                <button type="button" className="ligne-bouton" aria-current={numero === numeroEnCours ? 'date' : undefined} onClick={() => onSemaine(numero)}>
                  <span className="ligne-texte">
                    <strong>Semaine {numero} · {intervalleDeLaSemaine(debutSemaine(cycle, phase, s))}</strong>
                    <small>
                      {resume.nb === 0 ? 'Aucune séance' : `${resume.nb} séance${resume.nb > 1 ? 's' : ''}`}
                      {type !== 'charge' && ` · ${ETIQUETTES_TYPE_SEMAINE[type].toLowerCase()}`}
                    </small>
                    <span className="barre-charge" role="img" aria-label={resume.minutes === 0 ? 'Charge : aucune' : `Charge : ${resume.minutes} minutes`}>
                      <span style={{ width: `${Math.round(chargeRelative(resume.minutes, minutesMax) * 100)}%` }} />
                    </span>
                  </span>
                  <Icone nom="suivant" taille={20} />
                </button>
              </li>
            )
          })}
        </ul>

        {/* La clé referme le menu quand on passe à une autre phase. */}
        <Reglage key={phase.id} libelle="Accent" valeur={phase.accent === null ? 'Pas encore choisi' : ETIQUETTES_ACCENT[phase.accent]} ouvertAuDepart={phase.accent === null}>
          <label className="champ">Accent de la phase {ordre}
            <select value={phase.accent ?? ''} onChange={(e) => onChangerPhase({ ...phase, accent: e.target.value === '' ? null : (e.target.value as AccentPhase) })}>
              <option value="">Pas encore choisi</option>
              {ACCENTS.map((a) => <option key={a} value={a}>{ETIQUETTES_ACCENT[a]}</option>)}
            </select>
          </label>
        </Reglage>

        <div className="pile">
          <button type="button" className="bouton-second" disabled={semaine1Vide} onClick={recopier}>
            Recopier la semaine {source} sur les semaines {cibles[0]} et {cibles[1]}
          </button>
          <p className="texte-3">{semaine1Vide ? `La semaine ${source} n’a pas encore de séance.` : TEXTE_COPIE_IDENTIQUE}</p>
          <p role="status" aria-live="polite">{resultat?.ordre === ordre ? resultat.texte : ''}</p>
        </div>
      </div>
    </Feuille>
  )
}
