import { Feuille } from '../../composants/Feuille.tsx'
import { nomQualite } from '../../donnees/bibliotheque/filtres.ts'
import { dureeSeanceType, libelleSeanceType, recommandationSeanceType } from '../../donnees/seancesTypes.ts'
import type { ChoixSeanceType } from '../bureau/VueSemaine.outils.ts'
import { formatDuree } from '../bureau/VuePhase.outils.ts'

// « Ajouter une séance type » : d'abord celles que le moteur propose, puis les autres en pointillé avec leur raison.
// Une feuille (RU-10) : celle du bas sous 600 px, une fenêtre centrée au-dessus. Même composant à toutes les largeurs.
export function AjouterSeanceType({ jour, choix, onAnnuler, onChoisir }: {
  jour: string; choix: ChoixSeanceType[]; onAnnuler: () => void; onChoisir: (c: ChoixSeanceType) => void
}) {
  const bons = choix.filter((c) => c.disponible)
  const autres = choix.filter((c) => !c.disponible)
  const ligne = (c: ChoixSeanceType) => (
    <li key={`${c.seanceType.id}-${c.variante ?? ''}`}>
      <button type="button" className={`choix-seance-type${c.disponible ? '' : ' pointille'}`} onClick={() => onChoisir(c)}>
        <strong>{libelleSeanceType(c.seanceType, c.variante)}</strong>
        <span className="donnee">{nomQualite(c.seanceType.qualite)} · {c.seanceType.durete === 'dure' ? 'dure' : 'légère'} · {formatDuree(dureeSeanceType(c.seanceType, c.variante)) ?? '—'}</span>
        {c.disponible
          ? <span className="texte-3">{recommandationSeanceType(c.seanceType, c.variante)}</span>
          : <span className="texte-3">{c.raison} Tu peux l’ajouter quand même.</span>}
      </button>
    </li>
  )
  return (
    <Feuille titre={`Ajouter une séance type, ${jour}`} onFermer={onAnnuler}>
      <div className="pile-large">
        <section className="pile" aria-label="Séances types proposées">
          <h3 className="surtitre">Proposées pour toi</h3>
          {bons.length === 0 ? <p className="texte-2">Aucune ne passe tous tes prérequis : les autres restent ajoutables à la main.</p> : <ul className="liste-choix">{bons.map(ligne)}</ul>}
        </section>
        {autres.length > 0 && (
          <section className="pile" aria-label="Autres séances types">
            <h3 className="surtitre">À la main seulement</h3>
            <p className="texte-3">Une fiche manque ou ne convient pas encore. L’app te le dit, elle ne bloque rien.</p>
            <ul className="liste-choix">{autres.map(ligne)}</ul>
          </section>
        )}
      </div>
    </Feuille>
  )
}
