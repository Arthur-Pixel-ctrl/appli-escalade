import { useEffect, useMemo, useState } from 'react'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import { jourLocal, type Brouillon } from '../../donnees/base.ts'
import { protocoleParId } from '../../donnees/bibliotheque/index.ts'
import type { Marqueur, Protocole } from '../../donnees/bibliotheque/types.ts'
import type { Cycle, ResultatTest, SeanceRealisee } from '../../donnees/modele.ts'
import { ajouterJours, lireCycles } from '../../donnees/plan.ts'
import type { Profil } from '../../donnees/profil.ts'
import { ecrire, lireTous, supprimer, surDonneesChangees, surEcriture } from '../../donnees/stockage.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import { manquesPrerequis } from '../../regles/verifSeanceProfil.ts'
import { avecUnite, NOM_BILAN, profilApresTractions, testRepere, type EtapeBilan, type TestRepere } from '../Bilan.outils.ts'
import { FenetreBilan, LegendeTests } from './FenetresBilan.tsx'
import { FenetreTest, type VueTest } from './FenetreTest.tsx'
import { TableauTests } from './TableauTests.tsx'
import {
  bilanDeLaColonne, dateCourte, enTexte, historique, nomDuTest, prochainTest, resultatPrecedent, tableauDesTests, testsHorsBilan,
  dureeDepuis, type BilanDeCycle, type LigneTest, type Saisie,
} from './tableau.outils.ts'
import '../../styles/bilan.css'

// « Mes tests » (H14, H34) : tous les bilans dans un tableau. Toucher une case ouvre la fenêtre de ce test.
// Chaque résultat est enregistré dès qu'on le valide : on peut s'arrêter et finir un autre jour.
// « Terminer mon bilan » mène aux trois questions, comme une séance : le bilan compte alors comme une séance dure
// renseignée hors plan (H5), et la règle des 48 h voit ses tests maximaux.

interface Donnees { cycles: Cycle[]; resultats: ResultatTest[]; realisees: SeanceRealisee[] }

/** Les cycles et les résultats enregistrés, relus après chaque écriture (y compris celles venues du serveur). */
function useDonnees(): Donnees | undefined {
  const [donnees, setDonnees] = useState<Donnees>()
  useEffect(() => {
    let actif = true
    const relire = () => void Promise.all([lireCycles(), lireTous<ResultatTest>('resultatsTests'), lireTous<SeanceRealisee>('seancesRealisees')])
      .then(([cycles, resultats, realisees]) => { if (actif) setDonnees({ cycles, resultats, realisees }) }).catch(() => {})
    relire()
    const arrets = [surEcriture(relire), surDonneesChangees(relire)]
    return () => { actif = false; arrets.forEach((a) => a()) }
  }, [])
  return donnees
}

type Fenetre =
  | { type: 'test'; testId: string; colonne: number; correction?: boolean }
  | { type: 'hors_bilan'; ficheId: string; saisie?: boolean; correction?: boolean }
  | { type: 'bilan'; colonne: number }
  | { type: 'legende' }

export function MesTests({ profil, demande, onQuitter, onStop, onTerminer, onProfil }: {
  profil: Profil
  demande?: BilanDeCycle // ouvert depuis le rappel du jour
  onQuitter: () => void
  onStop: (brouillon: Brouillon) => void // « Stop, ça fait mal » : trois questions, douleur déjà cochée
  onTerminer: (brouillon: Brouillon) => void
  onProfil?: (p: Profil) => Promise<void> // le test des tractions met à jour le prérequis du profil (UX-01)
}) {
  const donnees = useDonnees()
  const [ouvertA] = useState(() => Date.now())
  const aujourdhui = jourLocal()
  const [fenetre, setFenetre] = useState<Fenetre | null>(null)
  // Les tests passés pendant cette visite : on propose le suivant, ils restent à faire.
  const [passes, setPasses] = useState<ReadonlySet<string>>(new Set())
  const [saisies, setSaisies] = useState<Record<string, Saisie>>({})
  // Le mot de confirmation, dans la fenêtre qui suit ; `efface` : le résultat à remettre avec « Annuler ».
  const [mot, setMot] = useState<{ texte: string; efface?: ResultatTest } | null>(null)
  const [nouveaux, setNouveaux] = useState(false) // un résultat a été noté pendant cette visite
  const [echec, setEchec] = useState(false)

  const tableau = useMemo(
    () => (donnees ? tableauDesTests(profil, donnees.cycles, donnees.resultats, donnees.realisees, aujourdhui, demande) : null),
    [donnees, profil, aujourdhui, demande],
  )
  if (!donnees || !tableau) return <main className="ecran mes-tests" aria-busy="true" />

  const { colonnes, lignes, enCours, etat } = tableau
  const prochain = prochainTest(tableau, passes)
  const proposes = enCours === -1 ? [] : lignes.filter((l) => ['fait', 'a_faire'].includes(l.cases[enCours].etat))
  const nbFaits = proposes.filter((l) => l.cases[enCours].etat === 'fait').length
  const horsBilan = testsHorsBilan(tableau)
  const verif = profilVersVerif(profil)

  const ouvrir = (f: Fenetre | null) => { setFenetre(f); setMot(null); setEchec(false) }
  const saisir = (cle: string, s: Saisie) => setSaisies((avant) => ({ ...avant, [cle]: s }))
  const oublierSaisie = (cle: string) => setSaisies((avant) => Object.fromEntries(Object.entries(avant).filter(([c]) => c !== cle)))

  // ——— Le bilan devient une séance ———
  const fait = (e: EtapeBilan) => e.mesures.some((m) => etat?.faites.has(m.id))
  const reste = (e: EtapeBilan) => e.mesures.some((m) => !etat?.faites.has(m.id) && !passes.has(m.id))
  // La séance renseignée hors plan qui clôt le bilan : ses étapes, et les marqueurs des tests faits (48 h, quotas).
  // Hors d'un bilan, elle ne porte que le test ouvert : elle ne doit pas clore le bilan suivant.
  const brouillon = (): Brouillon => {
    const bilan = enCours === -1 || fenetre?.type === 'hors_bilan' ? null : bilanDeLaColonne(colonnes[enCours], aujourdhui)
    const ficheOuverte = fenetre?.type === 'hors_bilan' ? protocoleParId(fenetre.ficheId) : undefined
    const etapes = bilan && etat
      ? etat.etapes.map((e) => ({ titre: e.titre, refId: e.ficheId, statut: reste(e) ? 'a_faire' as const : fait(e) ? 'faite' as const : 'passee' as const }))
      : ficheOuverte ? [{ titre: nomDuTest(ficheOuverte), refId: ficheOuverte.id, statut: 'a_faire' as const }] : []
    const marqueurs = bilan && etat ? [...new Set(etat.etapes.filter(fait).flatMap((e) => protocoleParId(e.ficheId)?.marqueurs ?? []))] as Marqueur[] : []
    return {
      mode: 'libre', nom: bilan ? NOM_BILAN[bilan.type] : 'Test', durete: 'dure',
      dureeMin: dureeDepuis(ouvertA),
      etapes, objectifs: [], blocs: [], marqueurs,
      ...(profil.salleHabituelleId ? { salleId: profil.salleHabituelleId } : {}),
    }
  }
  const maximalRecent = enCours !== -1 && lignes.some((l) => {
    const r = l.cases[enCours].resultat
    return r && r.date >= ajouterJours(aujourdhui, -1) && protocoleParId(l.test.ficheId)?.marqueurs.includes('maximale')
  })
  // Déjà terminé et rien de neuf : pas de seconde séance pour les mêmes tests.
  const terminable = enCours !== -1 && nbFaits > 0 && (nouveaux || !donnees.realisees.some((s) =>
    colonnes[enCours].bilans.some((b) => s.nom === NOM_BILAN[b.type]) && s.date >= colonnes[enCours].du && s.date <= colonnes[enCours].au))
  const terminer = terminable ? () => onTerminer(brouillon()) : undefined

  // ——— Écrire un résultat ———
  const noter = async (test: TestRepere, cle: string, valeur: number, bloc: string | undefined, corrige: ResultatTest | undefined, ensuite: () => void) => {
    const maintenant = new Date().toISOString()
    const base: Omit<ResultatTest, 'valeur' | 'modifieLe'> = corrige ?? { id: crypto.randomUUID(), versionFormat: 1, creeLe: maintenant, testId: test.id, date: aujourdhui }
    const resultat: ResultatTest = { ...base, valeur, modifieLe: maintenant, ...(bloc ? { note: bloc } : {}) }
    try {
      await ecrire('resultatsTests', resultat)
    } catch {
      setEchec(true)
      return
    }
    // Le nombre de tractions mesuré devient celui du profil : il débloque (ou non) les exercices qui l'exigent.
    const dernier = historique(donnees.resultats, test.id).at(-1)
    const suite = !dernier || dernier.date <= resultat.date ? profilApresTractions(profil, [resultat]) : null
    if (suite && onProfil) await onProfil(suite).catch(() => {})
    setEchec(false)
    oublierSaisie(cle)
    if (!corrige) setNouveaux(true)
    ensuite()
    setMot({ texte: `${test.nom} : ${avecUnite(valeur, test)}, ${corrige ? 'corrigé' : 'enregistré'}.` })
  }
  const effacer = async (test: TestRepere, resultat: ResultatTest, cle: string, ensuite: Fenetre) => {
    try {
      await supprimer('resultatsTests', resultat.id)
      setEchec(false)
      oublierSaisie(cle)
      setFenetre(ensuite)
      setMot({ texte: `${test.nom} : résultat effacé.`, efface: resultat })
    } catch {
      setEchec(true)
    }
  }
  const remettre = (r: ResultatTest) => {
    ecrire('resultatsTests', { ...r, modifieLe: new Date().toISOString() }).then(() => setMot({ texte: 'Résultat remis.' })).catch(() => setEchec(true))
  }

  /** Après un test noté ou passé : le suivant, ou le résumé quand tout est vu. */
  const continuer = (vus: ReadonlySet<string>) => {
    const suivant = prochainTest(tableau, vus)
    setFenetre(suivant ? { type: 'test', testId: suivant.test.id, colonne: enCours } : { type: 'bilan', colonne: enCours })
  }

  const message = mot && (
    <div className="carte-message">
      <p>{mot.texte}</p>
      {mot.efface && <button type="button" className="bouton-texte" onClick={() => remettre(mot.efface!)}>Annuler</button>}
    </div>
  )
  const commun = { aujourdhui, message, erreurEcriture: echec, onStop: () => onStop(brouillon()), onFermer: () => ouvrir(null) }

  const fenetreDUnTest = (f: Extract<Fenetre, { type: 'test' }>, ligne: LigneTest) => {
    const { test, cases, raison } = ligne
    const { etat: etatCase, resultat } = cases[f.colonne]
    const avant = resultatPrecedent(ligne, f.colonne)
    const cle = `${test.id}-${f.colonne}`
    const rang = lignes.indexOf(ligne)
    const vers = (i: number) => (lignes[i] ? () => ouvrir({ type: 'test', testId: lignes[i].test.id, colonne: f.colonne }) : undefined)
    const moment = colonnes[f.colonne].moment
    const vue: VueTest = resultat && !f.correction ? { nom: 'resultat', resultat, ...(avant ? { avant } : {}) }
      : resultat || etatCase === 'a_faire' ? {
        nom: 'saisie', correction: resultat !== undefined, ...(avant ? { avant } : {}),
        saisie: saisies[cle] ?? { texte: resultat ? enTexte(resultat.valeur) : '', ...((resultat ?? avant)?.note ? { bloc: (resultat ?? avant)!.note! } : {}) },
      } : {
        nom: 'lecture',
        phrase: etatCase === 'pas_encore' ? `Pas encore pour toi : ${raison}. Il s’ouvrira tout seul quand ton profil le dira.`
          : moment === 'a_venir' ? 'À refaire au prochain bilan, dans les mêmes conditions.'
            : moment === 'en_cours' ? 'Ce test n’est pas au programme de ce bilan.' : 'Ce test n’a pas été fait pour ce bilan.',
      }
    return (
      <FenetreTest
        {...commun} cle={`${cle}-${vue.nom}`} titre={test.nom} fiche={protocoleParId(test.ficheId)!} test={test} vue={vue}
        historique={historique(donnees.resultats, test.id)}
        position={{ rang: rang + 1, total: lignes.length, precedent: vers(rang - 1), suivant: vers(rang + 1) }}
        onSaisir={(s) => saisir(cle, s)}
        onEnregistrer={(valeur) => void noter(test, cle, valeur, vue.nom === 'saisie' ? vue.saisie.bloc?.trim() : undefined, resultat, () => {
          // Le tableau n'est pas encore relu : le test qu'on vient de noter compte comme vu.
          if (resultat) setFenetre({ type: 'test', testId: test.id, colonne: f.colonne })
          else continuer(new Set([...passes, test.id]))
        })}
        onPasser={() => {
          const vus = new Set([...passes, test.id])
          setPasses(vus)
          continuer(vus)
          setMot({ texte: `${test.nom} : passé, il reste à faire.` })
        }}
        onCorriger={() => { ouvrir({ ...f, correction: true }) }}
        onEffacer={() => void effacer(test, resultat!, cle, { type: 'test', testId: test.id, colonne: f.colonne })}
      />
    )
  }

  const fenetreHorsBilan = (f: Extract<Fenetre, { type: 'hors_bilan' }>, fiche: Protocole) => {
    const test = testRepere(fiche.id)
    const cle = `hors-${fiche.id}`
    const passe = historique(donnees.resultats, fiche.id)
    const dernier = passe.at(-1)
    const manques = manquesPrerequis(fiche.prerequis, verif)
    const correction = f.correction && dernier
    const avant = passe.at(correction || !f.saisie ? -2 : -1)
    const vue: VueTest = !test ? { nom: 'lecture', phrase: 'Ce test se fait pour toi : l’app ne garde pas de résultat.' }
      : manques.length > 0 ? { nom: 'lecture', phrase: `Pas encore pour toi : il faut ${manques.join(', ')}.` }
        : dernier && !f.saisie && !f.correction ? { nom: 'resultat', resultat: dernier, ...(avant ? { avant } : {}) }
          : { nom: 'saisie', correction: Boolean(correction), saisie: saisies[cle] ?? { texte: correction ? enTexte(dernier!.valeur) : '' }, ...(avant ? { avant } : {}) }
    const relire: Fenetre = { type: 'hors_bilan', ficheId: fiche.id }
    return (
      <FenetreTest
        {...commun} cle={`${cle}-${vue.nom}`} titre={test?.nom ?? nomDuTest(fiche)} fiche={fiche} {...(test ? { test } : {})} vue={vue} historique={passe}
        onSaisir={(s) => saisir(cle, s)}
        onEnregistrer={(valeur) => void noter(test!, cle, valeur, undefined, correction ? dernier : undefined, () => setFenetre(relire))}
        onCorriger={() => ouvrir({ ...relire, correction: true })}
        {...(vue.nom === 'resultat' ? { onRefaire: () => ouvrir({ ...relire, saisie: true }) } : {})}
        onEffacer={() => void effacer(test!, dernier!, cle, relire)}
      />
    )
  }

  const contenuFenetre = () => {
    if (!fenetre) return null
    if (fenetre.type === 'legende') return <LegendeTests onFermer={() => ouvrir(null)} />
    if (fenetre.type === 'bilan') {
      return (
        <FenetreBilan
          tableau={tableau} colonne={fenetre.colonne} {...(mot ? { message: mot.texte } : {})} maximalRecent={maximalRecent}
          onTest={(testId) => ouvrir({ type: 'test', testId, colonne: fenetre.colonne })}
          {...(terminer && fenetre.colonne === enCours ? { onTerminer: terminer } : {})}
          onFermer={() => ouvrir(null)}
        />
      )
    }
    if (fenetre.type === 'hors_bilan') return fenetreHorsBilan(fenetre, protocoleParId(fenetre.ficheId)!)
    const ligne = lignes.find((l) => l.test.id === fenetre.testId)
    return ligne ? fenetreDUnTest(fenetre, ligne) : null
  }

  const sousTitre = enCours !== -1 ? `Bilan en cours · ${nbFaits} fait${nbFaits > 1 ? 's' : ''} sur ${proposes.length}`
    : colonnes.at(-1)?.moment === 'a_venir' ? `Prochain bilan à partir du ${dateCourte(colonnes.at(-1)!.du)}` : 'Tes bilans sont faits'

  return (
    <main className="ecran mes-tests">
      <div className="tests-entete">
        <EnTetePage origine="Plan" onRetour={onQuitter} titre="Mes tests" />
        {colonnes.length > 0 && <button type="button" className="bouton-discret" aria-haspopup="dialog" onClick={() => ouvrir({ type: 'legende' })}>Légende</button>}
        {colonnes.length > 0 && <p className="texte-2" role="status">{sousTitre}</p>}
      </div>
      <div className="tests-corps">
        {colonnes.length === 0 ? (
          <div className="pile">
            <p>Tes tests se font au début et à la fin d’un cycle, pour voir tes progrès. Prépare d’abord ton cycle dans le Plan.</p>
            <button type="button" className="bouton principal centre" onClick={onQuitter}><strong>Aller au Plan</strong></button>
          </div>
        ) : (
          <div className="tests-principal">
            <TableauTests
              tableau={tableau} aujourdhui={aujourdhui} prochain={prochain?.test.id}
              {...(fenetre?.type === 'test' ? { ouverte: fenetre } : {})}
              onCase={(testId, colonne) => ouvrir({ type: 'test', testId, colonne })}
              onColonne={(colonne) => ouvrir({ type: 'bilan', colonne })}
            />
            {(prochain || terminer) && (
              <div className="tests-actions">
                {prochain ? (
                  <button type="button" className="bouton principal centre" onClick={() => ouvrir({ type: 'test', testId: prochain.test.id, colonne: enCours })}>
                    <strong>{nbFaits > 0 ? 'Continuer' : 'Commencer'} : {(prochain.test.court ?? prochain.test.nom).toLocaleLowerCase('fr')}</strong>
                  </button>
                ) : (
                  <button type="button" className="bouton principal centre" onClick={() => ouvrir({ type: 'bilan', colonne: enCours })}><strong>Terminer mon bilan</strong></button>
                )}
                {prochain && terminer && <button type="button" className="bouton-texte" onClick={() => ouvrir({ type: 'bilan', colonne: enCours })}>Terminer mon bilan</button>}
              </div>
            )}
          </div>
        )}
        {horsBilan.length > 0 && (
          <section className="pile tests-hors-bilan">
            <h2 className="sous-titre">Tests hors bilan</h2>
            <ul className="lignes">
              {horsBilan.map((fiche) => {
                const dernier = historique(donnees.resultats, fiche.id).at(-1)
                return (
                  <li key={fiche.id}>
                    <button type="button" className="ligne-bouton" onClick={() => ouvrir({ type: 'hors_bilan', ficheId: fiche.id })}>
                      <PastilleSeance qualite={fiche.qualite} statut={dernier ? 'faite' : 'a_venir'} />
                      <span className="ligne-texte">
                        <strong>{nomDuTest(fiche)}</strong>
                        <small>{dernier ? `${avecUnite(dernier.valeur, testRepere(fiche.id)!)}, le ${dateCourte(dernier.date)}` : `${fiche.dureeMin} min`}</small>
                      </span>
                      <Icone nom="suivant" taille={20} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
      {contenuFenetre()}
    </main>
  )
}
