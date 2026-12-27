import { classeSeance } from '../../composants/couleursSeance.ts'
import { avecUnite, formaterValeur } from '../Bilan.outils.ts'
import { ecartAvec, moisDeColonne, nomDeColonne, resultatPrecedent, type CaseTest, type LigneTest, type Tableau } from './tableau.outils.ts'

const MOT: Record<Exclude<CaseTest['etat'], 'fait'>, string> = {
  a_faire: 'à faire', pas_encore: 'pas encore pour toi', a_venir: 'à venir', vide: 'pas fait',
}
const DANS_LA_CASE: Record<Exclude<CaseTest['etat'], 'fait'>, string> = { a_faire: 'à faire', pas_encore: '–', a_venir: '', vide: '' }

/**
 * Le tableau des tests, avec la grammaire de la frise : une ligne par test, une colonne par bilan, le résultat dans la case.
 * Pleine = fait, claire = à faire, cerclée = le prochain, contour = pas encore pour toi, grise = rien à cette date.
 */
export function TableauTests({ tableau, aujourdhui, prochain, ouverte, onCase, onColonne }: {
  tableau: Tableau
  aujourdhui: string
  prochain?: string // l'identifiant du test à faire maintenant
  ouverte?: { testId: string; colonne: number } // la case dont la fenêtre est ouverte
  onCase: (testId: string, colonne: number) => void
  onColonne: (colonne: number) => void
}) {
  const { colonnes, lignes, enCours } = tableau
  // La colonne que le nom du test ouvre : le bilan en cours, sinon le dernier fait.
  const principale = (l: LigneTest) => {
    if (enCours !== -1) return enCours
    const dernier = l.cases.findLastIndex((c) => c.resultat)
    return dernier === -1 ? colonnes.length - 1 : dernier
  }
  const sousTitre = (l: LigneTest) => {
    const i = principale(l)
    if (l.cases[i].etat === 'pas_encore') return 'pas encore pour toi'
    const r = l.cases[i].resultat
    const ecart = r && ecartAvec(l.test, resultatPrecedent(l, i), r)
    return ecart ? `${l.test.unite} · ${ecart.signe}` : l.test.unite
  }
  return (
    <table className="tableau-tests">
      <caption className="pour-lecteur">Tes résultats, un test par ligne, un bilan par colonne</caption>
      <thead>
        <tr>
          <td />
          {colonnes.map((c, i) => (
            <th key={c.cle} scope="col" aria-current={i === enCours ? 'date' : undefined}>
              <button type="button" data-colonne={i} aria-label={`${nomDeColonne(c)} : voir le bilan`} onClick={() => onColonne(i)}>{moisDeColonne(tableau, i, aujourdhui)}</button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map((l) => (
          <tr key={l.test.id} className={classeSeance(l.test.qualite)}>
            <th scope="row">
              <button type="button" onClick={() => onCase(l.test.id, principale(l))}>{l.test.court ?? l.test.nom}<small>{sousTitre(l)}</small></button>
            </th>
            {l.cases.map((c, i) => {
              const estProchain = i === enCours && l.test.id === prochain
              const estOuverte = ouverte?.testId === l.test.id && ouverte.colonne === i
              const mot = c.etat === 'fait' ? avecUnite(c.resultat!.valeur, l.test) : MOT[c.etat]
              return (
                <td key={colonnes[i].cle}>
                  <button
                    type="button" data-case={`${l.test.id}-${i}`}
                    className={`case-test ${c.etat}${estProchain ? ' prochain' : ''}${estOuverte ? ' ouverte' : ''}`}
                    aria-label={`${l.test.nom}, ${nomDeColonne(colonnes[i])} : ${mot}${estProchain ? ', le prochain' : ''}`}
                    onClick={() => onCase(l.test.id, i)}
                  >
                    <span aria-hidden="true">{c.etat === 'fait' ? formaterValeur(c.resultat!.valeur) : DANS_LA_CASE[c.etat]}</span>
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
