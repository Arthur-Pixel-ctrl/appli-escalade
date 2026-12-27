import { useState, type KeyboardEvent } from 'react'
import { FAMILLES, classeSeance, familleDe, type FamilleSeance } from '../../composants/couleursSeance.ts'
import { Icone } from '../../composants/Icone.tsx'
import type { Prise } from '../../composants/useGlisser.ts'
import type { EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import { jourEnLettres } from '../plan/frise.outils.ts'
import { COLONNES, colonneDe, dessinDe, nomDeLigne, situationDe, type CaseExercice } from './carte.outils.ts'

/** La case d'un exercice, seule : dans la carte, les listes et la légende. Décorative, le mot est écrit à côté. */
export function PastilleExercice({ c }: { c: CaseExercice }) {
  return <span className={`pastille-seance case-${dessinDe(c)} ${classeSeance(c.entree.qualite)}${c.prevuLe !== undefined ? ' case-prevue' : ''}`} aria-hidden="true" />
}

// La carte des exercices : la même grammaire que la frise du plan. Une ligne par type, une colonne par durée, une case par
// exercice. Elle ne modifie rien : toucher une case, un type ou une durée prévient l'écran.
export function CarteExercices({ cases, visible, exerciceOuvert, familleOuverte, colonneOuverte, prise, onExercice, onFamille, onColonne }: {
  cases: CaseExercice[] // dans l'ordre de la carte (`exercicesDeLaCarte`)
  /** Les cases hors du filtre ou de la fenêtre ouverte s'estompent, sans disparaître : la carte ne bouge pas. */
  visible: (c: CaseExercice) => boolean
  exerciceOuvert?: string
  familleOuverte?: FamilleSeance
  colonneOuverte?: number
  /** À côté d'une séance ouverte (H41) : une case s'y glisse à la souris. Absent : la carte ouvre seulement. */
  prise?: (entree: EntreeBibliotheque) => Prise
  onExercice: (id: string) => void
  onFamille: (famille: FamilleSeance) => void
  onColonne: (colonne: number) => void
}) {
  // Une seule case reçoit la tabulation ; les flèches vont de l'une à l'autre (sinon, 80 arrêts au clavier).
  const [clavier, setClavier] = useState<string | undefined>(undefined)
  const auClavier = cases.find((c) => c.entree.id === clavier)?.entree.id ?? cases[0]?.entree.id

  const fleches = (e: KeyboardEvent<HTMLElement>) => {
    const id = (e.target as HTMLElement).dataset.exercice
    const rang = cases.findIndex((c) => c.entree.id === id)
    if (rang === -1) return
    const famille = (i: number) => familleDe(cases[i].entree.qualite)
    let cible: number | undefined
    if (e.key === 'ArrowLeft') cible = rang - 1
    else if (e.key === 'ArrowRight') cible = rang + 1
    // Haut et bas : la première case du type d'avant ou d'après.
    else if (e.key === 'ArrowDown') cible = cases.findIndex((_, i) => i > rang && famille(i) !== famille(rang))
    else if (e.key === 'ArrowUp') {
      const debut = cases.findIndex((_, i) => famille(i) === famille(rang))
      cible = debut > 0 ? cases.findIndex((_, i) => famille(i) === famille(debut - 1)) : -1
    }
    if (cible === undefined) return
    e.preventDefault()
    const vise = cases[cible]?.entree.id
    if (vise !== undefined) e.currentTarget.querySelector<HTMLElement>(`[data-exercice="${CSS.escape(vise)}"]`)?.focus()
  }

  return (
    <div className="carte-exercices" role="group" aria-label="Carte des exercices, par type et par durée" onKeyDown={fleches}>
      <div className="carte-ligne carte-durees">
        <span className="mention" aria-hidden="true">Minutes</span>
        {COLONNES.map((colonne, i) => (
          <button key={colonne.nom} type="button" className={colonneOuverte === i ? 'ouverte' : undefined} aria-haspopup="dialog" aria-label={colonne.titre} onClick={() => onColonne(i)}>
            {colonne.nom}
          </button>
        ))}
      </div>
      {FAMILLES.map((f) => (
        <div key={f.id} className="carte-ligne">
          <button type="button" className={`carte-type${familleOuverte === f.id ? ' ouverte' : ''}`} aria-haspopup="dialog" aria-label={f.nom} onClick={() => onFamille(f.id)}>
            {nomDeLigne(f)}<Icone nom="suivant" taille={12} />
          </button>
          {COLONNES.map((colonne, i) => (
            <div key={colonne.nom} className="carte-cases">
              {cases.filter((c) => familleDe(c.entree.qualite) === f.id && colonneDe(c.entree.dureeMin) === i).map((c) => {
                const { id, nom, dureeMin } = c.entree
                const classes = `carte-case${visible(c) ? '' : ' en-retrait'}${exerciceOuvert === id ? ' ouverte' : ''}`
                return (
                  <button key={id} type="button" className={classes} data-exercice={id} tabIndex={id === auClavier ? 0 : -1} aria-haspopup="dialog" title={nom}
                    aria-label={`${nom}, ${dureeMin} min, ${situationDe(c)}${c.prevuLe !== undefined ? `, prévu ${jourEnLettres(c.prevuLe)}` : ''}`}
                    onFocus={() => setClavier(id)} onClick={() => onExercice(id)} {...prise?.(c.entree)}>
                    <PastilleExercice c={c} />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
