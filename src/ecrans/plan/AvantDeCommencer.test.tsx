import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { AvantDeCommencer } from './AvantDeCommencer.tsx'
import type { ContenuAvantDeCommencer } from '../controlesDuJour.ts'

const rien = () => {}
const contenu: ContenuAvantDeCommencer = {
  signal: { titre: 'Douleur déclarée : doigts.', texte: 'Ménage cette zone et arrête-toi dès que ça fait mal.' },
  controles: [{
    forme: 'arret',
    avertissement: { code: 'J-05', niveau: 'fort', portee: 'jour', message: 'Ta douleur (doigts) dure depuis 20 jours. Consulte un médecin ou un kiné qui connaît l’escalade.', source: 'test' },
  }],
}

describe('AvantDeCommencer', () => {
  // Le <dialog> est la feuille : on le garde dans le rendu.
  const html = renderToStaticMarkup(<AvantDeCommencer nomSeance="Doigts, semaine 1" contenu={contenu} onCommencer={rien} onFermer={rien} />)

  it('montre le titre, la séance, le signal et le contrôle J-05', () => {
    expect(html).toContain('Avant de commencer')
    expect(html).toContain('Doigts, semaine 1')
    expect(html).toContain('Douleur déclarée : doigts.')
    expect(html).toContain('dure depuis 20 jours.')
  })
  it('une seule action principale, « Commencer la séance », et « Pas maintenant »', () => {
    expect((html.match(/class="bouton principal/g) ?? []).length).toBe(1)
    expect(html).toContain('Commencer la séance')
    expect(html).toContain('Pas maintenant')
  })
  it('aucun bouton désactivé, aucun repli', () => {
    expect(html).not.toContain('disabled')
    expect(html).not.toContain('Je garde ce choix')
  })
})
