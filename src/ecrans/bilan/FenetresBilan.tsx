import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PastilleSeance } from '../../composants/PastilleSeance.tsx'
import { FAMILLES } from '../../composants/couleursSeance.ts'
import { finCycle } from '../../donnees/plan.ts'
import { avecUnite } from '../Bilan.outils.ts'
import { PastilleFamille } from '../plan/LegendePlan.tsx'
import { dateCourte, nomDeColonne, resumeDeColonne, type Tableau } from './tableau.outils.ts'

/** Le résumé d'un bilan : les progrès, chaque résultat, ce qui reste. C'est d'ici qu'on le termine. */
export function FenetreBilan({ tableau, colonne, message, maximalRecent, onTest, onTerminer, onFermer }: {
  tableau: Tableau
  colonne: number
  message?: string
  maximalRecent: boolean // un test d'effort maximal a été fait hier ou aujourd'hui
  onTest: (testId: string) => void
  onTerminer?: () => void // absent : rien à terminer
  onFermer: () => void
}) {
  const c = tableau.colonnes[colonne]
  const { faits, compares, enProgres } = resumeDeColonne(tableau, colonne)
  const restants = tableau.lignes.filter((l) => l.cases[colonne].etat === 'a_faire').length
  const dates = c.bilans.map((b) => (b.type === 'depart' ? `cycle du ${dateCourte(b.cycle.debut)}` : `cycle fini le ${dateCourte(finCycle(b.cycle))}`)).join(' · ')
  return (
    <Feuille
      titre={nomDeColonne(c)} onFermer={onFermer} cote
      pied={onTerminer && <button type="button" className="bouton principal centre" onClick={onTerminer}><strong>Terminer mon bilan</strong></button>}
    >
      <div className="pile-large fenetre-bilan">
        <div className="pile">
          {message && <p role="status">{message}</p>}
          <p className="mention">{c.moment === 'a_venir' ? `${dates.replace('fini', 'qui finit')}` : dates}</p>
          {compares > 0 && <p className="bilan-chiffre"><b>{enProgres}</b> {enProgres > 1 ? 'tests en progrès' : 'test en progrès'} sur {compares}</p>}
          {c.moment === 'a_venir' && <p>Tu referas les mêmes tests, dans le même ordre, pour voir ce qui a bougé.</p>}
          {c.moment === 'passe' && faits.length === 0 && <p>Aucun test n’a été fait pour ce bilan.</p>}
          {c.moment === 'en_cours' && restants > 0 && (
            <p>Il reste {restants} test{restants > 1 ? 's' : ''}. Tes résultats sont gardés : tu peux finir un autre jour.</p>
          )}
          {onTerminer && maximalRecent && <p>Tu as fait un test d’effort maximal : garde 48 h avant ta prochaine séance dure.</p>}
        </div>
        {faits.length > 0 && (
          <ul className="lignes">
            {faits.map(({ ligne, resultat, ecart }) => (
              <li key={ligne.test.id}>
                <button type="button" className="ligne-bouton" onClick={() => onTest(ligne.test.id)}>
                  <PastilleSeance qualite={ligne.test.qualite} />
                  <span className="ligne-texte">
                    <strong>{ligne.test.nom}</strong>
                    {ecart && <small>{ecart.texte}{ecart.progres ? ', en progrès' : ''}</small>}
                  </span>
                  <span className="donnee">{avecUnite(resultat.valeur, ligne.test)}</span>
                  <Icone nom="suivant" taille={20} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Feuille>
  )
}

export function LegendeTests({ onFermer }: { onFermer: () => void }) {
  const dessin = (classe: string, texte = '') => <span className={`case-test seance-doigts ${classe}`} aria-hidden="true"><span>{texte}</span></span>
  return (
    <Feuille titre="Légende" onFermer={onFermer} cote>
      <div className="pile">
        <p>Une ligne, un test. Une colonne, un bilan. Les tests se font de haut en bas.</p>
        <h3 className="mention">Le remplissage dit où tu en es</h3>
        <ul className="legende-plan legende-tests">
          <li>{dessin('fait', '41')}<span><strong>Pleine</strong> : fait, avec ton résultat.</span></li>
          <li>{dessin('a_faire', 'à faire')}<span><strong>Claire</strong> : à faire dans ce bilan.</span></li>
          <li>{dessin('a_faire prochain', 'à faire')}<span><strong>Cerclée</strong> : le prochain à faire.</span></li>
          <li>{dessin('pas_encore', '–')}<span><strong>Contour</strong> : pas encore pour toi, il te manque un prérequis.</span></li>
          <li>{dessin('vide')}<span><strong>Grise</strong> : pas de résultat à cette date.</span></li>
        </ul>
        <h3 className="mention">La couleur dit le type, comme sur la frise</h3>
        <ul className="legende-plan">
          {FAMILLES.map((f) => <li key={f.id}><PastilleFamille famille={f.id} /><span>{f.nom}</span></li>)}
        </ul>
      </div>
    </Feuille>
  )
}
