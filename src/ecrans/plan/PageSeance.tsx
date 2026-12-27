import { useEffect, useMemo, useState } from 'react'
// « Modifier la séance » et sa phrase, puis la page de séance : le CSS de la zone, après le thème (R-10).
import '../../styles/plan-editeur.css'
import '../../styles/plan-seance.css'
import { ChoixGuidage } from '../../composants/ChoixGuidage.tsx'
import { changerNiveau } from '../../composants/EditeurResume.outils.ts'
import { EtiquettesSeance } from '../../composants/EtiquettesSeance.tsx'
import { ProfilSeance } from '../../composants/ProfilSeance.tsx'
import { teinteDeFamille } from '../../composants/ProfilSeance.outils.ts'
import { classeSeance } from '../../composants/couleursSeance.ts'
import { EnTetePage } from '../../composants/EnTetePage.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { Repli } from '../../composants/Repli.tsx'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { entreesDepuis, etatDe } from '../../donnees/bibliotheque/filtres.ts'
import type { Cycle, DateISO, NiveauDetail, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { ETIQUETTES_GUIDAGE, guidageChoisi } from '../../donnees/niveaux.ts'
import { estSeanceDeTests } from '../../donnees/seanceTests.ts'
import { surDonneesChangees } from '../../donnees/stockage.ts'
import type { StatutSeance } from '../../donnees/plan.ts'
import { resumeDeSeance, type FicheVerif } from '../../regles/index.ts'
import { formaterDuree, majuscule } from '../Aujourdhui.outils.ts'
import { FicheDetail, type DonneesFiche } from '../exercices/FicheDetail.tsx'
import {
  decalerAuLendemain, enumerer, lignesASavoir, nomDuJour, scinderMessage, sourceAffichee, type AvertissementsDuPlan, type EntreeAvertissement,
} from './avertissementsPlan.ts'
import { dateCourte } from './Plan.outils.ts'
import { ETIQUETTES_STATUT, type MarqueStatut } from './seances.outils.ts'
import { ChiffresEncadres } from './ChiffresSemaine.tsx'
import { lireContexte, type ContexteSemaine } from './semaine.outils.ts'
import { effortParDefaut } from './VueSemaine.outils.ts'
import type { DemandeLancement } from '../lancement.ts'
import { ActionsSeance, type RetourSeance } from './ActionsSeance.tsx'

// Page de séance du plan (U-03, refonte-frise.md § 3), à toutes les largeurs, en une colonne de 720 px au plus
// (refonte-semaine.md § 4 ; actions : organisation-par-usage.md § 7.7). « Modifier la séance » ouvre l'éditeur en page.
export function PageSeance({
  seance, statut, marque, cycle, phases, origine, niveau, fiches, avertissements, conseils = [], aujourdhui, compteLie, realiseeId, retour,
  onRetour, onLancer, onSeanceLibre, onCopier, onRevoirDebrief, onRenseigner, onDeplacer, onSauter, onAnnulerSaut, onModifier, onChangerSeance, onDecaler,
}: {
  seance: SeancePlanifiee
  statut: StatutSeance
  /** Faite, sautée, pas faite ou remplacée : la phrase du statut (`marqueDeSeance`) ; `null` sinon. */
  marque: MarqueStatut | null
  cycle: Cycle
  phases: PhaseCycle[]
  /** L'écran où ramène « ← » : « Semaine 3 », ou « Plan » quand on vient de la frise. */
  origine: string
  niveau: NiveauDetail
  fiches: Record<string, FicheVerif>
  avertissements: AvertissementsDuPlan
  /** Les conseils du jour : seulement pour la séance d’aujourd’hui. */
  conseils?: EntreeAvertissement[]
  aujourdhui: DateISO
  compteLie: boolean
  realiseeId?: string
  retour: RetourSeance | null
  onRetour: () => void
  onLancer: (demande: DemandeLancement) => void
  /** Ouvre la fenêtre « Séance libre » qui remplace cette séance du jour. */
  onSeanceLibre: () => void
  /** « Copier » : absent, le bouton n'existe pas. */
  onCopier?: () => void
  onRevoirDebrief: (realiseeId: string) => void
  onRenseigner: () => void
  /** « Déplacer » : le choix du jour se fait sur la frise, comme « Copier ». */
  onDeplacer: () => void
  onSauter: () => void
  onAnnulerSaut: () => void
  /** « Modifier la séance » : ouvre l'éditeur de séance. */
  onModifier: () => void
  /** « Pendant la séance » : `Plan` écrit la séance changée (le niveau, rien d'autre). */
  onChangerSeance: (seance: SeancePlanifiee) => void
  /** « Décaler au lendemain » (W-01) : `Plan` écrit ; `false` si le lendemain sort du cycle. */
  onDecaler: () => boolean
}) {
  // La page remplace la liste dans la même zone défilante : on repart du haut, sinon l'en-tête reste hors de vue.
  useEffect(() => { document.querySelector('.zone-contenu')?.scrollTo(0, 0) }, [])

  const resume = resumeDeSeance(seance, fiches)
  const effort = seance.solo.effortPrevu ?? effortParDefaut(seance.solo.durete)
  const [guidageOuvert, setGuidageOuvert] = useState(false)
  // La fenêtre d'une fiche d'exercice : même chemin que l'éditeur de séance (`FicheDetail`, `lireContexte`).
  const [ficheOuverte, setFicheOuverte] = useState<string | undefined>(undefined)
  const [contexte, setContexte] = useState<ContexteSemaine | undefined>(undefined)
  useEffect(() => {
    const lire = () => lireContexte().then(setContexte).catch(() => {})
    void lire()
    return surDonneesChangees(() => { void lire() })
  }, [])
  const fichesBiblio = useMemo(() => entreesDepuis(BIBLIOTHEQUE, contexte?.persos ?? []), [contexte])
  const fiche = ficheOuverte !== undefined ? fichesBiblio.find((e) => e.id === ficheOuverte) : undefined
  const donneesFiche: DonneesFiche | undefined = contexte && fiche && {
    entree: fiche, etat: etatDe(fiche, contexte.filtre), contexte: contexte.filtre,
    forme: (BIBLIOTHEQUE.find((p) => p.id === fiche.id) ?? contexte.persos.find((p) => p.id === fiche.id))!,
    ...(() => { const p = contexte.persos.find((x) => x.id === fiche.id); return p?.reference !== undefined ? { reference: p.reference } : {} })(),
  }

  // Comment la séance est guidée : « Changer » ouvre les deux choix. Sans étapes, « pas à pas » reste proposé,
  // mais la séance se fera en bref (niveau affiché = niveau disponible).
  const guidage = guidageChoisi(seance, cycle)
  const sansEtapes = guidage === 'detaille' && seance.solo.etapes.length === 0
  const phraseGuidage = sansEtapes
    ? 'Cette séance n’a pas encore d’étapes : elle se fera en bref.'
    : <><strong>Pendant la séance :</strong> {ETIQUETTES_GUIDAGE[guidage].replace(/^./, (c) => c.toLowerCase())}.</>

  // Ce que le moteur dit de cette séance (et d'une voisine qui la cite, W-01) : à lire si on veut, dans « À savoir »,
  // tout au même niveau. Plus rien d'alarmant ni à refermer (refonte-frise.md § 2).
  const aSavoir = lignesASavoir([
    ...(avertissements.parSeance.get(seance.id) ?? []), ...(avertissements.lieesParSeance.get(seance.id) ?? []), ...conseils,
  ])
  const peutDecaler = decalerAuLendemain(seance, cycle, phases) !== null

  const objectifs = seance.groupe?.objectifs ?? []
  const deTests = estSeanceDeTests(seance)
  return (
    <div className="page-seance">
      <EnTetePage
        origine={origine}
        onRetour={onRetour}
        mention={`${majuscule(nomDuJour(seance.date))} ${dateCourte(seance.date)} · ${ETIQUETTES_STATUT[statut]}`}
        titre={seance.solo.nom}
      />

      {cycle.etat === 'brouillon' && (
        // Jamais caché : un brouillon se reconnaît d'un coup d'œil (RU-04, § 7.12).
        <p><span className="etiquette contour">Brouillon</span></p>
      )}

      {marque && (
        // Le statut est déjà dit dans la mention de l'en-tête ; ici, sa phrase (jamais repliée, RU-04).
        <p className="texte-2">{marque.phrase}</p>
      )}

      <p><EtiquettesSeance seance={seance} /></p>

      <section className={`pile seance-resume ${classeSeance(seance.qualite)}`} aria-label="Résumé de la séance">
        <ChiffresEncadres chiffres={[
          { valeur: formaterDuree(resume.dureeMin), libelle: 'durée' },
          ...(resume.nbExercices > 0 ? [{ valeur: String(resume.nbExercices), libelle: resume.nbExercices > 1 ? 'exercices' : 'exercice' }] : []),
          { valeur: `${effort}/10`, libelle: 'effort prévu' },
        ]} />
        <ProfilSeance parties={resume.parties} />
      </section>

      <section className="pile-large" aria-labelledby="titre-au-programme">
        <h2 className="titre moyen" id="titre-au-programme">Au programme</h2>
        {resume.parties.length === 0 && <p className="texte-2">Cette séance n’a pas encore d’exercices.</p>}
        {resume.parties.map((p, i) => (
          <div key={i} className={`partie-seance ${classeSeance(seance.qualite)}`}>
            <div className="partie-seance-tete">
              <span className={`pastille-profil ${teinteDeFamille(p.famille)}`} aria-hidden="true" />
              <span className="partie-seance-numero">{i + 1}</span>
              <h3 className="partie-seance-titre">{p.titre}</h3>
              <span className="donnee">{formaterDuree(p.dureeMin)}</span>
            </div>
            {p.consigne !== undefined && <p className="texte-2">{p.consigne}</p>}
            {p.exercices.length > 0 && (
              <ul className={`exercices-seance${p.famille === 'Effort principal' ? ' effort' : ''}`}>
                {p.exercices.map((e, j) => {
                  const contenu = (
                    <>
                      <span className="exercice-texte">
                        <strong>{e.titre}</strong>
                        {e.detail !== undefined && <span className="texte-3">{e.detail}</span>}
                      </span>
                      {e.dureeMin !== undefined && <span className="donnee">{formaterDuree(e.dureeMin)}</span>}
                    </>
                  )
                  // Une fiche connue : le bouton ouvre sa fiche ; sinon une ligne simple.
                  return (
                    <li key={j}>
                      {e.ficheId !== undefined && fiches[e.ficheId] !== undefined
                        ? <button type="button" className="exercice-ligne" aria-haspopup="dialog" onClick={() => setFicheOuverte(e.ficheId)}>{contenu}<Icone nom="suivant" taille={20} /></button>
                        : <div className="exercice-ligne">{contenu}</div>}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))}
      </section>

      {seance.groupe && (
        <Repli titre="Version en groupe" resume={`${objectifs.length} objectif${objectifs.length > 1 ? 's' : ''}`}>
          <ul className="liste-simple">
            {objectifs.map((o) => <li key={o.libelle}>{o.libelle}</li>)}
          </ul>
        </Repli>
      )}

      {/* Une séance de tests se fait dans « Mes tests » : rien à guider ni à modifier. */}
      {!deTests && <section className="seance-guidage pile">
        <div className="seance-guidage-ligne">
          <p>{phraseGuidage}</p>
          <button type="button" className="bouton-texte" aria-expanded={guidageOuvert} onClick={() => setGuidageOuvert(!guidageOuvert)}>Changer</button>
        </div>
        {guidageOuvert && <ChoixGuidage choisi={guidage} onChoisir={(g) => onChangerSeance(changerNiveau(seance, g))} />}
      </section>}

      {aSavoir.length > 0 && (
        <Repli titre="À savoir" pliablePartout>
          <ul className="a-savoir">
            {aSavoir.map(({ entree: e, aussi, entrees }) => {
              const { titre, suite } = scinderMessage(e.avertissement.message)
              const source = sourceAffichee(e.avertissement.source)
              return (
                <li key={e.cle}>
                  <p><strong>{titre}</strong>{suite !== '' && <> {suite}</>}</p>
                  {aussi.length > 0 && <p>Même chose pour {enumerer(aussi.map((n) => `« ${n} »`))}.</p>}
                  {source !== null && <p className="texte-3">Source : {source}</p>}
                  {peutDecaler && entrees.some((x) => x.avertissement.code === 'W-01' && x.seanceId === seance.id) && (
                    <button type="button" className="bouton-discret" onClick={() => { onDecaler() }}>Décaler au lendemain</button>
                  )}
                </li>
              )
            })}
          </ul>
        </Repli>
      )}

      <div className="actions-page">
        <ActionsSeance
          seance={seance} statut={statut} niveau={niveau} aujourdhui={aujourdhui} compteLie={compteLie} principal brouillon={cycle.etat === 'brouillon'}
          {...(realiseeId !== undefined ? { realiseeId } : {})}
          retour={retour}
          onLancer={onLancer} onSeanceLibre={onSeanceLibre} onRevoirDebrief={onRevoirDebrief} onRenseigner={onRenseigner}
          onDeplacer={onDeplacer} onSauter={onSauter} onAnnulerSaut={onAnnulerSaut}
        />
        {/* Pour une séance faite, sa phrase (« La modifier ne change pas la séance enregistrée. ») est déjà en tête de page.
            Toujours second (RU-01) ; l'id sert à lui rendre le focus quand l'éditeur se ferme (RU-14). */}
        {!deTests && <button type="button" id="seance-modifier" className="bouton-second" onClick={onModifier}>Modifier la séance</button>}
        {onCopier && <button type="button" className="bouton-second" onClick={onCopier}>Copier</button>}
      </div>

      {donneesFiche && <FicheDetail donnees={donneesFiche} onFermer={() => setFicheOuverte(undefined)} />}
    </div>
  )
}
