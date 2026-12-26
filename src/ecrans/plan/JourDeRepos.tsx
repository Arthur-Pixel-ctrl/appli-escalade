import { useEffect, useMemo, useState } from 'react'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { finCycle } from '../../donnees/plan.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import { joursEntre } from '../../regles/base.ts'
import { seanceDepuisType } from '../../regles/index.ts'
import { ListeSeancesTypes } from './ListeSeancesTypes.tsx'
import { lireContexte, peutAjouterCeJour, type ContexteSemaine } from './semaine.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'
import { choixSeancesTypes, positionDeLaSemaine, type ChoixSeanceType } from './VueSemaine.outils.ts'
import '../../styles/plan-fenetres.css'

// Un jour sans séance, à poser dans la fenêtre du jour. La liste des séances types s'ouvre sur place :
// pas de seconde fenêtre par-dessus la première (RU-10).
export function JourDeRepos({ cycle, phases, date, aujourdhui, onAjouter, sansTitre = false }: {
  cycle: Cycle
  phases: PhaseCycle[]
  date: DateISO
  aujourdhui: DateISO
  onAjouter: (seance: SeancePlanifiee) => void
  /** La fenêtre du jour dit déjà « Repos », à côté de ses flèches. */
  sansTitre?: boolean
}) {
  const [liste, setListe] = useState(false)
  // Le focus suit ce qui remplace le bouton touché ; rien à l'ouverture de la fenêtre.
  const [revenu, setRevenu] = useState(false)
  const ecart = joursEntre(cycle.debut, date)
  const { ordre, semaine } = positionDeLaSemaine(Math.floor(ecart / 7) + 1)
  const phase = phases.find((p) => p.ordre === ordre)
  const ajoutPossible = phase !== undefined && date >= cycle.debut && date <= finCycle(cycle) && peutAjouterCeJour(date, aujourdhui)

  const maintenant = () => new Date().toISOString()
  const ajouterVide = () => {
    if (phase) onAjouter(nouvelleSeanceVide(cycle, phase, semaine, ecart % 7, maintenant(), crypto.randomUUID()))
  }
  const ajouterType = (c: ChoixSeanceType) => {
    if (!phase) return
    onAjouter(seanceDepuisType(c.seanceType, c.variante, {
      id: crypto.randomUUID(), cycleId: cycle.id, phaseId: phase.id, semaine, date, maintenant: maintenant(),
    }))
  }

  if (ajoutPossible && liste) {
    return (
      <div className="fenetre-plan pile-large">
        <button type="button" autoFocus className="bouton-texte bouton-aligne" onClick={() => { setListe(false); setRevenu(true) }}>← Retour</button>
        <Choix onChoisir={ajouterType} />
      </div>
    )
  }
  return (
    <div className="fenetre-plan pile-large">
      {!sansTitre && <p className="libelle">Repos</p>}
      {ajoutPossible && (
        <div className="pile">
          <button type="button" autoFocus={revenu} className="bouton-second" onClick={() => setListe(true)}>Ajouter une séance type</button>
          <button type="button" className="bouton-second" onClick={ajouterVide}>Ajouter une séance vide</button>
        </div>
      )}
    </div>
  )
}

// Ce que le moteur propose dépend du profil et des douleurs : on les lit ici, seulement quand la liste s'ouvre.
function Choix({ onChoisir }: { onChoisir: (c: ChoixSeanceType) => void }) {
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
