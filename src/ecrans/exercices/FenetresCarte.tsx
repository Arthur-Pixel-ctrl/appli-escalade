import { useState } from 'react'
import { FAMILLES, type FamilleSeance } from '../../composants/couleursSeance.ts'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import type { EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import type { DateISO, SeancePlanifiee } from '../../donnees/modele.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { jourEnLettres } from '../plan/frise.outils.ts'
import { PastilleFamille } from '../plan/LegendePlan.tsx'
import { COLONNES, PHRASES_FAMILLE, contientExercice, nombreExercices, parFamille, parQualite, type CaseExercice } from './carte.outils.ts'
import { ListeExercices, ListeRangee } from './ListeExercices.tsx'

// Les fenêtres de la carte des exercices : les mêmes feuilles que celles de la frise, une seule à la fois (RU-10).

interface Commun { cases: CaseExercice[]; filtree: boolean; onExercice: (id: string) => void; onFermer: () => void }

const compte = (cases: CaseExercice[], filtree: boolean) => `${nombreExercices(cases.length)}${filtree ? ' avec tes filtres' : ''}`

export function FenetreFamille({ famille, cases, filtree, onExercice, onFermer }: Commun & { famille: FamilleSeance }) {
  const groupes = parQualite(cases, famille)
  return (
    <Feuille titre={FAMILLES.find((f) => f.id === famille)!.nom} onFermer={onFermer} cote>
      <div className="pile">
        <p className="mention">{compte(cases, filtree)}</p>
        <p>{PHRASES_FAMILLE[famille]}</p>
        {groupes.length > 1 ? <ListeRangee groupes={groupes} onExercice={onExercice} /> : <ListeExercices cases={cases} onExercice={onExercice} />}
      </div>
    </Feuille>
  )
}

export function FenetreDuree({ colonne, cases, filtree, onExercice, onFermer }: Commun & { colonne: number }) {
  return (
    <Feuille titre={COLONNES[colonne].titre} onFermer={onFermer} cote>
      <div className="pile">
        <p className="mention">{compte(cases, filtree)}</p>
        <ListeRangee groupes={parFamille(cases)} onExercice={onExercice} />
      </div>
    </Feuille>
  )
}

export function FenetreTests({ cases, onExercice, onFermer }: Omit<Commun, 'filtree'>) {
  return (
    <Feuille titre="Les tests" onFermer={onFermer} cote>
      <div className="pile">
        <p>Ils mesurent où tu en es. L’app te les propose dans tes bilans, au début et à la fin d’un cycle.</p>
        <ListeExercices cases={cases} onExercice={onExercice} />
      </div>
    </Feuille>
  )
}

export function LegendeCarte({ onFermer }: { onFermer: () => void }) {
  return (
    <Feuille titre="Légende" onFermer={onFermer} cote>
      <div className="pile">
        <p>Une case, un exercice. Une ligne, un type. Plus la case est à droite, plus l’exercice est long.</p>
        <h3 className="mention">Le remplissage dit où tu en es</h3>
        <ul className="legende-plan">
          <li><PastilleSeance qualite="doigts" statut="faite" /><span><strong>Pleine</strong> : déjà fait.</span></li>
          <li><PastilleSeance qualite="doigts" statut="a_venir" /><span><strong>Claire</strong> : à essayer.</span></li>
          <li><PastilleSeance qualite="doigts" statut="manquee" /><span><strong>Contour</strong> : pas pour toi en ce moment, il te manque un prérequis ou une douleur déclarée le déconseille.</span></li>
          <li><span className="pastille-seance case-a_venir seance-doigts case-prevue" aria-hidden="true" /><span><strong>Cerclée</strong> : dans tes trois prochaines séances.</span></li>
        </ul>
        <h3 className="mention">La couleur dit le type, comme sur la frise</h3>
        <ul className="legende-plan">
          {FAMILLES.map((f) => <li key={f.id}><PastilleFamille famille={f.id} /><span>{f.nom}</span></li>)}
        </ul>
      </div>
    </Feuille>
  )
}

const NB_SEANCES_MONTREES = 6

/** « Ajouter à une séance » : laquelle ? Les plus proches d'abord, les autres à la demande. */
export function ChoisirSeance({ entree, seances, aujourdhui, onChoisir, onFermer }: {
  entree: EntreeBibliotheque
  seances: SeancePlanifiee[] // à venir, dans l'ordre des dates
  aujourdhui: DateISO
  onChoisir: (seance: SeancePlanifiee) => void
  onFermer: () => void // revient à l'exercice
}) {
  const [toutes, setToutes] = useState(false)
  const montrees = toutes ? seances : seances.slice(0, NB_SEANCES_MONTREES)
  return (
    <Feuille titre="Ajouter à quelle séance ?" onFermer={onFermer} cote>
      <div className="pile">
        <p>{entree.nom} · {entree.dureeMin} min</p>
        <ul className="lignes">
          {montrees.map((s) => (
            <li key={s.id}>
              <button type="button" className="ligne-bouton" onClick={() => onChoisir(s)}>
                <PastilleSeance qualite={s.qualite} statut="a_venir" />
                <span className="ligne-texte">
                  <strong>{s.date === aujourdhui ? 'Aujourd’hui' : majuscule(jourEnLettres(s.date))}</strong>
                  <small>{s.solo.nom}{contientExercice(s, entree.id) ? ' · déjà dedans' : ''}</small>
                </span>
                <Icone nom="ajouter" taille={20} />
              </button>
            </li>
          ))}
        </ul>
        {montrees.length < seances.length && (
          <button type="button" className="bouton-texte" onClick={() => setToutes(true)}>Voir les {seances.length - montrees.length} autres séances</button>
        )}
      </div>
    </Feuille>
  )
}
