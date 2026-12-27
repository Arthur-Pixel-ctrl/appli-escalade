import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QUALITES } from '../donnees/bibliotheque/filtres.ts'
import { nouveauCycleVide } from '../ecrans/plan/Plan.outils.ts'
import { LegendeSeances } from '../ecrans/plan/LegendePlan.tsx'
import { nouvelleSeanceVide } from '../ecrans/plan/VuePhase.outils.ts'
import type { SeanceRealisee } from '../donnees/modele.ts'
import { FAMILLES, classeSeance } from './couleursSeance.ts'
import { Frise } from './Frise.tsx'

let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-12-14', seancesParSemaine: 3, accents: ['doigts', null, 'traction_gainage'], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const seances = [
  { ...nouvelleSeanceVide(cycle, phases[0], 1, 1, 'm', 'a'), qualite: 'doigts' as const },
  { ...nouvelleSeanceVide(cycle, phases[0], 2, 5, 'm', 'b'), qualite: 'endurance' as const },
]
const plans = [{ cycle, phases, seances }]
const rien = () => {}
const rendre = (plus: Partial<Parameters<typeof Frise>[0]> = {}) => renderToStaticMarkup(
  <Frise plans={plans} realisees={[]} aujourdhui="2026-12-22" onJour={rien} onSemaine={rien} onPhase={rien} {...plus} />)
const uneCase = (html: string, date: string) => html.match(new RegExp(`<button[^>]*data-date="${date}"[^>]*>`))?.[0] ?? ''

describe('Frise', () => {
  it('une case par jour, un bouton par semaine et par phase, le nom du cycle', () => {
    const html = rendre()
    expect(html.match(/data-date=/g)).toHaveLength(84)
    expect(html.match(/<button[^>]*class="frise-semaine/g)).toHaveLength(12)
    expect(html.match(/class="frise-phase /g)).toHaveLength(3)
    expect(html).toContain('Hiver, brouillon') // jamais caché (RU-04)
  })
  it('la couleur dit le type, le dessin dit le statut, et tout est écrit pour un lecteur d’écran', () => {
    const html = rendre()
    expect(uneCase(html, '2026-12-15')).toContain('case-manquee seance-doigts')
    expect(uneCase(html, '2026-12-15')).toContain('pas faite')
    expect(uneCase(html, '2026-12-26')).toContain('case-a_venir seance-endurance')
    expect(uneCase(html, '2026-12-22')).toContain('case-repos aujourdhui')
  })
  it('avec une étendue, le calendrier continue avant et après : un jour grimpé hors cycle se voit, la suite vide se dit (H46)', () => {
    const html = rendre({ etendue: { du: '2026-11-30', au: '2027-03-21' }, realisees: [{ id: 'r', date: '2026-12-05' } as SeanceRealisee] })
    expect(html.match(/data-date=/g)).toHaveLength(16 * 7)
    expect(uneCase(html, '2026-12-05')).toContain('case-libre hors-cycle')
    expect(html).toContain('Rien de prévu après')
    expect(rendre()).not.toContain('hors-cycle')
  })
  it('une seule case reçoit la tabulation : celle du jour, ou celle qui est ouverte', () => {
    expect(rendre().match(/data-date="[^"]*" tabindex="0"/g)).toHaveLength(1)
    expect(uneCase(rendre(), '2026-12-22')).toContain('tabindex="0"')
    expect(uneCase(rendre({ jourOuvert: '2026-12-26' }), '2026-12-26')).toContain('tabindex="0"')
  })
  it('les semaines, les phases et les cycles : un seul arrêt de tabulation par rangée', () => {
    // Une case, une semaine, une phase, un cycle.
    expect(rendre({ onCycle: rien }).match(/tabindex="0"/g)).toHaveLength(4)
    expect(rendre()).toMatch(/aria-label="Semaine 2, Hiver, en cours" tabindex="0"/)
  })
  it('la semaine en cours et la semaine ouverte se disent aussi en mots', () => {
    const html = rendre({ semaineOuverte: { cycleId: cycle.id, numero: 4 } })
    expect(html).toContain('aria-label="Semaine 2, Hiver, en cours"')
    expect(html).toContain('aria-label="Semaine 4, Hiver, allégée, ouverte"')
  })
  it('pendant « Déplacer », seuls les jours possibles répondent', () => {
    const html = rendre({ joursPossibles: ['2026-12-24'] })
    expect(uneCase(html, '2026-12-24')).not.toContain('disabled')
    expect(uneCase(html, '2026-12-25')).toContain('disabled')
  })
  it('sans `onSemaine`, `onPhase` ni `onCycle`, ce sont des textes', () => {
    const html = rendre({ onSemaine: undefined, onPhase: undefined })
    expect(html.match(/<button/g)).toHaveLength(84) // les jours seuls
    expect(html).toContain('<span class="pour-lecteur">Semaine 2, Hiver, en cours</span>')
    expect(rendre({ onCycle: rien })).toContain('aria-label="Cycle Hiver, brouillon"')
  })
  it('`joursActifs` : les autres jours ne répondent pas, sans être grisés ni retirés du clavier', () => {
    const html = rendre({ joursActifs: new Set(['2026-12-15']) })
    expect(uneCase(html, '2026-12-15')).not.toContain('aria-disabled')
    expect(uneCase(html, '2026-12-26')).toContain('aria-disabled="true"')
    expect(html).not.toContain('disabled=""')
  })
  it('une séance libre un jour sans séance prévue a sa case', () => {
    const libre = { id: 'r', date: '2026-12-24', mode: 'libre' } as SeanceRealisee
    const html = rendre({ realisees: [libre], aujourdhui: '2026-12-26' })
    expect(uneCase(html, '2026-12-23')).toContain('case-repos')
    // Jeudi 24 : la libre remplace-t-elle une séance ? Non, rien n'était prévu la veille.
    expect(uneCase(html, '2026-12-24')).toContain('case-libre')
    expect(uneCase(html, '2026-12-24')).toContain('jeudi 24 décembre, Séance libre, faite')
  })
  it('les charges : une barre nommée par semaine, la plus chargée en pleine hauteur', () => {
    const html = rendre({ charges: new Map([['2026-12-14', 210], ['2026-12-21', 420]]) })
    expect(html).toContain('aria-label="Semaine 1 : charge 210"')
    expect(html).toContain('height:50%')
    expect(html).toMatch(/aria-label="Semaine 2 : charge 420" class="en-cours"/)
    expect(rendre()).not.toContain('frise-charges')
  })
  it('une famille montrée seule met les autres en retrait', () => {
    const html = rendre({ famille: 'doigts' })
    expect(uneCase(html, '2026-12-15')).not.toContain('en-retrait')
    expect(uneCase(html, '2026-12-26')).toContain('en-retrait')
  })
})

describe('couleurs de séance', () => {
  it('chaque qualité est dans une seule famille', () => {
    expect(FAMILLES.flatMap((f) => f.qualites).sort()).toEqual([...QUALITES].sort())
  })
  it('résistance et endurance : une famille, deux nuances', () => {
    expect(FAMILLES.find((f) => f.qualites.includes('resistance'))?.qualites).toEqual(['resistance', 'endurance'])
    expect(classeSeance('resistance')).not.toBe(classeSeance('endurance'))
  })
  it('la légende ne montre que les familles présentes', () => {
    const html = renderToStaticMarkup(<LegendeSeances plans={plans} famille="doigts" onFamille={rien} />)
    expect(html.match(/<button/g)).toHaveLength(2)
    expect(html).toContain('Résistance et endurance')
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
  })
})
