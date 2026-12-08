import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
// Le CSS de la zone, après le thème (R-10).
import '../../styles/plan-phase.css'
import { BandeSemaines } from '../../composants/BandeSemaines.tsx'
import { Confirmation } from '../../composants/Confirmation.tsx'
import { Feuille } from '../../composants/Feuille.tsx'
import { Icone } from '../../composants/Icone.tsx'
import { idZone, lireZone } from '../../composants/glisser.ts'
import { FantomeGlisse } from '../../composants/FantomeGlisse.tsx'
import { useGlisser, type RappelsGlisser } from '../../composants/useGlisser.ts'
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { dureeVersionSolo } from '../../donnees/niveaux.ts'
import { ajouterJours, debutSemaine } from '../../donnees/plan.ts'
import { compter, entreesDesSeances, formeDuRepere, nombreDuRepere, phraseCompte, type AvertissementsDuPlan } from './avertissementsPlan.ts'
import {
  ETIQUETTES_ACCENT, ETIQUETTES_TYPE_SEMAINE, chargeRelative, dateCourte, resumeSemaine, semaineDuJour, semainesAPlat,
} from './Plan.outils.ts'
import {
  JOURS_COURTS, JOURS_LONGS, SEMAINES_DE_PHASE, TEXTE_COPIE_IDENTIQUE, copierSurCase, dateDeLaCase, deplacerSurCase, formatDuree,
  jourDeLaSeance, ligneContenu, nomDeLaCase, nouvelleSeanceVide, phraseRecopie, phraseSansCaseLibre, premiereCaseLibre, recopierSemaine1, seancesDeLaCase,
  type NumeroSemaine,
} from './VuePhase.outils.ts'
import { peutAjouterCeJour } from './semaine.outils.ts'

/** Ce que l'écran demande d'écrire : Plan.tsx s'occupe de l'affichage immédiat et de l'enregistrement. */
export interface ChangementSeances { ecrites: SeancePlanifiee[]; retirees: string[] }

// Les mêmes props pour la vue large et pour `PhaseEtroite` : les deux appellent les mêmes fonctions pures.
export interface PropsVuePhase {
  cycle: Cycle
  phases: PhaseCycle[]
  seances: SeancePlanifiee[]
  aujourdhui: DateISO
  ordre: 1 | 2 | 3
  selecteurVue: ReactNode
  onChoisirPhase: (ordre: 1 | 2 | 3) => void
  onChangerSeances: (changement: ChangementSeances) => void
  /** Avertissements du moteur, calculés une fois par `Plan` : ici, seulement un repère ambre par case (D-18). */
  avertissements: AvertissementsDuPlan
  /** Le nom d'une séance l'ouvre : sa page sous 1 024 px, sa fiche dans la semaine sur large (`Plan`). */
  onOuvrirSeance: (id: string) => void
}

interface Case { semaine: NumeroSemaine; jour: number }

// Écran O-04 : les 4 semaines d'une phase, jour par jour.
export function VuePhase({ cycle, phases, seances, aujourdhui, ordre, selecteurVue, onChoisirPhase, onChangerSeances, avertissements, onOuvrirSeance }: PropsVuePhase) {
  const phase = phases.find((p) => p.ordre === ordre) ?? phases[0]
  const [presse, setPresse] = useState<SeancePlanifiee | null>(null) // presse-papiers : une séance copiée
  const [menu, setMenu] = useState<string | null>(null)
  const [aRetirer, setARetirer] = useState<{ cible: Case; seances: SeancePlanifiee[] } | null>(null)
  const [aDeplacer, setADeplacer] = useState<SeancePlanifiee | null>(null)
  const [message, setMessage] = useState('')
  const [semaineOuverte, setSemaineOuverte] = useState<number | null>(null)
  const glisse = useGlisser<SeancePlanifiee>()
  const lignes = useRef(new Map<number, HTMLElement>())
  const idTitre = useId()
  const idNoteRecopie = useId()

  if (!phase) return null
  const maintenant = () => new Date().toISOString()
  const position = semaineDuJour(cycle, aujourdhui)
  const minutesMax = Math.max(0, ...phases.flatMap((p) => p.semaines.map((s) => resumeSemaine(seances, p.id, s.numero).minutes)))
  const seancesPhase = seances.filter((s) => s.phaseId === phase.id)
  const debutPhaseDate = debutSemaine(cycle, phase, 1)
  const libre = premiereCaseLibre(seances, phase, cycle, aujourdhui)
  const nbSemaine1 = seancesPhase.filter((s) => s.semaine === 1).length

  const dansLaCase = (c: Case) => seancesDeLaCase(seances, phase, cycle, c.semaine, c.jour)
  const nomCase = (c: Case) => nomDeLaCase(phase, c.semaine, c.jour)

  const ajouter = (c: Case) => {
    const s = nouvelleSeanceVide(cycle, phase, c.semaine, c.jour, maintenant(), crypto.randomUUID())
    onChangerSeances({ ecrites: [s], retirees: [] })
    setMessage(`Séance ajoutée : ${nomCase(c)}.`)
  }
  const coller = (c: Case) => {
    if (!presse) return
    onChangerSeances({ ecrites: [copierSurCase(presse, cycle, phase, c.semaine, c.jour, maintenant(), crypto.randomUUID())], retirees: [] })
    setMessage(`Séance collée : ${nomCase(c)}.`)
  }
  const recopier = () => {
    const { nouvelles, ignorees } = recopierSemaine1(seances, phase, cycle, maintenant(), () => crypto.randomUUID())
    if (nouvelles.length > 0) onChangerSeances({ ecrites: nouvelles, retirees: [] })
    setMessage(phraseRecopie(nouvelles.length, ignorees))
  }
  // Le bouton « Déplacer » et le glisser passent par la même fonction.
  const deplacer = (seance: SeancePlanifiee, semaine: NumeroSemaine, jour: number) => {
    onChangerSeances({ ecrites: [deplacerSurCase(seance, cycle, phase, semaine, jour)], retirees: [] })
    setMessage(`Séance déplacée : ${nomCase({ semaine, jour })}.`)
  }
  // Une case est valable si elle est libre et si ce n'est pas la place actuelle de la séance.
  const texteDepot = (seance: SeancePlanifiee, zone: string): string | null => {
    const { type, parties } = lireZone(zone)
    if (type !== 'case') return null
    const c: Case = { semaine: Number(parties[0]) as NumeroSemaine, jour: Number(parties[1]) }
    const memePlace = c.semaine === seance.semaine && c.jour === jourDeLaSeance(cycle, phase, seance)
    if (memePlace || dansLaCase(c).length > 0) return null
    return `Dépose ici pour déplacer « ${seance.solo.nom} » : ${nomCase(c)}`
  }
  const rappelsGlisser: RappelsGlisser<SeancePlanifiee> = {
    estValable: (seance, zone) => texteDepot(seance, zone) !== null,
    onDepot: (seance, zone) => { const { parties } = lireZone(zone); deplacer(seance, Number(parties[0]) as NumeroSemaine, Number(parties[1])) },
    onAnnule: (_s, cause) => setMessage(cause === 'echap' ? 'Glisser annulé, rien n’a changé.' : 'Rien n’a été déposé : aucune case libre.'),
  }

  const allerALaSemaine = (numero: number) => {
    const phaseVisee = (Math.floor((numero - 1) / 4) + 1) as 1 | 2 | 3
    if (phaseVisee !== phase.ordre) onChoisirPhase(phaseVisee)
    setSemaineOuverte(numero)
    // La ligne n'existe qu'après l'affichage de la phase visée.
    window.setTimeout(() => { const l = lignes.current.get(numero); l?.scrollIntoView({ block: 'center' }); l?.focus() }, 0)
  }

  return (
    <div className="plan-vue">
      <header className="plan-entete pile-large">
        <p className="mention">{cycle.nom}</p>
        <div className="plan-entete-ligne">
          <h1 className="titre moyen" id={idTitre}>
            Phase {phase.ordre}{phase.accent ? ` · ${ETIQUETTES_ACCENT[phase.accent]}` : ''}
          </h1>
          <span className="donnee">{dateCourte(debutPhaseDate)} → {dateCourte(ajouterJours(debutPhaseDate, 27))}</span>
        </div>
        {phase.accent === null && <p className="annotation">Choisis l’accent de la phase dans la vue Cycle</p>}
        <div className="plan-actions">
          <button type="button" className="bouton principal centre" disabled={libre === null} onClick={() => libre && ajouter(libre)}>
            <strong>Ajouter une séance</strong>
          </button>
        </div>
        {libre === null && <p className="texte-3">{phraseSansCaseLibre(phase, cycle, aujourdhui)}</p>}
      </header>

      <div className="plan-selecteur pile">{selecteurVue}</div>

      <div className="choix trois phase-choix" role="group" aria-label="Phase à afficher">
        {phases.map((p) => (
          <button key={p.id} type="button" aria-pressed={p.ordre === phase.ordre} onClick={() => onChoisirPhase(p.ordre)}>
            Phase {p.ordre}{p.accent ? ` · ${ETIQUETTES_ACCENT[p.accent]}` : ''}
          </button>
        ))}
      </div>

      <BandeSemaines
        semaines={semainesAPlat(phases).map((s) => ({
          numero: s.numero, type: s.type,
          faite: ajouterJours(debutSemaine(cycle, { ordre: s.phase }, s.semaine), 6) < aujourdhui,
        }))}
        numeroEnCours={position?.numero ?? null}
        numeroOuvert={semaineOuverte}
        onChoisir={allerALaSemaine}
      />

      <section className="pile-large" aria-labelledby={idTitre}>
        {seancesPhase.length === 0 && <p className="annotation">Commence par la semaine 1</p>}
        <table className="phase-tableau">
          <caption className="cache">Séances de la phase {phase.ordre}, par semaine et par jour</caption>
          <thead>
            <tr>
              <th scope="col">Semaine</th>
              {JOURS_COURTS.map((j, i) => <th scope="col" key={j}><span aria-hidden="true">{j}</span><span className="cache">{JOURS_LONGS[i]}</span></th>)}
              <th scope="col">Charge</th>
            </tr>
          </thead>
          <tbody>
            {SEMAINES_DE_PHASE.map((semaine) => {
              const numero = (phase.ordre - 1) * 4 + semaine
              const type = phase.semaines.find((s) => s.numero === semaine)?.type ?? 'charge'
              const resume = resumeSemaine(seances, phase.id, semaine)
              const lundi = debutSemaine(cycle, phase, semaine)
              const deLaSemaine = avertissements.parSemaine.get(numero) ?? []
              return (
                <tr key={semaine}
                  ref={(el) => { if (el) lignes.current.set(numero, el); else lignes.current.delete(numero) }}
                  tabIndex={-1}
                  className={`${type !== 'charge' ? 'allegee' : ''}${numero === position?.numero ? ' en-cours' : ''}`}
                  aria-current={numero === position?.numero ? 'date' : undefined}>
                  <th scope="row">
                    <span className="mention">S{numero}</span>
                    <span className="texte-3">{dateCourte(lundi)}</span>
                    {type !== 'charge' && <span className="etiquette contour">{ETIQUETTES_TYPE_SEMAINE[type]}</span>}
                    {nombreDuRepere(deLaSemaine) > 0 && <RepereAvertissements entrees={deLaSemaine} />}
                  </th>
                  {JOURS_COURTS.map((_, jour) => {
                    const c: Case = { semaine, jour }
                    const dedans = dansLaCase(c)
                    const cle = `${semaine}-${jour}`
                    // Pas d'ajout sur une case passée (I-2) : la séance y naîtrait « Pas faite ».
                    const passee = !peutAjouterCeJour(dateDeLaCase(cycle, phase, semaine, jour), aujourdhui)
                    const zone = idZone('case', semaine, jour)
                    const duCase = entreesDesSeances(avertissements, dedans.map((x) => x.id))
                    const texte = glisse.etat ? texteDepot(glisse.etat.charge, zone) : null
                    return (
                      <td key={jour} data-zone={zone}
                        className={`case-jour${dateDeLaCase(cycle, phase, semaine, jour) === aujourdhui ? ' aujourdhui' : ''}${nombreDuRepere(duCase) > 0 ? ' case-avertie' : ''}${formeDuRepere(duCase) === 'arret' ? ' case-arret' : ''}${texte !== null ? ' zone-valable' : ''}${glisse.etat?.zone === zone ? ' zone-survolee' : ''}`}>
                        {texte !== null && <p className="zone-texte">{texte}</p>}
                        {nombreDuRepere(duCase) > 0 && <RepereAvertissements entrees={duCase} />}
                        {dedans.map((s) => (
                          <EtiquetteSeance key={s.id} seance={s} cycle={cycle} saisie={glisse.etat?.charge.id === s.id}
                            onGlisser={(e) => glisse.demarrer(e, s, s.solo.nom, rappelsGlisser)} onDeplacer={() => setADeplacer(s)}
                            onOuvrir={() => onOuvrirSeance(s.id)} />
                        ))}
                        {dedans.length === 0 && !passee && (
                          <button type="button" className="case-ajouter" aria-label={`Ajouter une séance, ${nomCase(c)}`} onClick={() => ajouter(c)}>
                            <Icone nom="ajouter" taille={20} />
                          </button>
                        )}
                        <MenuCase
                          ouvert={menu === cle}
                          nom={nomCase(c)}
                          droite={jour >= 3}
                          vide={dedans.length === 0}
                          passee={passee}
                          peutColler={presse !== null}
                          onBasculer={() => setMenu(menu === cle ? null : cle)}
                          onFermer={() => setMenu(null)}
                          onAjouter={() => ajouter(c)}
                          onCopier={() => { setPresse(dedans[0]); setMessage(`Séance copiée : « ${dedans[0].solo.nom} ».`) }}
                          onColler={() => coller(c)}
                          onRetirer={() => setARetirer({ cible: c, seances: dedans })}
                        />
                      </td>
                    )
                  })}
                  <td className="case-charge">
                    <span className="donnee">{resume.nb === 0 ? 'Aucune' : `${resume.nb} séance${resume.nb > 1 ? 's' : ''}`}</span>
                    <span className="texte-3">{formatDuree(resume.minutes) ?? '—'}{resume.dures > 0 ? ` · ${resume.dures} dure${resume.dures > 1 ? 's' : ''}` : ''}</span>
                    <div className="barre-charge" role="img" aria-label={resume.minutes === 0 ? 'Charge : aucune' : `Charge : ${resume.minutes} minutes`}>
                      <span style={{ width: `${Math.round(chargeRelative(resume.minutes, minutesMax) * 100)}%` }} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div className="pile">
          <button type="button" className="bouton-second phase-recopier" disabled={nbSemaine1 === 0} aria-describedby={idNoteRecopie} onClick={recopier}>
            Recopier la semaine 1 sur les semaines 2 et 3
          </button>
          <p className="texte-3" id={idNoteRecopie}>{TEXTE_COPIE_IDENTIQUE}</p>
          {presse && <p className="texte-3">Dans le presse-papiers : « {presse.solo.nom} ». Utilise « Coller ici » dans le menu d’une case libre.</p>}
          <p className="mention" role="status" aria-live="polite">{message}</p>
        </div>
      </section>

      <Confirmation
        ouverte={aRetirer !== null}
        titre="Retirer la séance ?"
        texte={aRetirer ? `« ${aRetirer.seances.map((s) => s.solo.nom).join(' », « ')} » sera retirée du plan : ${nomCase(aRetirer.cible)}. Les séances déjà faites ne bougent pas.` : ''}
        libelleAction="Retirer la séance"
        onRester={() => setARetirer(null)}
        onAction={() => {
          if (aRetirer) onChangerSeances({ ecrites: [], retirees: aRetirer.seances.map((s) => s.id) })
          setMessage('Séance retirée.')
          setARetirer(null)
        }}
      />

      {aDeplacer && (
        <DeplacerSeance
          seance={aDeplacer}
          cycle={cycle}
          phase={phase}
          seances={seances}
          onAnnuler={() => setADeplacer(null)}
          onDeplacer={(semaine, jour) => { deplacer(aDeplacer, semaine, jour); setADeplacer(null) }}
        />
      )}
      {glisse.etat && <FantomeGlisse libelle={glisse.etat.libelle} x={glisse.etat.x} y={glisse.etat.y} />}
    </div>
  )
}

// Repère ambre « triangle + nombre » : le détail est dans la vue Semaine. Les avertissements gardés restent comptés.
// Exporté pour `PhaseEtroite`, qui montre le même repère sur chaque ligne de séance.
export function RepereAvertissements({ entrees }: { entrees: ReturnType<typeof entreesDesSeances> }) {
  return (
    <span className={`repere-avertissements${formeDuRepere(entrees) === 'arret' ? ' repere-arret' : ''}`} role="img" aria-label={phraseCompte(compter(entrees))}>
      <Icone nom={formeDuRepere(entrees)} taille={16} /><span aria-hidden="true">{nombreDuRepere(entrees)}</span>
    </span>
  )
}

// L'étiquette compacte : dureté, icônes de version, nom, durée, et une ligne de contenu selon le niveau.
// Toute l'étiquette se saisit à la souris ou au doigt (D-17) ; le bouton « Déplacer » reste l'alternative clavier.
// Le nom est un bouton : il ouvre la séance (et le glisser ne démarre pas sur un bouton).
function EtiquetteSeance({ seance, cycle, saisie, onGlisser, onDeplacer, onOuvrir }: {
  seance: SeancePlanifiee; cycle: Cycle; saisie: boolean; onGlisser: (e: PointerEvent<HTMLElement>) => void; onDeplacer: () => void; onOuvrir: () => void
}) {
  const duree = formatDuree(dureeVersionSolo(seance.solo))
  return (
    <div className={`seance-etiquette glissable${saisie ? ' glisse-source' : ''}`} onPointerDown={onGlisser} onContextMenu={(e) => e.preventDefault()}>
      <div className="seance-etiquette-tete">
        <span className={seance.solo.durete === 'dure' ? 'etiquette' : 'etiquette contour'}>{seance.solo.durete === 'dure' ? 'Dure' : 'Légère'}</span>
        <span className="seance-icones">
          <Icone nom="solo" taille={16} libelle="Version solo" />
          {seance.groupe && <Icone nom="groupe" taille={16} libelle="Version groupe" />}
        </span>
      </div>
      <button type="button" className="seance-nom bouton-discret" aria-label={`Ouvrir la séance « ${seance.solo.nom} »`} onClick={onOuvrir}>{seance.solo.nom}</button>
      <p className="texte-3">{duree ?? 'Durée libre'}</p>
      <p className="texte-3 seance-contenu">{ligneContenu(seance, cycle)}</p>
      <button type="button" className="bouton-discret" onClick={onDeplacer} aria-label={`Déplacer « ${seance.solo.nom} »`}>Déplacer</button>
    </div>
  )
}

// Menu de case : Ajouter, Copier, Coller ici, Retirer. Échap ferme et rend le focus au bouton du menu.
function MenuCase({ ouvert, nom, droite, vide, passee, peutColler, onBasculer, onFermer, onAjouter, onCopier, onColler, onRetirer }: {
  ouvert: boolean; nom: string; droite: boolean; vide: boolean; passee: boolean; peutColler: boolean
  onBasculer: () => void; onFermer: () => void
  onAjouter: () => void; onCopier: () => void; onColler: () => void; onRetirer: () => void
}) {
  const conteneur = useRef<HTMLDivElement>(null)
  const declencheur = useRef<HTMLButtonElement>(null)
  const idMenu = useId()
  useEffect(() => {
    if (!ouvert) return
    const dehors = (e: MouseEvent) => { if (!conteneur.current?.contains(e.target as Node)) onFermer() }
    document.addEventListener('mousedown', dehors)
    return () => document.removeEventListener('mousedown', dehors)
  }, [ouvert, onFermer])
  const choisir = (action: () => void) => () => { onFermer(); declencheur.current?.focus(); action() }
  return (
    <div className="menu-case" ref={conteneur}
      onKeyDown={(e) => { if (e.key === 'Escape' && ouvert) { e.stopPropagation(); onFermer(); declencheur.current?.focus() } }}>
      <button ref={declencheur} type="button" className="menu-case-bouton" aria-expanded={ouvert} aria-controls={ouvert ? idMenu : undefined}
        aria-label={`Menu de la case, ${nom}`} onClick={onBasculer}>…</button>
      {ouvert && (
        <ul className={`menu-case-liste${droite ? ' droite' : ''}`} id={idMenu}>
          <li><button type="button" disabled={!vide || passee} onClick={choisir(onAjouter)}>Ajouter une séance</button></li>
          <li><button type="button" disabled={vide} onClick={choisir(onCopier)}>Copier</button></li>
          <li><button type="button" disabled={!vide || !peutColler} onClick={choisir(onColler)}>Coller ici</button></li>
          <li><button type="button" disabled={vide} onClick={onRetirer}>Retirer</button></li>
        </ul>
      )}
    </div>
  )
}

// Alternative au glisser-déposer (D-17) : choisir la semaine et le jour. On avertit sans bloquer,
// sauf une case déjà prise (une case = une séance).
// Sur large : une fenêtre centrée. Sous 1 024 px (`enFeuille`) : une `Feuille`, avec exactement le même contenu.
export function DeplacerSeance({ seance, cycle, phase, seances, enFeuille = false, onAnnuler, onDeplacer }: {
  seance: SeancePlanifiee; cycle: Cycle; phase: PhaseCycle; seances: SeancePlanifiee[]; enFeuille?: boolean
  onAnnuler: () => void; onDeplacer: (semaine: NumeroSemaine, jour: number) => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  const idTitre = useId()
  const idAide = useId()
  const jourActuel = jourDeLaSeance(cycle, phase, seance)
  const [semaine, setSemaine] = useState<NumeroSemaine>(seance.semaine)
  const [jour, setJour] = useState(jourActuel)
  useEffect(() => {
    if (enFeuille) return // la `Feuille` ouvre et referme elle-même
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    return () => { retour?.focus() }
  }, [enFeuille])
  const memePlace = semaine === seance.semaine && jour === jourActuel
  const prise = !memePlace && seancesDeLaCase(seances, phase, cycle, semaine, jour).length > 0
  const aide = memePlace ? 'C’est déjà sa place.' : prise ? 'Cette case est déjà prise : choisis-en une libre.' : `Nouvelle place : ${nomDeLaCase(phase, semaine, jour)}.`
  const titre = `Déplacer « ${seance.solo.nom} »`
  const choix = (
    <>
      <fieldset className="question">
        <legend className="libelle">Semaine</legend>
        <div className="choix quatre">
          {SEMAINES_DE_PHASE.map((n) => (
            <button key={n} type="button" aria-pressed={semaine === n} onClick={() => setSemaine(n)}>S{(phase.ordre - 1) * 4 + n}</button>
          ))}
        </div>
      </fieldset>
      <fieldset className="question">
        <legend className="libelle">Jour</legend>
        <div className="choix sept">
          {JOURS_COURTS.map((j, i) => (
            <button key={j} type="button" aria-pressed={jour === i} aria-label={JOURS_LONGS[i]} onClick={() => setJour(i)}>{j.slice(0, 3)}</button>
          ))}
        </div>
      </fieldset>
      <p className={prise ? 'message-erreur' : 'texte-3'} id={idAide} aria-live="polite">{aide}</p>
    </>
  )
  const actions = (
    <>
      <button type="button" className="bouton-second" onClick={onAnnuler}>Annuler</button>
      <button type="button" className="bouton principal centre" disabled={memePlace || prise} aria-describedby={idAide} onClick={() => onDeplacer(semaine, jour)}>
        <strong>Déplacer</strong>
      </button>
    </>
  )
  if (enFeuille) {
    return (
      <Feuille titre={titre} onFermer={onAnnuler} pied={actions}>
        <div className="pile-large deplacer-feuille">{choix}</div>
      </Feuille>
    )
  }
  return (
    <dialog ref={dialogue} className="confirmation fenetre-large" aria-labelledby={idTitre} onCancel={(e) => { e.preventDefault(); onAnnuler() }}>
      <div className="fiche pile-large">
        <h2 id={idTitre} className="titre moyen">{titre}</h2>
        {choix}
        <div className="confirmation-actions">{actions}</div>
      </div>
    </dialog>
  )
}
