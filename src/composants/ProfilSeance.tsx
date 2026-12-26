// Le profil d'une séance (docs/specs/design/refonte-semaine.md § 2) : une barre par partie, largeur = durée, hauteur = intensité.
// Calculé à chaque rendu depuis `resumeDeSeance` : rien n'est stocké.
import '../styles/profil-seance.css'
import { formaterDuree } from '../ecrans/Aujourdhui.outils.ts'
import type { PartieResumee } from '../regles/resumes.ts'
import { teinteDeFamille } from './ProfilSeance.outils.ts'

type PartieDuProfil = Pick<PartieResumee, 'titre' | 'famille' | 'dureeMin' | 'intensite'>

const HAUTEUR_PAR_INTENSITE = { 1: 30, 2: 50, 3: 70, 4: 100 } as const

export function ProfilSeance({ parties, compact = false }: { parties: PartieDuProfil[]; compact?: boolean }) {
  if (parties.length === 0) return null
  // Le nom accessible dit chaque partie et sa durée : le dessin seul ne dirait rien à un lecteur d'écran.
  const phrase = parties.map((p) => `${p.titre.toLowerCase()} ${formaterDuree(p.dureeMin)}`).join(', ')
  return (
    <div className={`profil-seance${compact ? ' compact' : ''}`} role="img" aria-label={`Profil : ${phrase}`}>
      {parties.map((p, i) => (
        // `flex-grow` = la durée : les barres se partagent la largeur au prorata.
        <span key={i} className={`profil-barre ${teinteDeFamille(p.famille)}`}
          style={{ flexGrow: Math.max(p.dureeMin, 1), height: `${HAUTEUR_PAR_INTENSITE[p.intensite]}%` }} />
      ))}
    </div>
  )
}

/** « Lire le profil » : au pied de la vue Semaine. */
export function LegendeProfil() {
  return (
    <section className="legende-profil pile" aria-labelledby="legende-profil-titre">
      <h2 className="surtitre" id="legende-profil-titre">Lire le profil</h2>
      <ul className="legende-profil-liste">
        <li><span className="pastille-profil effort" aria-hidden="true" />Effort principal, dans la couleur de la séance</li>
        <li><span className="pastille-profil milieu" aria-hidden="true" />Technique, antagonistes, complément</li>
        <li><span className="pastille-profil doux" aria-hidden="true" />Échauffement, retour au calme</li>
      </ul>
      <p className="annotation">Largeur = durée, hauteur = intensité.</p>
    </section>
  )
}
