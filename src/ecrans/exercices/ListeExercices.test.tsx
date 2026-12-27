import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { entreesDepuis } from '../../donnees/bibliotheque/filtres.ts'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import { casesDepuis, exercicesDeLaCarte } from './carte.outils.ts'
import { ListeExercices, type GestesSeance } from './ListeExercices.tsx'

const contexte = { profil: profilVersVerif(PROFIL_VIDE), douleurs: [], aujourdhui: '2026-12-27' }
const cases = casesDepuis(exercicesDeLaCarte(entreesDepuis(BIBLIOTHEQUE, [])).slice(0, 3), contexte, new Set(), new Map())
const rien = () => {}
const rendre = (gestes?: GestesSeance) => renderToStaticMarkup(<ListeExercices cases={cases} onExercice={rien} {...(gestes ? { gestes } : {})} />)

describe('la liste d’exercices', () => {
  it('sur la page Exercices, une ligne ouvre la fiche, rien d’autre', () => {
    expect(rendre().match(/<button/g)).toHaveLength(3)
    expect(rendre()).not.toContain('data-poignee')
  })
  it('à côté d’une séance, chaque exercice a sa poignée et son bouton « Ajouter » (H41)', () => {
    const html = rendre({ libelle: 'Ajouter', onAjouter: rien, prise: () => ({ onPointerDown: rien }) })
    expect(html.match(/data-poignee/g)).toHaveLength(3)
    expect(html).toContain(`aria-label="Ajouter : ${cases[0].entree.nom}"`)
  })
  it('pour remplacer, ou au doigt sur petit écran : le bouton sans la poignée', () => {
    const html = rendre({ libelle: 'Choisir', onAjouter: rien })
    expect(html).not.toContain('data-poignee')
    expect(html).toContain(`aria-label="Choisir : ${cases[0].entree.nom}"`)
  })
})
