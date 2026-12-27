// La séance de tests physiques dans le plan (H39) : où on la pose, et le rappel qu'elle remplace.
import { describe, expect, it } from 'vitest'
import type { Profil, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { estSeanceDeTests } from '../donnees/seanceTests.ts'
import { genererCycle, type PlanGenere } from '../regles/index.ts'
import { dateDesTests, placerTests, testsPrevus } from './Bilan.outils.ts'
import { calculerAvertissements } from './plan/avertissementsPlan.ts'

const PROFIL: Profil = { ...PROFIL_VIDE, disciplinePrincipale: 'bloc', niveauBloc: '6B', anneesPratique: 3, majeur: true, lieux: ['salle_bloc'] }
let n = 0
const generer = (philosophie: 'lineaire' | 'accent_tournant') => genererCycle({
  profil: PROFIL, douleurs: [], exercicesPerso: [], debut: '2026-12-28', nom: 'C', seancesParSemaine: 3, jours: ['lundi', 'mercredi', 'vendredi'],
  accents: ['technique', 'puissance', 'resistance'], philosophie, niveauDetail: 'detaille', aujourdhui: '2026-12-27', maintenant: 'm', nouvelId: () => `id-${++n}`,
})
const forts = (seances: SeancePlanifiee[], { cycle, phases }: PlanGenere) => calculerAvertissements({
  cycle, phases, seances, objectifs: [], profil: PROFIL, exercicesPerso: [], douleurs: [], formes: [], realisees: [],
  aujourdhui: '2026-12-27', maintenant: '2026-12-27T08:00:00.000Z',
}).filter((a) => a.niveau === 'fort')
const options = { realisees: [] as SeanceRealisee[], jours: ['lundi' as const, 'jeudi' as const], aujourdhui: '2026-12-27', maintenant: 'm', id: 'tests' }
const plan = generer('lineaire')

describe('placer les tests physiques (H39)', () => {
  it('à la place de la première séance du cycle', () => {
    const place = placerTests(plan, options)!
    expect(place.remplacee).toBe(plan.seances[0])
    expect(place.tests).toMatchObject({ date: '2026-12-28', semaine: 1, cycleId: plan.cycle.id, phaseId: plan.phases[0].id })
    expect(estSeanceDeTests(place.tests)).toBe(true)
  })
  it('cycle vide : le premier jour habituel ; semaine commencée : le suivant', () => {
    const vide = { ...plan, seances: [] }
    expect(placerTests(vide, options)).toMatchObject({ tests: { date: '2026-12-28' } })
    expect(placerTests(vide, options)?.remplacee).toBeUndefined()
    expect(placerTests(vide, { ...options, aujourdhui: '2026-12-29' })?.tests.date).toBe('2026-12-31')
  })
  it('jamais deux fois, jamais après la semaine 1', () => {
    const { tests } = placerTests(plan, options)!
    expect(placerTests({ ...plan, seances: [tests, ...plan.seances.slice(1)] }, options)).toBeNull()
    expect(placerTests(plan, { ...options, aujourdhui: '2027-01-04' })).toBeNull()
    expect(dateDesTests('2026-12-28', ['lundi'], '2026-12-29')).toBeNull()
  })
  it('les tests posés remplacent le rappel, jusqu’à ce qu’ils soient faits', () => {
    const { tests } = placerTests(plan, options)!
    const seances = [tests, ...plan.seances.slice(1)]
    expect(testsPrevus(plan.cycle, 'depart', seances, [], '2026-12-27')).toBe(tests)
    expect(testsPrevus(plan.cycle, 'fin', seances, [], '2026-12-27')).toBeUndefined()
    const faite = { id: 'r', seancePlanifieeId: 'tests', date: '2026-12-28', mode: 'libre', nom: 'Bilan de départ' } as SeanceRealisee
    expect(testsPrevus(plan.cycle, 'depart', seances, [faite], '2026-12-28')).toBeUndefined()
  })
  it('le plan garde ses règles : aucun avertissement fort de plus', () => {
    for (const p of [plan, generer('accent_tournant')]) {
      const place = placerTests(p, options)!
      const seances = [place.tests, ...p.seances.slice(1)]
      expect(seances).toHaveLength(p.seances.length)
      expect(forts(p.seances, p)).toEqual([])
      expect(forts(seances, p)).toEqual([])
    }
  })
})
