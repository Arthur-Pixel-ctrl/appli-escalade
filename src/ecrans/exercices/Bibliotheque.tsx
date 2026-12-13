import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { FicheProtocole } from '../../composants/FicheProtocole.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Avertissement } from '../../composants/Avertissement.tsx'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { useEcranLarge } from '../../miseEnPage/useEcranLarge.ts'
import { FicheDetail, type DonneesFiche } from './FicheDetail.tsx'
import { ExercicePerso as FormulaireExercicePerso } from './ExercicePerso.tsx'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import {
  DUREES, FILTRES_VIDES, PREUVES, QUALITES, TERRAINS, convient, entreesDepuis, etatDe, filtresActifs, filtresDepuisRecherche, filtrer,
  nomQualite, phraseCompteur, rechercheDepuisFiltres, type ContexteFiltre, type Filtres,
} from '../../donnees/bibliotheque/filtres.ts'
import { jourLocal, lireProfil } from '../../donnees/base.ts'
import type { DouleurDeclaree, ExercicePerso } from '../../donnees/modele.ts'
import { lireExercicesPerso } from '../../donnees/plan.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { lireTous, surDonneesChangees } from '../../donnees/stockage.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import type { DouleurVerif } from '../../regles/types.ts'
import '../../styles/exercices.css'

interface Donnees { persos: ExercicePerso[]; contexte: ContexteFiltre }

async function lireDonnees(): Promise<Donnees> {
  const [profil, persos, douleurs] = await Promise.all([lireProfil(), lireExercicesPerso(), lireTous<DouleurDeclaree>('douleurs')])
  const vues: DouleurVerif[] = douleurs.filter((d) => !d.supprimeLe).map((d) => ({
    date: d.date, zone: d.zone, niveau: d.niveau, signes: [...d.signes], ...(d.resolueLe !== undefined ? { resolueLe: d.resolueLe } : {}),
  }))
  // Sans profil, on compare avec un profil vide : tout ce qui est exigeant « manque », par prudence.
  return { persos, contexte: { profil: profilVersVerif(profil ?? PROFIL_VIDE), douleurs: vues, aujourdhui: jourLocal() } }
}

// Un groupe de choix : plusieurs réponses possibles (qualité, terrain, preuve) ou une seule (durée, prérequis, origine).
function Groupe({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <fieldset className="biblio-groupe">
      <legend className="surtitre">{titre}</legend>
      <div className="choix libre">{children}</div>
    </fieldset>
  )
}

function Choix({ actif, onClic, children }: { actif: boolean; onClic: () => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={actif} onClick={onClic}>{children}</button>
}

const bascule = <T,>(liste: T[], v: T): T[] => (liste.includes(v) ? liste.filter((x) => x !== v) : [...liste, v])

// Écran O-06 : la banque d'exercices, page de l'espace Plan ; le plan, puis l'entraîneur virtuel, y piochent.
// Les filtres vivent dans l'adresse (?qualite=doigts&duree=20) pour retrouver la même vue.
// `onRetour` : ouverte depuis le Plan, la page a son « ← Plan » (RU-09) ; sans lui, rien ne change.
// Sous 1 024 px, les filtres quittent la colonne et s'ouvrent dans une feuille ; les mêmes groupes, les mêmes mots (RU-07).
export function Bibliotheque({ onRetour, ficheInitialeId }: { onRetour?: () => void; ficheInitialeId?: string } = {}) {
  const [donnees, setDonnees] = useState<Donnees | undefined>(undefined)
  const [echec, setEchec] = useState(false)
  const [filtres, setFiltres] = useState<Filtres>(() => filtresDepuisRecherche(window.location.search))
  const [ouverteId, setOuverteId] = useState<string | undefined>(ficheInitialeId)
  const [creation, setCreation] = useState(false) // écran O-08 affiché à la place de la bibliothèque
  const [creeNom, setCreeNom] = useState<string | undefined>(undefined)
  const large = useEcranLarge()
  const [feuilleFiltres, setFeuilleFiltres] = useState(false)
  const messageCree = useRef<HTMLParagraphElement>(null)
  const idRecherche = useId()
  const idTri = useId()

  const lire = useCallback(
    () => lireDonnees().then((d) => { setDonnees(d); setEchec(false) }).catch(() => setEchec(true)),
    [],
  )
  useEffect(() => {
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [lire])

  // Après une création, le focus va au message qui confirme : le clavier ne se perd pas.
  useEffect(() => { if (!creation && creeNom !== undefined) messageCree.current?.focus() }, [creation, creeNom])

  // L'adresse suit les filtres, sans ajouter d'entrée à l'historique.
  // Fermer une feuille ou la fiche défait une entrée d'historique, qui rend l'ancienne adresse : on remet alors celle des filtres.
  useEffect(() => {
    const ecrire = () => {
      const url = `${window.location.pathname}${rechercheDepuisFiltres(filtres)}${window.location.hash}`
      window.history.replaceState(window.history.state, '', url)
    }
    ecrire()
    window.addEventListener('popstate', ecrire)
    return () => window.removeEventListener('popstate', ecrire)
  }, [filtres])

  const entrees = useMemo(() => entreesDepuis(BIBLIOTHEQUE, donnees?.persos ?? []), [donnees])
  const resultats = useMemo(() => (donnees ? filtrer(entrees, filtres, donnees.contexte) : []), [entrees, filtres, donnees])
  const etats = useMemo(() => new Map(resultats.map((e) => [e.id, donnees ? etatDe(e, donnees.contexte) : { manques: [], contreIndications: [] }])), [resultats, donnees])

  // La fiche ouverte dans le panneau : retrouvée par son identifiant, avec de quoi la jouer et la comparer au profil.
  const ficheOuverte = useMemo((): DonneesFiche | undefined => {
    if (!donnees || ouverteId === undefined) return undefined
    const entree = entrees.find((e) => e.id === ouverteId)
    const source = BIBLIOTHEQUE.find((p) => p.id === ouverteId) ?? donnees.persos.find((p) => p.id === ouverteId)
    if (!entree || !source) return undefined
    return {
      entree, etat: etatDe(entree, donnees.contexte), forme: source, contexte: donnees.contexte,
      ...('reference' in source && source.reference !== undefined ? { reference: source.reference } : {}),
    }
  }, [donnees, entrees, ouverteId])

  if (donnees === undefined) {
    return (
      <main className="ecran chargement biblio" aria-busy={!echec}>
        {echec
          ? <Avertissement niveau="avertissement" titre="La bibliothèque ne s’est pas chargée">Recharge la page pour réessayer.</Avertissement>
          : <div className="biblio-grille" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <div key={i} className="silhouette grande" />)}</div>}
      </main>
    )
  }

  if (creation) {
    return (
      <FormulaireExercicePerso
        contexte={donnees.contexte}
        onQuitter={() => setCreation(false)}
        onCree={(e) => {
          // On relit tout de suite : l'écriture locale ne prévient pas cet écran.
          void lire().then(() => { setCreeNom(e.nom); setCreation(false) })
        }}
      />
    )
  }

  const maj = (partiel: Partial<Filtres>) => setFiltres((f) => ({ ...f, ...partiel }))
  const actifs = filtresActifs(filtres)
  const quiConviennent = resultats.filter((e) => convient(e, donnees.contexte)).length
  const aDesPersos = entrees.some((e) => e.origine === 'perso')
  const persosVides = filtres.origine === 'perso' && !aDesPersos

  const recherche = (
    <label className="champ" htmlFor={idRecherche}>
      Recherche
      <input id={idRecherche} type="search" value={filtres.texte} placeholder="Nom, consigne, auteur" autoComplete="off"
        onChange={(e) => maj({ texte: e.target.value })} />
    </label>
  )

  // Les mêmes groupes dans la colonne (large) et dans la feuille (étroit).
  const groupes = (
    <>
      <Groupe titre="Qualité">
        {QUALITES.map((q) => <Choix key={q} actif={filtres.qualites.includes(q)} onClic={() => maj({ qualites: bascule(filtres.qualites, q) })}>{nomQualite(q)}</Choix>)}
      </Groupe>
      <Groupe titre="Matériel ou terrain">
        {TERRAINS.map((t) => <Choix key={t.valeur} actif={filtres.terrains.includes(t.valeur)} onClic={() => maj({ terrains: bascule(filtres.terrains, t.valeur) })}>{t.nom}</Choix>)}
      </Groupe>
      <Groupe titre="Durée">
        {DUREES.map((d) => <Choix key={d.valeur} actif={filtres.duree === d.valeur} onClic={() => maj({ duree: filtres.duree === d.valeur ? null : d.valeur })}>{d.nom}</Choix>)}
      </Groupe>
      <Groupe titre="Prérequis">
        <Choix actif={filtres.prerequis === 'tous'} onClic={() => maj({ prerequis: 'tous' })}>Tous</Choix>
        <Choix actif={filtres.prerequis === 'conviennent'} onClic={() => maj({ prerequis: 'conviennent' })}>Seulement ceux qui me conviennent</Choix>
        <Choix actif={filtres.prerequis === 'pas_encore'} onClic={() => maj({ prerequis: 'pas_encore' })}>Ceux qui ne me conviennent pas encore</Choix>
      </Groupe>
      <Groupe titre="Preuve">
        {PREUVES.map((p) => <Choix key={p} actif={filtres.preuves.includes(p)} onClic={() => maj({ preuves: bascule(filtres.preuves, p) })}>{p}</Choix>)}
      </Groupe>
      <Groupe titre="Avec d’autres">
        <Choix actif={filtres.groupe} onClic={() => maj({ groupe: !filtres.groupe })}>Se prête au groupe</Choix>
        <Choix actif={filtres.partenaire} onClic={() => maj({ partenaire: !filtres.partenaire })}>Partenaire nécessaire</Choix>
      </Groupe>
      <Groupe titre="Origine">
        <Choix actif={filtres.origine === 'toutes'} onClic={() => maj({ origine: 'toutes' })}>Toutes</Choix>
        <Choix actif={filtres.origine === 'bibliotheque'} onClic={() => maj({ origine: 'bibliotheque' })}>Bibliothèque</Choix>
        <Choix actif={filtres.origine === 'perso'} onClic={() => maj({ origine: 'perso' })}>Mes exercices</Choix>
      </Groupe>
    </>
  )

  const barre = (
    <div className="biblio-barre">
      <p className="biblio-compteur donnee" aria-live="polite" aria-atomic="true">{phraseCompteur(resultats.length, quiConviennent)}</p>
      <label className="champ biblio-tri" htmlFor={idTri}>
        Trier par
        <select id={idTri} value={filtres.tri} onChange={(e) => maj({ tri: e.target.value as Filtres['tri'] })}>
          <option value="qualite">Qualité</option>
          <option value="duree">Durée</option>
          <option value="nom">Nom</option>
        </select>
      </label>
    </div>
  )

  const puces = actifs.length > 0 && (
    <ul className="biblio-actifs" aria-label="Filtres actifs">
      {actifs.map((a) => (
        <li key={a.cle}>
          <button type="button" className="bouton-second" onClick={() => setFiltres(a.sans)} aria-label={`Retirer le filtre ${a.libelle}`}>
            <Icone nom="fermer" taille={16} /> {a.libelle}
          </button>
        </li>
      ))}
      <li><button type="button" className="bouton-texte" onClick={() => setFiltres({ ...FILTRES_VIDES, tri: filtres.tri })}>Tout retirer</button></li>
    </ul>
  )

  return (
    <main className="ecran biblio">
      <header className="biblio-entete">
        <div className="pile">
          {onRetour ? <EnTetePage origine="Plan" onRetour={onRetour} titre="Les exercices" /> : (
            <>
              <p className="surtitre">Bibliothèque</p>
              <h1 className="titre">Les exercices</h1>
            </>
          )}
          <p className="texte-2">La banque dans laquelle ton plan pioche.</p>
        </div>
        {/* Seule action en résine de l'écran. */}
        <button type="button" className="bouton principal biblio-creer" onClick={() => { setCreeNom(undefined); setCreation(true) }}>
          <strong>Créer un exercice</strong>
        </button>
      </header>

      {creeNom !== undefined && (
        <p className="texte-2 biblio-cree" role="status" tabIndex={-1} ref={messageCree}>
          « {creeNom} » est ajouté à tes exercices, avec l’étiquette Perso. Filtre « Mes exercices » pour le retrouver.
        </p>
      )}

      <div className="biblio-corps">
        {large ? (
          <aside className="biblio-filtres" aria-label="Filtres">
            {recherche}
            {groupes}
          </aside>
        ) : (
          // Étroit : la recherche reste sous la main ; les groupes sont dans la feuille.
          <div className="biblio-outils">
            {recherche}
            <button type="button" className="bouton-second biblio-ouvrir-filtres" aria-haspopup="dialog" onClick={() => setFeuilleFiltres(true)}>
              Filtres ({actifs.length})
            </button>
          </div>
        )}

        <section className="biblio-resultats" aria-label="Résultats">
          {/* Étroit : les filtres actifs viennent juste sous le bouton qui les règle, avant le compteur. */}
          {large ? <>{barre}{puces}</> : <>{puces}{barre}</>}

          {resultats.length === 0 ? (
            <div className="pile">
              {persosVides ? (
                <>
                  <p className="texte-2">Tu n’as pas encore d’exercice personnel. Ajoute ceux de tes livres avec leur page.</p>
                  <p className="annotation" aria-hidden="true">tes livres, ta page</p>
                </>
              ) : (
                <p className="texte-2">Aucun protocole ne correspond. Retire un filtre.</p>
              )}
            </div>
          ) : (
            <div className="biblio-grille">
              {resultats.map((e) => <FicheProtocole key={e.id} entree={e} etat={etats.get(e.id) ?? { manques: [], contreIndications: [] }} onOuvrir={() => setOuverteId(e.id)} />)}
            </div>
          )}
        </section>
      </div>

      {/* La feuille n'existe que sous 1 024 px ; élargie, elle disparaît d'elle-même. */}
      {!large && feuilleFiltres && (
        <Feuille
          titre="Filtres"
          onFermer={() => setFeuilleFiltres(false)}
          // Le pied reste visible : on voit le nombre d'exercices bouger pendant qu'on choisit.
          pied={(
            <button type="button" className="bouton principal" onClick={() => setFeuilleFiltres(false)}>
              <strong>{resultats.length === 0 ? 'Aucun exercice : voir la liste' : resultats.length === 1 ? 'Voir l’exercice' : `Voir les ${resultats.length} exercices`}</strong>
            </button>
          )}
        >
          <div className="pile-large">{groupes}</div>
        </Feuille>
      )}
      {ficheOuverte && <FicheDetail donnees={ficheOuverte} onFermer={() => setOuverteId(undefined)} />}
    </main>
  )
}
