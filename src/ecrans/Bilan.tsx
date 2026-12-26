import { useEffect, useMemo, useState } from 'react'
import { EnTetePage } from '../composants/EnTetePage.tsx'
import { jourLocal, type Brouillon } from '../donnees/base.ts'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { Marqueur } from '../donnees/bibliotheque/types.ts'
import type { Cycle, ResultatTest, SeanceRealisee } from '../donnees/modele.ts'
import { finCycle } from '../donnees/plan.ts'
import type { Profil } from '../donnees/profil.ts'
import { ecrire, lireTous, surDonneesChangees, surEcriture } from '../donnees/stockage.ts'
import {
  comparer, etatDuBilan, profilApresTractions, FENETRE_REPRISE_JOURS, fenetreDuBilan, formaterValeur, NOM_BILAN, resultatDansFenetre, resultatsDeDepart,
  totalGrille, type EtapeBilan, type TestRepere, type TypeBilan,
} from './Bilan.outils.ts'
import '../styles/bilan.css'

// Le bilan de départ (ou de fin) d'un cycle (H14) : une liste de tests dans l'ordre de passage.
// Chaque résultat est enregistré dès qu'on le valide : on peut s'arrêter et finir un autre jour.
// « Terminer mon bilan » mène aux trois questions, comme une séance : le bilan compte alors comme une séance dure
// renseignée hors plan (H5), et la règle des 48 h voit ses tests maximaux.

// La grille technique se note point par point : son total n'est pas tapé à la main.
const GRILLE = 'test-grille-technique'

const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
const dateCourte = (jour: string) => jourMois.format(new Date(`${jour}T12:00:00`))

/** Les résultats enregistrés, relus après chaque écriture (y compris celles venues du serveur). */
function useResultats(): { resultats: ResultatTest[]; realisees: SeanceRealisee[] } | undefined {
  const [donnees, setDonnees] = useState<{ resultats: ResultatTest[]; realisees: SeanceRealisee[] }>()
  useEffect(() => {
    let actif = true
    const relire = () => void Promise.all([lireTous<ResultatTest>('resultatsTests'), lireTous<SeanceRealisee>('seancesRealisees')])
      .then(([resultats, realisees]) => { if (actif) setDonnees({ resultats, realisees }) }).catch(() => {})
    relire()
    const arrets = [surEcriture(relire), surDonneesChangees(relire)]
    return () => { actif = false; arrets.forEach((a) => a()) }
  }, [])
  return donnees
}

/** Lit un nombre tapé à la française (« 7,5 ») ; null si ce n'est pas un nombre positif. */
function lireNombre(texte: string, decimales: boolean): number | null {
  const n = Number(texte.trim().replace(',', '.'))
  if (texte.trim() === '' || !Number.isFinite(n) || n < 0) return null
  return decimales ? Math.round(n * 10) / 10 : Math.round(n)
}

/** Un chronomètre qui monte : on l'arrête quand on lâche, et les secondes vont dans le champ. */
function Chronometre({ onArret }: { onArret: (secondes: number) => void }) {
  const [debutMs, setDebutMs] = useState<number | null>(null)
  const [ecoule, setEcoule] = useState(0)
  useEffect(() => {
    if (debutMs === null) return
    const minuterie = window.setInterval(() => setEcoule(Math.floor((Date.now() - debutMs) / 1000)), 250)
    return () => window.clearInterval(minuterie)
  }, [debutMs])
  if (debutMs === null) {
    return <button type="button" className="bouton centre" onClick={() => { setEcoule(0); setDebutMs(Date.now()) }}><strong>Lancer le chronomètre</strong></button>
  }
  return (
    <div className="pile bilan-chrono">
      <p className="bilan-chrono-nombre" role="timer" aria-live="off">{Math.floor(ecoule / 60)}:{String(ecoule % 60).padStart(2, '0')}</p>
      <button type="button" className="bouton centre" onClick={() => { const s = Math.floor((Date.now() - debutMs) / 1000); setDebutMs(null); onArret(s) }}>
        <strong>Arrêter</strong>
      </button>
    </div>
  )
}

/**
 * La grille technique (H12) : les 10 points de la fiche, chacun noté de 1 (souvent raté) à 5 (automatique).
 * Le total sur 50 remplit le résultat ; seul le total est enregistré, comme pour les autres tests.
 */
function GrilleTechnique({ points, onTotal }: { points: string[]; onTotal: (total: number | null) => void }) {
  const [notes, setNotes] = useState<(number | undefined)[]>([])
  const noter = (i: number, note: number) => {
    const suite = [...notes]
    suite[i] = note
    setNotes(suite)
    onTotal(totalGrille(suite, points.length))
  }
  const notees = notes.filter((n) => n !== undefined).length
  const total = totalGrille(notes, points.length)
  return (
    <div className="pile bilan-grille">
      <p className="texte-3">1 = souvent raté · 3 = ça dépend des jours · 5 = automatique</p>
      <ol className="bilan-grille-points">
        {points.map((point, i) => (
          <li key={point}>
            <fieldset className="question">
              <legend>{point}</legend>
              <div className="choix cinq">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" className="chiffres" aria-pressed={notes[i] === n} onClick={() => noter(i, n)}>{n}</button>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <p className="donnee" aria-live="polite">
        {total !== null ? <>Total : <b>{total}</b> sur {points.length * 5}</> : `${notees} sur ${points.length} points notés`}
      </p>
    </div>
  )
}

export function Bilan({ profil, cycle, type, onQuitter, onStop, onTerminer, onProfil }: {
  profil: Profil
  onProfil?: (p: Profil) => Promise<void> // le test des tractions met à jour le prérequis du profil (UX-01)
  cycle: Cycle
  type: TypeBilan
  onQuitter: () => void
  onStop: (brouillon: Brouillon) => void // « Stop, ça fait mal » : trois questions, douleur déjà cochée
  onTerminer: (brouillon: Brouillon) => void
}) {
  const donnees = useResultats()
  const [ouvertA] = useState(() => Date.now())
  const aujourdhui = jourLocal()
  // Les tests passés pendant cette visite (« Je n'ai pas fait ce test ») : on passe au suivant.
  const [passees, setPassees] = useState<Set<string>>(new Set())
  const [choisie, setChoisie] = useState<string | null>(null)
  const [saisies, setSaisies] = useState<Record<string, string>>({})
  const [erreurs, setErreurs] = useState<Record<string, string>>({})
  const [echec, setEchec] = useState(false)

  const etat = useMemo(
    () => (donnees ? etatDuBilan(profil, cycle, type, donnees.resultats, donnees.realisees) : null),
    [donnees, profil, cycle, type],
  )
  const fenetre = fenetreDuBilan(cycle, type)
  const departs = useMemo(() => (donnees && type === 'fin' ? resultatsDeDepart(cycle, donnees.resultats) : []), [donnees, cycle, type])
  if (!donnees || !etat) return <main className="ecran bilan" aria-busy="true" />

  const etapeFaite = (e: EtapeBilan) => e.mesures.every((m) => etat.faites.has(m.id))
  // Le test ouvert : celui qu'on a choisi, sinon le premier ni fait ni passé.
  const enCours = etat.etapes.find((e) => e.ficheId === choisie && !etapeFaite(e))
    ?? etat.etapes.find((e) => !etapeFaite(e) && !passees.has(e.ficheId))
  const nbFaites = etat.etapes.filter(etapeFaite).length
  const valeur = (m: TestRepere) => resultatDansFenetre(donnees.resultats, m.id, fenetre)
  const depart = (m: TestRepere) => departs.find((r) => r.testId === m.id)

  const enregistrer = async (e: EtapeBilan) => {
    const nouvelles: Record<string, string> = {}
    const aEcrire: ResultatTest[] = []
    for (const m of e.mesures) {
      const n = lireNombre(saisies[m.id] ?? '', m.decimales === true)
      if (n === null) { nouvelles[m.id] = m.id === GRILLE ? 'Note chacun des 10 points pour avoir ton total.' : `Écris un nombre, en ${m.unite}.`; continue }
      const note = saisies[`${m.id}:note`]?.trim()
      const maintenant = new Date().toISOString()
      aEcrire.push({ id: crypto.randomUUID(), versionFormat: 1, creeLe: maintenant, modifieLe: maintenant, testId: m.id, date: aujourdhui, valeur: n, ...(note ? { note } : {}) })
    }
    setErreurs(nouvelles)
    if (Object.keys(nouvelles).length > 0) return
    try {
      for (const r of aEcrire) await ecrire('resultatsTests', r)
      // Le nombre de tractions mesuré devient celui du profil : il débloque (ou non) les exercices qui l'exigent.
      const suite = profilApresTractions(profil, aEcrire)
      if (suite && onProfil) await onProfil(suite).catch(() => {})
      setEchec(false)
      setChoisie(null)
    } catch {
      setEchec(true)
    }
  }

  // La séance renseignée hors plan qui clôt le bilan : ses étapes, et les marqueurs des tests faits (48 h, quotas).
  const brouillon = (): Brouillon => {
    const etapes = etat.etapes.map((e) => ({
      titre: e.titre, refId: e.ficheId,
      statut: etapeFaite(e) ? 'faite' as const : passees.has(e.ficheId) ? 'passee' as const : 'a_faire' as const,
    }))
    const marqueurs = [...new Set(etat.etapes.filter(etapeFaite).flatMap((e) => protocoleParId(e.ficheId)?.marqueurs ?? []))] as Marqueur[]
    return {
      mode: 'libre', nom: NOM_BILAN[type], durete: 'dure',
      dureeMin: Math.min(180, Math.max(10, Math.round((Date.now() - ouvertA) / 60000))),
      etapes, objectifs: [], blocs: [], marqueurs,
      ...(profil.salleHabituelleId ? { salleId: profil.salleHabituelleId } : {}),
    }
  }
  const maximalFait = etat.etapes.some((e) => etapeFaite(e) && protocoleParId(e.ficheId)?.marqueurs.includes('maximale'))

  // Au bilan de fin : combien de tests progressent depuis le départ (un résultat stable n'est pas un échec, H13).
  const comparaisons = type === 'fin'
    ? etat.etapes.flatMap((e) => e.mesures).flatMap((m) => {
      const d = depart(m); const f = valeur(m)
      return d && f ? [comparer(m, d.valeur, f.valeur)] : []
    })
    : []

  const mention = type === 'depart'
    ? `Avant le cycle « ${cycle.nom} » · début ${dateCourte(cycle.debut)}`
    : `Cycle « ${cycle.nom} » · ${dateCourte(cycle.debut)} → ${dateCourte(finCycle(cycle))}`

  return (
    <main className="ecran bilan">
      {/* Grand écran : l'en-tête, l'avancée et « Terminer mon bilan » à gauche, les tests à droite (bilan.css). */}
      <div className="bilan-tete">
        <EnTetePage origine="Plan" onRetour={onQuitter} mention={mention} titre={NOM_BILAN[type]} />
        <div className="pile">
          <p className="texte-2">
            {type === 'depart' ? 'Les mêmes tests à la fin du cycle te montreront tes progrès.' : 'Tes résultats de départ, puis ceux d’aujourd’hui.'}
          </p>
          <p className="donnee">{nbFaites} {nbFaites > 1 ? 'tests faits' : 'test fait'} sur {etat.etapes.length}</p>
          <div className="bilan-jauge" aria-hidden="true"><span style={{ width: `${etat.etapes.length ? (100 * nbFaites) / etat.etapes.length : 0}%` }} /></div>
          <p className="annotation">Chaque résultat est gardé : tu peux finir un autre jour.</p>
        </div>

        {comparaisons.length > 0 && (
          <article className="fiche">
            <p className="bilan-chiffre">{comparaisons.filter((c) => c.progres).length} sur {comparaisons.length}</p>
            <p>{comparaisons.filter((c) => c.progres).length > 1 ? 'tests en progrès' : 'test en progrès'} depuis le bilan de départ</p>
          </article>
        )}
      </div>

      <ol className="bilan-liste">
        {etat.etapes.map((e, i) => {
          const fiche = protocoleParId(e.ficheId)
          const titre = `${i + 1} · ${e.titre}`
          if (etapeFaite(e)) {
            return (
              <li key={e.ficheId} className="fiche bilan-fait">
                <div className="fiche-tete"><span className="etiquette">{titre}</span><span className="bilan-coche">Fait</span></div>
                {e.mesures.map((m) => {
                  const f = valeur(m)!
                  const d = depart(m)
                  const c = d ? comparer(m, d.valeur, f.valeur) : null
                  return (
                    <p key={m.id} className="donnee">
                      {m.nom}{(f.note ?? d?.note) ? ` (${f.note ?? d?.note})` : ''} : {c ? <>{c.texte} <b className={c.progres ? 'bilan-progres' : undefined}>{c.ecart}</b></> : `${formaterValeur(f.valeur)} ${m.unite}`}
                    </p>
                  )
                })}
              </li>
            )
          }
          if (e !== enCours) {
            return (
              <li key={e.ficheId} className="fiche">
                <div className="fiche-tete">
                  <span className="etiquette">{titre}</span>
                  {fiche && <span className="donnee">{fiche.dureeMin} min</span>}
                </div>
                {passees.has(e.ficheId) && <p className="texte-3">Pas fait cette fois.</p>}
                <button className="bouton-discret" onClick={() => { setChoisie(e.ficheId); setErreurs({}) }}>Faire ce test maintenant</button>
              </li>
            )
          }
          const unSeulTest = e.mesures.every((m) => m.ficheId === e.ficheId)
          return (
            <li key={e.ficheId} className="fiche bilan-ouvert">
              <div className="fiche-tete">
                <span className="etiquette">{titre}</span>
                {fiche && <span className="donnee">{fiche.dureeMin} min</span>}
              </div>
              <h2 className="bilan-nom">{e.titre}</h2>
              {/* Une étape faite de plusieurs fiches (la mobilité) montre la consigne de chacune au-dessus de son champ. */}
              {fiche && unSeulTest && <p>{fiche.consigne}</p>}
              {/* Une fiche en liste montre ses repères (traçage, côtés…) ; la grille technique, ses 10 points à noter. */}
              {fiche && unSeulTest && fiche.forme === 'liste' && e.ficheId !== GRILLE && (
                <ol className="bilan-etapes">{fiche.elements.map((el) => <li key={el}>{el}</li>)}</ol>
              )}
              {e.mesures.map((m) => {
                const d = depart(m)
                if (m.id === GRILLE && fiche?.forme === 'liste') {
                  return (
                    <div key={m.id} className="pile">
                      {d && <p className="texte-3">Au départ : {formaterValeur(d.valeur)} {m.unite}</p>}
                      <GrilleTechnique
                        points={fiche.elements}
                        onTotal={(t) => setSaisies((avant) => ({ ...avant, [m.id]: t === null ? '' : String(t) }))}
                      />
                      {erreurs[m.id] && <p className="message-erreur">{erreurs[m.id]}</p>}
                    </div>
                  )
                }
                const ficheMesure = protocoleParId(m.ficheId)
                return (
                  <div key={m.id} className="pile">
                    {!unSeulTest && <p>{ficheMesure?.consigne}</p>}
                    {!unSeulTest && ficheMesure?.forme === 'liste' && (
                      <ol className="bilan-etapes">{ficheMesure.elements.map((el) => <li key={el}>{el}</li>)}</ol>
                    )}
                    {m.ficheId === 'test-blocs-reperes' && (
                      <label className="champ">Quel bloc ? <span className="texte-3">(couleur, secteur, ou planche et cotation)</span>
                        <input
                          type="text" autoComplete="off"
                          value={saisies[`${m.id}:note`] ?? d?.note ?? ''}
                          onChange={(ev) => setSaisies({ ...saisies, [`${m.id}:note`]: ev.target.value })}
                        />
                      </label>
                    )}
                    <label className={erreurs[m.id] ? 'champ erreur' : 'champ'}>
                      {m.ficheId === 'test-blocs-reperes' ? `${m.nom} : mouvements réussis d’affilée` : m.nom}
                      {d && <span className="texte-3">Au départ : {formaterValeur(d.valeur)} {m.unite}</span>}
                      <span className="bilan-saisie">
                        <input
                          type="text" inputMode={m.decimales ? 'decimal' : 'numeric'} autoComplete="off"
                          value={saisies[m.id] ?? ''}
                          aria-invalid={erreurs[m.id] ? true : undefined}
                          onChange={(ev) => setSaisies({ ...saisies, [m.id]: ev.target.value })}
                        />
                        <span className="texte-2">{m.unite}</span>
                      </span>
                      {erreurs[m.id] && <span className="message-erreur">{erreurs[m.id]}</span>}
                    </label>
                    {m.chrono && <Chronometre onArret={(s) => setSaisies((avant) => ({ ...avant, [m.id]: String(s) }))} />}
                  </div>
                )
              })}
              {echec && <p className="message-erreur" role="alert">Le résultat n’a pas pu être enregistré. Réessaie.</p>}
              <button className="bouton-second" onClick={() => void enregistrer(e)}>Enregistrer ce résultat</button>
              <button className="bouton-discret" onClick={() => { setPassees(new Set([...passees, e.ficheId])); setChoisie(null); setErreurs({}) }}>
                Je n’ai pas fait ce test
              </button>
            </li>
          )
        })}
      </ol>

      <div className="bilan-pied">
        {etat.nonProposees.map((n) => (
          <p key={n.titre} className="texte-3">Pas proposé : {n.titre.toLowerCase()}, parce que {n.raison}.</p>
        ))}
        {type === 'depart' && <p className="texte-3">Tu as déjà des résultats de moins de {FENETRE_REPRISE_JOURS} jours ? Ils comptent : seuls les tests qui manquent restent à faire.</p>}

        <div className="pile bas">
          {maximalFait && <p className="annotation">Un test d’effort maximal est fait : garde 48 h avant ta prochaine séance dure.</p>}
          <button className="bouton principal centre" onClick={() => onTerminer(brouillon())}><strong>Terminer mon bilan</strong></button>
        </div>
      </div>
      {/* Seulement pendant un test : un bilan relu ou fini n'a rien à arrêter. */}
      {enCours && <button className="bouton-second stop-discret" onClick={() => onStop(brouillon())}>Stop, ça fait mal</button>}
    </main>
  )
}
