import { useEffect, useRef } from 'react'
import type { DateISO, SeancePlanifiee } from '../../donnees/modele.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { libelleDuJour } from './semaine.outils.ts'

// « Déplacer », sous la frise : les jours possibles y sont entourés. Les mêmes jours sont ici en boutons de 48 px,
// parce qu'une case de la frise est petite (RU-02). Le retour du système annule (RU-09).
export function DeplacerSurFrise({ seance, jours, onChoisir, onAnnuler }: {
  seance: SeancePlanifiee; jours: DateISO[]; onChoisir: (jour: DateISO) => void; onAnnuler: () => void
}) {
  useRetourSysteme(onAnnuler)
  const titre = useRef<HTMLHeadingElement>(null)
  // Sur large, le bouton « Déplacer » peut être loin sous la frise : on la ramène à l'écran avec ses jours.
  useEffect(() => {
    titre.current?.focus({ preventScroll: true })
    titre.current?.closest('.plan-frise-tete')?.scrollIntoView({ block: 'nearest' })
  }, [])
  return (
    <section className="pile" aria-labelledby="titre-deplacer">
      <h2 className="sous-titre" id="titre-deplacer" tabIndex={-1} ref={titre}>Déplacer « {seance.solo.nom} » au…</h2>
      <div className="jours-possibles" role="group" aria-label="Jours possibles">
        {jours.map((jour) => (
          <button key={jour} type="button" className="bouton-second" onClick={() => onChoisir(jour)}>{libelleDuJour(jour)}</button>
        ))}
      </div>
      <button type="button" className="bouton-texte bouton-aligne" onClick={onAnnuler}>Laisser où elle est</button>
    </section>
  )
}
