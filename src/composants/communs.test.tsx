import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Repli } from './Repli.tsx'
import { EnTetePage } from './EnTetePage.tsx'
import { Feuille } from './Feuille.tsx'

// En environnement node, useEcranLarge vaut faux : ces tests voient la structure étroite.


describe('Repli', () => {
  it('fermé : titre et résumé visibles, enfants cachés mais gardés (hidden)', () => {
    const html = renderToStaticMarkup(<Repli titre="Réglages du cycle" resume="4 séances par semaine"><p>Contenu caché</p></Repli>)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Réglages du cycle')
    expect(html).toContain('4 séances par semaine')
    expect(html).toMatch(/<div id="[^"]+" class="repli-zone" hidden="">\s*<p>Contenu caché<\/p>/)
  })
  it('ouvert au départ : enfants présents, aria-controls égal à l’id de la zone', () => {
    const html = renderToStaticMarkup(<Repli titre="T" ouvertAuDepart><p>Contenu visible</p></Repli>)
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('Contenu visible')
    const id = /aria-controls="([^"]+)"/.exec(html)?.[1]
    expect(id).toBeTruthy()
    expect(html).toContain(`id="${id}"`)
  })
  it('le titre est un h2 par défaut, un h3 au niveau 3', () => {
    expect(renderToStaticMarkup(<Repli titre="T"><p /></Repli>)).toContain('<h2>')
    expect(renderToStaticMarkup(<Repli titre="T" niveau={3}><p /></Repli>)).toContain('<h3>')
  })
})

describe('EnTetePage', () => {
  it('porte le retour, le titre focalisable et la mention', () => {
    const html = renderToStaticMarkup(<EnTetePage origine="Semaine 6" onRetour={() => {}} mention="Phase 1" titre="Mardi" />)
    expect(html).toContain('← Semaine 6')
    expect(html).toContain('aria-label="Retour : Semaine 6"')
    expect(html).toContain('<h1')
    expect(html).toContain('tabindex="-1"')
    expect(html).toContain('Phase 1')
  })
  it('sans mention, pas de paragraphe de mention', () => {
    expect(renderToStaticMarkup(<EnTetePage origine="X" onRetour={() => {}} titre="T" />)).not.toContain('class="mention"')
  })
})

describe('Feuille', () => {
  it('est un dialog nommé par son titre, avec une croix et un pied', () => {
    const html = renderToStaticMarkup(<Feuille titre="Choisir un jour" onFermer={() => {}} pied={<button>Valider</button>}><p>Corps</p></Feuille>)
    expect(html).toContain('<dialog class="feuille"')
    const id = /aria-labelledby="([^"]+)"/.exec(html)?.[1]
    expect(html).toContain(`<h2 id="${id}"`)
    expect(html).toContain('aria-label="Fermer"')
    expect(html).toContain('Valider')
  })
  it('sans pied, aucune zone de pied', () => {
    expect(renderToStaticMarkup(<Feuille titre="T" onFermer={() => {}}><p /></Feuille>)).not.toContain('feuille-pied')
  })
})
