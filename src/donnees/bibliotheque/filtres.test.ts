import { describe, expect, it } from 'vitest'
import type { ExercicePerso } from '../modele.ts'
import { BIBLIOTHEQUE } from './index.ts'
import { entreesDepuis, normaliser, texteContreIndication } from './filtres.ts'

describe('bibliothèque réelle', () => {
  const entrees = entreesDepuis(BIBLIOTHEQUE, [])
  it('les 60 protocoles sont tous là', () => {
    expect(entrees).toHaveLength(BIBLIOTHEQUE.length)
  })
  it('une fiche hors génération ou un test garde sa raison, jamais cachée', () => {
    const horsGeneration = BIBLIOTHEQUE.filter((p) => p.exclureDeLaGeneration !== undefined || p.estTest)
    expect(horsGeneration.length).toBeGreaterThan(0)
    for (const p of horsGeneration) {
      const e = entrees.find((x) => x.id === p.id)!
      expect(e.aLaMain, p.id).toBeTruthy()
    }
    expect(entrees.filter((e) => e.aLaMain === undefined)).toHaveLength(BIBLIOTHEQUE.length - horsGeneration.length)
  })
  it('chaque fiche montre sa source', () => expect(entrees.every((e) => e.source.trim() !== '')).toBe(true))
  it('aucune fiche n’est attribuée à un des deux livres', () => {
    expect(entrees.some((e) => /Escalade Training|alimentation du grimpeur/i.test(e.source))).toBe(false)
  })
})

describe('exercices personnels', () => {
  const perso = (surcharge: Partial<ExercicePerso> = {}): ExercicePerso => ({
    id: 'p1', versionFormat: 1, creeLe: '', modifieLe: '', nom: 'Gainage maison', qualite: 'traction_gainage', resume: '3 min',
    consigne: 'Tiens', dureeMin: 5, marqueurs: [], contreIndications: [], forme: 'liste', elements: ['Planche'],
    reference: { livre: 'cent_exercices', page: '84' }, ...surcharge,
  } as ExercicePerso)
  it('ajoutés après la bibliothèque, sans les supprimés ; la bibliothèque l’emporte sur un identifiant commun', () => {
    const out = entreesDepuis(BIBLIOTHEQUE.slice(0, 2), [perso(), perso({ id: 'p2', supprimeLe: '2026-11-01' }), perso({ id: BIBLIOTHEQUE[0].id })])
    expect(out.map((e) => e.id)).toEqual([BIBLIOTHEQUE[0].id, BIBLIOTHEQUE[1].id, 'p1'])
    expect(out[2]).toMatchObject({ origine: 'perso', preuve: 'Perso' })
  })
  it('la page d’un livre citée par l’utilisateur n’est jamais présentée comme la source', () => {
    expect(entreesDepuis([], [perso()])[0].source).not.toMatch(/Escalade Training/)
  })
})

describe('textes', () => {
  it('texteContreIndication nomme la zone', () => expect(texteContreIndication(['coude'])).toBe('Déconseillé : douleur déclarée (coude)'))
  it('normaliser', () => expect(normaliser('  Échelle Épaule ')).toBe('echelle epaule'))
})
