import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { PastillePrise } from './PastillePrise.tsx'
import { Icone } from './Icone.tsx'
import { Confirmation } from './Confirmation.tsx'
import { Repli } from './Repli.tsx'
import { ChoixGuidage } from './ChoixGuidage.tsx'
import { EditeurResume } from './EditeurResume.tsx'
import { DansLaCase, PastilleCase, classeCase } from './RangeeSeance.tsx'
import type { Glisser } from './useGlisser.ts'
import {
  changerNiveau, etapesDepuisSeanceType, recalculerGrandesLignes,
} from './EditeurResume.outils.ts'
import { nomQualite, QUALITES, texteContreIndication, etatDe, type ContexteFiltre, type EntreeBibliotheque } from '../donnees/bibliotheque/filtres.ts'
import type { Cycle, NiveauDetail, SeancePlanifiee, VersionGroupe } from '../donnees/modele.ts'
import { ETIQUETTES_GUIDAGE, dureeVersionSolo, guidageChoisi, niveauAffiche, niveauChoisi } from '../donnees/niveaux.ts'
import { OBJECTIFS_GROUPE } from '../donnees/objectifsGroupe.ts'
import type { CouleurSalle } from '../donnees/salles.ts'
import type { EtapeSeance, ObjectifGroupe } from '../moteur/types.ts'
import { casesDepuisEtapes, type FicheVerif } from '../regles/index.ts'
import { formatDuree } from '../ecrans/plan/VuePhase.outils.ts'
import { ETIQUETTES_STATUT, type MarqueStatut } from '../ecrans/plan/seances.outils.ts'
import {
  NB_OBJECTIFS_GROUPE_MAX, TEXTE_ECHAUFFEMENT_COMMUN, copierSoloVersGroupe, duretePropose, effortParDefaut, groupePasRempli, groupeVide,
  monterOuDescendre, objectifDepuisType, objectifVide, qualiteProposee, retirerDe,
} from '../ecrans/plan/VueSemaine.outils.ts'

interface Props {
  seance: SeancePlanifiee
  cycle: Cycle
  fiches: Record<string, FicheVerif>
  entrees: Map<string, EntreeBibliotheque>
  contexte: ContexteFiltre
  couleurs: CouleurSalle[]
  /** Faite, sautée, pas faite ou remplacée : marque en tête de la fiche (O-05) ; rien n'est bloqué. */
  marque?: MarqueStatut | null
  /** Glisser une étape ou un exercice (H40) ; absent : rien ne se glisse. */
  glisser?: Glisser<AGlisser>
  /** L'étape qui vient d'être posée : elle se signale un instant. */
  nouvelle?: string
  /** Le mot d'une séance sans étape. */
  phraseVide?: string
  /** L'étape touchée : ses actions s'ouvrent sous la rangée. */
  choisie: string | undefined
  onChoisir: (id: string | undefined) => void
  /** Dit ce qui vient de changer (déplacer, retirer), dans la zone `aria-live` de l'écran. */
  onAnnoncer: (texte: string) => void
  /** La ligne qui dit le dernier geste, avec « Annuler » : juste sous la rangée, là où l'on regarde. */
  message?: ReactNode
  onChanger: (s: SeancePlanifiee) => void
  onSupprimer: () => void
  onVoirFiche: (ficheId: string) => void
  onRemplacer: (index: number) => void
  /** Ouvre les exercices, pour en ajouter un à la fin. */
  onAjouter: () => void
  /** Actions de la séance, sous la fiche. */
  pied?: ReactNode
}

/** Ce qui se glisse dans l'éditeur (H40) : un exercice de la bibliothèque, ou une étape de la séance. */
export type AGlisser = { type: 'exercice'; entree: EntreeBibliotheque } | { type: 'etape'; liste: 'solo' | 'minibloc'; index: number }

// Les étapes en petits carrés (H42) : la rangée, les actions du carré touché, puis les noms. Un carré ou un nom se glisse à une autre place ;
// un exercice se pose sur un carré pour le remplacer, ou entre deux pour s'ajouter. Au clavier, les flèches déplacent (RU-06).
function ListeEtapes({ liste, etapes, qualite, fiches, entrees, contexte, choisie, glisser, nouvelle, message, onChoisir, onAnnoncer, onChanger, onVoirFiche, onRemplacer, onAjouter }: {
  liste: 'solo' | 'minibloc'; etapes: EtapeSeance[]; qualite: SeancePlanifiee['qualite']; fiches: Record<string, FicheVerif>
  entrees: Map<string, EntreeBibliotheque>; contexte: ContexteFiltre
  /** Absents dans le mini-bloc : on n'y remplace pas, et « Ajouter » demande où. */
  onRemplacer?: (i: number) => void; onAjouter?: () => void
  message?: ReactNode
  onChanger: (e: EtapeSeance[]) => void; onVoirFiche: (id: string) => void
} & Pick<Props, 'choisie' | 'glisser' | 'nouvelle' | 'onChoisir' | 'onAnnoncer'>) {
  const zone = useRef<HTMLDivElement>(null)
  const cases = casesDepuisEtapes(etapes, qualite, fiches)
  const index = etapes.findIndex((e) => e.id === choisie)
  const etape = etapes[index]
  // Le bouton touché a disparu ou s'est éteint : le focus va au carré de cette place, sinon à la zone (RU-14).
  const viser = (i: number) => setTimeout(() => {
    const carres = zone.current?.querySelectorAll<HTMLElement>('.rangee-case')
    ;(carres?.[Math.min(i, carres.length - 1)] ?? zone.current)?.focus()
  }, 0)
  const retirer = (i: number) => {
    onChoisir(undefined) // d'abord : choisir efface le message, qui porte « Annuler »
    onChanger(retirerDe(etapes, i))
    onAnnoncer(`« ${etapes[i].titre} » n’est plus dans ta séance.`)
    viser(i)
  }
  // Au clavier, les flèches déplacent le carré qui a le focus : c'est l'équivalent du glisser (RU-06, H44).
  const deplacerAuClavier = (e: KeyboardEvent, i: number) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    const sens = e.key === 'ArrowLeft' ? -1 : 1
    if (etapes[i + sens] === undefined) return
    onChanger(monterOuDescendre(etapes, i, sens))
    onAnnoncer(`« ${etapes[i].titre} » est maintenant en position ${i + sens + 1}.`)
    viser(i + sens)
  }
  const tenue = glisser?.enCours?.objet
  const depot = glisser?.enCours?.depot?.liste === liste ? glisser.enCours.depot : undefined
  const etatsDe = (e: EtapeSeance, i: number) => [
    tenue?.type === 'etape' && tenue.liste === liste && tenue.index === i ? 'tenue' : '',
    depot?.sur && depot.position === i ? 'depot-sur' : '',
    depot && !depot.sur && depot.position === i ? 'depot-avant' : '',
    depot && !depot.sur && depot.position === etapes.length && i === etapes.length - 1 ? 'depot-apres' : '',
    nouvelle === e.id ? 'nouvelle' : '',
  ].filter(Boolean).join(' ')
  const basculer = (e: EtapeSeance) => onChoisir(e.id === choisie ? undefined : e.id)

  return (
    <div className="etapes-seance" ref={zone} tabIndex={-1}>
      <ol className="rangee-seance" aria-label="Tes exercices, dans l’ordre" data-depot={liste} data-rangee>
        {etapes.map((e, i) => (
          <li key={e.id} className={etatsDe(e, i)} data-ligne>
            <button type="button" className={classeCase(cases[i])} data-poignee="cote" aria-pressed={e.id === choisie}
              aria-label={`Étape ${i + 1} sur ${etapes.length} : ${e.titre}, ${formatDuree(e.dureeMin) ?? 'durée non précisée'}`}
              aria-keyshortcuts="ArrowLeft ArrowRight" onKeyDown={(ev) => deplacerAuClavier(ev, i)}
              onClick={() => basculer(e)} {...glisser?.prise({ type: 'etape', liste, index: i }, e.titre)}><DansLaCase c={cases[i]} /></button>
          </li>
        ))}
        {onAjouter && <li><button type="button" className="rangee-plus" aria-label="Ajouter un exercice" onClick={onAjouter}><Icone nom="ajouter" taille={24} /></button></li>}
      </ol>

      {etape && (
        <div className="etape-choisie" role="group" aria-label={`Actions pour « ${etape.titre} »`}>
          <div className="etape-choisie-tete">
            <p><strong>{etape.titre}</strong> <span className="texte-3">{[nomQualite(cases[index].qualite), formatDuree(etape.dureeMin)].filter(Boolean).join(' · ')}</span></p>
            {etape.origine && <button type="button" className="bouton-discret" aria-haspopup="dialog" onClick={() => onVoirFiche(etape.origine!.refId)}>Voir la fiche</button>}
          </div>
          <div className="etape-boutons">
            {onRemplacer && <button type="button" className="bouton-second" onClick={() => onRemplacer(index)}>Remplacer</button>}
            <button type="button" className="bouton-second etape-retirer" onClick={() => retirer(index)}>Retirer</button>
          </div>
        </div>
      )}
      {/* Sous les boutons : quand il arrive, aucun bouton ne bouge sous le doigt. */}
      {message}

      <ol className="etapes-liste" data-depot={liste}>
        {etapes.map((e, i) => {
          const entree = e.origine ? entrees.get(e.origine.refId) : undefined
          const etat = entree ? etatDe(entree, contexte) : undefined
          return (
            <li key={e.id} className={etatsDe(e, i)} data-ligne {...glisser?.prise({ type: 'etape', liste, index: i }, e.titre)}>
              <button type="button" className="etape-ligne" aria-pressed={e.id === choisie} onClick={() => basculer(e)}>
                <PastilleCase c={cases[i]} />
                <span className="etape-corps">
                  <span className="etape-titre">{e.titre}</span>
                  <span className="fiche-grille-etiquettes">
                    {etat && etat.manques.length > 0 && <span className="etiquette attente" title={etat.manques.join(' ; ')}>Prérequis</span>}
                    {entree?.aVerifier !== undefined && <span className="etiquette contour" title={entree.aVerifier}>Réglage estimé</span>}
                    {e.origine?.source === 'perso' && <span className="etiquette">Perso</span>}
                  </span>
                  {etat && etat.contreIndications.length > 0 && <span className="texte-3 message-erreur">{texteContreIndication(etat.contreIndications)}</span>}
                </span>
                <span className="donnee">{formatDuree(e.dureeMin) ?? '—'}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function ChampNombre({ libelle, valeur, options, formate, vide, onChoisir }: {
  libelle: string; valeur: number | undefined; options: number[]; formate: (n: number) => string; vide?: string; onChoisir: (n: number | undefined) => void
}) {
  const id = useId()
  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <select id={id} value={valeur ?? ''} onChange={(e) => onChoisir(e.target.value === '' ? undefined : Number(e.target.value))}>
        {vide !== undefined && <option value="">{vide}</option>}
        {options.map((n) => <option key={n} value={n}>{formate(n)}</option>)}
      </select>
    </div>
  )
}

function ObjectifGroupeEditeur({ numero, objectif, peutRetirer, couleurs, fichesGroupe, onChanger, onRetirer }: {
  numero: number; objectif: ObjectifGroupe; peutRetirer: boolean; couleurs: CouleurSalle[]; fichesGroupe: EntreeBibliotheque[]
  onChanger: (o: ObjectifGroupe) => void; onRetirer: () => void
}) {
  const idLibelle = useId()
  const idType = useId()
  const idFiche = useId()
  const idCouleur = useId()
  const couleur = couleurs.find((c) => c.nom === objectif.couleurConseillee)
  const change = (partiel: Partial<ObjectifGroupe>) => onChanger({ ...objectif, ...partiel })
  const sans = (cle: 'couleurConseillee' | 'blocs' | 'essaisMaxParBloc' | 'ficheReference'): ObjectifGroupe => {
    const { [cle]: _retire, ...reste } = objectif
    return reste
  }
  return (
    <fieldset className="objectif-groupe">
      <legend className="libelle">Objectif {numero}</legend>
      <div className="champ">
        <label htmlFor={idLibelle}>Libellé</label>
        <input id={idLibelle} value={objectif.libelle} maxLength={120} placeholder="3 blocs à ta limite, 4 essais max chacun"
          onChange={(e) => change({ libelle: e.target.value })} />
      </div>
      <div className="objectif-grille">
        <ChampNombre libelle="Cible" valeur={objectif.cible} options={Array.from({ length: 12 }, (_, i) => i + 1)} formate={String}
          onChoisir={(n) => n !== undefined && change({ cible: n })} />
        <div className="champ">
          <label htmlFor={`${idLibelle}-compte`}>Ce qu’on compte</label>
          <select id={`${idLibelle}-compte`} value={objectif.compte} onChange={(e) => change({ compte: e.target.value as ObjectifGroupe['compte'] })}>
            <option value="blocs_notes">Blocs réussis</option>
            <option value="flashs">Flashs</option>
          </select>
        </div>
        <ChampNombre libelle="Blocs" valeur={objectif.blocs} options={Array.from({ length: 10 }, (_, i) => i + 1)} formate={String} vide="Non précisé"
          onChoisir={(n) => onChanger(n === undefined ? sans('blocs') : { ...objectif, blocs: n })} />
        <ChampNombre libelle="Essais max par bloc" valeur={objectif.essaisMaxParBloc} options={[1, 2, 3, 4, 5, 6]} formate={String} vide="Non précisé"
          onChoisir={(n) => onChanger(n === undefined ? sans('essaisMaxParBloc') : { ...objectif, essaisMaxParBloc: n })} />
        <div className="champ">
          <label htmlFor={idCouleur}>Couleur conseillée</label>
          <div className="objectif-couleur">
            {couleur && <PastillePrise couleur={couleur.hex} nom={couleur.nom} />}
            <select id={idCouleur} value={objectif.couleurConseillee ?? ''}
              onChange={(e) => onChanger(e.target.value === '' ? sans('couleurConseillee') : { ...objectif, couleurConseillee: e.target.value })}>
              <option value="">Aucune</option>
              {couleurs.map((c) => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="objectif-grille">
        <div className="champ">
          <label htmlFor={idType}>Choisir un objectif type</label>
          {/* La valeur suit le modèle appliqué : au clavier, les flèches passent d'un objectif type au suivant. */}
          <select id={idType} value={objectif.modeleId ?? ''} onChange={(e) => { const t = OBJECTIFS_GROUPE.find((o) => o.id === e.target.value); if (t) onChanger(objectifDepuisType(t)) }}>
            <option value="">Catalogue…</option>
            {OBJECTIFS_GROUPE.map((o) => <option key={o.id} value={o.id}>{o.libelle}</option>)}
          </select>
        </div>
        <div className="champ">
          <label htmlFor={idFiche}>Tiré d’un exercice</label>
          <select id={idFiche} value={objectif.ficheReference ?? ''} onChange={(e) => {
            if (e.target.value === '') { onChanger(sans('ficheReference')); return }
            const fiche = fichesGroupe.find((f) => f.id === e.target.value)
            change({ ficheReference: e.target.value, ...(objectif.libelle.trim() === '' && fiche ? { libelle: fiche.nom } : {}) })
          }}>
            <option value="">Aucun</option>
            {fichesGroupe.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
        </div>
      </div>
      {peutRetirer && <button type="button" className="bouton-texte objectif-retirer" onClick={onRetirer}>Retirer l’objectif {numero}</button>}
    </fieldset>
  )
}

// Le nom se modifie en place ; il est enregistré à la sortie du champ. La `key` le remet à jour quand le nom enregistré change.
function NomEditable({ nom, onChanger }: { nom: string; onChanger: (nom: string) => void }) {
  const [saisie, setSaisie] = useState(nom)
  const valider = () => {
    const propre = saisie.trim()
    if (propre === '') setSaisie(nom)
    else if (propre !== nom) onChanger(propre)
  }
  return (
    <input className="fiche-seance-nom" aria-label="Nom de la séance" value={saisie} maxLength={60}
      onChange={(e) => setSaisie(e.target.value)} onBlur={valider} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }} />
  )
}

// La fiche d'une séance (O-05) : en-tête, réglages choisis, puis la version solo ou la version groupe.
// Le niveau choisi décide de l'éditeur de la version solo ; changer de niveau n'efface rien (R-9).
export function FicheSeance({ seance, cycle, fiches, entrees, contexte, couleurs, marque, glisser, nouvelle, choisie, message, phraseVide = 'Cette séance n’a pas encore d’exercices.', onChoisir, onAnnoncer, onChanger, onSupprimer, onVoirFiche, onRemplacer, onAjouter, pied }: Props) {
  const [version, setVersion] = useState<'solo' | 'groupe'>('solo')
  const [recalculer, setRecalculer] = useState(false)
  const idQualite = useId()
  const surGroupe = version === 'groupe'
  const groupe = seance.groupe
  const actuelle = surGroupe && groupe ? groupe : seance.solo
  const nomEnregistre = actuelle.nom

  const changerSolo = (partiel: Partial<SeancePlanifiee['solo']>) => onChanger({ ...seance, solo: { ...seance.solo, ...partiel } })
  const changerGroupe = (g: VersionGroupe) => onChanger({ ...seance, groupe: g })
  const changerVersion = (partiel: { durete?: 'dure' | 'legere'; effortPrevu?: number | undefined; nom?: string }) => {
    const { effortPrevu: _e, ...sansEffort } = actuelle
    const base = 'effortPrevu' in partiel ? sansEffort : actuelle
    const suivant = { ...base, ...(partiel.durete ? { durete: partiel.durete } : {}), ...(partiel.nom !== undefined ? { nom: partiel.nom } : {}),
      ...(partiel.effortPrevu !== undefined ? { effortPrevu: partiel.effortPrevu } : {}) }
    if (surGroupe && groupe) changerGroupe(suivant as VersionGroupe)
    else changerSolo(suivant)
  }

  const proposeeQualite = qualiteProposee(seance.solo.etapes, fiches)
  const proposeeDurete = duretePropose(seance.solo, fiches)
  const niveau = niveauAffiche(seance, cycle)
  const choisi = niveauChoisi(seance, cycle)
  const changerSoloEntier = (solo: SeancePlanifiee['solo']) => onChanger({ ...seance, solo })
  const choisirNiveau = (n: NiveauDetail) => onChanger(changerNiveau(seance, n))
  const duree = surGroupe ? (groupe?.dureeMin ?? 0) : dureeVersionSolo(seance.solo)
  const fichesGroupe = [...entrees.values()].filter((e) => e.groupe)

  const { etapes } = seance.solo
  const resumeDAbord = !surGroupe && choisi !== 'detaille' && etapes.length === 0
    && ((seance.solo.parties?.length ?? 0) > 0 || (seance.solo.recommandation ?? '') !== '')
  const editeurResume = (
    <EditeurResume seance={seance} niveau={choisi === 'simple' ? 'simple' : 'grandes_lignes'} fiches={fiches} entrees={entrees} contexte={contexte}
      onChanger={changerSoloEntier} />
  )
  const communs = {
    qualite: seance.qualite, fiches, entrees, contexte, choisie, onChoisir, onAnnoncer, onVoirFiche,
    ...(glisser ? { glisser } : {}), ...(nouvelle !== undefined ? { nouvelle } : {}),
  }
  const depotVide = glisser?.enCours?.depot?.liste === (surGroupe ? 'minibloc' : 'solo')

  const guidage = guidageChoisi(seance, cycle)
  const choixNiveau = <ChoixGuidage className="fiche-seance-niveau" choisi={guidage} onChoisir={(g) => choisirNiveau(g)} />

  const reglages = (
    <section className="fiche-seance-reglages" aria-label="Réglages de la séance">
      <fieldset className="question">
        <legend className="libelle">Dureté</legend>
        <div className="choix deux">
          <button type="button" aria-pressed={actuelle.durete === 'dure'} onClick={() => changerVersion({ durete: 'dure' })}>Dure</button>
          <button type="button" aria-pressed={actuelle.durete === 'legere'} onClick={() => changerVersion({ durete: 'legere' })}>Légère</button>
        </div>
        {!surGroupe && proposeeDurete !== seance.solo.durete && (
          <p className="texte-3">
            Les étapes proposent « {proposeeDurete === 'dure' ? 'dure' : 'légère'} ».{' '}
            <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => changerVersion({ durete: proposeeDurete })}>La prendre</button>
          </p>
        )}
      </fieldset>
      <div className="champ">
        <label htmlFor={idQualite}>Qualité dominante</label>
        <select id={idQualite} value={seance.qualite} onChange={(e) => onChanger({ ...seance, qualite: e.target.value as SeancePlanifiee['qualite'] })}>
          {QUALITES.map((q) => <option key={q} value={q}>{nomQualite(q)}</option>)}
        </select>
        {proposeeQualite !== undefined && proposeeQualite !== seance.qualite && (
          <span className="texte-3">
            La première étape travaille « {nomQualite(proposeeQualite).toLowerCase()} ».{' '}
            <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => onChanger({ ...seance, qualite: proposeeQualite })}>La prendre</button>
          </span>
        )}
      </div>
      <ChampNombre libelle="Effort prévu" valeur={actuelle.effortPrevu} options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} formate={(n) => `${n} sur 10`}
        vide={`Par défaut (${effortParDefaut(actuelle.durete)})`} onChoisir={(n) => changerVersion({ effortPrevu: n })} />
    </section>
  )

  return (
    <article className="fiche fiche-seance" tabIndex={-1} aria-label={`Séance : ${seance.solo.nom}${marque ? `, ${ETIQUETTES_STATUT[marque.statut].toLowerCase()}` : ''}`}>
      {marque && (
        <div className="pile">
          <p className="mention">{ETIQUETTES_STATUT[marque.statut]}</p>
          <p className="texte-3">{marque.phrase}</p>
        </div>
      )}
      <header className="fiche-seance-tete">
        <span className={actuelle.durete === 'dure' ? 'etiquette' : 'etiquette contour'}>{actuelle.durete === 'dure' ? 'Dure' : 'Légère'}</span>
        <NomEditable key={`${version}-${nomEnregistre}`} nom={nomEnregistre} onChanger={(nom) => changerVersion({ nom })} />
        <span className="donnee" aria-label={surGroupe && duree === 0 ? 'Durée non précisée' : `Durée ${formatDuree(duree) ?? 'nulle'}`}>{formatDuree(duree) ?? '—'}</span>
        <div className="choix deux fiche-seance-version" role="group" aria-label="Version affichée">
          <button type="button" aria-pressed={!surGroupe} onClick={() => setVersion('solo')}>SOLO</button>
          <button type="button" aria-pressed={surGroupe} onClick={() => setVersion('groupe')}>GROUPE</button>
        </div>
      </header>

      {/* Une séance écrite en grandes lignes, sans étapes : son texte passe d'abord. */}
      {resumeDAbord && editeurResume}

      {!surGroupe && (
        <section tabIndex={-1} aria-label="Étapes de la version solo" className="pile">
          {etapes.length === 0 ? (
            <div data-depot="solo" className={`depot-vide${depotVide ? ' vise' : ''}`}>
              <p>{phraseVide}</p>
              {etapesDepuisSeanceType(seance) !== undefined && (
                <button type="button" className="bouton-second" onClick={() => changerSolo({ etapes: etapesDepuisSeanceType(seance) ?? [] })}>
                  Remplir depuis la séance type
                </button>
              )}
            </div>
          ) : <ListeEtapes liste="solo" etapes={etapes} {...communs} message={message}
                onChanger={(suite) => changerSolo({ etapes: suite })} onRemplacer={onRemplacer} onAjouter={onAjouter} />}
          {etapes.length === 0 && message}
        </section>
      )}

      <Confirmation ouverte={recalculer} titre="Recalculer les grandes lignes ?"
        texte="Tes grandes lignes écrites seront remplacées par celles calculées depuis les étapes."
        libelleAction="Recalculer" onRester={() => setRecalculer(false)}
        onAction={() => { setRecalculer(false); changerSoloEntier(recalculerGrandesLignes(seance.solo)) }} />

      {surGroupe && !groupe && (
        <section className="pile">
          <p className="texte-2">Cette séance n’a pas de version groupe.</p>
          <button type="button" className="bouton-second" onClick={() => changerGroupe(groupeVide(seance.solo))}>Créer la version groupe</button>
        </section>
      )}

      {surGroupe && groupe && (
        <section aria-label="Version groupe" className="pile-large">
          <p className="information"><Icone nom="groupe" taille={20} /><span>{TEXTE_ECHAUFFEMENT_COMMUN}</span></p>
          <div className="pile">
            <fieldset className="question">
              <legend className="libelle">Mini-bloc solo</legend>
              <div className="choix trois">
                <button type="button" aria-pressed={groupe.miniBloc === undefined}
                  onClick={() => { const { miniBloc: _m, ...reste } = groupe; changerGroupe(reste) }}>Aucun</button>
                {(['avant', 'apres'] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={groupe.miniBloc?.moment === m}
                    onClick={() => changerGroupe({ ...groupe, miniBloc: { moment: m, etapes: groupe.miniBloc?.etapes ?? [] } })}>{m === 'avant' ? 'Avant' : 'Après'}</button>
                ))}
              </div>
            </fieldset>
            {groupe.miniBloc && (
              <div>
                {groupe.miniBloc.etapes.length === 0
                  ? <p data-depot="minibloc" className={`depot-vide${depotVide ? ' vise' : ''}`}>Mini-bloc vide : « Ajouter un exercice » propose ensuite « Dans le mini-bloc ».</p>
                  : <ListeEtapes liste="minibloc" etapes={groupe.miniBloc.etapes} {...communs}
                      onChanger={(suite) => changerGroupe({ ...groupe, miniBloc: { moment: groupe.miniBloc!.moment, etapes: suite } })} />}
              </div>
            )}
            {message}
          </div>
          <div className="pile-large">
            {groupe.objectifs.map((o, i) => (
              <ObjectifGroupeEditeur key={i} numero={i + 1} objectif={o} peutRetirer={groupe.objectifs.length > 1} couleurs={couleurs} fichesGroupe={fichesGroupe}
                onChanger={(n) => changerGroupe({ ...groupe, objectifs: groupe.objectifs.map((x, j) => (j === i ? n : x)) })}
                onRetirer={() => changerGroupe({ ...groupe, objectifs: retirerDe(groupe.objectifs, i) })} />
            ))}
            {groupe.objectifs.length < NB_OBJECTIFS_GROUPE_MAX && (
              <button type="button" className="bouton-second" onClick={() => changerGroupe({ ...groupe, objectifs: [...groupe.objectifs, objectifVide()] })}>Ajouter un objectif</button>
            )}
          </div>
          <ChampNombre libelle="Durée annoncée" valeur={groupe.dureeMin} options={Array.from({ length: 11 }, (_, i) => 30 + i * 15)} formate={(n) => formatDuree(n) ?? ''} vide="Non précisée"
            onChoisir={(n) => { const { dureeMin: _d, ...reste } = groupe; changerGroupe(n === undefined ? reste : { ...reste, dureeMin: n }) }} />
          <ChampNombre libelle="Repos conseillé entre deux blocs" valeur={groupe.reposConseilleS} options={Array.from({ length: 11 }, (_, i) => 60 + i * 30)}
            formate={(n) => `${Math.floor(n / 60)} min${n % 60 ? ` ${n % 60} s` : ''}`} onChoisir={(n) => n !== undefined && changerGroupe({ ...groupe, reposConseilleS: n })} />
        </section>
      )}

      {surGroupe && (
        <footer className="fiche-seance-pied">
          {groupePasRempli(groupe) && <p className="information"><Icone nom="information" taille={20} /><span>La version groupe n’est pas encore remplie.</span></p>}
          {groupe && <button type="button" className="bouton-second" onClick={() => changerGroupe(copierSoloVersGroupe(seance.solo, groupe))}>Copier depuis la version solo</button>}
          {groupe && <p className="texte-3">Copie le nom, la dureté et l’effort prévu de la version solo.</p>}
        </footer>
      )}

      {/* L'action principale passe avant « Retirer la séance » : elle suit le contenu qu'elle complète. */}
      {pied}

      {/* Les réglages se touchent rarement : après le contenu, pas devant. */}
      <div>
        {!surGroupe && choisi !== 'detaille' && !resumeDAbord && <Repli pliablePartout titre="Résumé de la séance">{editeurResume}</Repli>}
        {!surGroupe && <Repli pliablePartout titre={`Pendant la séance : ${ETIQUETTES_GUIDAGE[guidage].toLowerCase()}`}>
          {choixNiveau}
          {choisi === 'detaille' && niveau !== 'detaille' && <p className="texte-3">Cette séance n’a pas encore d’étapes : elle se fera en bref.</p>}
        </Repli>}
        <Repli pliablePartout titre="Réglages de la séance" resume={`${actuelle.durete === 'dure' ? 'Dure' : 'Légère'} · effort ${actuelle.effortPrevu ?? effortParDefaut(actuelle.durete)}`}>{reglages}</Repli>
      </div>
      <button type="button" className="bouton-texte fiche-seance-retirer" onClick={onSupprimer}>Retirer la séance</button>
    </article>
  )
}
