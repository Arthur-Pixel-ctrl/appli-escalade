import { describe, expect, it } from 'vitest'
import { estEcranLarge, LARGEUR_BUREAU_PX } from './useEcranLarge.ts'
import { ESPACES } from './navigation.ts'

describe('estEcranLarge', () => {
  it('bascule au seuil de 1024 px', () => {
    expect(LARGEUR_BUREAU_PX).toBe(1024)
    expect(estEcranLarge(1023)).toBe(false)
    expect(estEcranLarge(1024)).toBe(true)
    expect(estEcranLarge(390)).toBe(false)
  })
})

describe('navigation', () => {
  it('propose les quatre espaces dans l’ordre, sans « Bibliothèque » ni « Assistant »', () => {
    const noms = ESPACES.map((e) => e.nom)
    expect(noms).toEqual(['Aujourd’hui', 'Plan', 'Progression', 'Profil'])
    expect(noms).not.toContain('Bibliothèque')
    expect(noms).not.toContain('Assistant')
  })
})

describe('useEcranLarge sans window', () => {
  it('se charge sans erreur', async () => {
    expect(typeof window).toBe('undefined')
    const module = await import('./useEcranLarge.ts')
    expect(typeof module.useEcranLarge).toBe('function')
  })
})
