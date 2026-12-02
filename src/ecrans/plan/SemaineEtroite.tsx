import { useEffect, useMemo, useState, type ReactNode } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-semaine.css'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { BandeSemaines } from '../../composants/BandeSemaines.tsx'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { dureeVersionSolo } from '../../donnees/niveaux.ts'
import { ajouterJours, debutSemaine } from '../../donnees/plan.ts'
import { libelleSeanceType } from '../../donnees/seancesTypes.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { seanceDepuisType } from '../../regles/index.ts'
import { formaterDuree, libelleDurete } from '../Aujourdhui.outils.ts'
import {
  compter, entreesDesSeances, formeDuRepere, joursDuGroupe, nombreDuRepere, nonRenseignesDe, phraseCompte, phraseProfilIncomplet,
  regrouperS03, scinderMessage, type AvertissementsDuPlan, type EntreeAvertissement,
} from './avertissementsPlan.ts'
import { ETIQUETTES_TYPE_SEMAINE, dateCourte, resumeSemaine, semaineDuJour, semainesAPlat } from './Plan.outils.ts'
import { ETIQUETTES_STATUT } from './seances.outils.ts'
import { JOURS_LONGS, nouvelleSeanceVide } from './VuePhase.outils.ts'
import type { ChangementSeances } from './VuePhase.tsx'
import { choixSeancesTypes, positionDeLaSemaine, type ChoixSeanceType } from './VueSemaine.outils.ts'
import { AjouterSeanceType } from './AjouterSeanceType.tsx'
import {
  joursDeLaSemaineOuverte, lireContexte, mentionSemaine, peutAjouterCeJour, phraseSeanceAjoutee, phraseSeanceTypeAjoutee, PHRASES_SANS_JOUR_LIBRE, premierJourLibre, type ContexteSemaine,
} from './semaine.outils.ts'

const horodatage = () => new Date().toISOString()

// La vue Semaine sous 1 024 px (OU § 7.6) : une liste de 7 jours, une séance par bouton. Sur large, c'est `VueSemaine`.
// Mêmes données, mêmes mots, mêmes fonctions d'ajout ; pas de rail ni de glisser (RU-06). Toucher une séance ouvre sa page (U-03).
export function SemaineEtroite({
  cycle, phases, seances, realisees, aujourdhui, numero, selecteurVue, avertissements, changeAilleurs,
  onVoirNouvelle, onChoisirSemaine, onChangerSeances, onOuvrirSeance, onGarder, onOuvrirProfil, annonceInitiale,
}: {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  realisees: SeanceRealisee[]
  aujourdhui: DateISO
  numero: number // 1 à 12
  /** L'en-tête commun des trois vues (autre cycle, choix de vue, Exercices), posé par `Plan`. */
  selecteurVue: ReactNode
  avertissements: AvertissementsDuPlan
  /** Un autre appareil a modifié le plan (règle : la dernière modification gagne). */
  changeAilleurs: boolean
  onVoirNouvelle: () => void
  onChoisirSemaine: (numero: number) => void
  onChangerSeances: (changement: ChangementSeances) => void
  onOuvrirSeance: (seanceId: string) => void
  /** « Je garde ce choix » ou « Revoir » : `Plan` met à jour le cycle. */
  onGarder: (cle: string, garder: boolean) => void
  onOuvrirProfil?: () => void
  /** Une phrase à annoncer dès l’arrivée (par exemple « Séance retirée. » au retour de l’éditeur). */
  annonceInitiale?: string
}) {
  const { ordre, semaine } = positionDeLaSemaine(numero)
  const phase = phases.find((p) => p.ordre === ordre) ?? phases[0]
  const [contexte, setContexte] = useState<ContexteSemaine | undefined>(undefined)
  const [jourSeanceType, setJourSeanceType] = useState<number | null>(null)
  const [message, setMessage] = useState(annonceInitiale ?? '')

  // Le contexte sert seulement à proposer les séances types ; il se relit quand les données changent.
  useEffect(() => {
    const lire = () => lireContexte().then(setContexte).catch(() => {})
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [])
  const persos = contexte?.persos
  const choixTypes = useMemo(
    () => (contexte ? choixSeancesTypes(entreesDepuis(BIBLIOTHEQUE, persos ?? []).map((e) => e.fiche), contexte.filtre.profil, contexte.zones) : []),
    [contexte, persos],
  )

  if (!phase) return null
  const lundi = debutSemaine(cycle, phase, semaine)
  const typeSemaine = phase.semaines.find((s) => s.numero === semaine)?.type ?? 'charge'
  const resume = resumeSemaine(seances, phase.id, semaine)
  const jours = joursDeLaSemaineOuverte(cycle, phases, seances, realisees, numero, aujourdhui)
  // Jamais sur un jour passé (I-2) : voir semaine.outils.ts.
  const libre = premierJourLibre(jours.map((j) => ({ date: j.date, nbSeances: j.lignes.length })), aujourdhui)
  const nomJour = (index: number) => `${JOURS_LONGS[index]} ${dateCourte(jours[index].date)}`

  const nouvelle = (index: number) => nouvelleSeanceVide(cycle, phase, semaine, index, horodatage(), crypto.randomUUID())
  const ajouterVide = (index: number) => {
    onChangerSeances({ ecrites: [nouvelle(index)], retirees: [] })
    setMessage(phraseSeanceAjoutee(nomJour(index)))
  }
  const ajouterSeanceType = (c: ChoixSeanceType) => {
    if (jourSeanceType === null) return
    onChangerSeances({
      ecrites: [seanceDepuisType(c.seanceType, c.variante, {
        id: crypto.randomUUID(), cycleId: cycle.id, phaseId: phase.id, semaine, date: jours[jourSeanceType].date, maintenant: horodatage(),
      })],
      retirees: [],
    })
    setMessage(phraseSeanceTypeAjoutee(libelleSeanceType(c.seanceType, c.variante), nomJour(jourSeanceType)))
    setJourSeanceType(null)
  }

  // Les avertissements de la semaine. Les arrêts (et un avertissement de portée semaine, qui n'a pas de séance où
  // s'ouvrir) restent en entier ici, hors du repli ; le repli les compte avec les autres (RU-04, RU-05).
  const deLaSemaine = avertissements.parSemaine.get(numero) ?? []
  const nomDeSeance = (id: string | undefined) => seances.find((x) => x.id === id)?.solo.nom
  const enEntier = deLaSemaine.filter((e) => e.forme === 'arret' || (e.forme === 'avertissement' && e.seanceId === undefined))
  const actionsDeSemaine: AvertissementsFiche = {
    propres: [], liees: [], peutDecaler: () => false, onDecaler: () => {},
    onGarder: (e) => onGarder(e.cle, true), onRouvrir: (e) => onGarder(e.cle, false),
  }
  const champsNonRenseignes = nonRenseignesDe(deLaSemaine)
  const lignes = regrouperS03(deLaSemaine, seances)

  return (
    <div className="plan-vue semaine-etroite">
      <header className="pile">
        <p className="mention">{cycle.nom}{cycle.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}</p>
        <h1 className="titre moyen" id="titre-semaine" tabIndex={-1}>Semaine {numero} · {dateCourte(lundi)} au {dateCourte(ajouterJours(lundi, 6))}</h1>
        <p className="mention">{mentionSemaine(phases, numero)}</p>
        <p className="donnee">
          {resume.nb === 0 ? 'Aucune séance' : `${resume.nb} séance${resume.nb > 1 ? 's' : ''} · ${resume.dures} dure${resume.dures > 1 ? 's' : ''}`}
          {typeSemaine !== 'charge' && <> <span className="etiquette contour">{ETIQUETTES_TYPE_SEMAINE[typeSemaine]}</span></>}
        </p>
        <button type="button" className="bouton principal centre" disabled={'raison' in libre} onClick={() => 'index' in libre && ajouterVide(libre.index)}>
          <strong>Ajouter une séance</strong>
        </button>
        {'raison' in libre && <p className="texte-3">{PHRASES_SANS_JOUR_LIBRE[libre.raison]}</p>}
        <p className="mention" role="status" aria-live="polite">{message}</p>
      </header>

      {changeAilleurs && (
        <div className="avertissement-ligne">
          <Avertissement niveau="information" titre="Ce plan a changé sur un autre appareil.">
            <button type="button" className="bouton-texte bouton-en-ligne" onClick={onVoirNouvelle}>Voir la nouvelle version</button>
          </Avertissement>
        </div>
      )}

      <div className="plan-selecteur pile">{selecteurVue}</div>

      <div className="pile">
        <div className="bande-etroite">
          <BandeSemaines
            semaines={semainesAPlat(phases).map((s) => ({
              numero: s.numero, type: s.type, faite: ajouterJours(debutSemaine(cycle, { ordre: s.phase }, s.semaine), 6) < aujourdhui,
            }))}
            numeroEnCours={semaineDuJour(cycle, aujourdhui)?.numero ?? null}
            numeroOuvert={numero}
            onChoisir={onChoisirSemaine}
          />
        </div>
        <div className="deux-boutons egaux">
          <button type="button" className="bouton-second" disabled={numero <= 1} onClick={() => onChoisirSemaine(numero - 1)}>Semaine précédente</button>
          <button type="button" className="bouton-second" disabled={numero >= cycle.nbSemaines} onClick={() => onChoisirSemaine(numero + 1)}>Semaine suivante</button>
        </div>
      </div>

      {enEntier.length > 0 && (
        <div className="pile">
          {enEntier.map((e) => (
            <div key={e.cle} className="pile">
              {e.seanceId !== undefined && (
                <p className="mention">
                  {nomDeSeance(e.seanceId)}
                  {' '}
                  <button type="button" className="bouton-discret" onClick={() => onOuvrirSeance(e.seanceId!)}>Voir la séance</button>
                </p>
              )}
              <AvertissementDuMoteur entree={e} actions={actionsDeSemaine} />
            </div>
          ))}
        </div>
      )}

      {deLaSemaine.length > 0 && (
        <Repli titre="Avertissements de la semaine" resume={phraseCompte(compter(deLaSemaine))}>
          <div className="pile">
            {champsNonRenseignes.length > 0 && (
              <Avertissement niveau="information" titre={phraseProfilIncomplet(champsNonRenseignes)}>
                Ce qui n’est pas renseigné compte comme non rempli, par prudence.{onOuvrirProfil && <> <button type="button" className="bouton-texte bouton-en-ligne" onClick={onOuvrirProfil}>Compléter mon profil</button></>}
              </Avertissement>
            )}
            <ul className="liste-simple pile">
              {lignes.map((l) => {
                if (l.type === 'groupe') {
                  // Des S-03 identiques : une seule ligne, chaque séance garde son détail sur sa page.
                  const tousGardes = l.entrees.every((x) => x.garde)
                  return (
                    <li key={l.entrees[0].cle}>
                      <p className={`avertissement-resume${tousGardes ? ' garde' : ''}`}>
                        <Icone nom="avertissement" taille={20} />
                        <span><strong>Dans {l.seanceIds.length} séances</strong> ({joursDuGroupe(l.seanceIds, seances)}) : {scinderMessage(l.entrees[0].avertissement.message).titre}{tousGardes ? ' (gardé)' : ''}</span>
                        <button type="button" className="bouton-discret" onClick={() => onOuvrirSeance(l.seanceIds[0])}>Voir la séance</button>
                      </p>
                    </li>
                  )
                }
                const e = l.entree
                // Sans séance : un avertissement est déjà en entier plus haut ; une information s'ouvre ici.
                if (e.seanceId === undefined) return e.forme === 'information' ? <li key={e.cle}><AvertissementDuMoteur entree={e} actions={actionsDeSemaine} /></li> : null
                return (
                  <li key={e.cle}>
                    <p className={`avertissement-resume${e.garde ? ' garde' : ''}`}>
                      <Icone nom={e.forme === 'arret' ? 'arret' : e.forme === 'information' ? 'information' : 'avertissement'} taille={20} />
                      <span><strong>{nomDeSeance(e.seanceId)}</strong> : {scinderMessage(e.avertissement.message).titre}{e.garde ? ' (gardé)' : ''}</span>
                      <button type="button" className="bouton-discret" onClick={() => onOuvrirSeance(e.seanceId!)}>Voir la séance</button>
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        </Repli>
      )}

      <ol className="semaine-jours">
        {jours.map((j, index) => (
          <li key={j.date} className={`jour-ligne${j.date === aujourdhui ? ' aujourdhui' : ''}`} aria-current={j.date === aujourdhui ? 'date' : undefined}>
            <div className="jour-nom">
              <span className="mention">{j.nom}</span>
              <span className="donnee">{dateCourte(j.date)}</span>
            </div>
            {j.lignes.length === 0 ? (
              <div className="jour-repos">
                <span className="texte-2">Repos</span>
                {peutAjouterCeJour(j.date, aujourdhui) && (
                  <div className="jour-actions">
                    <button type="button" className="bouton-texte" aria-label={`Ajouter une séance type, ${nomJour(index)}`} onClick={() => setJourSeanceType(index)}>Ajouter une séance type</button>
                    <button type="button" className="bouton-texte" aria-label={`Ajouter une séance vide, ${nomJour(index)}`} onClick={() => ajouterVide(index)}>Séance vide</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="pile">
                {j.lignes.map(({ seance, statut }) => (
                  <LigneSeance key={seance.id} seance={seance} statutLibelle={ETIQUETTES_STATUT[statut]} entrees={entreesDesSeances(avertissements, [seance.id])}
                    onOuvrir={() => onOuvrirSeance(seance.id)} />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>

      {jourSeanceType !== null && (
        <AjouterSeanceType jour={nomJour(jourSeanceType)} choix={choixTypes} onAnnuler={() => setJourSeanceType(null)} onChoisir={ajouterSeanceType} />
      )}
    </div>
  )
}

// Une séance de la semaine : un bouton. Nom en gras, puis dureté, durée et statut ; le repère ambre (ou brique) dit le nombre d'avertissements.
function LigneSeance({ seance, statutLibelle, entrees, onOuvrir }: {
  seance: SeancePlanifiee; statutLibelle: string; entrees: EntreeAvertissement[]; onOuvrir: () => void
}) {
  const duree = dureeVersionSolo(seance.solo)
  const nb = nombreDuRepere(entrees)
  return (
    <button type="button" className="bouton ligne-seance" data-seance={seance.id} onClick={onOuvrir}>
      <span className="ligne-seance-texte">
        <strong>{seance.solo.nom}</strong>
        <span>{libelleDurete(seance.solo.durete)}{duree > 0 ? ` · ${formaterDuree(duree)}` : ''} · {statutLibelle}</span>
      </span>
      {nb > 0 && (
        <span className={`repere-avertissements${formeDuRepere(entrees) === 'arret' ? ' repere-arret' : ''}`} role="img" aria-label={phraseCompte(compter(entrees))}>
          <Icone nom={formeDuRepere(entrees) === 'arret' ? 'arret' : 'avertissement'} taille={20} /><span aria-hidden="true">{nb}</span>
        </span>
      )}
    </button>
  )
}
