import { useId, useState } from 'react'
import { Avertissement } from '../composants/Avertissement.tsx'
import { libelleResultat } from '../composants/blocs.outils.ts'
import { CarteBlocs, LegendeBlocs } from '../composants/CarteBlocs.tsx'
import { Feuille } from '../composants/Feuille.tsx'
import { PastillePrise } from '../composants/PastillePrise.tsx'
import type { Salle } from '../donnees/salles.ts'
import { modifierBloc, noterBloc, resultatDe, retirerBloc, type SuiviBlocs } from '../moteur/seanceGroupe.ts'

/** Un nouveau bloc d'une couleur, ou un bloc déjà noté (`index`) qu'on corrige. */
type Ouvert = { couleur: string; index?: number }

/**
 * La saisie des blocs, la même partout : séance libre seul ou en groupe, séance en groupe du plan, séance renseignée après coup.
 * Trois gestes : la couleur sur la carte, puis les essais et le résultat dans une fenêtre.
 */
export function SaisieBlocs({ salle, suivi, conseillee, essaisMax, onChanger }: {
  salle: Salle
  suivi: SuiviBlocs
  conseillee?: string
  /** Borne de sécurité de l'objectif : au-delà, on prévient sans bloquer. */
  essaisMax?: number
  onChanger: (changer: <E extends SuiviBlocs>(avant: E) => E) => void
}) {
  const id = useId()
  const idAjouter = (couleur: string) => `${id}-${couleur}`
  const [ouvert, setOuvert] = useState<Ouvert | null>(null)
  const [annonce, setAnnonce] = useState('')

  const enregistrer = ({ couleur, index }: Ouvert, essais: number, enchaine: boolean) => {
    onChanger((avant) => (index === undefined ? noterBloc(avant, couleur, essais, enchaine) : modifierBloc(avant, index, essais, enchaine)))
    setAnnonce(`${couleur}, ${libelleResultat({ essais, resultat: resultatDe(essais, enchaine) })}.`)
    setOuvert(null)
  }
  const retirer = (couleur: string, index: number) => {
    onChanger((avant) => retirerBloc(avant, index))
    setAnnonce(`${couleur}, bloc retiré.`)
    setOuvert(null)
    // La case qui avait ouvert la fenêtre n'existe plus : le focus va au « + » de sa couleur (RU-14).
    requestAnimationFrame(() => document.getElementById(idAjouter(couleur))?.focus({ preventScroll: true }))
  }

  return (
    <div className="saisie-blocs">
      <CarteBlocs
        salle={salle} blocs={suivi.blocs} conseillee={conseillee} idAjouter={idAjouter}
        onAjouter={(couleur) => setOuvert({ couleur })}
        onOuvrir={(index) => setOuvert({ couleur: suivi.blocs[index].couleur, index })}
      />
      {suivi.blocs.length === 0
        ? <p className="texte-3">Touche + sur la couleur du bloc que tu viens d’essayer.</p>
        : <><LegendeBlocs /><p className="texte-3">Touche une case pour ajouter des essais ou la corriger.</p></>}
      <p className="pour-lecteur" role="status">{annonce}</p>
      {ouvert && (
        <FenetreBloc
          couleur={ouvert.couleur} hex={salle.couleurs.find((c) => c.nom === ouvert.couleur)?.hex}
          essaisAuDepart={ouvert.index === undefined ? 1 : suivi.blocs[ouvert.index].essais} essaisMax={essaisMax}
          onNoter={(essais, enchaine) => enregistrer(ouvert, essais, enchaine)}
          onRetirer={ouvert.index === undefined ? undefined : () => retirer(ouvert.couleur, ouvert.index!)}
          onFermer={() => setOuvert(null)}
        />
      )}
    </div>
  )
}

function FenetreBloc({ couleur, hex, essaisAuDepart, essaisMax, onNoter, onRetirer, onFermer }: {
  couleur: string
  hex?: string
  essaisAuDepart: number
  essaisMax?: number
  onNoter: (essais: number, enchaine: boolean) => void
  onRetirer?: () => void // seulement pour un bloc déjà noté
  onFermer: () => void
}) {
  const [essais, setEssais] = useState(essaisAuDepart)
  return (
    <Feuille titre={`Bloc ${couleur.toLowerCase()}`} onFermer={onFermer}>
      <div className="pile-large">
        <div className="entete">
          <p className="libelle libelle-prise"><PastillePrise couleur={hex ?? 'var(--surface-creuse)'} nom={couleur} />Essais</p>
          <div className="compteur">
            <button type="button" aria-label="Un essai de moins" disabled={essais <= 1} onClick={() => setEssais((n) => Math.max(1, n - 1))}>−</button>
            <p className="chiffres" aria-live="polite">{essais}</p>
            <button type="button" aria-label="Un essai de plus" onClick={() => setEssais((n) => n + 1)}>+</button>
          </div>
        </div>

        {essaisMax !== undefined && essais > essaisMax && (
          <Avertissement niveau="avertissement" titre={`Plus de ${essaisMax} ${essaisMax > 1 ? 'essais' : 'essai'}`}>
            Au-delà, la fatigue des doigts augmente le risque de blessure. Passe au bloc suivant si tu peux.
          </Avertissement>
        )}

        {/* Côte à côte : le second à gauche, le principal à droite, plus facile d'une main. */}
        <div className="deux-boutons egaux">
          <button type="button" className="bouton-second" onClick={() => onNoter(essais, false)}>Pas encore</button>
          <button type="button" className="bouton principal centre" onClick={() => onNoter(essais, true)}><strong>{essais === 1 ? 'Flashé' : 'Enchaîné'}</strong></button>
        </div>
        {onRetirer && <button type="button" className="bouton-texte" onClick={onRetirer}>Retirer ce bloc</button>}
      </div>
    </Feuille>
  )
}
