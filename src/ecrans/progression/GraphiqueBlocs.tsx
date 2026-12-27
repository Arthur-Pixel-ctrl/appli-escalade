import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { FlechesTemps } from '../../composants/FlechesTemps.tsx'
import { PastillePrise } from '../../composants/PastillePrise.tsx'
import { useDefilement } from '../../composants/useDefilement.ts'
import type { DateISO, SallePerso, SeanceRealisee } from '../../donnees/modele.ts'
import { salleEffective } from '../../donnees/plan.ts'
import { majuscule } from '../Aujourdhui.outils.ts'
import { graphiqueDesBlocs, jourEnMots, libellePeriode, nomDePeriode, nombresCase, sallesAvecBlocs, type Pas } from './blocs.outils.ts'
import '../../styles/temps.css'
import '../../styles/graphiques.css'

const HAUTEUR_BARRES = 40 // px, pour la case la plus remplie

/**
 * « Tes blocs » (H46) : un petit histogramme par couleur, la plus dure en haut, tous à la même échelle et sur le même temps.
 * Une ligne par couleur plutôt que des barres empilées : on suit chaque couleur, et une couleur qu'on ne note plus
 * ne fait pas baisser les autres. Toucher une colonne en lit les nombres, à gauche.
 */
export function GraphiqueBlocs({ seances, sallesPerso, salleHabituelleId, aujourdhui }: {
  seances: SeanceRealisee[]
  sallesPerso: SallePerso[]
  salleHabituelleId: string
  aujourdhui: DateISO
}) {
  const [pas, setPas] = useState<Pas>('semaine')
  const salles = useMemo(() => sallesAvecBlocs(seances, salleHabituelleId), [seances, salleHabituelleId])
  const [salleChoisie, setSalleChoisie] = useState<string | null>(null)
  const salleId = salleChoisie && salles.includes(salleChoisie) ? salleChoisie : salles[0]
  const graphique = useMemo(
    () => graphiqueDesBlocs(seances, { ...salleEffective(salleId, sallesPerso), id: salleId }, salleHabituelleId, pas, aujourdhui),
    [seances, sallesPerso, salleId, salleHabituelleId, pas, aujourdhui],
  )
  const { periodes, lignes, max, plusDure } = graphique

  // La période lue : celle qu'on touche, sinon la dernière où des blocs ont été notés.
  const [touchee, setTouchee] = useState<DateISO | null>(null)
  const derniere = periodes.findLastIndex((_, i) => lignes.some((l) => l.cases[i].enchaines + l.cases[i].pasEncore > 0))
  const trouvee = periodes.findIndex((p) => p.du === touchee)
  const lue = trouvee === -1 ? derniere : trouvee

  const zone = useRef<HTMLDivElement>(null)
  const { bords, avancer, montrer } = useDefilement(zone, `${pas}-${salleId}-${periodes.length}`)
  // On ouvre sur le présent, à droite ; le passé se découvre en allant vers la gauche.
  useLayoutEffect(() => { if (zone.current) zone.current.scrollLeft = zone.current.scrollWidth }, [pas, salleId])

  const auClavier = (e: KeyboardEvent<HTMLElement>) => {
    const sens = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    const voisine = sens === undefined ? undefined : periodes[lue + sens]
    if (sens === undefined) return
    e.preventDefault()
    if (!voisine) return
    setTouchee(voisine.du)
    e.currentTarget.querySelector<HTMLElement>(`[data-periode="${voisine.du}"]`)?.focus()
  }

  if (periodes.length === 0) {
    return (
      <section className="graphique" aria-labelledby="titre-graphique-blocs">
        <h2 id="titre-graphique-blocs" className="sous-titre">Tes blocs</h2>
        <p className="texte-2">Note tes blocs pendant une séance libre ou en groupe : leur nombre par couleur s’affichera ici.</p>
      </section>
    )
  }

  const nonNotees = lignes.filter((l) => l.cases.some((c) => c.nonNote)).map((l) => l.couleur.toLowerCase()).reverse()
  return (
    <section className="graphique" aria-labelledby="titre-graphique-blocs">
      <div className="tete-temps">
        <h2 id="titre-graphique-blocs" className="sous-titre">Tes blocs</h2>
        <FlechesTemps bords={bords} onAvancer={avancer} onAujourdhui={() => montrer(zone.current?.scrollWidth ?? 0)} />
      </div>
      {plusDure && <p className="texte-2">Ta couleur la plus dure : {plusDure.couleur.toLowerCase()}, enchaînée pour la première fois le {jourEnMots(plusDure.le)}.</p>}
      <div className="graphique-choix">
        <div className="choix deux" role="group" aria-label="Compter par">
          <button type="button" aria-pressed={pas === 'semaine'} onClick={() => setPas('semaine')}>Semaines</button>
          <button type="button" aria-pressed={pas === 'mois'} onClick={() => setPas('mois')}>Mois</button>
        </div>
        {salles.length > 1 && (
          // Le même violet n'a pas la même difficulté partout : une salle à la fois.
          <div className="choix libre" role="group" aria-label="Salle">
            {salles.map((id) => <button key={id} type="button" aria-pressed={id === salleId} onClick={() => setSalleChoisie(id)}>{salleEffective(id, sallesPerso).nom}</button>)}
          </div>
        )}
      </div>

      <p className="periode-lue" aria-hidden="true">{majuscule(nomDePeriode(periodes[lue].du, pas))}<small>blocs enchaînés sur blocs essayés</small></p>
      <div className={`histogrammes par-${pas}`} style={{ ['--nb' as string]: periodes.length, ['--hauteur' as string]: `${HAUTEUR_BARRES}px` }}>
        <ul className="histogrammes-couleurs" aria-hidden="true">
          {lignes.map((l) => (
            <li key={l.couleur}>
              <PastillePrise couleur={l.hex ?? 'var(--surface-creuse)'} nom={l.couleur} taille="petite" />
              <span>{l.couleur}<small>{nombresCase(l.cases[lue])}</small></span>
            </li>
          ))}
        </ul>
        <div className="histogrammes-zone" ref={zone}>
          <div className="histogrammes-corps" onKeyDown={auClavier}>
            {periodes.map((p, i) => (
              <button key={p.du} type="button" data-periode={p.du} className={i === lue ? 'colonne-blocs lue' : 'colonne-blocs'} aria-pressed={i === lue}
                tabIndex={i === lue ? 0 : -1} aria-label={libellePeriode(graphique, i, pas)} onClick={() => setTouchee(p.du)}>
                <span className="mention">{p.mois}</span>
                {lignes.map((l) => {
                  const c = l.cases[i]
                  return (
                    <span key={l.couleur} className={c.nonNote ? 'case-blocs non-note' : 'case-blocs'}>
                      {c.pasEncore > 0 && <i style={{ height: (c.pasEncore / max) * HAUTEUR_BARRES }} />}
                      {c.enchaines > 0 && <i className="enchaines" style={{ height: (c.enchaines / max) * HAUTEUR_BARRES, background: l.hex ?? 'var(--surface-creuse)' }} />}
                    </span>
                  )
                })}
              </button>
            ))}
          </div>
        </div>
      </div>
      <ul className="legende-graphique">
        <li><i className="carre plein" aria-hidden="true" />Enchaîné</li>
        <li><i className="carre" aria-hidden="true" />Pas encore</li>
        {nonNotees.length > 0 && <li><i className="pointille" aria-hidden="true" />Pas noté</li>}
      </ul>
      {nonNotees.length > 0 && (
        <p className="texte-3">« Pas noté » n’est pas une baisse : à ton niveau, {nonNotees.length > 1 ? `${nonNotees.slice(0, -1).join(', ')} et ${nonNotees.at(-1)} servent` : `${nonNotees[0]} sert`} surtout à l’échauffement.</p>
      )}
    </section>
  )
}
