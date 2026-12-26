import { Feuille } from '../composants/Feuille.tsx'
import type { SeancePlanifiee } from '../donnees/modele.ts'
import type { DemandeLancement } from './lancement.ts'
import '../styles/seance-du-jour.css'

const OPTIONS = {
  solo: { titre: 'Seul', phrase: 'Échauffement, puis essais' },
  groupe: { titre: 'En groupe', phrase: 'Tu notes tes blocs' },
} as const

/**
 * La fenêtre « Séance libre » : chaque option lance la séance en un toucher.
 * `seance` : la séance prévue qu'elle remplace ; absente, il n'y a rien à remplacer.
 */
export function FenetreSeanceLibre({ seance, habituel, onLancer, onFermer }: {
  seance?: SeancePlanifiee
  habituel: 'solo' | 'groupe'
  onLancer: (demande: DemandeLancement) => void
  onFermer: () => void
}) {
  // La fenêtre se ferme avant de lancer : la séance ne doit pas la retrouver ouverte au retour.
  const lancer = (demande: DemandeLancement) => { onFermer(); onLancer(demande) }
  const choix = ([habituel, habituel === 'groupe' ? 'solo' : 'groupe'] as const)
    .map((mode) => ({ cle: mode, ...OPTIONS[mode], demande: { type: 'libre', mode } as DemandeLancement }))
  const avecObjectifs = seance?.groupe
    ? [{ cle: 'objectifs', titre: 'En groupe, avec les objectifs du jour', phrase: 'Elle compte comme la séance prévue', demande: { type: 'plan', seance, mode: 'groupe' } as DemandeLancement }]
    : []

  return (
    <Feuille titre={seance ? 'Remplacer par une séance libre' : 'Séance libre'} onFermer={onFermer}>
      <div className="pile-large">
        <p className="texte-2">
          {seance
            ? `La séance prévue, « ${seance.solo.nom} », sera marquée remplacée : rien à rattraper.`
            : 'Elle sera notée dans ta progression.'}
        </p>
        <div className="pile">
          {/* La première suit l'habitude notée dans Profil : c'est la seule en résine. */}
          {[...choix, ...avecObjectifs].map((c, i) => (
            <button key={c.cle} type="button" className={i === 0 ? 'bouton principal' : 'bouton'} onClick={() => lancer(c.demande)}>
              <strong>{c.titre}</strong>
              <span>{c.phrase}</span>
            </button>
          ))}
        </div>
      </div>
    </Feuille>
  )
}
