import { Feuille } from '../composants/Feuille.tsx'
import type { SeancePlanifiee } from '../donnees/modele.ts'
import type { DemandeLancement } from './lancement.ts'
import '../styles/seance-du-jour.css'

const OPTIONS = {
  solo: { titre: 'Seul', phrase: 'Un échauffement, puis tu notes tes blocs' },
  groupe: { titre: 'En groupe', phrase: 'Tu notes tes blocs' },
} as const

/**
 * La fenêtre « Séance libre » : chaque option lance la séance en un toucher.
 * `seance` : la séance prévue qu'elle remplace ; absente, il n'y a rien à remplacer.
 */
export function FenetreSeanceLibre({ seance, habituel, onLancer, onRenseigner, onFermer }: {
  seance?: SeancePlanifiee
  habituel: 'solo' | 'groupe'
  onLancer: (demande: DemandeLancement) => void
  /** Elle est déjà faite, sans l'app : on la note au lieu de la lancer. */
  onRenseigner: () => void
  onFermer: () => void
}) {
  // La fenêtre se ferme avant de lancer : la séance ne doit pas la retrouver ouverte au retour.
  const lancer = (demande: DemandeLancement) => { onFermer(); onLancer(demande) }
  const choix = ([habituel, habituel === 'groupe' ? 'solo' : 'groupe'] as const)
    .map((mode) => ({ cle: mode, ...OPTIONS[mode], demande: { type: 'libre', mode } as DemandeLancement }))
  const bouton = (c: { titre: string; phrase: string; demande: DemandeLancement }, principal: boolean) => (
    <button key={c.titre} type="button" className={principal ? 'bouton principal' : 'bouton'} onClick={() => lancer(c.demande)}>
      <strong>{c.titre}</strong>
      <span>{c.phrase}</span>
    </button>
  )

  return (
    <Feuille titre={seance ? 'Remplacer par une séance libre' : 'Séance libre'} onFermer={onFermer}>
      <div className="pile-large">
        <p className="texte-2">
          {seance
            ? `La séance prévue, « ${seance.solo.nom} », sera marquée remplacée : rien à rattraper.`
            : 'Elle sera notée dans ta progression.'}
        </p>
        {/* La première suit l'habitude notée dans Profil : c'est la seule en résine. */}
        <div className="pile">
          {choix.map((c, i) => bouton(c, i === 0))}
          <button type="button" className="bouton-texte" onClick={() => { onFermer(); onRenseigner() }}>Je l’ai déjà faite : la renseigner</button>
        </div>
        {/* À part : celle-ci ne remplace rien, la phrase du dessus ne la concerne pas. */}
        {seance?.groupe && (
          <div className="pile">
            <h3 className="surtitre">Ou garde la séance prévue, en groupe</h3>
            {bouton({ titre: 'En groupe, avec les objectifs du jour', phrase: 'Elle compte comme la séance prévue', demande: { type: 'plan', seance, mode: 'groupe' } }, false)}
          </div>
        )}
      </div>
    </Feuille>
  )
}
