import { useEffect, useRef, useState } from 'react'
import { lundiDe } from '../../donnees/debrief.ts'
import type { DateISO, SeancePlanifiee } from '../../donnees/modele.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { libelleDuJour, libelleDuJourLoin } from './semaine.outils.ts'

/** Au-delà, la liste serait plus longue que la page : le reste est derrière un bouton. */
const JOURS_AU_DEPART = 8

// « Déplacer » et « Copier », sous la frise : les jours possibles y sont entourés. Les mêmes jours sont ici en boutons
// de 48 px, parce qu'une case de la frise est petite (RU-02). Le retour du système annule (RU-09).
export function DeplacerSurFrise({ seance, geste, jours, onChoisir, onAnnuler }: {
  seance: SeancePlanifiee; geste: 'deplacer' | 'copier'; jours: DateISO[]; onChoisir: (jour: DateISO) => void; onAnnuler: () => void
}) {
  useRetourSysteme(onAnnuler)
  const titre = useRef<HTMLHeadingElement>(null)
  const [tous, setTous] = useState(false)
  // Le bouton touché peut être loin sous la frise : on la ramène à l'écran avec ses jours.
  useEffect(() => {
    titre.current?.focus({ preventScroll: true })
    titre.current?.closest('.plan-frise-tete')?.scrollIntoView({ block: 'nearest' })
  }, [])
  const copie = geste === 'copier'
  const deLaSemaine = (jour: DateISO) => lundiDe(jour) === lundiDe(seance.date)
  // Déplacer : la semaine de la séance d’abord. S’il n’y reste aucun jour, les premiers des semaines suivantes.
  const proches = copie ? [] : jours.filter(deLaSemaine)
  const auDepart = proches.length > 0 ? proches : jours.slice(0, JOURS_AU_DEPART)
  const montres = tous ? jours : auDepart
  return (
    <section className="pile" aria-labelledby="titre-deplacer">
      <h2 className="sous-titre" id="titre-deplacer" tabIndex={-1} ref={titre}>{copie ? 'Copier' : 'Déplacer'} « {seance.solo.nom} » au…</h2>
      <div className="jours-possibles" role="group" aria-label="Jours possibles">
        {montres.map((jour) => (
          // Hors de sa semaine (ou pour une copie, qui peut partir loin), le mois est dit.
          <button key={jour} type="button" className="bouton-second" onClick={() => onChoisir(jour)}>
            {!copie && deLaSemaine(jour) ? libelleDuJour(jour) : libelleDuJourLoin(jour)}
          </button>
        ))}
      </div>
      {montres.length < jours.length && (
        <button type="button" className="bouton-texte bouton-aligne" onClick={() => setTous(true)}>Voir les {jours.length - montres.length} autres jours</button>
      )}
      <button type="button" className="bouton-texte bouton-aligne" onClick={onAnnuler}>{copie ? 'Ne pas copier' : 'Laisser où elle est'}</button>
    </section>
  )
}
