import { describe, expect, it } from 'vitest'
import { seanceDeTests } from '../../donnees/seanceTests.ts'
import { seanceTypeParId } from '../../donnees/seancesTypes.ts'
import { dureeVersionSolo } from '../../donnees/niveaux.ts'
import { seanceDepuisType, toutesLesFiches } from '../../regles/index.ts'
import { repeterSemaine, suiteDeLaPhase } from './ComposerCycle.outils.ts'
import { nouveauCycleVide } from './Plan.outils.ts'

let n = 0
const nouvelId = () => `id-${++n}`
const fiches = toutesLesFiches([])
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-12-28', seancesParSemaine: 2, accents: ['doigts', 'puissance', 'resistance'], niveauDetail: 'detaille' }, 'm', nouvelId)
const poser = (date: string, semaine: 1 | 2 | 3 | 4) =>
  seanceDepuisType(seanceTypeParId('ST-TRA-02')!, undefined, { id: nouvelId(), cycleId: cycle.id, phaseId: phases[0].id, semaine, date, maintenant: 'm' })
const repeter = (seances: ReturnType<typeof poser>[], numero: number, aujourdhui = '2026-12-27') =>
  repeterSemaine({ cycle, phases, seances }, numero, aujourdhui, fiches, 'm', nouvelId)

describe('répéter une semaine (H38)', () => {
  const lundi = poser('2026-12-28', 1)
  it('les semaines 2 à 4 reçoivent la même séance, le même jour ; la 4e est allégée', () => {
    const copies = repeter([lundi], 1)
    expect(copies.map((s) => [s.date, s.semaine])).toEqual([['2027-01-04', 2], ['2027-01-11', 3], ['2027-01-18', 4]])
    expect(new Set([lundi, ...copies].map((s) => s.id)).size).toBe(4)
    expect(dureeVersionSolo(copies[0].solo)).toBe(dureeVersionSolo(lundi.solo))
    expect(dureeVersionSolo(copies[2].solo)).toBeLessThan(dureeVersionSolo(lundi.solo))
  })
  it('un jour déjà pris ou passé n’est pas touché', () => {
    expect(repeter([lundi, poser('2027-01-11', 3)], 1).map((s) => s.date)).toEqual(['2027-01-04', '2027-01-18'])
    expect(repeter([lundi], 1, '2027-01-12').map((s) => s.date)).toEqual(['2027-01-18'])
  })
  it('reste dans la phase, et ne répète ni les tests ni une séance vide', () => {
    expect(repeter([poser('2027-01-18', 4)], 4)).toEqual([])
    expect(repeter([seanceDeTests({ cycle, phase: phases[0], semaine: 1, date: '2026-12-28', maintenant: 'm', id: 't' })], 1)).toEqual([])
    expect(repeter([{ ...lundi, groupe: null, solo: { nom: 'Nouvelle séance', durete: 'legere', etapes: [] } }], 1)).toEqual([])
  })
  it('dit la suite en numéros du cycle', () => {
    expect(suiteDeLaPhase(1)).toBe('les semaines 2 à 4')
    expect(suiteDeLaPhase(7)).toBe('la semaine 8')
  })
})
