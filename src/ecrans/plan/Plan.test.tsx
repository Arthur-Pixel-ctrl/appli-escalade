import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../../donnees/exemplesV2.ts'
import type { Cycle, SeancePlanifiee } from '../../donnees/modele.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { Plan } from './Plan.tsx'

// La base et l'horloge sont remplacées : on vérifie ce que la page Plan montre (refonte-frise.md § 3).
const jeu = vi.hoisted(() => ({ plan: undefined as unknown, duJour: undefined as unknown }))
vi.mock('./usePlan.ts', () => ({
  usePlan: () => ({
    donnees: jeu.plan, moteur: { exercicesPerso: [], douleurs: [], formes: [], realisees: [], reglages: undefined, maintenant: '2026-11-17T08:00:00.000Z' },
    echecLecture: false, echecEcriture: false, planPropose: null,
  }),
}))
vi.mock('../donneesDuJour.ts', () => ({
  useDonneesDuJour: () => ({ donnees: jeu.duJour, echec: false }),
  useSynchroEnCours: () => false,
  useCompteLie: () => false,
  useMentionSynchro: () => null,
}))
vi.mock('../../donnees/base.ts', async (original) => {
  const vraie = await original<typeof import('../../donnees/base.ts')>()
  return { ...vraie, jourLocal: (d?: Date) => (d ? vraie.jourLocal(d) : '2026-11-17') }
})

const seance: SeancePlanifiee = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'mar', date: '2026-11-17' }

function rendre(cycle: Cycle | null) {
  const plan = cycle ? { cycle, phases: EXEMPLE_PHASES, seances: [seance] } : null
  jeu.plan = plan && { cycles: [cycle], montreId: plan.cycle.id, autre: undefined, plans: [plan], enCours: plan, objectifs: [] }
  jeu.duJour = {
    cycles: cycle ? [cycle] : [], plan, realisees: [], exercicesPerso: [], douleurs: [], formes: [], objectifs: [],
    reglages: undefined, resultatsTests: [],
  }
  const rien = () => {}
  return renderToStaticMarkup(
    <Plan profil={PROFIL_VIDE} onCompte={rien} onLancer={rien} onOuvrirDebrief={rien} onAller={rien} onOuvrirTests={() => {}} />,
  )
}
// Une fenêtre de confirmation fermée est dans la page, mais pas à l'écran.
const principaux = (html: string) => (html.replace(/<dialog[\s\S]*?<\/dialog>/g, '').match(/class="bouton principal/g) ?? []).length

describe('page Plan', () => {
  it('avec un cycle : la semaine en titre, la frise, la séance du jour, cette semaine et les outils', () => {
    const html = rendre(EXEMPLE_CYCLE)
    expect(html).toContain('Mardi 17 novembre')
    expect(html).toMatch(/<h1[^>]*><span>Semaine \d+ sur 12<\/span><\/h1>/)
    expect(html).toContain('Légende')
    expect(html).toContain('data-date="2026-11-17"')
    expect(html).toContain('Commencer la séance')
    expect(html).toContain('Cette semaine')
    for (const outil of ['Exercices', 'Entraîneur', 'Réglages du cycle']) expect(html).toContain(outil)
    expect(principaux(html)).toBe(1)
  })
  it('un brouillon le dit en tête', () => {
    expect(rendre({ ...EXEMPLE_CYCLE, etat: 'brouillon' })).toMatch(/<h1[^>]*>.*Brouillon.*<\/h1>/)
  })
  it('un brouillon se valide sur sa page, sans rien ouvrir (H37)', () => {
    const html = rendre({ ...EXEMPLE_CYCLE, etat: 'brouillon' })
    expect(html).toContain('class="bouton principal centre"><strong>Valider le cycle</strong>')
    expect(html).toContain('Séance par séance')
    expect(html).not.toContain('Finir mon cycle')
    expect(rendre(EXEMPLE_CYCLE)).not.toContain('Valider le cycle')
  })
  it('sans cycle : ni frise ni « Réglages du cycle », « Préparer mon cycle » en action', () => {
    const html = rendre(null)
    expect(html).toMatch(/<h1[^>]*><span>Plan<\/span><\/h1>/)
    expect(html).not.toContain('data-date=')
    expect(html).not.toContain('Réglages du cycle')
    expect(html).not.toContain('Légende')
    expect(html).toContain('Pas encore de plan')
    expect(html).toContain('Préparer mon cycle')
    expect(principaux(html)).toBe(1)
  })
})
