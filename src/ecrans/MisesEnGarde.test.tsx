import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MisesEnGarde } from './MisesEnGarde.tsx'

const rien = () => {}

describe('MisesEnGarde', () => {
  it('après « Stop » en séance : terminer est l’action principale, revenir passe en second', () => {
    const html = renderToStaticMarkup(<MisesEnGarde apresDouleur onFermer={rien} onTerminer={rien} />)
    expect(html).toMatch(/bouton principal centre"><strong>Terminer et enregistrer/)
    expect(html).toMatch(/class="bouton-second">Revenir à la séance/)
  })
  it('hors séance : une seule action, principale', () => {
    const html = renderToStaticMarkup(<MisesEnGarde onFermer={rien} />)
    expect(html).toMatch(/bouton principal centre">Fermer/)
    expect(html).not.toContain('Terminer')
  })
})
