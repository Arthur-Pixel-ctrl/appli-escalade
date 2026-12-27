import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { BarreNavigation } from './BarreNavigation.tsx'

const rendu = (espace: Parameters<typeof BarreNavigation>[0]['espace']) =>
  renderToStaticMarkup(<BarreNavigation espace={espace} onChoisir={() => {}} avecCompte={false} idContenu="contenu" />)

describe('BarreNavigation', () => {
  it('montre les trois espaces dans l’ordre', () => {
    const html = rendu('Plan')
    const noms = [...html.matchAll(/<button[^>]*class="barre-entree"[^>]*>.*?<\/svg>([^<]+)<\/button>/g)].map((m) => m[1])
    expect(noms).toEqual(['Plan', 'Progression', 'Profil'])
  })
  it('marque l’espace ouvert, et lui seul, avec aria-current="page"', () => {
    for (const espace of ['Plan', 'Progression', 'Profil'] as const) {
      const html = rendu(espace)
      expect(html.match(/aria-current="page"/g)).toHaveLength(1)
      expect(html).toMatch(new RegExp(`aria-current="page"[^>]*>.*?${espace}</button>`))
    }
  })
  it('commence par le lien d’évitement vers la zone de contenu', () => {
    const html = rendu('Plan')
    expect(html.startsWith('<a class="lien-evitement" href="#contenu"')).toBe(true)
    expect(html).toContain('Aller au contenu')
  })
  it('n’a aucun bouton désactivé ni bouton « Assistant »', () => {
    const html = rendu('Profil')
    expect(html).not.toContain('disabled')
    expect(html).not.toContain('Assistant')
    expect(html).not.toContain('Bibliothèque')
  })
  it('fait du logo un bouton qui ramène à l’accueil', () => {
    expect(rendu('Profil')).toMatch(/<button[^>]*class="barre-marque[^>]*aria-label="Get me to 9a, revenir à l’accueil"/)
  })
  it('dit « PAS DE COMPTE » sans compte', () => {
    expect(rendu('Plan')).toContain('PAS DE COMPTE')
  })
})
