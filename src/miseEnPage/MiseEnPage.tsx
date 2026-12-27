import { useEffect, useRef } from 'react'
// Le CSS de la zone d'abord : celui des écrans, importé après lui, peut le préciser (R-10).
import '../styles/navigation.css'
import { comptesDisponibles } from '../compte/client.ts'
import { useEnLigne } from '../compte/useEnLigne.ts'
import { BarreNavigation } from '../composants/BarreNavigation.tsx'
import type { Profil as TypeProfil } from '../donnees/profil.ts'
import { appliquerMiseAJour } from '../miseAJour.ts'
import { Plan } from '../ecrans/plan/Plan.tsx'
import { Profil } from '../ecrans/Profil.tsx'
import { Progression } from '../ecrans/Progression.tsx'
import type { FicheSeanceGardee } from '../ecrans/accueil.outils.ts'
import type { DemandeLancement } from '../ecrans/lancement.ts'
import type { BilanDeCycle } from '../ecrans/bilan/tableau.outils.ts'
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
  /** La demande a été suivie : elle ne doit pas resservir. */
  onDemandeConsommee: () => void
  onOuvrirSeance: (seanceId: string) => void
  onEnregistrerProfil: (p: TypeProfil) => Promise<void>
  onMisesEnGarde: () => void
  /** Ouvrir « Mes tests », sur le bilan d'un cycle s'il est donné (H14, H34). */
  onOuvrirTests: (demande?: BilanDeCycle) => void
  onCompte: () => void
  onDonneesImportees: () => void
  /** La séance pas terminée (H10) : sa fiche, ses trois actions, et l'information « illisible » (D-5). */
  seanceGardee?: FicheSeanceGardee
  onTerminerSeanceGardee?: () => void
  onReprendreSeanceGardee?: () => void
  onAbandonnerSeanceGardee?: () => void
  reprisePerdue?: boolean
}

interface Props extends ActionsEcrans {
  espace: Espace
  onChoisirEspace: (espace: Espace) => void
  /** Augmente à chaque retour à l'accueil (logo ou « Plan ») : la page Plan referme alors ce qu'elle avait ouvert (H45). */
  retoursAccueil: number
  demande: Demande | null
  avecCompte: boolean
}

// Une seule mise en page à toutes les largeurs : la barre (en bas ou en haut selon la largeur, voir le CSS),
// les bandeaux, puis l'espace ouvert. La largeur ne décide que de la disposition (H1).
export function MiseEnPage({
  espace, onChoisirEspace, retoursAccueil, demande, onDemandeConsommee, avecCompte, profil, majPrete,
  onLancer, onAller, onOuvrirSeance, onEnregistrerProfil, onMisesEnGarde, onOuvrirTests, onCompte, onDonneesImportees,
  seanceGardee, onTerminerSeanceGardee, onReprendreSeanceGardee, onAbandonnerSeanceGardee, reprisePerdue,
}: Props) {
  const enLigne = useEnLigne()
  // La zone de contenu est la même d'un espace à l'autre : on la remonte en haut quand l'espace change, ou au retour à l'accueil.
  const zone = useRef<HTMLDivElement>(null)
  useEffect(() => { zone.current?.scrollTo(0, 0) }, [espace, retoursAccueil])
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
          {espace === 'Plan' && (
            <div className="espace espace-plan">
              <Plan
                retoursAccueil={retoursAccueil}
                profil={profil}
                onOuvrirProfil={() => onAller({ espace: 'Profil' })}
                onEnregistrerProfil={onEnregistrerProfil}
                onCompte={onCompte}
                onLancer={onLancer}
                onOuvrirDebrief={onOuvrirSeance}
                onOuvrirTests={onOuvrirTests}
                onAller={onAller}
                {...(demande?.espace === 'Plan' ? { demande } : {})}
                {...(seanceGardee ? { seanceGardee } : {})}
                {...(onTerminerSeanceGardee ? { onTerminerSeanceGardee } : {})}
                {...(onReprendreSeanceGardee ? { onReprendreSeanceGardee } : {})}
                {...(onAbandonnerSeanceGardee ? { onAbandonnerSeanceGardee } : {})}
                {...(reprisePerdue ? { reprisePerdue } : {})}
              />
            </div>
          )}
          {espace === 'Progression' && (
            <div className="espace espace-progression">
              <Progression
                profil={profil}
                onOuvrir={onOuvrirSeance}
                renseigner={demande?.espace === 'Progression' ? demande.renseigner : undefined}
                onDemandeConsommee={onDemandeConsommee}
                onOuvrirTests={() => onOuvrirTests()}
              />
            </div>
          )}
          {espace === 'Profil' && (
            <div className="espace espace-profil">
              <Profil
                profil={profil}
                onEnregistrer={onEnregistrerProfil}
                onMisesEnGarde={onMisesEnGarde}
                onCompte={onCompte}
                onDonneesImportees={onDonneesImportees}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
