import { describe, expect, it } from 'vitest'
import { gesteAuDoigt, placeDansRangee, placeParmi } from './useGlisser.ts'

describe('la place où l’on lâche', () => {
  const milieux = [100, 160, 220]
  it('se lit d’après le milieu des lignes', () => {
    expect(placeParmi(milieux, 40)).toBe(0)
    expect(placeParmi(milieux, 101)).toBe(1)
    expect(placeParmi(milieux, 159)).toBe(1)
    expect(placeParmi(milieux, 500)).toBe(3)
  })
  it('liste vide : en tête', () => { expect(placeParmi([], 10)).toBe(0) })
})

describe('la place dans une rangée de carrés (H42)', () => {
  // Deux carrés de 50 px, puis un troisième passé à la ligne.
  const carre = (left: number, top: number) => ({ left, right: left + 50, top, bottom: top + 50 })
  const carres = [carre(0, 0), carre(56, 0), carre(0, 56)]
  it('le cœur d’un carré le remplace, ses bords insèrent avant ou après', () => {
    expect(placeDansRangee(carres, 25, 25, true)).toEqual({ position: 0, sur: true })
    expect(placeDansRangee(carres, 3, 25, true)).toEqual({ position: 0 })
    expect(placeDansRangee(carres, 53, 25, true)).toEqual({ position: 1 })
    expect(placeDansRangee(carres, 200, 25, true)).toEqual({ position: 2 })
  })
  it('sans remplacer, chaque moitié insère de son côté', () => {
    expect(placeDansRangee(carres, 20, 25, false)).toEqual({ position: 0 })
    expect(placeDansRangee(carres, 30, 25, false)).toEqual({ position: 1 })
  })
  it('sur la ligne d’en dessous, et un peu à côté', () => {
    expect(placeDansRangee(carres, 25, 80, true)).toEqual({ position: 2, sur: true })
    expect(placeDansRangee(carres, 200, 130, true)).toEqual({ position: 3 })
  })
  it('rangée vide : en tête', () => { expect(placeDansRangee([], 10, 10, true)).toEqual({ position: 0 }) })
})

describe('le doigt qui bouge avant la fin de l’appui long (H43)', () => {
  it('ailleurs que sur une poignée, il fait défiler la page, sauf s’il tremble', () => {
    expect(gesteAuDoigt(3, 8, undefined)).toBe('attendre')
    expect(gesteAuDoigt(2, 20, undefined)).toBe('defiler')
    expect(gesteAuDoigt(20, 2, undefined)).toBe('defiler')
  })
  it('un carré se prend de côté, une poignée dans tous les sens', () => {
    expect(gesteAuDoigt(8, 2, 'cote')).toBe('prendre')
    expect(gesteAuDoigt(-8, 2, 'cote')).toBe('prendre')
    expect(gesteAuDoigt(2, 20, 'cote')).toBe('defiler')
    expect(gesteAuDoigt(2, 8, 'true')).toBe('prendre')
    expect(gesteAuDoigt(1, 2, 'true')).toBe('attendre')
  })
})
