import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MisesEnGarde } from './MisesEnGarde.tsx'

const rien = () => {}

describe('MisesEnGarde', () => {
  it('une seule action, principale', () => {
    const html = renderToStaticMarkup(<MisesEnGarde onFermer={rien} />)
    expect(html).toMatch(/bouton principal centre">Fermer/)
  })
})
