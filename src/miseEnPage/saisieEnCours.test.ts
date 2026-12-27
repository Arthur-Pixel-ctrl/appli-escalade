import { describe, expect, it } from 'vitest'
import { saisieEnCours, signalerSaisie } from './saisieEnCours.ts'

describe('saisie en cours', () => {
  it('est vraie tant qu’une page signale une saisie', () => {
    expect(saisieEnCours()).toBe(false)
    const oublier = signalerSaisie()
    expect(saisieEnCours()).toBe(true)
    oublier()
    expect(saisieEnCours()).toBe(false)
  })
  it('ne compte qu’une fois la fin d’une même saisie', () => {
    const premiere = signalerSaisie()
    const seconde = signalerSaisie()
    premiere()
    premiere()
    expect(saisieEnCours()).toBe(true)
    seconde()
    expect(saisieEnCours()).toBe(false)
  })
})
