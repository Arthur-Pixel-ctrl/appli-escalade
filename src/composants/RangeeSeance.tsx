// Une séance en petits carrés (H42) : un par exercice, dans l'ordre, de la couleur de son type comme sur la page Exercices.
// Le chiffre dit les minutes. Un carré seul ne dit pas quel exercice c'est : la liste des noms est toujours dessous.
import '../styles/rangee-seance.css'
import type { CaseSeance } from '../regles/resumes.ts'
import { classeSeance } from './couleursSeance.ts'
import { Icone } from './Icone.tsx'

/** Où en est l'exercice : clair = à venir, plein = fait, contour = passé, comme dans la frise. */
export type EtatCase = 'a_venir' | 'encours' | 'faite' | 'passee'
type CaseDessinee = Pick<CaseSeance, 'dureeMin' | 'qualite'>

export const classeCase = (c: CaseDessinee, etat: EtatCase = 'a_venir') => `rangee-case ${etat} ${classeSeance(c.qualite)}`

/** Ce qui se lit dans un carré : ses minutes, ou une coche une fois fait (la couleur pleine ne suffit pas). */
export function DansLaCase({ c, etat = 'a_venir' }: { c: CaseDessinee; etat?: EtatCase }) {
  return etat === 'faite' ? <Icone nom="coche" taille={24} /> : <>{c.dureeMin > 0 ? c.dureeMin : '?'}</>
}

/**
 * La rangée qu'on lit. Elle est cachée aux lecteurs d'écran : la liste dessous dit la même chose en mots.
 * `onCase` : toucher un carré est un raccourci, dont le bouton visible est ailleurs sur l'écran.
 */
export function RangeeSeance({ cases, etatDe, onCase }: { cases: CaseDessinee[]; etatDe?: (index: number) => EtatCase; onCase?: (index: number) => void }) {
  if (cases.length === 0) return null
  return (
    <ol className="rangee-seance" aria-hidden="true">
      {cases.map((c, i) => {
        const etat = etatDe?.(i) ?? 'a_venir'
        return (
          <li key={i}>
            {onCase
              ? <button type="button" className={classeCase(c, etat)} tabIndex={-1} onClick={() => onCase(i)}><DansLaCase c={c} etat={etat} /></button>
              : <span className={classeCase(c, etat)}><DansLaCase c={c} etat={etat} /></span>}
          </li>
        )
      })}
    </ol>
  )
}

/** La petite case d'un exercice, devant son nom. */
export function PastilleCase({ c }: { c: Pick<CaseSeance, 'qualite'> }) {
  return <span className={`pastille-seance case-a_venir ${classeSeance(c.qualite)}`} aria-hidden="true" />
}

/** Les noms, dans le même ordre que les carrés. */
export function NomsSeance({ cases }: { cases: CaseSeance[] }) {
  if (cases.length === 0) return null
  return (
    <ol className="noms-seance">
      {cases.map((c, i) => (
        <li key={i}><PastilleCase c={c} /><span>{c.titre}</span>{c.dureeMin > 0 && <span className="donnee">{c.dureeMin} min</span>}</li>
      ))}
    </ol>
  )
}
