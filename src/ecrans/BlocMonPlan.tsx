// « Mon plan » de l'accueil carrefour (OU § 5.1, bloc 6) : où j'en suis dans le cycle, et le chemin vers la semaine.
// Même contenu à toutes les largeurs ; sur large, un aperçu de plus (liste de la semaine, 12 semaines, avertissements, objectifs).
// Il ne modifie rien du plan (OU § 5.5).
import { Avertissement } from '../composants/Avertissement.tsx'
import { Frise } from '../composants/Frise.tsx'
import { Icone } from '../composants/Icone.tsx'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import type { Cycle, ObjectifSpecifique, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import type { Demande } from '../miseEnPage/navigation.ts'
import { arretsPasses, resumeMonPlan, TEXTES_ACCUEIL } from './accueil.outils.ts'
import { joursDeLaSemaine } from './Aujourdhui.outils.ts'
import {
  compter, formeDuRepere, joursDuGroupe, nonRenseignesDe, phraseCompte, phraseProfilIncomplet, regrouperS03, scinderMessage,
  type AvertissementsDuPlan,
} from './plan/avertissementsPlan.ts'
import { semaineDuJour } from './plan/Plan.outils.ts'
import { ETIQUETTES_STATUT, objectifsDeLaPhase, seancesDeLaSemaine } from './plan/seances.outils.ts'

const jourLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })
function enJour(date: string): string {
  const [a, m, j] = date.split('-').map(Number)
  return jourLong.format(new Date(a, m - 1, j))
}

interface Props {
  /** Vrai à partir de 1 024 px. Reçu en prop pour pouvoir le tester sans navigateur. */
  large: boolean
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  realisees: SeanceRealisee[]
  objectifs: ObjectifSpecifique[]
  avertissements: AvertissementsDuPlan
  aujourdhui: string
  onAller: (demande: Demande) => void
}

export function BlocMonPlan({ large, cycle, phases, seances, realisees, objectifs, avertissements, aujourdhui, onAller }: Props) {
  // Un brouillon ou un cycle pas encore commencé n'a pas de semaine du jour : une ligne et un bouton suffisent.
  if (cycle.etat === 'brouillon' || aujourdhui < cycle.debut) {
    const ligne = cycle.etat === 'brouillon' ? TEXTES_ACCUEIL.brouillon.monPlan(cycle.nom) : resumeMonPlan(cycle, phases, aujourdhui)
    return (
      <section className="accueil-bloc" aria-labelledby="titre-mon-plan">
        <h2 className="sous-titre" id="titre-mon-plan">Mon plan</h2>
        <p className="mention">{ligne}</p>
        <button type="button" className="ligne" onClick={() => onAller({ espace: 'Plan' })}><span>Ouvrir mon plan</span></button>
      </section>
    )
  }

  const position = semaineDuJour(cycle, aujourdhui)
  const numero = position?.numero ?? 1
  const delaSemaine = avertissements.parSemaine.get(numero) ?? []
  const comptes = compter(delaSemaine)

  return (
    <section className="accueil-bloc" aria-labelledby="titre-mon-plan">
      <h2 className="sous-titre" id="titre-mon-plan">Mon plan</h2>
      <p className="mention">{resumeMonPlan(cycle, phases, aujourdhui)}</p>

      <div className="pile">
        <h3 className="mention">Cette semaine</h3>
        {large ? <ListeDeLaSemaine numero={numero} phases={phases} seances={seances} realisees={realisees} aujourdhui={aujourdhui} /> : (
          <ul className="semaine" aria-label="Séances de la semaine">
            {joursDeLaSemaine(seances, realisees, aujourdhui).map((c) => (
              <li key={c.date} className={`jour ${c.etat}`} aria-label={c.libelle}>
                <b aria-hidden="true">{c.initiale}</b>
                {c.seance ? <PastilleSeance {...c.seance} /> : <i className={`marque ${c.etat === 'aujourdhui' ? 'point' : 'tiret'}`} aria-hidden="true" />}
              </li>
            ))}
          </ul>
        )}
      </div>

      {large && (
        <Frise
          plans={[{ cycle, phases, seances }]} realisees={realisees} aujourdhui={aujourdhui}
          onJour={(date) => onAller({ espace: 'Plan', semaine: semaineDuJour(cycle, date)?.numero ?? 1 })}
          onSemaine={(_, n) => onAller({ espace: 'Plan', semaine: n })}
          onPhase={(_, ordre) => onAller({ espace: 'Plan', semaine: (ordre - 1) * 4 + 1 })}
        />
      )}

      {/* Le compte est celui de la vue Semaine (mêmes entrées, même phrase). */}
      {comptes.total > 0 && (
        <p className={`accueil-compte ${formeDuRepere(delaSemaine)}`}>
          <Icone nom={formeDuRepere(delaSemaine)} taille={20} />
          <span>{phraseCompte(comptes)} cette semaine</span>
        </p>
      )}

      <button type="button" className="ligne" onClick={() => onAller({ espace: 'Plan', semaine: numero })}><span>Ouvrir la semaine</span></button>

      {large && (
        <>
          <AvertissementsOuverts entrees={delaSemaine} seances={seances} arrets={arretsPasses(delaSemaine, seances, realisees, aujourdhui)} onAller={onAller} />
          <ObjectifsDeLaPhase phases={phases} objectifs={objectifs} ordre={position?.phase ?? 1} />
        </>
      )}
    </section>
  )
}

function ListeDeLaSemaine({ numero, phases, seances, realisees, aujourdhui }: {
  numero: number; phases: PhaseCycle[]; seances: SeancePlanifiee[]; realisees: SeanceRealisee[]; aujourdhui: string
}) {
  const jours = seancesDeLaSemaine(numero, phases, seances, realisees, aujourdhui)
  if (jours.length === 0) return <p className="texte-2">Aucune séance prévue cette semaine.</p>
  return (
    <ul className="liste-lignes">
      {jours.map(({ seance, statut }) => (
        <li key={seance.id} className="ligne haute">
          <span className="avec-case"><PastilleSeance qualite={seance.qualite} statut={statut} />{enJour(seance.date)}<small>{seance.solo.nom}</small></span>
          <span className="donnee">{ETIQUETTES_STATUT[statut]}</span>
        </li>
      ))}
    </ul>
  )
}

// Les arrêts des séances à venir sont déjà en haut de l'écran, en entier. Ici, d'abord ceux des séances passées
// de la semaine, en entier et hors limite (RU-04, § 5.1 bloc 6) ; puis le reste (3 lignes au plus, S-03 identiques regroupés).
function AvertissementsOuverts({ entrees, seances, arrets, onAller }: {
  entrees: AvertissementsDuPlan['entrees']; seances: SeancePlanifiee[]; arrets: AvertissementsDuPlan['entrees']
  onAller: (demande: Demande) => void
}) {
  const ouverts = entrees.filter((e) => e.forme !== 'information')
  const autres = ouverts.filter((e) => e.forme !== 'arret')
  const nonRenseignes = nonRenseignesDe(entrees)
  const lignes = regrouperS03(autres, seances).slice(0, 3)
  const montres = lignes.reduce((t, l) => t + (l.type === 'groupe' ? l.entrees.length : 1), 0)
  return (
    <div className="pile" role="group" aria-labelledby="titre-avertissements-ouverts">
      <h3 className="sous-titre" id="titre-avertissements-ouverts">Avertissements ouverts</h3>
      {ouverts.length === 0 ? <p className="texte-2">Aucun avertissement cette semaine.</p> : (
        <>
          <p className="texte-2">{phraseCompte(compter(entrees))}</p>
          {nonRenseignes.length > 0 && (
            <Avertissement niveau="information" titre={phraseProfilIncomplet(nonRenseignes)}>
              Ce qui n’est pas renseigné compte comme non rempli, par prudence.{' '}
              <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => onAller({ espace: 'Profil' })}>Compléter mon profil</button>
            </Avertissement>
          )}
          {arrets.map((e) => {
            const { titre, suite } = scinderMessage(e.avertissement.message)
            return (
              <Avertissement key={e.cle} niveau="arret" titre={titre}>
                {suite}{suite ? ' ' : ''}{e.seanceId ? `(${joursDuGroupe([e.seanceId], seances)})` : ''}
              </Avertissement>
            )
          })}
          {lignes.map((l) => l.type === 'groupe' ? (
            <Avertissement key={l.entrees[0].cle} niveau="avertissement" titre={scinderMessage(l.entrees[0].avertissement.message).titre}>
              Dans {l.seanceIds.length} séances ({joursDuGroupe(l.seanceIds, seances)}).
            </Avertissement>
          ) : (
            <Avertissement key={l.entree.cle} niveau="avertissement" titre={scinderMessage(l.entree.avertissement.message).titre} />
          ))}
          {autres.length > montres && <p className="texte-3">et {autres.length - montres} autre(s), à voir dans le Plan.</p>}
        </>
      )}
    </div>
  )
}

function ObjectifsDeLaPhase({ phases, objectifs, ordre }: { phases: PhaseCycle[]; objectifs: ObjectifSpecifique[]; ordre: number }) {
  const liste = objectifsDeLaPhase(phases, objectifs, ordre)
  return (
    <div className="pile" role="group" aria-labelledby="titre-objectifs-phase">
      <h3 className="sous-titre" id="titre-objectifs-phase">Objectifs de la phase</h3>
      {liste.length === 0 ? <p className="texte-2">Pas d’objectif choisi pour cette phase.</p> : (
        <ul className="liste-simple">
          {liste.map((o) => (
            <li key={o.id}>
              {o.libelle}
              {o.indicateur?.cible !== undefined && (
                <small className="texte-3"> · {o.indicateur.nom} : {o.indicateur.depart ?? '?'} vers {o.indicateur.cible} {o.indicateur.unite}</small>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
