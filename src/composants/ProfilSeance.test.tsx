import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { LegendeProfil, ProfilSeance } from './ProfilSeance.tsx'
import { teinteDeFamille } from './ProfilSeance.outils.ts'

const parties = [
  { titre: 'Échauffement', famille: 'Échauffement' as const, dureeMin: 35, intensite: 1 as const },
  { titre: 'Effort principal', famille: 'Effort principal' as const, dureeMin: 60, intensite: 4 as const },
  { titre: 'Complément', famille: 'Complément' as const, dureeMin: 10, intensite: 2 as const },
]

describe('ProfilSeance', () => {
  const html = renderToStaticMarkup(<ProfilSeance parties={parties} />)

  it('une barre par partie, largeur proportionnelle à la durée', () => {
    expect(html.match(/class="profil-barre/g)).toHaveLength(3)
    expect(html).toContain('flex-grow:35')
    expect(html).toContain('flex-grow:60')
    expect(html).toContain('flex-grow:10')
  })

  it('hauteur selon l’intensité : 30, 100 et 50 %', () => {
    expect(html).toContain('height:30%')
    expect(html).toContain('height:100%')
    expect(html).toContain('height:50%')
    expect(renderToStaticMarkup(<ProfilSeance parties={[{ ...parties[0], intensite: 2 }, { ...parties[1], intensite: 3 }]} />)).toMatch(/height:50%.*height:70%/)
  })

  it('une teinte par famille', () => {
    expect(teinteDeFamille('Effort principal')).toBe('effort')
    expect(teinteDeFamille('Technique')).toBe('milieu')
    expect(teinteDeFamille('Antagonistes')).toBe('milieu')
    expect(teinteDeFamille('Complément')).toBe('milieu')
    expect(teinteDeFamille('Échauffement')).toBe('doux')
    expect(teinteDeFamille('Retour au calme')).toBe('doux')
  })

  it('une image avec un nom accessible qui dit chaque partie et sa durée', () => {
    expect(html).toContain('role="img"')
    expect(html).toContain('aria-label="Profil : échauffement 35 min, effort principal 1 h, complément 10 min"')
  })

  it('compact : la classe de la carte de la semaine', () => {
    expect(html).not.toContain('profil-seance compact')
    expect(renderToStaticMarkup(<ProfilSeance parties={parties} compact />)).toContain('profil-seance compact')
  })

  it('sans partie, rien n’est rendu', () => {
    expect(renderToStaticMarkup(<ProfilSeance parties={[]} />)).toBe('')
  })
})

describe('LegendeProfil', () => {
  it('« Lire le profil » : trois pastilles et l’annotation', () => {
    const html = renderToStaticMarkup(<LegendeProfil />)
    expect(html).toContain('Lire le profil')
    expect(html.match(/class="pastille-profil/g)).toHaveLength(3)
    expect(html).toContain('Effort principal')
    expect(html).toContain('Technique, antagonistes, complément')
    expect(html).toContain('Échauffement, retour au calme')
    expect(html).toContain('Largeur = durée, hauteur = intensité.')
  })
})
