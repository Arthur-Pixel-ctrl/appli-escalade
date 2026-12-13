import { describe, expect, it } from 'vitest'
import { MODELE_HAIKU, MODELE_SONNET } from '../ecrans/Reglages.outils.ts'
import { estimerCout, estimerJetons, formaterCout } from './cout.ts'

describe('estimerCout', () => {
  it('Haiku, 30 000 jetons envoyés : environ 0,007 $ (architecture § 5.4)', () => {
    const texte = 'x'.repeat(105_000) // 30 000 jetons
    expect(estimerJetons(texte)).toBe(30_000)
    const c = estimerCout(texte, MODELE_HAIKU)
    expect(c.probable).toBeCloseTo(0.007, 5)
    expect(c.auPlus).toBeCloseTo(0.014, 5)
  })

  it('Sonnet, 30 000 jetons envoyés : environ 0,14 $', () => {
    expect(estimerCout('x'.repeat(105_000), MODELE_SONNET).probable).toBeCloseTo(0.14, 5)
  })

  it('Haiku passe au tarif supérieur au-delà de 100 000 jetons envoyés, pas avant', () => {
    const pile = estimerCout('x'.repeat(350_000), MODELE_HAIKU) // 100 000 jetons
    const audela = estimerCout('x'.repeat(350_004), MODELE_HAIKU) // 100 002 jetons
    expect(pile.probable).toBeCloseTo((100_000 * 0.1 + 8000 * 0.5) / 1e6, 6)
    expect(audela.probable).toBeCloseTo((100_002 * 0.5 + 8000 * 2.5) / 1e6, 6)
  })

  it('un modèle inconnu est compté au tarif le plus cher', () => {
    expect(estimerCout('abc', 'autre').probable).toBe(estimerCout('abc', MODELE_SONNET).probable)
  })
})

describe('formaterCout', () => {
  it('arrondit au centime avec une virgule', () => {
    expect(formaterCout(0.0001)).toBe('moins de 0,01 $')
    expect(formaterCout(0.007)).toBe('≈ 0,01 $')
    expect(formaterCout(0.14)).toBe('≈ 0,14 $')
  })
})
