import { useEffect, useRef, useState } from 'react'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import { ORDRE_JOURS } from '../../donnees/joursSeance.ts'
import type { DateISO, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { debutSemaine } from '../../donnees/plan.ts'
import type { JourSemaine } from '../../donnees/profil.ts'
import { estSeanceDeTests, seanceDeTests } from '../../donnees/seanceTests.ts'
import { resumeDeSeance, seanceDepuisType, type FicheVerif } from '../../regles/index.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { fenetreDuBilan } from '../Bilan.outils.ts'
import { ChoisirSeanceType } from './ChoisirSeanceType.tsx'
import { repeterSemaine, suiteDeLaPhase } from './ComposerCycle.outils.ts'
import { Fleches } from './Fleches.tsx'
import { jourEnLettres, type PlanDeCycle } from './frise.outils.ts'
import { ETIQUETTES_ACCENT } from './Plan.outils.ts'
import { ETIQUETTES_STATUT, ligneDureeExercices } from './seances.outils.ts'
import { PHRASES_TYPE_SEMAINE, intervalleDeLaSemaine, joursDeLaSemaineOuverte } from './semaine.outils.ts'
import type { ChangementSeances } from './usePlan.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'
import { positionDeLaSemaine } from './VueSemaine.outils.ts'
import '../../styles/composer-cycle.css'

// « Séance par séance » (H38) : tout le cycle se choisit à la main, une semaine à la fois.
// Toucher un jour ouvre une feuille : choisir une séance, la changer, modifier ses exercices ou la retirer.
export function ComposerCycle({ plan, numero, jours, realisees, fiches, aujourdhui, onNumero, onChangerSeances, onModifier, onRetour }: {
  plan: PlanDeCycle
  numero: number // la semaine montrée, de 1 à 12
  jours: JourSemaine[] // les jours habituels : ils invitent à choisir une séance, les autres restent « Repos »
  realisees: SeanceRealisee[]
  fiches: Record<string, FicheVerif>
  aujourdhui: DateISO
  onNumero: (numero: number) => void
  onChangerSeances: (changement: ChangementSeances) => void
  /** Ouvre l'éditeur d'une séance ; il ramène ici. */
  onModifier: (seance: SeancePlanifiee) => void
  onRetour: () => void
}) {
  const { cycle, phases, seances } = plan
  const [ouvert, setOuvert] = useState<{ date: DateISO; seance?: SeancePlanifiee; choisir: boolean } | null>(null)
  // Ce qui vient d'être fait, et de quoi le défaire.
  const [fait, setFait] = useState<{ texte: string; defaire?: ChangementSeances } | null>(null)
  const titreSemaine = useRef<HTMLHeadingElement>(null)
  const semaineVue = useRef(numero)
  useEffect(() => {
    if (semaineVue.current === numero) return
    semaineVue.current = numero
    document.querySelector('.zone-contenu')?.scrollTo(0, 0)
    titreSemaine.current?.focus({ preventScroll: true })
  }, [numero])

  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre)
  if (!phase) return null
  const type = phase.semaines.find((s) => s.numero === semaine)?.type ?? 'charge'
  const lignes = joursDeLaSemaineOuverte(cycle, phases, seances, realisees, numero, aujourdhui)
  const aRepeter = repeterSemaine(plan, numero, aujourdhui, fiches, '', () => '').length

  const allerA = (n: number) => { setFait(null); onNumero(n) }
  const changer = (changement: ChangementSeances, texte: string, defaire?: ChangementSeances) => {
    onChangerSeances(changement)
    setOuvert(null)
    setFait({ texte, ...(defaire ? { defaire } : {}) })
  }
  /** La nouvelle séance prend la place de celle du jour, s'il y en a une. */
  const poser = (nouvelle: SeancePlanifiee, avant?: SeancePlanifiee) => changer(
    { ecrites: [nouvelle], retirees: avant ? [avant.id] : [] },
    `« ${nouvelle.solo.nom} », ${jourEnLettres(nouvelle.date)}.`,
    { ecrites: avant ? [avant] : [], retirees: [nouvelle.id] },
  )
  const base = (date: DateISO) => ({ id: crypto.randomUUID(), maintenant: new Date().toISOString(), date })
  const poserVide = (date: DateISO, avant?: SeancePlanifiee) => {
    const { id, maintenant } = base(date)
    const vide = nouvelleSeanceVide(cycle, phase, semaine, lignes.findIndex((l) => l.date === date), maintenant, id)
    poser(vide, avant)
    onModifier(vide)
  }
  const repeter = () => {
    const nouvelles = repeterSemaine(plan, numero, aujourdhui, fiches, new Date().toISOString(), () => crypto.randomUUID())
    const n = nouvelles.length
    changer({ ecrites: nouvelles, retirees: [] }, `${n} séance${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''} sur ${suiteDeLaPhase(numero)}.`,
      { ecrites: [], retirees: nouvelles.map((s) => s.id) })
  }
  // Hors des dates d'un bilan, ses résultats ne compteraient ni comme départ ni comme fin.
  const testsPossibles = (date: DateISO) => !lignes.some((l) => l.lignes.some(({ seance }) => estSeanceDeTests(seance)))
    && (['depart', 'fin'] as const).some((t) => { const f = fenetreDuBilan(cycle, t); return date >= f.du && date <= f.au })

  const feuille = () => {
    if (!ouvert) return null
    const { date, seance } = ouvert
    return (
      <Feuille cote titre={majuscule(jourEnLettres(date))} onFermer={() => setOuvert(null)}>
        <div className="fenetre-plan pile-large">
          {seance && !ouvert.choisir ? (
            <>
              <div>
                <h3 className="titre moyen">{seance.solo.nom}</h3>
                <p className="texte-2">{ligneDureeExercices(resumeDeSeance(seance, fiches))}</p>
              </div>
              <div className="pile">
                {!estSeanceDeTests(seance) && (
                  <button type="button" className="bouton-second" onClick={() => { setOuvert(null); setFait(null); onModifier(seance) }}>Modifier ses exercices</button>
                )}
                <button type="button" className="bouton-second" onClick={() => setOuvert({ ...ouvert, choisir: true })}>Choisir une autre séance</button>
                <button type="button" className="bouton-second" onClick={() => changer(
                  { ecrites: [], retirees: [seance.id] }, `« ${seance.solo.nom} » retirée.`, { ecrites: [seance], retirees: [] },
                )}>Retirer la séance</button>
              </div>
            </>
          ) : (
            <>
              <div className="pile">
                {testsPossibles(date) && (
                  <button type="button" className="bouton-second" onClick={() => poser(seanceDeTests({ cycle, phase, semaine, ...base(date) }), seance)}>
                    Tests physiques
                  </button>
                )}
                <button type="button" className="bouton-second" onClick={() => poserVide(date, seance)}>Séance vide, à composer moi-même</button>
              </div>
              <ChoisirSeanceType onChoisir={(c) => poser(
                seanceDepuisType(c.seanceType, c.variante, { cycleId: cycle.id, phaseId: phase.id, semaine, ...base(date) }), seance,
              )} />
            </>
          )}
        </div>
      </Feuille>
    )
  }

  return (
    <div className="composer">
      <EnTetePage origine="Plan" onRetour={onRetour} titre="Séance par séance"
        mention={`${cycle.nom} · ${seances.length} séance${seances.length > 1 ? 's' : ''}`} />

      <div className="fenetre-tete">
        <div>
          <h2 className="sous-titre" ref={titreSemaine} tabIndex={-1}>Semaine {numero} · {intervalleDeLaSemaine(debutSemaine(cycle, phase, semaine))}</h2>
          <p className="texte-2">Phase {ordre}{phase.accent ? ` · ${ETIQUETTES_ACCENT[phase.accent]}` : ''} · {PHRASES_TYPE_SEMAINE[type]}</p>
        </div>
        <Fleches libellePrecedent="Semaine précédente" libelleSuivant="Semaine suivante"
          precedent={numero > 1 ? () => allerA(numero - 1) : undefined}
          suivant={numero < cycle.nbSemaines ? () => allerA(numero + 1) : undefined} />
      </div>

      <div className="composer-fait" role="status" aria-live="polite">
        {fait && <p>{fait.texte}</p>}
        {fait?.defaire && (
          <button type="button" className="bouton-texte" onClick={() => { onChangerSeances(fait.defaire!); setFait({ texte: 'Annulé.' }) }}>Annuler</button>
        )}
      </div>

      <ul className="lignes">
        {lignes.flatMap((jour, i) => {
          const passe = jour.date < aujourdhui
          const nom = <span className="ligne-jour">{jour.nom} {Number(jour.date.slice(8, 10))}</span>
          if (jour.lignes.length === 0) {
            const habituel = jours.includes(ORDRE_JOURS[i])
            return [(
              <li key={jour.date}>
                {passe ? <div className="ligne-bouton repos">{nom}<span className="ligne-texte">Repos</span></div> : (
                  <button type="button" className={`ligne-bouton${habituel ? ' a-choisir' : ' repos'}`} data-jour={jour.date} aria-haspopup="dialog"
                    onClick={() => setOuvert({ date: jour.date, choisir: true })}>
                    {nom}
                    <span className="ligne-texte">{habituel ? <strong>Choisir une séance</strong> : 'Repos'}</span>
                    <span className="ligne-ajouter"><Icone nom="ajouter" taille={20} />{habituel ? <span className="cache">Ajouter</span> : 'Ajouter'}</span>
                  </button>
                )}
              </li>
            )]
          }
          return jour.lignes.map(({ seance, statut }, j) => {
            const contenu = (
              <>
                {nom}
                <PastilleSeance qualite={seance.qualite} statut={statut} />
                <span className="ligne-texte">
                  <strong>{seance.solo.nom}</strong>
                  <small>{statut === 'a_venir' ? '' : `${ETIQUETTES_STATUT[statut]} · `}{ligneDureeExercices(resumeDeSeance(seance, fiches))}</small>
                </span>
              </>
            )
            return (
              // La clé du jour reste la même quand la séance change : le focus revient sur sa ligne (RU-14).
              <li key={j === 0 ? jour.date : seance.id}>
                {passe || statut === 'faite' ? <div className="ligne-bouton">{contenu}</div> : (
                  <button type="button" className="ligne-bouton" data-jour={jour.date} aria-haspopup="dialog"
                    onClick={() => setOuvert({ date: jour.date, seance, choisir: false })}>
                    {contenu}<Icone nom="suivant" taille={20} />
                  </button>
                )}
              </li>
            )
          })
        })}
      </ul>

      <div className="pile">
        {aRepeter > 0 && <button type="button" className="bouton-second" onClick={repeter}>Répéter sur {suiteDeLaPhase(numero)}</button>}
        {aRepeter > 0 && <p className="texte-3">Seuls les jours encore libres sont remplis. La semaine allégée reçoit des séances plus courtes.</p>}
        {numero < cycle.nbSemaines
          ? <button type="button" className="bouton principal centre" onClick={() => allerA(numero + 1)}><strong>Semaine suivante</strong></button>
          : <button type="button" className="bouton principal centre" onClick={onRetour}><strong>Voir mon cycle</strong></button>}
      </div>

      {feuille()}
    </div>
  )
}
