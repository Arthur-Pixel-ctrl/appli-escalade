import { Icone } from '../../composants/Icone.tsx'
import type { Prise } from '../../composants/useGlisser.ts'
import type { EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import { detailDe, situationDe, type CaseExercice } from './carte.outils.ts'
import { PastilleExercice } from './CarteExercices.tsx'

/** À côté d'une séance ouverte (H41) : chaque exercice s'y ajoute d'un toucher, et s'y glisse sur grand écran. */
export interface GestesSeance {
  prise?: (entree: EntreeBibliotheque) => Prise
  libelle: string // « Ajouter » ou « Choisir »
  onAjouter: (entree: EntreeBibliotheque) => void
}

/** Des exercices par leur nom, une ligne-bouton chacun, avec la même case que sur la carte. */
export function ListeExercices({ cases, bout, gestes, onExercice }: {
  cases: CaseExercice[]
  bout?: (c: CaseExercice) => string // à droite de la ligne ; sans lui, la durée
  gestes?: GestesSeance
  onExercice: (id: string) => void
}) {
  return (
    <ul className="lignes">
      {cases.map((c) => (
        <li key={c.entree.id} className={gestes && 'ligne-a-ajouter'} {...gestes?.prise?.(c.entree)}>
          {/* Au doigt, on prend par la poignée. Au clavier, le bouton « + » fait la même chose (RU-06). */}
          {gestes?.prise && <span className="poignee" data-poignee="true" aria-hidden="true"><Icone nom="glisser" taille={24} /></span>}
          <button type="button" className="ligne-bouton" aria-haspopup="dialog" onClick={() => onExercice(c.entree.id)}>
            <PastilleExercice c={c} />
            <span className="ligne-texte">
              <strong>{c.entree.nom}</strong>
              <small>{detailDe(c)}</small>
              <span className="pour-lecteur">{situationDe(c)}</span>
            </span>
            <span className="donnee ligne-bout">{bout ? bout(c) : `${c.entree.dureeMin} min`}</span>
            {!gestes && <Icone nom="suivant" taille={16} />}
          </button>
          {gestes && (
            <button type="button" className="ligne-ajouter" aria-label={`${gestes.libelle} : ${c.entree.nom}`} title={gestes.libelle} onClick={() => gestes.onAjouter(c.entree)}>
              <Icone nom="ajouter" taille={24} />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}

/** La même liste, rangée : un titre et son nombre par groupe. */
export function ListeRangee({ groupes, gestes, onExercice }: {
  groupes: { cle: string; nom: string; cases: CaseExercice[] }[]
  gestes?: GestesSeance
  onExercice: (id: string) => void
}) {
  return groupes.map((g) => (
    <section key={g.cle} className="liste-groupe">
      <h3 className="mention">{g.nom} · {g.cases.length}</h3>
      <ListeExercices cases={g.cases} {...(gestes ? { gestes } : {})} onExercice={onExercice} />
    </section>
  ))
}
