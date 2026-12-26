import { useEffect, useId, useRef, useState } from 'react'
import { Avertissement } from '../../composants/Avertissement.tsx'
import type { AccentPhase, ObjectifSpecifique } from '../../donnees/modele.ts'
import { estProposeSeulementALaMain, objectifsPourAccents } from '../../donnees/objectifsSpecifiques.ts'
import { useRetourSysteme } from '../../miseEnPage/retour.ts'
import { NB_OBJECTIFS_MAX } from './Plan.outils.ts'

/** Un objectif tel que la fenêtre O-09 le rend : du catalogue (`modeleId`) ou écrit à la main. */
export interface ObjectifChoisi { modeleId?: string; libelle: string }

// (UX-03) Un objectif du cycle est enregistré sur chaque phase : on le lit une fois (même fiche, même libellé).
export function objectifsDuCycle(objectifs: ObjectifSpecifique[]): ObjectifChoisi[] {
  const vus = new Map<string, ObjectifChoisi>()
  for (const o of objectifs) {
    const cle = `${o.modeleId ?? ''}|${o.libelle}`
    if (!vus.has(cle)) vus.set(cle, { ...(o.modeleId ? { modeleId: o.modeleId } : {}), libelle: o.libelle })
  }
  return [...vus.values()]
}

// Fenêtre O-09 : 0 à 2 objectifs pour tout le cycle (UX-03). On avertit sans bloquer : pas de filtrage par prérequis
// ici (la règle P-12 le signalera).
export function ChoisirObjectifs({ accents, actuels, onGarder, onAnnuler }: {
  accents: (AccentPhase | null)[]
  actuels: ObjectifChoisi[]
  onGarder: (choisis: ObjectifChoisi[]) => void
  onAnnuler: () => void
}) {
  const dialogue = useRef<HTMLDialogElement>(null)
  // Le retour du système ferme la fenêtre, comme Échap (RU-09, audit de fin de phase 4 bis, I-4).
  useRetourSysteme(() => { onAnnuler() })
  const idTitre = useId()
  const [choisis, setChoisis] = useState<ObjectifChoisi[]>(() => actuels)
  const [mien, setMien] = useState('')
  useEffect(() => {
    const retour = document.activeElement as HTMLElement | null
    dialogue.current?.showModal()
    return () => { retour?.focus() }
  }, [])

  const pleine = choisis.length >= NB_OBJECTIFS_MAX
  const propositions = objectifsPourAccents(accents)
  const dejaChoisi = (id: string) => choisis.some((c) => c.modeleId === id)
  const mesObjectifs = choisis.filter((c) => !propositions.some((o) => o.id === c.modeleId))
  const basculer = (id: string, nom: string) => {
    setChoisis(dejaChoisi(id) ? choisis.filter((c) => c.modeleId !== id) : pleine ? choisis : [...choisis, { modeleId: id, libelle: nom }])
  }
  const ajouterLeMien = () => {
    const propre = mien.trim()
    if (propre === '' || pleine) return
    setChoisis([...choisis, { libelle: propre }])
    setMien('')
  }

  return (
    <dialog ref={dialogue} className="confirmation fenetre-large" aria-labelledby={idTitre} onCancel={(e) => { e.preventDefault(); onAnnuler() }}>
      <div className="fiche pile-large">
        <h2 id={idTitre} className="titre moyen">Objectifs du cycle</h2>
        <p className="texte-3">Facultatif. Un ou deux points à travailler pendant tout le cycle, en plus de l’accent de chaque phase.</p>
        <p className="mention" aria-live="polite">{choisis.length} sur {NB_OBJECTIFS_MAX}</p>
        {pleine && <p className="texte-3">Deux objectifs au plus : retire-en un pour en choisir un autre.</p>}

        <ul className="liste-objectifs">
          {propositions.map((o) => {
            const coche = dejaChoisi(o.id)
            const alaMain = estProposeSeulementALaMain(o)
            return (
              <li key={o.id}>
                <label className="case">
                  <input type="checkbox" checked={coche} disabled={!coche && pleine} onChange={() => basculer(o.id, o.nom)} />
                  <span>{o.nom}{alaMain && <> <span className="etiquette contour">À la main seulement</span></>}</span>
                </label>
                <p className="texte-3">{o.pourquoi}{o.testRepere ? ` ${o.testRepere}.` : ''}</p>
                {alaMain && o.avertissementALaMain && <Avertissement niveau="avertissement" titre="À choisir avec prudence">{o.avertissementALaMain}</Avertissement>}
              </li>
            )
          })}
        </ul>

        <div className="pile">
          <label className="champ">Écrire le mien
            <input value={mien} maxLength={80} onChange={(e) => setMien(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ajouterLeMien() } }} />
          </label>
          <button type="button" className="bouton-second" disabled={mien.trim() === '' || pleine} onClick={ajouterLeMien}>Ajouter le mien</button>
          {mesObjectifs.map((c) => (
            <div className="ligne" key={c.libelle}>
              <span>{c.libelle}</span>
              <button type="button" className="bouton-discret" onClick={() => setChoisis(choisis.filter((x) => x !== c))}>Retirer</button>
            </div>
          ))}
        </div>

        <div className="confirmation-actions">
          <button type="button" className="bouton-second" onClick={onAnnuler}>Annuler</button>
          <button type="button" className="bouton principal centre" onClick={() => onGarder(choisis)}><strong>Garder ces objectifs</strong></button>
        </div>
      </div>
    </dialog>
  )
}
