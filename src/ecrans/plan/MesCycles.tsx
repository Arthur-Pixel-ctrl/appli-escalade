import { useEffect, useId, useRef, useState } from 'react'
import { Feuille } from '../../composants/Feuille.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { Icone } from '../../composants/Icone.tsx'
import type { Cycle, DateISO } from '../../donnees/modele.ts'
import { COURT_PHILOSOPHIE } from '../philosophieChoix.ts'
import { philosophieEffective } from '../../donnees/modele.ts'
import {
  confirmationSuppression, groupesDeCycles, type GroupeCycles, montreMesCyclesEnTete, phraseDatesCycle, phraseNombreDeCycles, nombreDeCycles,
} from './MesCycles.outils.ts'
import { phraseAutreCycle } from './Plan.outils.ts'
import '../../styles/mes-cycles.css'

// Fenêtre O-14 « Mes cycles » (M-3) : atteindre chaque cycle et supprimer ceux dont on ne veut plus (H37).
// Même forme que les autres fenêtres du plan : feuille avec sa croix (RU-10).
// Aucune action en résine ici : « Ouvrir » et la croix rouge de suppression sont des boutons en ligne.
export function MesCycles({ cycles, aujourdhui, montreId, onOuvrir, onSupprimer, onFermer }: {
  cycles: Cycle[]
  aujourdhui: DateISO
  montreId?: string // le cycle que le Plan montre
  onOuvrir: (cycleId: string) => void
  onSupprimer: (cycleId: string) => Promise<void>
  onFermer: () => void
}) {
  const repere = useRef<HTMLParagraphElement>(null)
  const idBase = useId()
  const [aSupprimer, setASupprimer] = useState<Cycle | null>(null)
  const [echec, setEchec] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [retourFocus, setRetourFocus] = useState(0)

  // Après une suppression : la confirmation se ferme (effet de l'enfant), puis le focus va en tête (effet du parent).
  useEffect(() => { if (retourFocus > 0) repere.current?.focus({ preventScroll: true }) }, [retourFocus])

  const groupes = groupesDeCycles(cycles, aujourdhui, montreId)
  const question = aSupprimer && confirmationSuppression(aSupprimer, aujourdhui)

  const supprimer = async () => {
    if (!aSupprimer || enCours) return
    setEnCours(true)
    setEchec(false)
    try {
      await onSupprimer(aSupprimer.id)
      setASupprimer(null)
      // La ligne supprimée emporte son bouton : le focus revient en tête de la fenêtre.
      setRetourFocus((n) => n + 1)
    } catch {
      setASupprimer(null)
      setEchec(true)
    }
    setEnCours(false)
  }

  return (
    <>
      <Feuille cote titre="Mes cycles" onFermer={onFermer}>
        <div className="mes-cycles pile-large">
          <p className="mention" ref={repere} tabIndex={-1}>{phraseNombreDeCycles(nombreDeCycles(cycles))}</p>
          {echec && <p className="message-erreur" role="alert">Le cycle n’a pas pu être supprimé. Réessaie.</p>}

          <ListeDesCycles groupes={groupes} idBase={idBase} onOuvrir={onOuvrir} onSupprimer={setASupprimer} />
        </div>
      </Feuille>
      <Confirmation
        ouverte={aSupprimer !== null}
        titre={question?.titre ?? ''}
        texte={question?.texte ?? ''}
        libelleAction="Supprimer"
        libelleRester="Garder"
        danger
        onAction={() => void supprimer()}
        onRester={() => setASupprimer(null)}
      />
    </>
  )
}

// La ligne « autre cycle » de l'en-tête commun du Plan (§ 7.3) : « Tu prépares aussi « B » (brouillon) · Ouvrir »,
// suivie de « · Mes cycles » dès qu'il y a au moins trois cycles (sinon l'autre cycle est déjà là).
export function LigneAutreCycle({ autre, aujourdhui, nombreDeCycles: n, onOuvrir, onMesCycles }: {
  autre: Cycle
  aujourdhui: DateISO
  nombreDeCycles: number
  onOuvrir: () => void
  onMesCycles: () => void
}) {
  return (
    <div className="plan-autre-cycle">
      <p className="mention">{phraseAutreCycle(autre, aujourdhui)}</p>
      <button type="button" className="bouton-texte" onClick={onOuvrir}>Ouvrir</button>
      {montreMesCyclesEnTete(n) && (
        <>
          <span aria-hidden="true">·</span>
          <button type="button" id="plan-mes-cycles-entete" className="bouton-texte" onClick={onMesCycles}>Mes cycles</button>
        </>
      )}
    </div>
  )
}

// Les groupes et leurs lignes. Sans état : le test appelle cette fonction et lit l'arbre qu'elle rend.
export function ListeDesCycles({ groupes, idBase, onOuvrir, onSupprimer }: {
  groupes: GroupeCycles[]
  idBase: string
  onOuvrir: (cycleId: string) => void
  onSupprimer: (cycle: Cycle) => void
}) {
  return (
    <>
      {groupes.map((g) => (
        <section key={g.cle} className="mes-cycles-groupe" aria-labelledby={`${idBase}-${g.cle}`}>
          <h3 id={`${idBase}-${g.cle}`} className="mention">{g.titre}</h3>
          <ul className="mes-cycles-liste">
            {g.lignes.map(({ cycle, affiche }) => (
              <li key={cycle.id} className="mes-cycles-ligne">
                <div className="mes-cycles-info">
                  <p className="libelle">
                    {cycle.nom}
                    {affiche && <> <span className="etiquette contour">Affiché</span></>}
                  </p>
                  <p className="mention">{phraseDatesCycle(cycle)} · {COURT_PHILOSOPHIE[philosophieEffective(cycle)]}</p>
                </div>
                <div className="mes-cycles-actions">
                  <button type="button" className="bouton-texte" aria-label={`Ouvrir « ${cycle.nom} »`} onClick={() => onOuvrir(cycle.id)}>Ouvrir</button>
                  <button type="button" className="croix-supprimer" aria-label={`Supprimer « ${cycle.nom} »`} onClick={() => onSupprimer(cycle)}>
                    <Icone nom="fermer" taille={24} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
