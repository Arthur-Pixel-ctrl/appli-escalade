import { useMemo, useState } from 'react'
import type { DateISO } from '../../donnees/modele.ts'
import type { Profil } from '../../donnees/profil.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { toutesLesFiches } from '../../regles/index.ts'
import { MisesEnGarde } from '../MisesEnGarde.tsx'
import { RenseignerSeance } from '../RenseignerSeance.tsx'
import { candidatesAvec, statutsDesSeances } from '../RenseignerSeance.outils.ts'
import type { PlanDeCycle } from './frise.outils.ts'
import type { DonneesMoteur } from './usePlan.ts'

/** Ce qu'on renseigne : une séance du plan, ou une séance libre à une date. */
export type ARenseigner = { seancePlanifieeId: string } | { date: DateISO }

// « Renseigner une séance » s'ouvre dans le Plan, là où on l'a demandé, et y revient (H48) : c'est le seul endroit de l'app
// qui l'ouvre. La page Plan a déjà tout lu : rien à relire ici.
export function Renseigner({ demande, profil, enCours, plans, moteur, aujourdhui, onAnnuler, onOuvrirDebrief }: {
  demande: ARenseigner
  profil: Profil
  /** Le cycle en cours, qui n'est pas toujours sur la frise montrée. */
  enCours: PlanDeCycle | null
  plans: PlanDeCycle[]
  moteur: DonneesMoteur
  aujourdhui: DateISO
  onAnnuler: () => void
  onOuvrirDebrief: (realiseeId: string) => void
}) {
  // Séance enregistrée avec une douleur : les mises en garde passent avant le débrief.
  const [apresDouleur, setApresDouleur] = useState<string | null>(null)
  useRetourSysteme(() => { if (apresDouleur !== null) onOuvrirDebrief(apresDouleur) }, apresDouleur !== null)

  const id = 'seancePlanifieeId' in demande ? demande.seancePlanifieeId : undefined
  const toutes = useMemo(() => [...new Map([...plans, ...(enCours ? [enCours] : [])].flatMap((p) => p.seances).map((s) => [s.id, s])).values()], [plans, enCours])
  const candidates = candidatesAvec(enCours?.seances ?? [], toutes, moteur.realisees, aujourdhui, id)

  if (apresDouleur !== null) return <MisesEnGarde libelleFermer="Voir le débrief" onFermer={() => onOuvrirDebrief(apresDouleur)} />
  return (
    <RenseignerSeance
      profil={profil} candidates={candidates} statuts={statutsDesSeances(candidates, toutes, moteur.realisees, aujourdhui)}
      {...(id !== undefined ? { demandeeId: id } : {})} {...('date' in demande ? { dateLibre: demande.date } : {})}
      fiches={toutesLesFiches(moteur.exercicesPerso)} aujourdhui={aujourdhui} onAnnuler={onAnnuler}
      onEnregistree={(realiseeId, douleur) => (douleur ? setApresDouleur(realiseeId) : onOuvrirDebrief(realiseeId))}
    />
  )
}
