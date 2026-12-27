import { useEffect, useMemo, useState } from 'react'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis } from '../../donnees/bibliotheque/filtres.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { ListeSeancesTypes } from './ListeSeancesTypes.tsx'
import { lireContexte, type ContexteSemaine } from './semaine.outils.ts'
import { choixSeancesTypes, type ChoixSeanceType } from './VueSemaine.outils.ts'

// La liste des séances types, pour un jour de la frise ou « Séance par séance ».
// Ce que le moteur propose dépend du profil et des douleurs : on les lit ici, seulement quand la liste s'ouvre.
export function ChoisirSeanceType({ onChoisir }: { onChoisir: (c: ChoixSeanceType) => void }) {
  const [contexte, setContexte] = useState<ContexteSemaine | undefined>(undefined)
  const [echec, setEchec] = useState(false)
  useEffect(() => {
    const lire = () => lireContexte().then((c) => { setContexte(c); setEchec(false) }).catch(() => setEchec(true))
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [])
  const choix = useMemo(
    () => (contexte ? choixSeancesTypes(entreesDepuis(BIBLIOTHEQUE, contexte.persos).map((e) => e.fiche), contexte.filtre.profil, contexte.zones) : []),
    [contexte],
  )
  if (echec) return <p role="alert">Les séances types ne se sont pas chargées. Réessaie.</p>
  if (!contexte) return <p className="texte-3" role="status">Chargement…</p>
  return <ListeSeancesTypes choix={choix} onChoisir={onChoisir} />
}
