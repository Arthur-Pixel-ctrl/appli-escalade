import { describe, expect, it } from 'vitest'
import { bornerSeances, joursProposes, joursQuiSeSuivent, trierJours, type NombreSeances } from './joursSeance.ts'

describe('les jours proposés (H36)', () => {
  it('une séance un jour sur deux à partir du lundi, sans deux jours de suite dans la semaine jusqu’à 4 séances', () => {
    expect(joursProposes([], 3)).toEqual(['lundi', 'mercredi', 'vendredi'])
    for (const n of [2, 3] as NombreSeances[]) expect(joursQuiSeSuivent(joursProposes([], n))).toBe(false)
  })
  it('parmi les jours possibles, les mieux espacés', () => {
    expect(joursProposes(['mardi', 'mercredi', 'jeudi', 'samedi'], 3)).toEqual(['mardi', 'jeudi', 'samedi'])
  })
  it('pas assez de jours possibles : tous', () => {
    expect(joursProposes(['samedi', 'mardi'], 3)).toEqual(['mardi', 'samedi'])
  })
  it('dimanche et lundi se suivent, d’une semaine à l’autre', () => {
    expect(joursQuiSeSuivent(['lundi', 'dimanche'])).toBe(true)
    expect(joursQuiSeSuivent(['lundi', 'jeudi'])).toBe(false)
  })
  it('range et borne', () => {
    expect(trierJours(['dimanche', 'lundi', 'lundi'])).toEqual(['lundi', 'dimanche'])
    expect([1, 3, 9].map(bornerSeances)).toEqual([2, 3, 5])
  })
})
