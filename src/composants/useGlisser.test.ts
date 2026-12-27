import { describe, expect, it } from 'vitest'
import { placeParmi } from './useGlisser.ts'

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
