import { useEffect, useMemo, useState, type ReactNode } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-semaine.css'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { BandeSemaines } from '../../composants/BandeSemaines.tsx'
import { AvertissementDuMoteur, type AvertissementsFiche } from '../../composants/FicheSeance.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { EtiquettesSeance } from '../../composants/EtiquettesSeance.tsx'
import { LegendeProfil, ProfilSeance } from '../../composants/ProfilSeance.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis, nomQualite } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import type { FicheVerif } from '../../regles/index.ts'
import { ajouterJours, debutSemaine, type StatutSeance } from '../../donnees/plan.ts'
import { libelleSeanceType } from '../../donnees/seancesTypes.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { resumeDeSeance, seanceDepuisType, toutesLesFiches } from '../../regles/index.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import {
  compter, entreesDesSeances, formeDuRepere, joursDuGroupe, nombreDuRepere, nonRenseignesDe, phraseCompte, phraseProfilIncomplet,
  regrouperS03, scinderMessage, type AvertissementsDuPlan, type EntreeAvertissement,
} from './avertissementsPlan.ts'
import { ETIQUETTES_ACCENT, dateCourte, resumeSemaine, semaineDuJour, semainesAPlat } from './Plan.outils.ts'
import { ETIQUETTES_STATUT, ligneDureeExercices } from './seances.outils.ts'
import { JOURS_LONGS, nouvelleSeanceVide } from './VuePhase.outils.ts'
import type { ChangementSeances } from './VuePhase.tsx'
import { choixSeancesTypes, positionDeLaSemaine, type ChoixSeanceType } from './VueSemaine.outils.ts'
import { AjouterSeanceJour } from './AjouterSeanceJour.tsx'
import { AjouterSeanceType } from './AjouterSeanceType.tsx'
import { ChiffresSemaine } from './ChiffresSemaine.tsx'
import {
  intervalleDeLaSemaine, joursDeLaSemaineOuverte, lireContexte, peutAjouterCeJour, phraseSeanceAjoutee, phraseSeanceTypeAjoutee, PHRASES_TYPE_SEMAINE, type ContexteSemaine,
} from './semaine.outils.ts'

const horodatage = () => new Date().toISOString()

// La vue Semaine sous 1 024 px (refonte-semaine.md § 3) : une liste de 7 jours, une séance par carte-bouton. Sur large, c'est `VueSemaine`.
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
  const [jourPlus, setJourPlus] = useState<number | null>(null) // le « + » d'un jour : la feuille « Ajouter une séance »
  const [message, setMessage] = useState(annonceInitiale ?? '')

  // Le contexte sert seulement à proposer les séances types ; il se relit quand les données changent.
  useEffect(() => {
    const lire = () => lireContexte().then(setContexte).catch(() => {})
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [])
  const persos = contexte?.persos
  const fiches = useMemo(() => toutesLesFiches(persos ?? []), [persos])
  const choixTypes = useMemo(
    () => (contexte ? choixSeancesTypes(entreesDepuis(BIBLIOTHEQUE, persos ?? []).map((e) => e.fiche), contexte.filtre.profil, contexte.zones) : []),
    [contexte, persos],
  )

  if (!phase) return null
  const lundi = debutSemaine(cycle, phase, semaine)
  const typeSemaine = phase.semaines.find((s) => s.numero === semaine)?.type ?? 'charge'
  const resume = resumeSemaine(seances, phase.id, semaine)
  const jours = joursDeLaSemaineOuverte(cycle, phases, seances, realisees, numero, aujourdhui)
  const faites = jours.reduce((total, j) => total + j.lignes.filter((l) => l.statut === 'faite').length, 0)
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
      <header className="pile semaine-entete">
        <p className="mention">
          {cycle.nom} · Phase {phase.ordre}{phase.accent ? ` · ${ETIQUETTES_ACCENT[phase.accent]}` : ''}
          {cycle.etat === 'brouillon' && <> <span className="etiquette contour">Brouillon</span></>}
        </p>
        <h1 className="titre moyen" id="titre-semaine" tabIndex={-1}>Semaine {numero} <span className="semaine-sur">sur {cycle.nbSemaines}</span></h1>
        <p className="texte-2">{intervalleDeLaSemaine(lundi)} · {PHRASES_TYPE_SEMAINE[typeSemaine]}</p>
        <ChiffresSemaine nb={resume.nb} minutes={resume.minutes} faites={faites} />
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
        {jours.map((j, index) => {
          const aujourdhuiCeJour = j.date === aujourdhui
          const titreJour = `${majuscule(JOURS_LONGS[index])} ${Number(j.date.slice(8, 10))}`
          const plus = peutAjouterCeJour(j.date, aujourdhui) && (
            <button type="button" className="bouton-second jour-plus" aria-haspopup="dialog" aria-label={`Ajouter une séance, ${nomJour(index)}`} onClick={() => setJourPlus(index)}>
              <Icone nom="ajouter" taille={24} />
            </button>
          )
          return (
            <li key={j.date} className={`jour-carte${aujourdhuiCeJour ? ' aujourdhui' : ''}`} aria-current={aujourdhuiCeJour ? 'date' : undefined}>
              {j.lignes.length === 0 ? (
                <div className="jour-repos-ligne">
                  <p className="jour-titre">{titreJour}{aujourdhuiCeJour && ' · Aujourd’hui'}</p>
                  <span className="jour-repos-trait" aria-hidden="true" />
                  <span className="texte-2">Repos</span>
                  {plus}
                </div>
              ) : (
                <>
                  <p className="jour-titre">{titreJour}{aujourdhuiCeJour && ' · Aujourd’hui'}</p>
                  {j.lignes.map(({ seance, statut }) => {
                    const fait = statut !== 'aujourdhui' && statut !== 'a_venir'
                    return fait
                      ? <CarteReduite key={seance.id} seance={seance} statut={statut} onOuvrir={() => onOuvrirSeance(seance.id)} />
                      : (
                        <CarteSeance key={seance.id} seance={seance} fiches={fiches} duJour={aujourdhuiCeJour} entrees={entreesDesSeances(avertissements, [seance.id])}
                          onOuvrir={() => onOuvrirSeance(seance.id)} />
                      )
                  })}
                </>
              )}
            </li>
          )
        })}
      </ol>

      <LegendeProfil />

      {jourPlus !== null && (
        <AjouterSeanceJour jour={nomJour(jourPlus)} onAnnuler={() => setJourPlus(null)}
          onSeanceType={() => { setJourSeanceType(jourPlus); setJourPlus(null) }}
          onSeanceVide={() => { ajouterVide(jourPlus); setJourPlus(null) }} />
      )}
      {jourSeanceType !== null && (
        <AjouterSeanceType jour={nomJour(jourSeanceType)} choix={choixTypes} onAnnuler={() => setJourSeanceType(null)} onChoisir={ajouterSeanceType} />
      )}
    </div>
  )
}

// Une séance à venir ou du jour : une carte-bouton qui ouvre sa page. Le repère ambre (ou brique) dit le nombre d'avertissements.
function CarteSeance({ seance, fiches, duJour, entrees, onOuvrir }: {
  seance: SeancePlanifiee; fiches: Record<string, FicheVerif>; duJour: boolean; entrees: EntreeAvertissement[]; onOuvrir: () => void
}) {
  const resume = resumeDeSeance(seance, fiches)
  const nb = nombreDuRepere(entrees)
  return (
    <button type="button" className={`carte-seance${duJour ? ' du-jour' : ''}`} data-seance={seance.id} onClick={onOuvrir}>
      <span className="carte-seance-tete">
        <EtiquettesSeance seance={seance} />
        {nb > 0 && (
          <span className={`repere-avertissements${formeDuRepere(entrees) === 'arret' ? ' repere-arret' : ''}`} role="img" aria-label={phraseCompte(compter(entrees))}>
            <Icone nom={formeDuRepere(entrees) === 'arret' ? 'arret' : 'avertissement'} taille={20} /><span aria-hidden="true">{nb}</span>
          </span>
        )}
        <Icone nom="suivant" taille={20} />
      </span>
      <strong className="carte-seance-nom">{seance.solo.nom}</strong>
      <span className="carte-seance-ligne">{ligneDureeExercices(resume)}</span>
      <ProfilSeance parties={resume.parties} compact />
    </button>
  )
}

// Une séance faite, sautée, pas faite ou remplacée : une ligne. Le statut n'est jamais caché (RU-04).
function CarteReduite({ seance, statut, onOuvrir }: { seance: SeancePlanifiee; statut: StatutSeance; onOuvrir: () => void }) {
  return (
    <button type="button" className={`carte-reduite${statut === 'faite' ? ' faite' : ''}`} data-seance={seance.id} onClick={onOuvrir}>
      {statut === 'faite' && <span className="carte-coche"><Icone nom="coche" taille={20} /></span>}
      <span className="carte-reduite-texte">
        <strong>{seance.solo.nom}</strong>
        <span>{ETIQUETTES_STATUT[statut]} · {nomQualite(seance.qualite)} · {seance.solo.durete === 'dure' ? 'dure' : 'légère'}</span>
      </span>
      <Icone nom="suivant" taille={20} />
    </button>
  )
}
