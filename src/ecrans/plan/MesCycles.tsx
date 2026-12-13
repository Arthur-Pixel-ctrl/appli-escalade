import { useEffect, useId, useRef, useState } from 'react'
import { Confirmation } from '../../composants/Confirmation.tsx'
import type { Cycle, DateISO } from '../../donnees/modele.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { COURT_PHILOSOPHIE } from '../philosophieChoix.ts'
import { philosophieEffective } from '../../donnees/modele.ts'
import { groupesDeCycles, type GroupeCycles, montreMesCyclesEnTete, phraseDatesCycle, phraseNombreDeCycles, nombreDeCycles } from './MesCycles.outils.ts'
import { phraseAutreCycle } from './Plan.outils.ts'
import '../../styles/mes-cycles.css'

// Fenêtre O-14 « Mes cycles » (M-3) : atteindre chaque cycle et supprimer un brouillon dont on ne veut plus.
// Même forme que « Nouveau cycle » : plein écran sous 600 px, centrée de 560 px au-dessus (RU-10).
// Aucune action en résine ici : « Ouvrir » et « Supprimer » sont des boutons en ligne.
export function MesCycles({ cycles, aujourdhui, montreId, onOuvrir, onSupprimer, onFermer }: {
  cycles: Cycle[]
  aujourdhui: DateISO
  montreId?: string // le cycle que le Plan montre
  onOuvrir: (cycleId: string) => void
  onSupprimer: (cycleId: string) => Promise<void>
  onFermer: () => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const idTitre = useId()
  const [aSupprimer, setASupprimer] = useState<Cycle | null>(null)
  const [echec, setEchec] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [focusTitre, setFocusTitre] = useState(0)

  // Le retour du système fait comme « Fermer » (RU-09) ; une confirmation ouverte a sa propre entrée, au-dessus.
  useRetourSysteme(() => { onFermer(); return false })

  // Ouverture à l'affichage, focus sur le titre (RU-14) ; il revient à l'élément d'origine à la fermeture.
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    titre.current?.focus({ preventScroll: true })
    return () => { retour?.focus() }
  }, [])

  // Après une suppression : la confirmation se ferme (effet de l'enfant), puis le focus va au titre (effet du parent).
  useEffect(() => { if (focusTitre > 0) titre.current?.focus({ preventScroll: true }) }, [focusTitre])

  const groupes = groupesDeCycles(cycles, aujourdhui, montreId)

  const supprimer = async () => {
    if (!aSupprimer || enCours) return
    setEnCours(true)
    setEchec(false)
    try {
      await onSupprimer(aSupprimer.id)
      setASupprimer(null)
      // La ligne supprimée emporte son bouton : le focus revient au titre de la fenêtre (après la fermeture de la confirmation).
      setFocusTitre((n) => n + 1)
    } catch {
      setASupprimer(null)
      setEchec(true)
    }
    setEnCours(false)
  }

  return (
    <>
      <dialog
        ref={dialogue}
        className="confirmation fenetre-large plein-ecran-etroit mes-cycles"
        aria-labelledby={idTitre}
        onCancel={(e) => { e.preventDefault(); onFermer() }}
      >
        <div className="fiche pile-large">
          <div className="mes-cycles-tete">
            <button type="button" className="bouton-discret" onClick={onFermer}>Fermer</button>
            <p className="mention">{phraseNombreDeCycles(nombreDeCycles(cycles))}</p>
          </div>
          <h2 id={idTitre} ref={titre} tabIndex={-1} className="titre moyen">Mes cycles</h2>
          {echec && <p className="message-erreur" role="alert">Le brouillon n’a pas pu être supprimé. Réessaie.</p>}

          <ListeDesCycles groupes={groupes} idBase={idTitre} onOuvrir={onOuvrir} onSupprimer={setASupprimer} />
        </div>
      </dialog>
      <Confirmation
        ouverte={aSupprimer !== null}
        titre="Supprimer ce brouillon ?"
        texte={`« ${aSupprimer?.nom ?? ''} » et ses séances prévues disparaîtront. Les séances que tu as déjà faites restent dans ton historique.`}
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
                  {cycle.etat === 'brouillon' && (
                    <button type="button" className="bouton-texte texte-danger" aria-label={`Supprimer « ${cycle.nom} »`} onClick={() => onSupprimer(cycle)}>Supprimer</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
