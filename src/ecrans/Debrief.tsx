import { useEffect, useRef, useState } from 'react'
import { jourLocal, lireSeances, noterARetenir, type SeanceRealisee } from '../donnees/base.ts'
import { chiffresBlocs } from '../donnees/debrief.ts'
import type { SallePerso, SeancePlanifiee } from '../donnees/modele.ts'
import { lirePlanEnCours, lireSallesPerso, lireSeancePlanifiee, salleEffective } from '../donnees/plan.ts'
import { surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import { surEtatSynchro } from '../synchro/automatique.ts'
import { CarteBlocs, LegendeBlocs } from '../composants/CarteBlocs.tsx'
import { PastilleSeance } from '../composants/PastilleSeance.tsx'
import { formaterDuree } from './Aujourdhui.outils.ts'
import {
  comparerEffort, conseilPourLaSuite, effortAttendu, estRecente, faitsMarquants, LONGUEUR_A_RETENIR, phraseEtapes, suiteDeLaSeance,
} from './Debrief.outils.ts'
import { useCompteLie } from './donneesDuJour.ts'
import { MisesEnGarde } from './MisesEnGarde.tsx'
import { libelleDuJour } from './plan/semaine.outils.ts'
import '../styles/fin-seance.css'
import '../styles/seance-du-jour.css'

const dateLongue = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

/** Ce que le débrief lit en plus des séances : la séance prévue, la suite du plan et les salles. */
interface Contexte { prevue?: SeancePlanifiee; planifiees: SeancePlanifiee[]; sallesPerso: SallePerso[] }

/**
 * Fin de séance, second temps (H49) : ce qui ressort, les blocs, l'effort comparé au prévu, un conseil, la suite.
 * Tout est calculé à partir des séances enregistrées ; seul le mot « à retenir » s'écrit ici.
 */
export function Debrief({ seanceId, salleHabituelleId, relecture = false, onFermer }: {
  seanceId: string
  salleHabituelleId: string | undefined
  relecture?: boolean // un ancien débrief rouvert : on le ferme, on ne « termine » rien
  onFermer: () => void
}) {
  const [toutes, setToutes] = useState<SeanceRealisee[] | null>(null)
  const [contexte, setContexte] = useState<Contexte | null>(null)
  const [echec, setEchec] = useState(false)
  // Les repères s'ouvrent ici même : pas besoin de changer l'écran affiché par l'app.
  const [reperesOuverts, setReperesOuverts] = useState(false)
  const compteLie = useCompteLie()
  const aujourdhui = jourLocal()
  // Relu quand l'envoi avance : la mention « envoi au retour du réseau » s'en va sans quitter l'écran.
  useEffect(() => {
    const lire = () => { lireSeances().then(setToutes).catch(() => setEchec(true)) }
    lire()
    const arrets = [surEtatSynchro(lire), surDonneesChangees(lire), surEcriture(lire)]
    return () => arrets.forEach((arreter) => arreter())
  }, [seanceId])
  const lue = toutes !== null
  const idPrevue = toutes?.find((x) => x.id === seanceId)?.seancePlanifieeId
  useEffect(() => {
    if (!lue) return
    let actif = true
    Promise.all([idPrevue === undefined ? undefined : lireSeancePlanifiee(idPrevue), lirePlanEnCours(aujourdhui), lireSallesPerso()])
      .then(([prevue, plan, sallesPerso]) => { if (actif) setContexte({ ...(prevue ? { prevue } : {}), planifiees: plan?.seances ?? [], sallesPerso }) })
      // Sans le plan, le débrief reste lisible : il perd seulement la comparaison et la suite.
      .catch(() => { if (actif) setContexte({ planifiees: [], sallesPerso: [] }) })
    return () => { actif = false }
  }, [lue, idPrevue, aujourdhui])

  // À l'arrivée (et au retour des mises en garde), le titre prend le focus : le lecteur d'écran annonce l'écran (RU-14).
  const titre = useRef<HTMLHeadingElement>(null)
  const pret = lue && contexte !== null
  useEffect(() => { titre.current?.focus({ preventScroll: true }) }, [pret, reperesOuverts])

  if (reperesOuverts) return <MisesEnGarde libelleFermer="Retour au débrief" onFermer={() => setReperesOuverts(false)} />

  if (echec) {
    return (
      <main className="ecran">
        <h1 className="titre moyen">Débrief indisponible</h1>
        <p className="texte-2">Les séances n’ont pas pu être lues. Ferme complètement l’app puis rouvre-la.</p>
        <button className="bouton principal centre" onClick={onFermer}><strong>Retour</strong></button>
      </main>
    )
  }

  if (!toutes || !contexte) {
    // Silhouettes à la place d'une page vide : une grande, deux lignes.
    return (
      <main className="ecran" aria-busy="true">
        <p className="pour-lecteur" role="status">Chargement du débrief…</p>
        <div className="silhouette grande" />
        <div className="silhouette ligne-silhouette" />
        <div className="silhouette ligne-silhouette" />
      </main>
    )
  }
  const s = toutes.find((x) => x.id === seanceId)
  if (!s) {
    return (
      <main className="ecran">
        <h1 className="titre moyen">Séance introuvable</h1>
        <button className="bouton principal centre" onClick={onFermer}><strong>Retour</strong></button>
      </main>
    )
  }

  // La salle de la séance, pas celle du profil : les couleurs n'y ont pas le même ordre.
  const salle = salleEffective(s.salleId ?? salleHabituelleId, contexte.sallesPerso)
  const faits = faitsMarquants(s, toutes, salle, salleHabituelleId)
  const etapes = phraseEtapes(s)
  const blocs = chiffresBlocs(s)
  const attendu = effortAttendu(s, contexte.prevue)
  const conseil = conseilPourLaSuite(s, attendu, salle)
  const suite = suiteDeLaSeance(s, toutes, contexte.planifiees, aujourdhui)
  const enAttente = compteLie && (s as { aEnvoyer?: number }).aEnvoyer === 1

  // Grand écran : la séance à gauche, l'effort et la suite à droite ; une seule colonne en dessous de 1 024 px.
  return (
    <main className="ecran debrief">
      <div className="debrief-seance">
        <div className="pile">
          <p className="surtitre">{dateLongue.format(new Date(`${s.date}T12:00:00`))} · {s.mode === 'groupe' ? 'en groupe' : 'seul'} · {formaterDuree(s.dureeMin)}</p>
          <h1 ref={titre} tabIndex={-1} className="titre">{s.nom}</h1>
          {enAttente && <p className="mention" role="status">Enregistrée · envoi au retour du réseau</p>}
        </div>

        {s.douleur && (
          <button type="button" className="ligne" onClick={() => setReperesOuverts(true)}><span>Douleur signalée</span><span>Mises en garde</span></button>
        )}

        {(faits.length > 0 || etapes) && (
          <div className="pile">
            {faits.map((fait) => <p key={fait} className="debrief-fait">{fait}</p>)}
            {etapes && <p className="texte-2">{etapes}</p>}
          </div>
        )}

        {s.objectifs.length > 0 && (
          <section className="pile">
            <h2 className="sous-titre">Objectifs</h2>
            <div>
              {s.objectifs.map((o) => (
                <div key={o.libelle} className="ligne"><span>{o.libelle}</span><span className="chiffres">{Math.min(o.fait, o.cible)} sur {o.cible}</span></div>
              ))}
            </div>
          </section>
        )}

        {s.blocs.length > 0 && (
          <section className="pile">
            <div className="debrief-tete">
              <h2 className="sous-titre">Tes blocs</h2>
              <span className="donnee">{blocs.enchaines} enchaîné{blocs.enchaines > 1 ? 's' : ''} sur {blocs.tentes}</span>
            </div>
            <CarteBlocs salle={salle} blocs={s.blocs} />
            <LegendeBlocs />
          </section>
        )}
      </div>

      <div className="debrief-suite">
        <section className="pile">
          <div className="debrief-tete">
            <h2 className="sous-titre">Effort</h2>
            <span className="donnee">{s.effortPercu}/10</span>
          </div>
          <JaugeEffort effort={s.effortPercu} {...(attendu === undefined ? {} : { attendu })} />
          {attendu !== undefined && <p className="texte-2">{comparerEffort(s.effortPercu, attendu)}.</p>}
        </section>

        {(conseil || s.aRetenir || estRecente(s, aujourdhui)) && (
          <section className="pile">
            <h2 className="sous-titre">Pour la prochaine fois</h2>
            {conseil && <p className="debrief-conseil">{conseil}</p>}
            {/* Un vieux débrief sans mot ne montre pas de case vide. */}
            {(s.aRetenir || estRecente(s, aujourdhui)) && <MotARetenir key={s.id} seance={s} recente={estRecente(s, aujourdhui)} />}
          </section>
        )}

        {suite && (
          <section className="pile">
            <h2 className="sous-titre">La suite</h2>
            {suite.prochaine && (
              <p className="ligne-semaine prochaine">
                <PastilleSeance qualite={suite.prochaine.qualite} statut="a_venir" />
                <span className="ligne-semaine-nom">
                  <span className="mention">{suite.prochaine.date === aujourdhui ? 'Aujourd’hui' : libelleDuJour(suite.prochaine.date)}</span>
                  {suite.prochaine.solo.nom}
                </span>
              </p>
            )}
            {suite.repos && <p className="texte-2">{suite.repos}</p>}
            {suite.repas && <p className="texte-2">Au prochain repas : des féculents et des protéines, pour récupérer.</p>}
          </section>
        )}

        <button className="bouton principal centre" onClick={onFermer}><strong>{relecture ? 'Fermer' : 'Terminer'}</strong></button>
      </div>
    </main>
  )
}

/** Dix cases, remplies jusqu'à l'effort ressenti ; un repère marque l'effort prévu. La phrase dessous dit la même chose en mots. */
function JaugeEffort({ effort, attendu }: { effort: number; attendu?: number }) {
  const cases = Array.from({ length: 10 }, (_, i) => i + 1)
  return (
    <div className="jauge-effort" role="img" aria-label={`Effort ${effort} sur 10${attendu === undefined ? '' : `, ${attendu} prévu`}`}>
      {cases.map((n) => <span key={n} className={n <= effort ? 'remplie' : undefined} style={{ gridColumn: n }} />)}
      {attendu !== undefined && <small style={{ gridColumn: attendu }}>prévu</small>}
    </div>
  )
}

/** Un mot à soi-même, facultatif. Il se garde tout seul en quittant la case ou l'écran : pas de bouton de plus. */
function MotARetenir({ seance, recente }: { seance: SeanceRealisee; recente: boolean }) {
  const [texte, setTexte] = useState(seance.aRetenir ?? '')
  const [echec, setEchec] = useState(false)
  // `null` tant que rien n'est tapé : ouvrir puis fermer un débrief ne réécrit jamais la séance.
  const tape = useRef<string | null>(null)
  const garder = () => { if (tape.current !== null) noterARetenir(seance.id, tape.current).then(() => setEchec(false)).catch(() => setEchec(true)) }
  // Quitter l'écran par « retour » ne fait pas sortir de la case : on garde aussi à la fermeture.
  useEffect(() => () => { if (tape.current !== null) void noterARetenir(seance.id, tape.current).catch(() => {}) }, [seance.id])
  return (
    <label className="champ debrief-mot">
      À retenir
      <textarea
        rows={2} maxLength={LONGUEUR_A_RETENIR} value={texte} placeholder="Ex. : pousser plus sur le pied droit"
        onChange={(e) => { setTexte(e.target.value); tape.current = e.target.value }} onBlur={garder}
      />
      <span className="texte-3" role="status">{echec ? 'Ton mot n’a pas pu être gardé : réessaie.' : recente && 'Tu le reverras avant ta prochaine séance.'}</span>
    </label>
  )
}
