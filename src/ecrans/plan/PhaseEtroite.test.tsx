import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { AUCUN_AVERTISSEMENT } from './avertissementsPlan.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'
import { PhaseEtroite } from './PhaseEtroite.tsx'

const rien = () => {}
let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)

function rendre(aujourdhui: string, avecSeances = true) {
  const seances = avecSeances
    ? [nouvelleSeanceVide(cycle, phases[0], 1, 0, 'm', 'a'), nouvelleSeanceVide(cycle, phases[0], 2, 2, 'm', 'b')]
    : []
  const html = renderToStaticMarkup(
    <PhaseEtroite
      cycle={cycle} phases={phases} seances={seances} aujourdhui={aujourdhui} ordre={1} selecteurVue={<p>Choix de la vue</p>}
      avertissements={AUCUN_AVERTISSEMENT} onChoisirPhase={rien} onChangerSeances={rien} onOuvrirSeance={rien} onOuvrirSemaine={rien}
    />,
  )
  // Les fenêtres fermées (confirmation) ne sont pas à l'écran.
  return html.replace(/<dialog[\s\S]*?<\/dialog>/g, '')
}
const repliBoutons = (html: string) => [...html.matchAll(/<button[^>]*class="repli-bouton"[^>]*>/g)].map((m) => m[0])

describe('PhaseEtroite', () => {
  it('quatre replis, un seul ouvert : la semaine en cours', () => {
    const boutons = repliBoutons(rendre('2026-12-09')) // semaine 2 de la phase 1
    expect(boutons).toHaveLength(4)
    expect(boutons.filter((b) => b.includes('aria-expanded="true"'))).toHaveLength(1)
    expect(boutons[1]).toContain('aria-expanded="true"')
  })
  it('hors de la phase (avant le cycle), la semaine 1 est ouverte', () => {
    const boutons = repliBoutons(rendre('2026-01-05'))
    expect(boutons.filter((b) => b.includes('aria-expanded="true"'))).toHaveLength(1)
    expect(boutons[0]).toContain('aria-expanded="true"')
  })
  it('un seul bouton principal : « Ajouter une séance »', () => {
    const html = rendre('2026-12-02')
    expect((html.match(/class="bouton principal/g) ?? [])).toHaveLength(1)
    expect(html).toContain('Ajouter une séance')
  })
  it('les résumés des semaines repliées, les actions et les mots communs', () => {
    const html = rendre('2026-12-02')
    expect(html).toContain('<strong>Semaine 1</strong><span class="donnee">1 séance</span>')
    expect(html).toContain('<strong>Semaine 2</strong><span class="donnee">1 séance</span>')
    expect(html).toContain('<strong>Semaine 3</strong><span class="donnee">aucune séance</span>')
    expect(html).not.toContain('S1 ·')
    expect(html).toContain('Recopier la semaine 1 sur les semaines 2 et 3')
    expect(html).toContain('Ouvrir la semaine 1')
    expect(html).toContain('Actions pour « Nouvelle séance »')
    expect(html).toContain('Repos : mar, mer, jeu, ven, sam, dim')
  })
  it('ni tableau, ni glisser', () => {
    const html = rendre('2026-12-02')
    expect(html).not.toContain('<table')
    expect(html).not.toContain('glissable')
  })
  it('« Coller ici » n’apparaît que quand une séance est copiée (rien de copié au départ)', () => {
    expect(rendre('2026-12-02')).not.toContain('Coller ici')
  })
  it('« Recopier » est inactif sans séance en semaine 1', () => {
    const html = rendre('2026-12-02', false)
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Recopier la semaine 1/)
  })
  // (audit phase 4 bis, M-2) Un bouton par jour libre à venir, comme le « + » de la vue large.
  it('un bouton d\u2019ajout par jour libre à venir, sans jour passé ni jour pris', () => {
    const html = rendre('2026-12-02') // mercredi ; lundi pris, mardi passé
    expect(html).toContain('Ajouter une séance :')
    expect(html).toContain('aria-label="Ajouter une séance, mercredi de la semaine 1"')
    expect(html).not.toContain('aria-label="Ajouter une séance, mardi de la semaine 1"')
    expect(html).not.toContain('aria-label="Ajouter une séance, lundi de la semaine 1"')
  })
  it('avant le cycle, la semaine 1 a six boutons (mardi à dimanche)', () => {
    const html = rendre('2026-01-05')
    const groupe = html.match(/aria-label="Ajouter une séance, semaine 1"[\s\S]*?<\/div>/)?.[0] ?? ''
    expect((groupe.match(/<button/g) ?? [])).toHaveLength(6)
    expect(groupe).toContain('mar. 1')
    expect((html.match(/class="bouton principal/g) ?? [])).toHaveLength(1)
  })
})
