import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { PanneauLateral } from '../../composants/PanneauLateral.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { Chrono } from '../Chrono.tsx'
import {
  nomQualite, texteContreIndication, TERRAINS, type ContexteFiltre, type EntreeBibliotheque, type EtatEntree,
} from '../../donnees/bibliotheque/filtres.ts'
import { lignesContexte, lignesPrerequis, phraseLimiteSemaine, phraseReference } from '../../donnees/bibliotheque/lignesFiche.ts'
import {
  appliquerReglages, bornesReglages, decrireForme, dureeCourte, estCeluiDeLaFiche, type Borne, type DemandeReglages,
} from '../../donnees/bibliotheque/reglages.ts'
import type { Forme } from '../../donnees/bibliotheque/types.ts'
import type { ExercicePerso } from '../../donnees/modele.ts'
import { NOMS_ZONES } from '../../regles/reglesParDefaut.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { Fleches } from '../plan/Fleches.tsx'

export interface DonneesFiche {
  entree: EntreeBibliotheque
  etat: EtatEntree
  forme: Forme // comment la fiche s'exécute : chrono, liste ou essais
  reference?: ExercicePerso['reference'] // exercice personnel seulement
  contexte: ContexteFiltre // profil et douleurs, pour dire l'état des prérequis
}

// Valeurs proposées dans une liste : de la borne basse à la borne haute, au pas de la borne.
function valeursDe(b: Borne): number[] {
  const valeurs: number[] = []
  for (let v = b.min; v <= b.max; v += b.pas) valeurs.push(v)
  return valeurs
}

function ChoixReglage({ id, libelle, aide, borne, valeur, formate, onChoisir }: {
  id: string; libelle: string; aide: string; borne: Borne; valeur: number; formate: (n: number) => string; onChoisir: (n: number) => void
}) {
  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <select id={id} value={valeur} aria-describedby={`${id}-aide`} onChange={(e) => onChoisir(Number(e.target.value))}>
        {valeursDe(borne).map((v) => <option key={v} value={v}>{formate(v)}</option>)}
      </select>
      <span id={`${id}-aide`} className="texte-3">{aide}</span>
    </div>
  )
}

// Aperçu du chrono : la même horloge que pendant la séance ; rien n'est enregistré : ce n'est pas une séance.
// Échap est géré par le panneau (qui ferme l'aperçu d'abord).
export function ApercuChrono({ entree, forme, onFermer }: { entree: EntreeBibliotheque; forme: Extract<Forme, { forme: 'chrono' }>; onFermer: () => void }) {
  const volet = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const origine = document.activeElement instanceof HTMLElement ? document.activeElement : null
    volet.current?.querySelector('button')?.focus()
    return () => { if (origine?.isConnected) origine.focus({ preventScroll: true }) }
  }, [])
  return (
    <div ref={volet} className="apercu-chrono" role="dialog" aria-modal="true" aria-label={`Aperçu du chrono : ${entree.nom}`}>
      <p className="apercu-bandeau surtitre">Aperçu · rien n’est enregistré · ce n’est pas une séance</p>
      <Chrono titre={entree.nom} detail={forme.detail} mot={forme.mot} config={forme.config} onQuitter={onFermer} />
    </div>
  )
}

/** Ce que la carte des exercices ajoute à la fiche : où l'on en est, le voisin d'avant et d'après, le retour d'un ajout. */
export interface SurLaCarte {
  situation: string // « déjà fait, prévu mardi 29 décembre »
  position?: { rang: number; total: number; precedent?: () => void; suivant?: () => void }
  message?: ReactNode
}

// Écran O-07 : tout savoir d'un protocole avant de le poser dans le plan. Rien n'est enregistré : ce n'est pas une séance.
// Le panneau est plein écran sous 1 024 px (src/styles/exercices.css), ou une feuille du bas depuis la carte (`carte`).
// `onAjouter` : posé par l’éditeur de séance (« Ajouter au plan ») ou par la carte (« Ajouter à une séance ») ;
// `libelleAjouter` : quand la séance est déjà choisie. Sans `onAjouter`, le bouton n'existe pas.
export function FicheDetail({ donnees, onFermer, onAjouter, libelleAjouter, carte }: {
  donnees: DonneesFiche; onFermer: () => void; onAjouter?: () => void; libelleAjouter?: string; carte?: SurLaCarte
}) {
  const { entree, etat, forme, reference, contexte } = donnees
  const idTitre = useId()
  const idSeries = useId()
  const idRepos = useId()
  const [demande, setDemande] = useState<DemandeReglages>({})
  const [apercu, setApercu] = useState(false)
  const [idVu, setIdVu] = useState(entree.id)
  const article = useRef<HTMLElement>(null)
  // ‹ › changent d'exercice sans refermer le panneau : les réglages essayés repartent de la fiche, la lecture du haut.
  if (idVu !== entree.id) { setIdVu(entree.id); setDemande({}); setApercu(false) }
  useEffect(() => { article.current?.parentElement?.scrollTo(0, 0) }, [entree.id])

  const config = forme.forme === 'chrono' ? forme.config : undefined
  const bornes = useMemo(() => (config ? bornesReglages(config) : {}), [config])
  // Toujours ramenés dans les bornes de la fiche, même si la demande en sort.
  const reglee = useMemo(() => (config ? appliquerReglages(config, demande) : undefined), [config, demande])
  const modifie = config !== undefined && !estCeluiDeLaFiche(config, demande)

  const terrain = TERRAINS.find((t) => t.valeur === entree.terrain)?.nom
  const prerequis = lignesPrerequis(entree.fiche.prerequis, contexte.profil, contexte.aujourdhui)
  const zones = entree.fiche.contreIndications
  const phraseReferenceLivre = phraseReference(reference)

  // « Ajouter au plan » n'existe que là où il fait quelque chose (éditeur de séance) :
  // pas de bouton désactivé qui encombre l'écran (OU § 7.13, H2). Sans action, pas de pied du tout.
  const pied = onAjouter || config ? (
    <>
      {onAjouter && (
        <button type="button" className="bouton principal" {...(libelleAjouter === undefined ? { 'aria-haspopup': 'dialog' as const } : {})} onClick={onAjouter}>
          <strong>{libelleAjouter ?? (carte ? 'Ajouter à une séance' : 'Ajouter au plan')}</strong>
        </button>
      )}
      {config && (
        <button type="button" className="bouton-second" aria-haspopup="dialog" onClick={() => setApercu(true)}>Essayer le chrono</button>
      )}
    </>
  ) : undefined

  return (
    <PanneauLateral
      idTitre={idTitre}
      // Échap et croix : l'aperçu d'abord, puis le panneau.
      onFermer={() => (apercu ? setApercu(false) : onFermer())}
      onFermeture={onFermer}
      pied={pied}
      bas={carte !== undefined}
      tete={carte?.position && (
        <div className="fenetre-tete">
          <p className="mention" aria-live="polite">{carte.position.rang} sur {carte.position.total}<span className="pour-lecteur"> : {entree.nom}</span></p>
          <Fleches libellePrecedent="Exercice précédent" libelleSuivant="Exercice suivant" precedent={carte.position.precedent} suivant={carte.position.suivant} />
        </div>
      )}
      superposition={apercu && forme.forme === 'chrono' && reglee ? (
        <ApercuChrono entree={entree} forme={{ ...forme, config: reglee }} onFermer={() => setApercu(false)} />
      ) : undefined}
    >
      <article className="fiche-detail" ref={article}>
        {carte?.message}
        <div className="pile">
          <p className="surtitre">{nomQualite(entree.qualite)} · {entree.dureeMin} min</p>
          <ul className="fiche-grille-etiquettes">
            <li><span className="etiquette contour">{entree.preuve}</span></li>
            {entree.origine === 'perso' && <li><span className="etiquette">Perso</span></li>}
            {entree.fiche.estTest && <li><span className="etiquette contour">Test</span></li>}
            {entree.aLaMain !== undefined && <li><span className="etiquette">À la main seulement</span></li>}
          </ul>
          <h2 id={idTitre} tabIndex={-1} className="titre moyen">{entree.nom}</h2>
          {carte && <p className="donnee">{majuscule(carte.situation)}</p>}
        </div>

        {entree.aLaMain !== undefined && (
          <p className="texte-2">Ni l’app ni l’entraîneur ne la proposent ; tu peux l’ajouter à la main. Raison : {entree.aLaMain}</p>
        )}

        <p>{entree.consigne}</p>

        {/* Depuis la carte, ce qui manque se lit tout de suite : la case en contour vient de le dire. */}
        {carte && etat.manques.length > 0 && (
          <p className="information"><Icone nom="information" taille={20} /><span><strong>Il te manque :</strong> {etat.manques.join(' ; ')}.</span></p>
        )}

        {/* Contre-indication : annoncée à l'ouverture, sans surface rouge. Elle avertit, elle ne bloque rien. */}
        {etat.contreIndications.length > 0 && (
          <Avertissement niveau="information" titre={texteContreIndication(etat.contreIndications)}>
            Ne fais pas cet exercice avec cette douleur. Choisis-en un qui ne la sollicite pas, ou demande conseil à un professionnel.
          </Avertissement>
        )}

        <section className="fiche-detail-section" aria-labelledby={`${idTitre}-reglages`}>
          <h3 id={`${idTitre}-reglages`} className="surtitre">Réglages</h3>
          <p className="donnee fiche-detail-reglages" aria-live="polite">{reglee && forme.forme === 'chrono' ? decrireForme({ ...forme, config: reglee }) : decrireForme(forme)}</p>
          {forme.forme === 'liste' && <ol className="fiche-detail-etapes">{forme.elements.map((e) => <li key={e}>{e}</li>)}</ol>}
          {config && (bornes.series || bornes.reposSeriesS) && (
            <div className="pile">
              <p className="texte-3">Pour l’essai du chrono, tu peux faire moins de séries ou te reposer plus. Jamais l’inverse : la fiche reste la limite.</p>
              {bornes.series && reglee && (
                <ChoixReglage id={idSeries} libelle="Séries" borne={bornes.series} valeur={reglee.series} formate={String}
                  aide={`La fiche en prévoit ${config.series}.`} onChoisir={(n) => setDemande((d) => ({ ...d, series: n }))} />
              )}
              {bornes.reposSeriesS && reglee && (
                <ChoixReglage id={idRepos} libelle="Repos entre deux séries" borne={bornes.reposSeriesS} valeur={reglee.reposSeriesS} formate={dureeCourte}
                  aide={`La fiche en prévoit ${dureeCourte(config.reposSeriesS)} au moins.`} onChoisir={(n) => setDemande((d) => ({ ...d, reposSeriesS: n }))} />
              )}
              {modifie && <button type="button" className="bouton-texte fiche-detail-retour" onClick={() => setDemande({})}>Revenir aux valeurs de la fiche</button>}
            </div>
          )}
        </section>

        <section className="fiche-detail-section" aria-labelledby={`${idTitre}-contexte`}>
          <h3 id={`${idTitre}-contexte`} className="surtitre">Matériel et avec qui</h3>
          <ul className="fiche-detail-liste">
            <li>{terrain ?? 'Une salle de bloc suffit'}</li>
            {lignesContexte(entree.fiche.contexte).map((l) => <li key={l}>{l}</li>)}
          </ul>
        </section>

        <section className="fiche-detail-section" aria-labelledby={`${idTitre}-prerequis`}>
          <h3 id={`${idTitre}-prerequis`} className="surtitre">Prérequis</h3>
          {prerequis.length === 0 ? (
            <p className="texte-2">Aucun prérequis.</p>
          ) : (
            <ul className="fiche-detail-liste">
              {prerequis.map((l) => (
                <li key={l.cle} className="fiche-detail-prerequis">
                  <span className={l.rempli ? 'etiquette contour' : 'etiquette attente'}>{l.rempli ? 'Rempli' : 'Manque'}</span>
                  <span>{l.phrase}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="fiche-detail-section" aria-labelledby={`${idTitre}-securite`}>
          <h3 id={`${idTitre}-securite`} className="surtitre">Sécurité</h3>
          <ul className="fiche-detail-liste">
            <li>
              {zones.length > 0
                ? `Déconseillé en cas de douleur : ${zones.map((z) => NOMS_ZONES[z]).join(', ')}.`
                : 'Aucune zone de douleur n’écarte cette fiche.'}
            </li>
            <li>{phraseLimiteSemaine(entree.fiche.maxParSemaine)}.</li>
          </ul>
          <p className="texte-2">
            <strong>Arrête tout de suite</strong> au moindre claquement, douleur aiguë et soudaine, gonflement ou engourdissement.
            Les repères complets sont dans les mises en garde de ton profil.
          </p>
        </section>

        {/* À consulter une fois : replié, la consigne et la sécurité passent d'abord (OU § 7.10). */}
        <Repli titre={entree.progression ? 'Progression et source' : 'Source'} niveau={3} pliablePartout>
          <div className="pile">
            {entree.progression && <p>{entree.progression}</p>}
            {/* Un réglage estimé n'est pas un risque : texte neutre, sans rubalise ambre (l'ambre reste aux avertissements). */}
            {entree.aVerifier && <p><strong>Réglage estimé :</strong> {entree.aVerifier}</p>}
            <p className="texte-2">Source : {entree.source}</p>
            {phraseReferenceLivre && <p className="texte-2">Référence : {phraseReferenceLivre}</p>}
            {entree.adresse && <a className="fiche-detail-lien" href={entree.adresse} target="_blank" rel="noopener noreferrer">Ouvrir la source (nouvel onglet)</a>}
          </div>
        </Repli>
      </article>
    </PanneauLateral>
  )
}
