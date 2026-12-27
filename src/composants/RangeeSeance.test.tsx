import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { NomsSeance, RangeeSeance } from './RangeeSeance.tsx'

const cases = [
  { titre: 'Échauffement complet', dureeMin: 35, qualite: 'echauffement' as const, principal: false },
  { titre: 'Bloc limite', dureeMin: 40, qualite: 'puissance' as const, principal: true },
  { titre: 'À ton idée', dureeMin: 0, qualite: 'puissance' as const, principal: false },
]

describe('RangeeSeance (H42)', () => {
  it('un carré par exercice, de la couleur de son type, avec ses minutes', () => {
    const html = renderToStaticMarkup(<RangeeSeance cases={cases} />)
    expect(html).toContain('class="rangee-case a_venir seance-mobilite">35<')
    expect(html).toContain('class="rangee-case a_venir seance-puissance">40<')
    expect(html).toContain('>?<') // durée non précisée
    expect(html).not.toContain('<button')
  })
  it('fait : la coche, pas seulement la couleur', () => {
    const html = renderToStaticMarkup(<RangeeSeance cases={cases} etatDe={(i) => (i === 0 ? 'faite' : i === 1 ? 'encours' : 'passee')} />)
    expect(html).toMatch(/rangee-case faite seance-mobilite"><svg/)
    expect(html).toContain('rangee-case encours')
    expect(html).toContain('rangee-case passee')
  })
  it('cachée aux lecteurs d’écran, car les noms disent la même chose', () => {
    expect(renderToStaticMarkup(<RangeeSeance cases={cases} onCase={() => {}} />)).toMatch(/^<ol class="rangee-seance" aria-hidden="true">.*tabindex="-1"/)
    const noms = renderToStaticMarkup(<NomsSeance cases={cases} />)
    for (const c of cases) expect(noms).toContain(`<span>${c.titre}</span>`)
    expect(noms).toContain('35 min')
    expect(noms).not.toContain('0 min</span></li></ol>')
  })
  it('sans exercice, rien', () => {
    expect(renderToStaticMarkup(<><RangeeSeance cases={[]} /><NomsSeance cases={[]} /></>)).toBe('')
  })
})
