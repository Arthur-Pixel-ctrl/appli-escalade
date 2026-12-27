import { describe, expect, it } from 'vitest'
import { SALLES } from './donnees/salles.ts'

// Le plan reprend les couleurs des blocs. Elles sont écrites à deux endroits (les données de la salle et le thème) :
// ce test évite que l'un change sans l'autre.
// Le projet de l'app n'a pas les types Node : on charge `node:fs` par un nom en variable, comme `format.test.ts`.
const nomFs: string = 'node:fs'
const { readFileSync } = (await import(/* @vite-ignore */ nomFs)) as { readFileSync: (chemin: URL, encodage: 'utf8') => string }
const theme = readFileSync(new URL('./index.css', import.meta.url), 'utf8')
const couleurDuTheme = (nom: string) => theme.match(new RegExp(`--bloc-${nom.toLowerCase()}: (#[0-9A-F]{6});`))?.[1]

describe('Couleurs des blocs dans le thème', () => {
  it('sont celles de toutes les salles', () => {
    for (const salle of SALLES) {
      for (const { nom, hex } of salle.couleurs) {
        if (nom === 'Noir') continue // une séance libre est déjà en encre, presque noire
        expect(couleurDuTheme(nom), `${salle.nom}, ${nom}`).toBe(hex)
      }
    }
  })
  it('servent aux types de séance', () => {
    for (const [type, bloc] of [['technique', 'bleu'], ['doigts', 'rouge'], ['traction', 'vert'], ['puissance', 'violet'], ['resistance', 'jaune']]) {
      expect(theme).toContain(`--seance-${type}: var(--bloc-${bloc});`)
    }
  })
})
