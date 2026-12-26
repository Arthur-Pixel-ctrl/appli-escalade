import { Icone } from '../../composants/Icone.tsx'
import { detailDe, situationDe, type CaseExercice } from './carte.outils.ts'
import { PastilleExercice } from './CarteExercices.tsx'

/** Des exercices par leur nom, une ligne-bouton chacun, avec la même case que sur la carte. */
export function ListeExercices({ cases, bout, onExercice }: {
  cases: CaseExercice[]
  bout?: (c: CaseExercice) => string // à droite de la ligne ; sans lui, la durée
  onExercice: (id: string) => void
}) {
  return (
    <ul className="lignes">
      {cases.map((c) => (
        <li key={c.entree.id}>
          <button type="button" className="ligne-bouton" aria-haspopup="dialog" onClick={() => onExercice(c.entree.id)}>
            <PastilleExercice c={c} />
            <span className="ligne-texte">
              <strong>{c.entree.nom}</strong>
              <small>{detailDe(c)}</small>
              <span className="pour-lecteur">{situationDe(c)}</span>
            </span>
            <span className="donnee ligne-bout">{bout ? bout(c) : `${c.entree.dureeMin} min`}</span>
            <Icone nom="suivant" taille={16} />
          </button>
        </li>
      ))}
    </ul>
  )
}

/** La même liste, rangée : un titre et son nombre par groupe. */
export function ListeRangee({ groupes, onExercice }: {
  groupes: { cle: string; nom: string; cases: CaseExercice[] }[]
  onExercice: (id: string) => void
}) {
  return groupes.map((g) => (
    <section key={g.cle} className="liste-groupe">
      <h3 className="mention">{g.nom} · {g.cases.length}</h3>
      <ListeExercices cases={g.cases} onExercice={onExercice} />
    </section>
  ))
}
