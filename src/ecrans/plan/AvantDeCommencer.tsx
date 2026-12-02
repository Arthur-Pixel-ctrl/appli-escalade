// Feuille « Avant de commencer » (organisation-par-usage.md § 7.7) : les contrôles du jour sont lus avant l'effort,
// quel que soit le chemin ; on avertit, on ne bloque jamais.
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import type { ContenuAvantDeCommencer } from '../controlesDuJour.ts'
import { scinderMessage } from './avertissementsPlan.ts'

export function AvantDeCommencer({ nomSeance, contenu, onCommencer, onFermer }: {
  nomSeance: string
  contenu: ContenuAvantDeCommencer
  onCommencer: () => void
  onFermer: () => void
}) {
  return (
    <Feuille
      titre="Avant de commencer"
      onFermer={onFermer}
      pied={(
        <>
          <button type="button" className="bouton-second" onClick={onFermer}>Pas maintenant</button>
          <button type="button" className="bouton principal centre" onClick={onCommencer}><strong>Commencer la séance</strong></button>
        </>
      )}
    >
      <div className="pile">
        <p className="mention">{nomSeance}</p>
        {/* Les signaux d'arrêt restent en entier : ni repli, ni « Je garde ce choix » (RU-04). */}
        {contenu.signal && <Avertissement niveau="arret" titre={contenu.signal.titre}>{contenu.signal.texte}</Avertissement>}
        {contenu.controles.map(({ avertissement: a, forme }) => {
          const { titre, suite } = scinderMessage(a.message)
          return (
            <Avertissement
              key={`${a.code}|${a.message}`}
              niveau={forme}
              titre={titre}
              {...(forme !== 'information' ? { pourquoi: `Source : ${a.source}` } : {})}
            >{suite || undefined}</Avertissement>
          )
        })}
      </div>
    </Feuille>
  )
}
