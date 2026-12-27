import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ChoixJours } from '../../composants/ChoixJours.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { jourLocal } from '../../donnees/base.ts'
import type { AccentPhase, DateISO, PhilosophieCycle, Profil } from '../../donnees/modele.ts'
import { niveauPropose } from '../../donnees/niveaux.ts'
import { joursQuiSeSuivent } from '../../donnees/joursSeance.ts'
import { poutreEffective, type JourSemaine } from '../../donnees/profil.ts'
import { ajouterJours } from '../../donnees/plan.ts'
import {
  ACCENTS, ETIQUETTES_ACCENT, dateLongue, estUnLundi, lundiSuivant, type DemandeCycle,
} from './Plan.outils.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import {
  ETAPES_CYCLE, accentsPreselectionnes, accentsSelonPoutre, erreurJours, joursPreselectionnes, nomPropose, philosophiePreselectionnee,
  premiereSeance, rappelLieux, saisieModifiee,
  type EtapeCycle, type SaisieCycle,
} from './NouveauCycle.outils.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { FENETRE_REPRISE_JOURS, dateDesTests } from '../Bilan.outils.ts'
import { jourEnLettres } from './frise.outils.ts'
import { POURQUOI_POUTRE, POURQUOI_POUTRE_LINEAIRE } from '../poutreChoix.ts'
import {
  ETIQUETTES_PHILOSOPHIE, EXEMPLES_PHILOSOPHIE, PHILOSOPHIES, QUESTION_PHILOSOPHIE, pourquoiPhilosophie,
} from '../philosophieChoix.ts'
import '../../styles/nouveau-cycle.css'

// Parcours O-13 « Nouveau cycle » en écrans successifs (UX-01, retour d'Arthur du 13/12) : une question par écran,
// tout est déjà proposé, on n'a qu'à confirmer. Puis un récapitulatif où chaque choix se relit en une ligne avec
// « Changer ». Le nom est proposé et se change au récapitulatif ; le niveau ne se choisit plus ici (H21).
// Au récapitulatif, « Proposer un plan » est l'action principale, « Choisir mes séances moi-même » la seconde. Sous 600 px, la fenêtre
// occupe tout l'écran (RU-10).
export function NouveauCycle({ profil, premierCycle = true, dernierBilan, onProposer, onSeanceParSeance, onAnnuler, onOuvrirProfil }: {
  profil: Profil | null
  premierCycle?: boolean // aucun cycle validé avant : le linéaire est présélectionné (A1b-2)
  dernierBilan?: DateISO // le jour du dernier bilan terminé : récent, il sert aussi de départ à ce cycle
  onProposer: (demande: DemandeCycle) => Promise<void>
  onSeanceParSeance: (demande: DemandeCycle) => Promise<void> // un cycle vide, à remplir à la main (H38)
  onAnnuler: () => void
  onOuvrirProfil?: () => void // absent : le récapitulatif ne montre pas le lien
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const idTitre = useId()

  // Les deux lundis proposés : le prochain et celui d'après. Toute autre date passe par « Une autre date ».
  const [lundis] = useState(() => { const l = lundiSuivant(jourLocal()); return [l, ajouterJours(l, 7)] })
  const [etape, setEtape] = useState<EtapeCycle>('debut')
  // Vrai quand on vient du récapitulatif par « Changer » : « Continuer » y ramène directement.
  const [depuisRecap, setDepuisRecap] = useState(false)
  const [debut, setDebut] = useState(lundis[0])
  const [autreDate, setAutreDate] = useState(false)
  const [erreurDebut, setErreurDebut] = useState('')
  // (H36) Les jours habituels ; leur nombre est le nombre de séances par semaine.
  const [jours, setJours] = useState<JourSemaine[]>(() => joursPreselectionnes(profil))
  const [erreurChoixJours, setErreurChoixJours] = useState('')
  // (H39) Les tests physiques de départ : proposés, sauf si un bilan récent compte déjà ou si la semaine 1 est passée.
  const [aujourdhui] = useState(() => jourLocal())
  const bilanRecent = dernierBilan !== undefined && dernierBilan >= ajouterJours(debut, -FENETRE_REPRISE_JOURS) ? dernierBilan : undefined
  const jourDesTests = dateDesTests(debut, jours, aujourdhui)
  const [testsChoisis, setTestsChoisis] = useState<boolean | null>(null)
  const tests = jourDesTests !== null && (testsChoisis ?? bilanRecent === undefined)
  // (H11) La poutre est un choix : la réponse du profil (ou sa valeur par défaut) est présélectionnée.
  const [poutre, setPoutre] = useState(() => (profil ? poutreEffective(profil) : false))
  // (H15) L'organisation du cycle : présélectionnée selon qu'il y a déjà eu un cycle, jamais imposée.
  const [philosophie, setPhilosophie] = useState<PhilosophieCycle>(() => philosophiePreselectionnee(premierCycle))
  const [accents, setAccents] = useState<AccentPhase[]>(() => accentsPreselectionnes(profil, philosophiePreselectionnee(premierCycle)))
  // Une fois les phases changées à la main, un autre choix de poutre ne les remplace plus.
  const [accentsChoisis, setAccentsChoisis] = useState(false)
  const [changerAccents, setChangerAccents] = useState(false)
  // null = le nom proposé d'après la date ; une chaîne = le nom écrit par l'utilisateur.
  const [nomEcrit, setNomEcrit] = useState<string | null>(null)
  const [changerNom, setChangerNom] = useState(false)
  const [echec, setEchec] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [confirmer, setConfirmer] = useState(false)

  const nom = nomEcrit ?? nomPropose(debut)
  // (H21, 13/12) Le niveau ne se choisit plus ici : il ne dit que comment une séance est guidée (pas à pas ou en bref),
  // et ça se choisit séance par séance. Le cycle prend celui que proposent ses accents (F6).
  const niveauAffiche = niveauPropose(accents).niveau
  // La saisie à l'ouverture : on ne demande confirmation que si l'utilisateur a changé quelque chose.
  const [depart] = useState<SaisieCycle>(() => ({ nom: '', debut, jours, tests, accents, niveauChoisi: null, poutre, philosophie }))
  const actuelle: SaisieCycle = { nom: nomEcrit ?? '', debut, jours, tests, accents, niveauChoisi: null, poutre, philosophie }

  const rang = ETAPES_CYCLE.indexOf(etape)

  // Quitter : une saisie non enregistrée demande d'abord confirmation (RU-09). Pendant l'enregistrement, rien.
  const annuler = () => {
    if (enCours) return
    if (saisieModifiee(depart, actuelle)) setConfirmer(true)
    else onAnnuler()
  }
  // « Précédent » remonte d'une étape ; à la première, il quitte (avec confirmation si besoin).
  const precedent = () => {
    if (enCours) return
    if (depuisRecap) { continuer(); return } // le récapitulatif ne montre jamais un choix impossible
    if (rang === 0) annuler()
    else setEtape(ETAPES_CYCLE[rang - 1])
  }
  // Le retour du système fait comme « Précédent ». Rendre `false` : la fenêtre reste ouverte, son démontage défait l'entrée.
  useRetourSysteme(() => { precedent(); return false })

  // Ouverture à l'affichage ; le focus revient à l'élément d'origine à la fermeture.
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    return () => { retour?.focus() }
  }, [])
  // À chaque étape, le focus va sur son titre (RU-14) et la fenêtre remonte en haut.
  useEffect(() => {
    titre.current?.focus({ preventScroll: true })
    dialogue.current?.scrollTo?.({ top: 0 })
  }, [etape])

  const continuer = () => {
    if (etape === 'debut' && !estUnLundi(debut)) {
      setErreurDebut('Choisis un lundi : le cycle commence toujours en début de semaine.')
      return
    }
    if (etape === 'jours' && erreurJours(jours) !== '') { setErreurChoixJours(erreurJours(jours)); return }
    if (depuisRecap || etape === 'phases') { setDepuisRecap(false); setEtape('recap'); return }
    setEtape(ETAPES_CYCLE[rang + 1])
  }
  // Un autre choix de poutre ou d'organisation change les phases proposées (A.2, A.1 bis), sauf si on les a déjà changées à la main.
  const choisirPoutre = (valeur: boolean) => {
    setPoutre(valeur)
    if (!accentsChoisis) setAccents(accentsSelonPoutre(profil, valeur, philosophie))
  }
  const choisirPhilosophie = (valeur: PhilosophieCycle) => {
    setPhilosophie(valeur)
    if (!accentsChoisis) setAccents(accentsSelonPoutre(profil, poutre, valeur))
  }
  const allerA = (e: EtapeCycle) => { setDepuisRecap(true); setEtape(e) }

  // Lance l'action demandée avec ce que le récapitulatif affiche.
  const lancer = async (action: (demande: DemandeCycle) => Promise<void>) => {
    const nomPropre = nom.trim() || nomPropose(debut)
    setEnCours(true)
    setEchec(false)
    try {
      await action({ nom: nomPropre, debut, seancesParSemaine: jours.length, jours, testsPhysiques: tests, accents, niveauDetail: niveauAffiche, poutreChoisie: poutre, philosophie })
    } catch {
      setEchec(true)
      setEnCours(false)
    }
  }

  const titreEtape: Record<EtapeCycle, string> = {
    debut: 'Quand commences-tu ?',
    jours: 'Quels jours fais-tu tes séances, en général ?',
    tests: 'Commencer par tes tests physiques ?',
    philosophie: QUESTION_PHILOSOPHIE,
    poutre: 'De la poutre dans ton cycle ?',
    phases: 'Tes trois phases',
    recap: 'Ton cycle',
  }

  return (
    <>
    <dialog
      ref={dialogue}
      className="confirmation fenetre-large plein-ecran-etroit nouveau-cycle"
      aria-labelledby={idTitre}
      onCancel={(e) => { e.preventDefault(); precedent() }}
    >
      <form className="fiche pile-large" noValidate onSubmit={(e) => {
        e.preventDefault()
        if (etape === 'recap') void lancer(onProposer)
        else continuer()
      }}>
        <div className="nouveau-cycle-tete">
          <button type="button" className="bouton-discret" onClick={precedent} disabled={enCours}>
            {rang === 0 && !depuisRecap ? 'Annuler' : '← Précédent'}
          </button>
          {etape !== 'recap' && <p className="mention">Étape {rang + 1} sur {ETAPES_CYCLE.length - 1}</p>}
        </div>
        <h2 id={idTitre} ref={titre} tabIndex={-1} className="titre moyen">{titreEtape[etape]}</h2>

        {etape === 'debut' && (
          <>
            <p className="texte-2">Un cycle dure 12 semaines et commence un lundi.</p>
            <div className="choix-colonne" role="group" aria-label="Date de début">
              {lundis.map((l, i) => (
                <button key={l} type="button" aria-pressed={!autreDate && debut === l}
                  onClick={() => { setAutreDate(false); setDebut(l); setErreurDebut('') }}>
                  <strong>{i === 0 ? 'Lundi prochain' : 'Le lundi suivant'}</strong>
                  <span>{dateLongue(l)}</span>
                </button>
              ))}
              <button type="button" aria-pressed={autreDate} onClick={() => setAutreDate(true)}>
                <strong>Une autre date</strong>
              </button>
            </div>
            {autreDate && (
              <div className={erreurDebut ? 'champ erreur' : 'champ'}>
                <label htmlFor="cycle-debut">Début (un lundi)</label>
                <input id="cycle-debut" type="date" value={debut} autoFocus aria-invalid={erreurDebut !== ''}
                  aria-describedby={erreurDebut ? 'cycle-debut-erreur' : undefined}
                  onChange={(e) => { setDebut(e.target.value); setErreurDebut('') }} />
                {erreurDebut && <p className="message-erreur" id="cycle-debut-erreur">{erreurDebut}</p>}
              </div>
            )}
          </>
        )}

        {etape === 'jours' && (
          <>
            <p className="texte-2">Un jour sur deux est un bon rythme pour récupérer. Choisis ce que tu peux tenir, pas ton maximum.</p>
            <div role="group" aria-label="Jours de séance" aria-describedby={erreurChoixJours ? 'cycle-jours-erreur' : undefined}>
              <ChoixJours jours={jours} onChange={(j) => { setJours(j); setErreurChoixJours('') }} />
            </div>
            {erreurChoixJours && <p className="message-erreur" id="cycle-jours-erreur" role="alert">{erreurChoixJours}</p>}
            {erreurJours(jours) === '' && (
              <p className="libelle" aria-live="polite">{jours.length} séances par semaine. La première : {phrasePremiereSeance(debut, jours)}.</p>
            )}
            {/* À 4 ou 5 séances, deux jours de suite sont inévitables : rien à signaler. */}
            {jours.length <= 3 && joursQuiSeSuivent(jours) && (
              <p className="texte-3">Deux séances se suivent : l’app évite d’y mettre deux efforts maximaux quand c’est possible.</p>
            )}
            <p className="texte-3">Rien n’est figé : tu pourras déplacer tes séances semaine par semaine, sur ton plan. Ces jours se retrouvent dans ton profil.</p>
          </>
        )}

        {etape === 'tests' && (
          <>
            <p className="texte-2">Refais les mêmes tests à la fin du cycle : tu verras tes progrès.</p>
            {jourDesTests === null ? (
              <p className="libelle">La première semaine de ce cycle est passée. Tu peux faire tes tests quand tu veux dans « Mes tests ».</p>
            ) : (
              <div className="choix-colonne" role="group" aria-label="Tests physiques">
                <button type="button" aria-pressed={tests} onClick={() => setTestsChoisis(true)}>
                  <strong>Oui, à ma première séance</strong>
                  <span>{majuscule(jourEnLettres(jourDesTests))}, environ 1 h 30. Les tests prennent la place de cette séance.</span>
                </button>
                <button type="button" aria-pressed={!tests} onClick={() => setTestsChoisis(false)}>
                  <strong>Non, pas maintenant</strong>
                  <span>Tu pourras les faire quand tu veux, dans « Mes tests ».</span>
                </button>
              </div>
            )}
            {bilanRecent !== undefined && (
              <p className="texte-3">Tes tests du {jourEnLettres(bilanRecent)} sont récents : ils comptent aussi comme départ de ce cycle.</p>
            )}
            {jourDesTests !== null && <p className="texte-3">Tu pourras déplacer cette séance sur ton plan.</p>}
          </>
        )}

        {etape === 'philosophie' && (
          <>
            <p className="texte-2">{pourquoiPhilosophie(premierCycle)}</p>
            <div className="choix-colonne" role="group" aria-label="Organisation du cycle">
              {PHILOSOPHIES.map((p) => (
                <button key={p} type="button" aria-pressed={philosophie === p} onClick={() => choisirPhilosophie(p)}>
                  <strong>{ETIQUETTES_PHILOSOPHIE[p]}</strong>
                  <span>{EXEMPLES_PHILOSOPHIE[p]}</span>
                </button>
              ))}
            </div>
            <p className="texte-3">Tu pourras changer l’organisation dans les réglages du cycle.</p>
          </>
        )}

        {etape === 'poutre' && (
          <>
            <p className="texte-2">{philosophie === 'lineaire' ? POURQUOI_POUTRE_LINEAIRE : POURQUOI_POUTRE}</p>
            <div className="choix-colonne" role="group" aria-label="De la poutre dans ton cycle">
              <button type="button" aria-pressed={poutre} onClick={() => choisirPoutre(true)}>
                <strong>Oui, avec de la poutre</strong>
                <span>Des séances de poutre, avec des exercices adaptés à ton expérience.</span>
              </button>
              <button type="button" aria-pressed={!poutre} onClick={() => choisirPoutre(false)}>
                <strong>Non, sans poutre</strong>
                <span>{philosophie === 'lineaire'
                  ? 'Aucune poutre. La phase de force passe par la traction et le gainage.'
                  : 'Aucune poutre. Tes doigts restent entretenus par du bloc dur à réglettes.'}</span>
              </button>
            </div>
            <p className="texte-3">Ce choix se retrouve dans ton profil.</p>
          </>
        )}

        {etape === 'phases' && (
          <>
            <p className="texte-2">Quatre semaines chacune. L’app te les propose d’après ton profil.</p>
            {!changerAccents ? (
              <>
                <ol className="liste-phases">
                  {accents.map((a, i) => (
                    <li key={i}><span className="mention">Phase {i + 1}</span><strong>{ETIQUETTES_ACCENT[a]}</strong></li>
                  ))}
                </ol>
                <button type="button" className="bouton-texte bouton-aligne" onClick={() => setChangerAccents(true)}>Changer les phases</button>
              </>
            ) : (
              <div className="pile">
                {accents.map((accent, i) => (
                  <label key={i} className="champ">Phase {i + 1}
                    <select value={accent} onChange={(e) => {
                      const valeur = e.target.value as AccentPhase
                      setAccentsChoisis(true)
                      setAccents(accents.map((a, j) => (j === i ? valeur : a)))
                    }}>
                      {ACCENTS.map((a) => <option key={a} value={a}>{ETIQUETTES_ACCENT[a]}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            )}
          </>
        )}

        {etape === 'recap' && (
          <>
            <dl className="recap-cycle">
              <LigneRecap terme="Dates" onChanger={() => allerA('debut')} libelleChanger="Changer la date">
                {dateLongue(debut)} → {dateLongue(ajouterJours(debut, 12 * 7 - 1))}
              </LigneRecap>
              <LigneRecap terme="Séances" onChanger={() => allerA('jours')} libelleChanger="Changer les jours de séance">
                {jours.length} par semaine : {jours.join(', ')}
                <span className="recap-precision">La première : {phrasePremiereSeance(debut, jours)}</span>
              </LigneRecap>
              <LigneRecap terme="Tests physiques" onChanger={() => allerA('tests')} libelleChanger="Changer le choix des tests physiques">
                {tests && jourDesTests !== null ? `À ta première séance, ${jourEnLettres(jourDesTests)}` : bilanRecent !== undefined ? 'Déjà faits' : 'Plus tard, dans « Mes tests »'}
              </LigneRecap>
              <LigneRecap terme="Organisation" onChanger={() => allerA('philosophie')} libelleChanger="Changer l’organisation du cycle">
                {ETIQUETTES_PHILOSOPHIE[philosophie]}
              </LigneRecap>
              <LigneRecap terme="Poutre" onChanger={() => allerA('poutre')} libelleChanger="Changer le choix de la poutre">
                {poutre ? 'Oui' : philosophie === 'lineaire' ? 'Non' : 'Non, doigts entretenus sans poutre'}
              </LigneRecap>
              <LigneRecap terme="Phases" onChanger={() => allerA('phases')} libelleChanger="Changer les phases">
                {accents.map((a) => ETIQUETTES_ACCENT[a]).join(' · ')}
              </LigneRecap>
              <LigneRecap terme="Nom" onChanger={() => setChangerNom(!changerNom)} libelleChanger="Changer le nom" ouvert={changerNom}>
                {nom}
              </LigneRecap>
              {changerNom && (
                <div className="recap-detail champ">
                  <label htmlFor="cycle-nom">Nom du cycle</label>
                  <input id="cycle-nom" value={nomEcrit ?? nom} maxLength={60} autoFocus
                    onChange={(e) => setNomEcrit(e.target.value)} />
                </div>
              )}
            </dl>

            <p className="texte-3">
              {rappelLieux(profil?.lieux ?? [])}
              {onOuvrirProfil && <> <button type="button" className="bouton-texte bouton-en-ligne" onClick={onOuvrirProfil} disabled={enCours}>Modifier dans ton profil</button></>}
            </p>

            {echec && <p className="message-erreur" role="alert">Le plan n’a pas pu être enregistré. Réessaie.</p>}
          </>
        )}

        <div className="confirmation-actions">
          {etape === 'recap' ? (
            <>
              <button type="submit" className="bouton principal centre" disabled={enCours}><strong>{enCours ? 'Un instant…' : 'Proposer un plan'}</strong></button>
              <button type="button" className="bouton-second" onClick={() => void lancer(onSeanceParSeance)} disabled={enCours}>Choisir mes séances moi-même</button>
            </>
          ) : (
            <button type="submit" className="bouton principal centre"><strong>{depuisRecap ? 'Revenir au récapitulatif' : 'Continuer'}</strong></button>
          )}
        </div>
      </form>
    </dialog>
    <Confirmation
      ouverte={confirmer}
      titre="Abandonner les changements ?"
      texte="Ce que tu as choisi ici ne sera pas enregistré."
      libelleAction="Abandonner"
      onAction={() => { setConfirmer(false); onAnnuler() }}
      onRester={() => setConfirmer(false)}
    />
    </>
  )
}

// « lundi 28 décembre 2026 » : le jour choisi et sa date, pour que la première séance ne surprenne pas.
function phrasePremiereSeance(debut: DateISO, jours: JourSemaine[]): string {
  const { jour, date } = premiereSeance(debut, jours)
  return `${jour} ${dateLongue(date)}`
}

// Une ligne du récapitulatif : ce qui est choisi se lit comme une information, « Changer » est à côté.
function LigneRecap({ terme, children, onChanger, libelleChanger, ouvert }: {
  terme: string; children: ReactNode; onChanger: () => void; libelleChanger: string; ouvert?: boolean
}) {
  return (
    <div className="recap-ligne">
      <dt className="mention">{terme}</dt>
      <dd className="libelle">{children}</dd>
      <button type="button" className="bouton-discret" aria-label={libelleChanger} aria-expanded={ouvert} onClick={onChanger}>
        {ouvert ? 'Fermer' : 'Changer'}
      </button>
    </div>
  )
}
