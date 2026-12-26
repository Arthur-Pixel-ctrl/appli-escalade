import { describe, expect, it } from 'vitest'
import { copierAuJour, joursPourCopier } from './copier.outils.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'

let n = 0
// Du lundi 30 novembre 2026 au dimanche 21 février 2027.
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const source = { ...nouvelleSeanceVide(cycle, phases[0], 1, 0, 'm', 'a'), sauteeLe: '2026-12-01T08:00:00.000Z' }

describe('joursPourCopier', () => {
  it('à partir d’aujourd’hui, dans le cycle, sans les jours déjà pris', () => {
    const prise = nouvelleSeanceVide(cycle, phases[0], 1, 3, 'm', 'b') // jeudi 3 décembre
    const jours = joursPourCopier([source, prise], cycle, '2026-12-02')
    expect(jours.slice(0, 3)).toEqual(['2026-12-02', '2026-12-04', '2026-12-05'])
    expect(jours.at(-1)).toBe('2027-02-21')
  })
  it('avant le cycle : depuis son premier jour ; après sa fin : aucun', () => {
    expect(joursPourCopier([], cycle, '2026-11-01')).toHaveLength(84)
    expect(joursPourCopier([], cycle, '2027-02-22')).toEqual([])
  })
})

describe('copierAuJour', () => {
  it('pose une copie dans la phase et la semaine du jour, jamais sautée', () => {
    const copie = copierAuJour(source, '2027-01-07', cycle, phases, 'x', 'c')!
    expect(copie).toMatchObject({ id: 'c', date: '2027-01-07', phaseId: phases[1].id, semaine: 2, cycleId: cycle.id, creeLe: 'x' })
    expect(copie.sauteeLe).toBeUndefined()
    expect(source.date).toBe('2026-11-30')
  })
  it('hors du cycle : rien', () => {
    expect(copierAuJour(source, '2026-11-29', cycle, phases, 'x', 'c')).toBeNull()
    expect(copierAuJour(source, '2027-02-22', cycle, phases, 'x', 'c')).toBeNull()
  })
})
