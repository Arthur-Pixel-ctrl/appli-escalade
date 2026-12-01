import { useEffect, useRef } from 'react'
// Le CSS de la zone d'abord : celui des écrans, importé après lui, peut le préciser (R-10).
import '../styles/navigation.css'
import { comptesDisponibles } from '../compte/client.ts'
import { useEnLigne } from '../compte/useEnLigne.ts'
import { BarreNavigation } from '../composants/BarreNavigation.tsx'
import type { Profil as TypeProfil } from '../donnees/profil.ts'
import { appliquerMiseAJour } from '../miseAJour.ts'
import { Aujourdhui } from '../ecrans/Aujourdhui.tsx'
import { Plan } from '../ecrans/bureau/Plan.tsx'
import { Reglages } from '../ecrans/bureau/Reglages.tsx'
import { Profil } from '../ecrans/Profil.tsx'
import { Programme } from '../ecrans/Programme.tsx'
import { Progression } from '../ecrans/Progression.tsx'
import type { DemandeLancement } from '../ecrans/lancement.ts'
import type { Demande, Espace } from './navigation.ts'

const ID_CONTENU = 'contenu'

// Ce que la mise en page demande à App pour les écrans qu'elle affiche.
export interface ActionsEcrans {
  profil: TypeProfil
  majPrete: boolean
  /** Lancer une séance du plan ou une séance libre : l'écran de séance prend alors toute la place. */
  onLancer: (demande: DemandeLancement) => void
  /** Ouvrir un autre espace, à un endroit précis (une demande). */
  onAller: (demande: Demande) => void
  onOuvrirSeance: (seanceId: string) => void
  onEnregistrerProfil: (p: TypeProfil) => Promise<void>
  onMisesEnGarde: () => void
  onCompte: () => void
  onDonneesImportees: () => void
}

interface Props extends ActionsEcrans {
  espace: Espace
  onChoisirEspace: (espace: Espace) => void
  demande: Demande | null
  /** Structure large (1 024 px et plus) ; le seuil de 600 px, lui, n'existe qu'en CSS. */
  large: boolean
  avecCompte: boolean
}

// Une seule mise en page à toutes les largeurs : la barre (en bas ou en haut selon la largeur, voir le CSS),
// les bandeaux, puis l'espace ouvert. La largeur ne décide que de la disposition (H1).
export function MiseEnPage({
  espace, onChoisirEspace, demande, large, avecCompte, profil, majPrete,
  onLancer, onAller, onOuvrirSeance, onEnregistrerProfil, onMisesEnGarde, onCompte, onDonneesImportees,
}: Props) {
  const enLigne = useEnLigne()
  // La zone de contenu est la même d'un espace à l'autre : on la remonte en haut quand l'espace change.
  const zone = useRef<HTMLDivElement>(null)
  useEffect(() => { zone.current?.scrollTo(0, 0) }, [espace])
  return (
    <div className="mise-en-page">
      <BarreNavigation espace={espace} onChoisir={onChoisirEspace} avecCompte={avecCompte} idContenu={ID_CONTENU} />
      <div className="zone-contenu" id={ID_CONTENU} tabIndex={-1} ref={zone}>
        <div className="cadre">
          {/* Hors ligne : une simple information en haut, jamais une fenêtre, pour ne rien gêner. Sans comptes, il n'y a rien à envoyer. */}
          {comptesDisponibles && !enLigne && (
            <p className="bandeau hors-ligne" role="status">Hors ligne. Tout est gardé sur cet appareil, l’envoi se fera au retour du réseau.</p>
          )}
          {/* Proposée seulement ici, jamais pendant une séance, pour ne rien faire perdre. */}
          {majPrete && (
            <button className="bandeau" onClick={appliquerMiseAJour}>Nouvelle version disponible · <b>Mettre à jour</b></button>
          )}
          {espace === 'Aujourd’hui' && (
            <div className="espace espace-aujourdhui">
              <Aujourdhui
                profil={profil}
                onCompte={onCompte}
                onLancer={onLancer}
                onOuvrirSeance={onOuvrirSeance}
                onMisesEnGarde={onMisesEnGarde}
                onAller={onAller}
              />
            </div>
          )}
          {/* Transition (phase 4 bis) : le Plan passe à toutes les largeurs avec PIV-06, le Profil avec PIV-13. */}
          {espace === 'Plan' && (
            <div className="espace espace-plan">
              {large ? (
                <Plan
                  onOuvrirProfil={() => onAller({ espace: 'Profil' })}
                  semaineInitiale={demande?.espace === 'Plan' ? demande.semaine : undefined}
                />
              ) : (
                <Programme profil={profil} onLancer={onLancer} onOuvrirSeance={onOuvrirSeance} />
              )}
            </div>
          )}
          {espace === 'Progression' && (
            <div className="espace espace-progression">
              <Progression
                profil={profil}
                onOuvrir={onOuvrirSeance}
                renseigner={demande?.espace === 'Progression' ? demande.renseigner : undefined}
              />
            </div>
          )}
          {espace === 'Profil' && (
            <div className="espace espace-profil">
              {large ? (
                <Reglages
                  profil={profil}
                  onEnregistrerProfil={onEnregistrerProfil}
                  onMisesEnGarde={onMisesEnGarde}
                  onCompte={onCompte}
                  onDonneesImportees={onDonneesImportees}
                />
              ) : (
                <Profil
                  profil={profil}
                  onEnregistrer={onEnregistrerProfil}
                  onMisesEnGarde={onMisesEnGarde}
                  onCompte={onCompte}
                  onDonneesImportees={onDonneesImportees}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
