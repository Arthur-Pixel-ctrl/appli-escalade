import { useMemo, useState } from 'react'
import { Icone } from '../../composants/Icone.tsx'
import type { Cycle, DateISO, ResultatTest } from '../../donnees/modele.ts'
import { avecUnite, formaterValeur, type TestRepere } from '../Bilan.outils.ts'
import { nomDeColonne } from '../bilan/tableau.outils.ts'
import { bilansFaits, comparerBilans, courbeDuTest, phraseProgres, type LigneComparee } from './tests.outils.ts'
import '../../styles/temps.css'
import '../../styles/graphiques.css'

const moisAnnee = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' })
const moisCourt = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const enDate = (jour: DateISO) => new Date(`${jour}T12:00:00`)

/**
 * « Tes tests » (H46) : tous les tests sur le même graphique, deux barres chacun, avant et après. Chaque test a son unité :
 * les longueurs se comparent dans une ligne, jamais d'une ligne à l'autre. « ‹ › » passe d'un bilan à l'autre ;
 * toucher un test déplie sa courbe depuis le début.
 */
export function GraphiqueTests({ cycles, resultats, aujourdhui, onOuvrirTests }: {
  cycles: Cycle[]
  resultats: ResultatTest[]
  aujourdhui: DateISO
  onOuvrirTests: () => void
}) {
  const bilans = useMemo(() => bilansFaits(cycles, resultats, aujourdhui), [cycles, resultats, aujourdhui])
  const [choisi, setChoisi] = useState<number | null>(null) // null = le dernier bilan
  const [ouvert, setOuvert] = useState<string | null>(null)
  const dernier = bilans.length - 1
  const index = Math.min(choisi ?? dernier, dernier)
  const lignes = useMemo(() => comparerBilans(bilans, index), [bilans, index])
  const progres = phraseProgres(lignes)
  const premier = Math.min(1, dernier) // le premier bilan n'a pas d'avant : on part du deuxième

  return (
    <section className="graphique" aria-labelledby="titre-graphique-tests">
      <div className="tete-temps">
        <h2 id="titre-graphique-tests" className="sous-titre">Tes tests</h2>
        {bilans.length > 2 && (
          <div className="fleches-temps" role="group" aria-label="Changer de bilan">
            <button type="button" aria-label="Bilans d’avant" aria-disabled={index <= premier} onClick={() => setChoisi(Math.max(premier, index - 1))}><Icone nom="precedent" taille={20} /></button>
            <button type="button" aria-label="Bilans d’après" aria-disabled={index >= dernier} onClick={() => setChoisi(Math.min(dernier, index + 1))}><Icone nom="suivant" taille={20} /></button>
          </div>
        )}
      </div>
      {bilans.length === 0 ? (
        <p className="texte-2">Tes résultats s’afficheront ici après ton premier bilan, puis chaque bilan à côté du précédent.</p>
      ) : (
        <>
          <p className="legende-graphique" role="status">
            {index > 0 && <span><i className="barre-avant" aria-hidden="true" />Avant : {moisAnnee.format(enDate(bilans[index - 1].date))}</span>}
            <span><i className="barre-apres" aria-hidden="true" />{index > 0 ? 'Après : ' : ''}{moisAnnee.format(enDate(bilans[index].date))}</span>
            <span className="pour-lecteur">{nomDeColonne(bilans[index].colonne)}</span>
          </p>
          <p className="texte-2">{progres ? `${progres}. ` : index === 0 ? 'Ton prochain bilan s’affichera à côté de celui-ci. ' : ''}Touche un test pour voir sa courbe.</p>
          <ul className="barres-tests">
            {lignes.map((l) => (
              <LigneDeTest key={l.test.id} ligne={l} moisAvant={bilans[index - 1]?.date.slice(0, 7)} ouverte={ouvert === l.test.id}
                resultats={resultats} onToucher={() => setOuvert(ouvert === l.test.id ? null : l.test.id)} />
            ))}
          </ul>
        </>
      )}
      <button type="button" className="bouton-discret lien-tests" onClick={onOuvrirTests}>Ouvrir mes tests</button>
    </section>
  )
}

function LigneDeTest({ ligne, moisAvant, ouverte, resultats, onToucher }: {
  ligne: LigneComparee
  moisAvant?: string
  ouverte: boolean
  resultats: ResultatTest[]
  onToucher: () => void
}) {
  const { test, avant, apres, ecart, max } = ligne
  // Le résultat d'avant peut venir d'un bilan plus ancien que celui de la légende : on le dit.
  const plusAncien = avant && moisAvant && avant.date.slice(0, 7) < moisAvant ? ` (${moisCourt.format(enDate(avant.date))})` : ''
  const barre = (r: ResultatTest, classe: string, note = '') => (
    <span className="barre-test">
      <i className={classe} style={{ width: `calc((100% - 64px) * ${max > 0 ? r.valeur / max : 0})` }} />
      <b>{formaterValeur(r.valeur)}</b>{note && <small>{note}</small>}
    </span>
  )
  const mots = avant
    ? `${test.nom} : ${avecUnite(avant.valeur, test)} avant, ${avecUnite(apres.valeur, test)} après${ecart?.progres ? ', en progrès' : ''}`
    : `${test.nom} : ${avecUnite(apres.valeur, test)}`
  return (
    <li>
      <button type="button" className="ligne-test" aria-expanded={ouverte} aria-label={`${mots}. Voir la courbe`} onClick={onToucher}>
        <span className="ligne-test-nom">{test.court ?? test.nom}<small>{test.unite}{test.sensProgres === 'baisse' ? ', moins c’est mieux' : ''}</small></span>
        <span className="ligne-test-barres">{avant && barre(avant, 'barre-avant', plusAncien)}{barre(apres, 'barre-apres')}</span>
        <span className="ligne-test-ecart">{ecart?.signe}<Icone nom="deplier" taille={16} /></span>
      </button>
      {ouverte && <CourbeTest test={test} resultats={resultats} />}
    </li>
  )
}

/** La courbe d'un test, depuis le premier résultat. Trait en encre, dernier point en résine. */
function CourbeTest({ test, resultats }: { test: TestRepere; resultats: ResultatTest[] }) {
  const points = courbeDuTest(resultats, test.id)
  const resume = points.map((p) => `${avecUnite(p.resultat.valeur, test)} en ${moisAnnee.format(enDate(p.resultat.date))}`).join(', ')
  if (points.length < 2) return <p className="texte-3 courbe-seule">Un seul résultat pour l’instant : la courbe commence au prochain.</p>
  return (
    <div className="courbe-test" role="img" aria-label={`${test.nom} : ${resume}`}>
      <div className="courbe-dessin">
        {/* Le trait s'étire avec la place ; les points et les valeurs, en HTML, gardent leur forme. */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points={points.map((p) => `${p.x},${100 - p.y}`).join(' ')} vectorEffect="non-scaling-stroke" />
        </svg>
        {points.map((p, i) => (
          <span key={p.resultat.id} className={i === points.length - 1 ? 'point dernier' : 'point'} style={{ left: `${p.x}%`, bottom: `${p.y}%` }}>
            {p.ecrit && <b>{formaterValeur(p.resultat.valeur)}</b>}
          </span>
        ))}
      </div>
      <div className="courbe-dates" aria-hidden="true">
        {points.filter((p) => p.ecrit).map((p) => <span key={p.resultat.id} style={{ left: `${p.x}%` }}>{moisCourt.format(enDate(p.resultat.date))}</span>)}
      </div>
    </div>
  )
}
