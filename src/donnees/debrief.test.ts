import { describe, expect, it } from 'vitest'
import type { SeanceRealisee } from './base.ts'
import { chargeSeance, chiffresBlocs, lundiDe } from './debrief.ts'

const BLOCS: SeanceRealisee['blocs'] = [
  { couleur: 'Rouge', essais: 3, resultat: 'enchaine', objectif: 0 },
  { couleur: 'Rouge', essais: 5, resultat: 'non_enchaine', objectif: 0 },
  { couleur: 'Violet', essais: 1, resultat: 'flash', objectif: 1 },
  { couleur: 'Violet', essais: 1, resultat: 'flash', objectif: 1 },
]

describe('débrief', () => {
  it('calcule la charge : effort × minutes', () => {
    expect(chargeSeance({ effortPercu: 7, dureeMin: 95 })).toBe(665)
  })

  it('trouve le lundi de la semaine, y compris pour un dimanche', () => {
    expect(lundiDe('2026-11-16')).toBe('2026-11-16') // un lundi
    expect(lundiDe('2026-11-19')).toBe('2026-11-16')
    expect(lundiDe('2026-11-22')).toBe('2026-11-16') // dimanche
    expect(lundiDe('2026-11-23')).toBe('2026-11-23')
    expect(lundiDe('2026-12-02')).toBe('2026-11-30') // changement de mois
  })

  it('compte les blocs : un flash est aussi un bloc enchaîné', () => {
    expect(chiffresBlocs({ blocs: BLOCS })).toEqual({ tentes: 4, enchaines: 3, flashs: 2, essais: 10 })
  })
})
