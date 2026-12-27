import type { ReactNode } from 'react'
import { chiffresBlocs } from '../donnees/debrief.ts'
import type { Salle } from '../donnees/salles.ts'
import type { BlocGrimpe } from '../moteur/types.ts'
import { Icone } from './Icone.tsx'
import { libelleResultat } from './blocs.outils.ts'
import { PastillePrise } from './PastillePrise.tsx'
import '../styles/blocs.css'

/** Le dessin d'une case, comme sur la frise : pleine = enchaîné, contour = pas encore. Le chiffre dit les essais, l'éclair le flash. */
const classeCase = (b: Pick<BlocGrimpe, 'resultat'>) => (b.resultat === 'non_enchaine' ? 'case-bloc pas-encore' : 'case-bloc')
const dessin = (b: Pick<BlocGrimpe, 'essais' | 'resultat'>, taille = 22) => (b.resultat === 'flash' ? <Icone nom="flash" taille={taille} /> : b.essais)

/**
 * Les blocs d'une séance, avec la grammaire de la frise : une ligne par couleur de la salle, une case par bloc.
 * Avec `onAjouter` et `onOuvrir`, toute la salle se montre et tout se touche ; sans, on ne fait que lire (débrief).
 */
export function CarteBlocs({ salle, blocs, conseillee, idAjouter, onAjouter, onOuvrir }: {
  salle: Salle
  blocs: BlocGrimpe[]
  /** La couleur conseillée par l'objectif en cours. */
  conseillee?: string
  /** L'identifiant du « + » d'une couleur : le focus y revient quand on retire un bloc. */
  idAjouter?: (couleur: string) => string
  onAjouter?: (couleur: string) => void
  onOuvrir?: (index: number) => void
}) {
  const couleurs: { nom: string; hex?: string }[] = [...salle.couleurs]
  // Des blocs notés dans une autre salle peuvent avoir une couleur que celle-ci n'a pas : on les montre quand même.
  for (const b of blocs) if (!couleurs.some((c) => c.nom === b.couleur)) couleurs.push({ nom: b.couleur })
  const lignes = couleurs
    .map((c) => ({ ...c, siens: blocs.map((bloc, index) => ({ bloc, index })).filter((x) => x.bloc.couleur === c.nom) }))
    .filter((l) => onAjouter || l.siens.length > 0)

  return (
    <ul className="carte-blocs">
      {lignes.map(({ nom, hex, siens }) => {
        const { tentes, enchaines } = chiffresBlocs({ blocs: siens.map((x) => x.bloc) })
        return (
          <li key={nom} className={nom === conseillee ? 'ligne-blocs conseillee' : 'ligne-blocs'}>
            <span className="ligne-blocs-couleur">
              <PastillePrise couleur={hex ?? 'var(--surface-creuse)'} nom={nom} />
              {nom}
              {nom === conseillee && <small>Conseillée</small>}
            </span>
            <ul className="ligne-blocs-cases" aria-label={`Blocs, ${nom.toLowerCase()}`}>
              {siens.map(({ bloc, index }) => (
                <li key={index}>
                  {onOuvrir ? (
                    <button type="button" className={classeCase(bloc)} aria-label={`${nom}, ${libelleResultat(bloc)} : modifier`} onClick={() => onOuvrir(index)}>
                      {dessin(bloc)}
                    </button>
                  ) : (
                    <span className={classeCase(bloc)} role="img" aria-label={libelleResultat(bloc)}>{dessin(bloc, 16)}</span>
                  )}
                </li>
              ))}
            </ul>
            {onAjouter
              ? (
                <button type="button" id={idAjouter?.(nom)} className="bouton-second ajouter-bloc" aria-label={`Noter un bloc, ${nom.toLowerCase()}`} onClick={() => onAjouter(nom)}>
                  <Icone nom="ajouter" />
                </button>
              )
              : <span className="donnee" role="img" aria-label={`${enchaines} enchaînés sur ${tentes}`}>{enchaines}/{tentes}</span>}
          </li>
        )
      })}
    </ul>
  )
}

/** Ce que veulent dire les cases, sous la carte. */
export function LegendeBlocs() {
  const ligne = (b: Pick<BlocGrimpe, 'essais' | 'resultat'>, texte: ReactNode) => (
    <li><span className={classeCase(b)} aria-hidden="true">{dessin(b, 14)}</span>{texte}</li>
  )
  return (
    <ul className="legende-blocs">
      {ligne({ essais: 1, resultat: 'flash' }, 'Flashé')}
      {ligne({ essais: 3, resultat: 'enchaine' }, 'Enchaîné en 3')}
      {ligne({ essais: 2, resultat: 'non_enchaine' }, 'Pas encore')}
    </ul>
  )
}
