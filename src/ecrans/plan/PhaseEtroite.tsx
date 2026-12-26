import { useId, useState } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-phase.css'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import type { SeancePlanifiee } from '../../donnees/modele.ts'
import { ajouterJours, debutSemaine } from '../../donnees/plan.ts'
import { compter, entreesDesSeances, phraseCompte, nombreDuRepere } from './avertissementsPlan.ts'
import { ETIQUETTES_ACCENT, chargeRelative, dateCourte, resumeSemaine, semaineDuJour } from './Plan.outils.ts'
import {
  JOURS_COURTS, JOURS_LONGS, SEMAINES_DE_PHASE, TEXTE_COPIE_IDENTIQUE, copierSurCase, dateDeLaCase, deplacerSurCase, formatDuree,
  jourDeLaSeance, joursDeRepos, nomDeLaCase, nouvelleSeanceVide, phraseRecopie, premiereCaseLibre, phraseSansCaseLibre, joursLibresAVenir, libelleCaseCourte, recopierSemaine1, resumeSemainePhase,
  seancesDeLaCase, type NumeroSemaine,
} from './VuePhase.outils.ts'
import { DeplacerSeance, RepereAvertissements, type PropsVuePhase } from './VuePhase.tsx'

export interface PropsPhaseEtroite extends PropsVuePhase {
  /** « Ouvrir la semaine {n} » : la vue Semaine de cette semaine (`Plan`). */
  onOuvrirSemaine: (numero: number) => void
}

// Ce que la feuille ouverte montre. Une seule feuille à la fois (RU-10) : en choisir une autre ferme la première.
type FeuilleOuverte =
  | { type: 'actions'; seance: SeancePlanifiee }
  | { type: 'deplacer'; seance: SeancePlanifiee }
  | { type: 'coller'; semaine: NumeroSemaine }

const horodatage = () => new Date().toISOString()

// La vue Phase sous 1 024 px (OU § 7.5) : pas de tableau, quatre sections de semaine. Sur large, c'est `VuePhase`.
// Mêmes données, mêmes mots, mêmes fonctions pures (`copierSurCase`, `deplacerSurCase`, `recopierSemaine1`…) ;
// aucun glisser (RU-06) : chaque geste a son bouton.
export function PhaseEtroite({
  cycle, phases, seances, aujourdhui, ordre, selecteurVue, avertissements,
  onChoisirPhase, onChangerSeances, onOuvrirSeance, onOuvrirSemaine,
}: PropsPhaseEtroite) {
  const phase = phases.find((p) => p.ordre === ordre) ?? phases[0]
  const [presse, setPresse] = useState<SeancePlanifiee | null>(null) // presse-papiers : une séance copiée
  const [feuille, setFeuille] = useState<FeuilleOuverte | null>(null)
  const [aRetirer, setARetirer] = useState<SeancePlanifiee | null>(null)
  const [message, setMessage] = useState('')
  const idTitre = useId()
  const idNoteRecopie = useId()

  if (!phase) return null
  const position = semaineDuJour(cycle, aujourdhui)
  const minutesMax = Math.max(0, ...phases.flatMap((p) => p.semaines.map((s) => resumeSemaine(seances, p.id, s.numero).minutes)))
  const seancesPhase = seances.filter((s) => s.phaseId === phase.id)
  const debutPhaseDate = debutSemaine(cycle, phase, 1)
  const libre = premiereCaseLibre(seances, phase, cycle, aujourdhui)
  const nbSemaine1 = seancesPhase.filter((s) => s.semaine === 1).length
  const titrePhase = (ordrePhase: number, accent: typeof phase.accent) => `Phase ${ordrePhase}${accent ? ` · ${ETIQUETTES_ACCENT[accent]}` : ''}`
  // La semaine en cours s'ouvre si elle est dans cette phase ; sinon la semaine 1.
  const semaineOuverte = position && position.phase === phase.ordre ? position.semaine : 1

  const ajouter = (semaine: NumeroSemaine, jour: number) => {
    onChangerSeances({ ecrites: [nouvelleSeanceVide(cycle, phase, semaine, jour, horodatage(), crypto.randomUUID())], retirees: [] })
    setMessage(`Séance ajoutée : ${nomDeLaCase(phase, semaine, jour)}.`)
  }
  const coller = (semaine: NumeroSemaine, jour: number) => {
    if (!presse) return
    onChangerSeances({ ecrites: [copierSurCase(presse, cycle, phase, semaine, jour, horodatage(), crypto.randomUUID())], retirees: [] })
    setMessage(`Séance collée : ${nomDeLaCase(phase, semaine, jour)}.`)
    setFeuille(null)
  }
  const recopier = () => {
    const { nouvelles, ignorees } = recopierSemaine1(seances, phase, cycle, horodatage(), () => crypto.randomUUID())
    if (nouvelles.length > 0) onChangerSeances({ ecrites: nouvelles, retirees: [] })
    setMessage(phraseRecopie(nouvelles.length, ignorees))
  }
  const deplacer = (seance: SeancePlanifiee, semaine: NumeroSemaine, jour: number) => {
    onChangerSeances({ ecrites: [deplacerSurCase(seance, cycle, phase, semaine, jour)], retirees: [] })
    setMessage(`Séance déplacée : ${nomDeLaCase(phase, semaine, jour)}.`)
    setFeuille(null)
  }

  return (
    <div className="plan-vue phase-etroite">
      <header className="pile">
        <p className="mention">{cycle.nom}{cycle.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}</p>
        <h1 className="titre moyen" id={idTitre} tabIndex={-1}>{titrePhase(phase.ordre, phase.accent)}</h1>
        <p className="donnee">{dateCourte(debutPhaseDate)} → {dateCourte(ajouterJours(debutPhaseDate, 27))}</p>
        {phase.accent === null && <p className="annotation">Choisis l’accent de la phase dans la vue Cycle</p>}
        <button type="button" className="bouton principal centre" disabled={libre === null} onClick={() => libre && ajouter(libre.semaine, libre.jour)}>
          <strong>Ajouter une séance</strong>
        </button>
        {libre === null && <p className="texte-3">{phraseSansCaseLibre(phase, cycle, aujourdhui)}</p>}
        <p className="mention" role="status" aria-live="polite">{message}</p>
      </header>

      <div className="plan-selecteur pile">{selecteurVue}</div>

      <div className="choix trois phase-choix" role="group" aria-label="Phase à afficher">
        {phases.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.ordre === phase.ordre} onClick={() => onChoisirPhase(p.ordre)}>
            {titrePhase(p.ordre, p.accent)}
          </button>
        ))}
      </div>

      <div className="pile">
        <button type="button" className="bouton-second" disabled={nbSemaine1 === 0} aria-describedby={idNoteRecopie} onClick={recopier}>
          Recopier la semaine 1 sur les semaines 2 et 3
        </button>
        <p className="texte-3" id={idNoteRecopie}>{TEXTE_COPIE_IDENTIQUE}</p>
        {presse && <p className="texte-3">Dans le presse-papiers : « {presse.solo.nom} ». Utilise « Coller ici » dans une semaine.</p>}
        {seancesPhase.length === 0 && <p className="annotation">Commence par la semaine 1</p>}
      </div>

      {SEMAINES_DE_PHASE.map((semaine) => {
        const numero = (phase.ordre - 1) * 4 + semaine
        const lundi = debutSemaine(cycle, phase, semaine)
        const resume = resumeSemaine(seances, phase.id, semaine)
        const deLaSemaine = avertissements.parSemaine.get(numero) ?? []
        const repos = joursDeRepos(seances, phase, cycle, semaine)
        const joursAjout = joursLibresAVenir(seances, phase, cycle, semaine, aujourdhui)
        const joursLibres = JOURS_LONGS.map((_, jour) => jour).filter((jour) => seancesDeLaCase(seances, phase, cycle, semaine, jour).length === 0)
        const lignes = seances
          .filter((s) => s.phaseId === phase.id && s.semaine === semaine)
          .sort((a, b) => a.date.localeCompare(b.date))
        // Le repli fermé garde les nombres utiles, avertissements compris (RU-05) : un signal d'arrêt s'y lit sans l'ouvrir (RU-04).
        const comptes = compter(deLaSemaine)
        // Le titre du repli dit déjà « Semaine n » : on retire le « Sn · » du début du résumé pour ne pas le répéter.
        const resumeSansNumero = resumeSemainePhase(seances, phase, semaine).replace(/^S\d+ · /, '')
        const resumeRepli = nombreDuRepere(deLaSemaine) > 0 ? `${resumeSansNumero} · ${phraseCompte(comptes)}` : resumeSansNumero
        return (
          <Repli key={`${phase.id}-${semaine}`} titre={`Semaine ${numero}`} resume={resumeRepli} ouvertAuDepart={semaine === semaineOuverte || comptes.arrets > 0}>
            <div className="phase-semaine">
              <p className="texte-3">
                {dateCourte(lundi)} au {dateCourte(ajouterJours(lundi, 6))} · Charge : {formatDuree(resume.minutes) ?? 'aucune'}
              </p>
              <div className="barre-charge" role="img" aria-label={resume.minutes === 0 ? 'Charge : aucune' : `Charge : ${resume.minutes} minutes`}>
                <span style={{ width: `${Math.round(chargeRelative(resume.minutes, minutesMax) * 100)}%` }} />
              </div>

              {lignes.length > 0 && (
                <ul className="phase-seances">
                  {lignes.map((s) => {
                    const jour = jourDeLaSeance(cycle, phase, s)
                    const entrees = entreesDesSeances(avertissements, [s.id])
                    return (
                      <li key={s.id} className={`phase-seance${dateDeLaCase(cycle, phase, semaine, jour) === aujourdhui ? ' aujourdhui' : ''}`}>
                        <button type="button" className="phase-seance-ouvrir" aria-label={`Ouvrir la séance « ${s.solo.nom} », ${JOURS_LONGS[jour]}`} onClick={() => onOuvrirSeance(s.id)}>
                          <span className="phase-seance-jour mention">{JOURS_COURTS[jour]}</span>
                          <span className="phase-seance-texte">
                            <strong>{s.solo.nom}</strong>
                            <span className="phase-seance-infos">
                              <PastilleSeance qualite={s.qualite} />
                              <span className={s.solo.durete === 'dure' ? 'etiquette' : 'etiquette contour'}>{s.solo.durete === 'dure' ? 'Dure' : 'Légère'}</span>
                              {nombreDuRepere(entrees) > 0 && <RepereAvertissements entrees={entrees} />}
                            </span>
                          </span>
                        </button>
                        <button type="button" className="phase-seance-menu" aria-label={`Actions pour « ${s.solo.nom} »`} onClick={() => setFeuille({ type: 'actions', seance: s })}>
                          <Icone nom="menu" taille={24} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <p className="texte-2">{repos.length === 0 ? 'Repos : aucun jour' : repos.length === 7 ? 'Repos : tous les jours' : `Repos : ${repos.join(', ')}`}</p>
              {/* Le « + » de chaque case de la structure large, sous 1 024 px (RU-07, audit de fin de phase 4 bis, M-2) : seulement aujourd'hui et après. */}
              {joursAjout.length > 0 && (
                <div className="phase-ajouter-jour" role="group" aria-label={`Ajouter une séance, semaine ${numero}`}>
                  <span className="texte-3">Ajouter une séance :</span>
                  {joursAjout.map((jour) => (
                    <button key={jour} type="button" className="bouton-second" aria-label={`Ajouter une séance, ${nomDeLaCase(phase, semaine, jour)}`} onClick={() => ajouter(semaine, jour)}>
                      {libelleCaseCourte(cycle, phase, semaine, jour)}
                    </button>
                  ))}
                </div>
              )}
              {presse && joursLibres.length > 0 && (
                <button type="button" className="bouton-second" onClick={() => setFeuille({ type: 'coller', semaine })}>Coller ici</button>
              )}
              <button type="button" className="bouton-second" onClick={() => onOuvrirSemaine(numero)}>Ouvrir la semaine {numero}</button>
            </div>
          </Repli>
        )
      })}

      {feuille?.type === 'actions' && (
        <Feuille titre={`Actions pour « ${feuille.seance.solo.nom} »`} onFermer={() => setFeuille(null)}>
          <div className="phase-actions-seance">
            <button type="button" className="bouton-second" onClick={() => { const id = feuille.seance.id; setFeuille(null); onOuvrirSeance(id) }}>Ouvrir la séance</button>
            <button type="button" className="bouton-second" onClick={() => setFeuille({ type: 'deplacer', seance: feuille.seance })}>Déplacer</button>
            <button type="button" className="bouton-second" onClick={() => {
              setPresse(feuille.seance)
              setMessage(`Séance copiée : « ${feuille.seance.solo.nom} ».`)
              setFeuille(null)
            }}>Copier</button>
            <button type="button" className="bouton-second" onClick={() => { setARetirer(feuille.seance); setFeuille(null) }}>Retirer la séance</button>
          </div>
        </Feuille>
      )}
      {feuille?.type === 'deplacer' && (
        <DeplacerSeance
          seance={feuille.seance} cycle={cycle} phase={phase} seances={seances} enFeuille
          onAnnuler={() => setFeuille(null)} onDeplacer={(semaine, jour) => deplacer(feuille.seance, semaine, jour)}
        />
      )}
      {feuille?.type === 'coller' && presse && (
        <Feuille titre={`Coller ici, semaine ${(phase.ordre - 1) * 4 + feuille.semaine}`} onFermer={() => setFeuille(null)}>
          <div className="pile">
            <p className="texte-2">Choisis un jour libre pour « {presse.solo.nom} ».</p>
            <div className="choix libre">
              {JOURS_LONGS.map((nom, jour) => ({ nom, jour }))
                .filter(({ jour }) => seancesDeLaCase(seances, phase, cycle, feuille.semaine, jour).length === 0)
                .map(({ nom, jour }) => <button key={nom} type="button" onClick={() => coller(feuille.semaine, jour)}>{nom}</button>)}
            </div>
          </div>
        </Feuille>
      )}

      <Confirmation
        ouverte={aRetirer !== null}
        titre="Retirer la séance ?"
        texte={aRetirer ? `« ${aRetirer.solo.nom} » sera retirée du plan. Les séances déjà faites ne bougent pas.` : ''}
        libelleAction="Retirer la séance"
        onRester={() => setARetirer(null)}
        onAction={() => {
          if (aRetirer) onChangerSeances({ ecrites: [], retirees: [aRetirer.id] })
          setMessage('Séance retirée.')
          setARetirer(null)
        }}
      />
    </div>
  )
}
