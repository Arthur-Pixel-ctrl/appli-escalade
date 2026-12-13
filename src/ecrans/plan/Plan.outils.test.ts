import { describe, expect, it } from 'vitest'
import type { Cycle, PhaseCycle } from '../../donnees/modele.ts'
import {
  chargeRelative, cycleAMontrer, cycleDuPlan, estUnLundi, libelleCaseSemaine, lundiSuivant, nouveauCycleVide,
  phraseAutreCycle, phraseNiveau, resumePhase, resumeReglagesCycle, semaineDesArrets, semaineDuJour, seancesAvecNiveauPropre, semainesAPlat, vueParDefaut,
} from './Plan.outils.ts'

let compteur = 0
const id = () => `id-${++compteur}`

describe('lundiSuivant', () => {
  it('donne le lundi qui suit, même un lundi', () => {
    expect(lundiSuivant('2026-11-23')).toBe('2026-11-30') // lundi
    expect(lundiSuivant('2026-11-25')).toBe('2026-11-30') // mercredi
    expect(lundiSuivant('2026-11-29')).toBe('2026-11-30') // dimanche
  })
  it('reconnaît un lundi', () => {
    expect(estUnLundi('2026-11-30')).toBe(true)
    expect(estUnLundi('2026-12-01')).toBe(false)
    expect(estUnLundi('')).toBe(false)
  })
})

describe('nouveauCycleVide', () => {
  it('crée un brouillon de 12 semaines, 3 phases de 4 semaines (3 de charge, 1 allégée à 50 %)', () => {
    const { cycle, phases } = nouveauCycleVide(
      { nom: ' Hiver ', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' },
      '2026-11-23T10:00:00.000Z', id,
    )
    expect(cycle).toMatchObject({ nom: 'Hiver', etat: 'brouillon', nbSemaines: 12, avertissementsGardes: [], niveauDetail: 'detaille' })
    expect(phases.map((p) => p.ordre)).toEqual([1, 2, 3])
    expect(phases.every((p) => p.cycleId === cycle.id && p.accent === null)).toBe(true)
    expect(phases[0].semaines.map((s) => s.type)).toEqual(['charge', 'charge', 'charge', 'allegee'])
    expect(phases[0].semaines[3].reductionPct).toBe(50)
  })
  it('écrit toujours le niveau affiché, y compris Simple', () => {
    const { cycle } = nouveauCycleVide(
      { nom: 'x', debut: '2026-11-30', seancesParSemaine: 2, accents: ['endurance', null, null], niveauDetail: 'simple' }, 'm', id)
    expect(cycle.niveauDetail).toBe('simple')
  })
  it('écrit l’organisation choisie (H15) ; sans choix, rien n’est écrit', () => {
    const demande = { nom: 'x', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' as const }
    expect(nouveauCycleVide({ ...demande, philosophie: 'lineaire' }, 'm', id).cycle.philosophie).toBe('lineaire')
    expect('philosophie' in nouveauCycleVide(demande, 'm', id).cycle).toBe(false)
  })
})

describe('phraseNiveau', () => {
  it('suit la proposition tant que rien n’est choisi', () => {
    expect(phraseNiveau([null, null, null], null)).toContain('ne sont pas tous choisis')
    expect(phraseNiveau(['doigts', null, null], null)).toContain('doigts, la traction ou la puissance')
  })
  it('dit « Ton choix » quand le choix diffère de la proposition', () => {
    expect(phraseNiveau([null, null, null], 'simple')).toBe('Ton choix. Pour ces accents, l’app propose Détaillé.')
    expect(phraseNiveau(['endurance', 'technique', 'resistance'], 'detaille')).toBe('Ton choix. Pour ces accents, l’app propose Grandes lignes.')
  })
  it('garde la phrase de la proposition quand le choix la rejoint', () => {
    expect(phraseNiveau(['endurance', 'technique', 'resistance'], 'grandes_lignes')).toContain('endurance, la résistance ou la technique')
  })
})

describe('seancesAvecNiveauPropre', () => {
  it('compte celles dont le niveau propre diffère du nouveau niveau', () => {
    expect(seancesAvecNiveauPropre([{}, { niveauDetail: 'simple' }, { niveauDetail: 'detaille' }], 'detaille')).toBe(1)
  })
})

describe('lecture du plan', () => {
  const cycle = { debut: '2026-11-30', nbSemaines: 12 } as Cycle
  it('trouve la semaine du jour', () => {
    expect(semaineDuJour(cycle, '2026-11-23')).toBeNull()
    expect(semaineDuJour(cycle, '2026-11-30')).toEqual({ phase: 1, semaine: 1, numero: 1 })
    expect(semaineDuJour(cycle, '2026-12-27')).toEqual({ phase: 1, semaine: 4, numero: 4 })
    expect(semaineDuJour(cycle, '2026-12-28')).toEqual({ phase: 2, semaine: 1, numero: 5 })
    expect(semaineDuJour(cycle, '2027-02-21')).toEqual({ phase: 3, semaine: 4, numero: 12 })
    expect(semaineDuJour(cycle, '2027-02-22')).toBeNull()
  })
  it('met les semaines à plat', () => {
    const { phases } = nouveauCycleVide({ nom: 'a', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', id)
    const plat = semainesAPlat(phases as PhaseCycle[])
    expect(plat).toHaveLength(12)
    expect(plat[11]).toMatchObject({ numero: 12, phase: 3, semaine: 4, type: 'allegee' })
  })
  it('borne la charge relative', () => {
    expect(chargeRelative(60, 120)).toBe(0.5)
    expect(chargeRelative(10, 0)).toBe(0)
  })
  it('écrit « Semaine 4, allégée »', () => {
    expect(libelleCaseSemaine(4, 'allegee', false)).toBe('Semaine 4, allégée')
    expect(libelleCaseSemaine(2, 'charge', true)).toBe('Semaine 2, en cours')
  })
  it('montre le cycle le plus récent non abandonné', () => {
    const a = { id: 'a', modifieLe: '2026-11-01' } as Cycle
    const b = { id: 'b', modifieLe: '2026-11-10' } as Cycle
    const c = { id: 'c', modifieLe: '2026-11-20', abandonneLe: '2026-11-21' } as Cycle
    expect(cycleAMontrer([a, b, c])?.id).toBe('b')
    expect(cycleAMontrer([])).toBeUndefined()
  })
})

// Aujourd'hui : mercredi 2 décembre 2026. Un cycle de 12 semaines commencé le lundi 30 novembre couvre ce jour.
const AUJOURDHUI = '2026-12-02'
const unCycle = (surcharge: Partial<Cycle>): Cycle => ({
  id: 'x', nom: 'Cycle', debut: '2026-11-30', nbSemaines: 12, etat: 'valide', modifieLe: '2026-11-20T10:00:00.000Z', ...surcharge,
} as Cycle)

describe('cycleDuPlan', () => {
  const enCours = unCycle({ id: 'en-cours', nom: 'Hiver', modifieLe: '2026-11-20T10:00:00.000Z' })
  const brouillon = unCycle({ id: 'brouillon', nom: 'Printemps', etat: 'brouillon', debut: '2027-02-22', modifieLe: '2026-11-28T10:00:00.000Z' })

  it('montre le cycle en cours, même quand un brouillon plus récent existe', () => {
    const { montre, autre } = cycleDuPlan([enCours, brouillon], AUJOURDHUI)
    expect(montre?.id).toBe('en-cours')
    expect(autre?.id).toBe('brouillon')
  })
  it('montre le cycle choisi, et propose l’autre', () => {
    const { montre, autre } = cycleDuPlan([enCours, brouillon], AUJOURDHUI, 'brouillon')
    expect(montre?.id).toBe('brouillon')
    expect(autre?.id).toBe('en-cours')
  })
  it('oublie un cycle choisi qui a été supprimé', () => {
    const supprime = { ...brouillon, supprimeLe: '2026-11-29T10:00:00.000Z' }
    expect(cycleDuPlan([enCours, supprime], AUJOURDHUI, 'brouillon').montre?.id).toBe('en-cours')
  })
  it('montre un cycle arrêté quand on l’a choisi dans « Mes cycles » (O-14), mais jamais de lui-même', () => {
    const abandonne = { ...brouillon, abandonneLe: '2026-11-29T10:00:00.000Z' }
    expect(cycleDuPlan([enCours, abandonne], AUJOURDHUI, 'brouillon').montre?.id).toBe('brouillon')
    expect(cycleDuPlan([enCours, abandonne], AUJOURDHUI).montre?.id).toBe('en-cours')
  })
  it('un choix inconnu est ignoré', () => {
    expect(cycleDuPlan([enCours], AUJOURDHUI, 'inconnu').montre?.id).toBe('en-cours')
  })
  it('sans cycle en cours, montre le plus récent', () => {
    const { montre, autre } = cycleDuPlan([brouillon], AUJOURDHUI)
    expect(montre?.id).toBe('brouillon')
    expect(autre).toBeUndefined()
  })
  it('un seul cycle : pas d’autre', () => {
    expect(cycleDuPlan([enCours], AUJOURDHUI).autre).toBeUndefined()
  })
  it('aucun cycle : rien à montrer', () => {
    expect(cycleDuPlan([], AUJOURDHUI)).toEqual({ montre: undefined, autre: undefined })
  })
  it('un cycle abandonné n’est jamais montré ni proposé', () => {
    const abandonne = unCycle({ id: 'a', abandonneLe: '2026-11-25T10:00:00.000Z', modifieLe: '2026-11-30T10:00:00.000Z' })
    const resultat = cycleDuPlan([abandonne, brouillon], AUJOURDHUI)
    expect(resultat.montre?.id).toBe('brouillon')
    expect(resultat.autre).toBeUndefined()
    expect(cycleDuPlan([abandonne], AUJOURDHUI).montre).toBeUndefined()
  })
})

describe('vueParDefaut', () => {
  it('ouvre la semaine du jour quand le cycle couvre aujourd’hui, validé ou brouillon', () => {
    expect(vueParDefaut(unCycle({}), AUJOURDHUI)).toEqual({ vue: 'semaine', numero: 1 })
    expect(vueParDefaut(unCycle({ etat: 'brouillon' }), '2026-12-28')).toEqual({ vue: 'semaine', numero: 5 })
  })
  it('couvre aussi le premier et le dernier jour', () => {
    expect(vueParDefaut(unCycle({}), '2026-11-30')).toEqual({ vue: 'semaine', numero: 1 })
    expect(vueParDefaut(unCycle({}), '2027-02-21')).toEqual({ vue: 'semaine', numero: 12 })
  })
  it('ouvre la vue Cycle avant le début et après la fin', () => {
    expect(vueParDefaut(unCycle({}), '2026-11-29')).toEqual({ vue: 'cycle' })
    expect(vueParDefaut(unCycle({}), '2027-02-22')).toEqual({ vue: 'cycle' })
    expect(vueParDefaut(unCycle({ etat: 'brouillon', debut: '2027-02-22' }), AUJOURDHUI)).toEqual({ vue: 'cycle' })
  })
})

describe('phraseAutreCycle', () => {
  it('dit « Cycle en cours » pour un cycle validé qui couvre aujourd’hui', () => {
    expect(phraseAutreCycle(unCycle({ nom: 'Hiver' }), AUJOURDHUI)).toBe('Cycle en cours : « Hiver »')
  })
  it('dit « Tu prépares aussi » pour un brouillon', () => {
    expect(phraseAutreCycle(unCycle({ nom: 'Printemps', etat: 'brouillon', debut: '2027-02-22' }), AUJOURDHUI)).toBe('Tu prépares aussi « Printemps » (brouillon)')
  })
  it('reste neutre pour un cycle validé qui n’est pas en cours', () => {
    expect(phraseAutreCycle(unCycle({ nom: 'Automne', debut: '2026-08-31' }), AUJOURDHUI)).toBe('Autre cycle : « Automne »')
  })
})

describe('resumeReglagesCycle', () => {
  it('écrit le nombre de séances et le guidage (H21)', () => {
    expect(resumeReglagesCycle({ seancesParSemaine: 4, niveauDetail: 'grandes_lignes' })).toBe('4 séances par semaine · en bref · accent tournant')
    expect(resumeReglagesCycle({ seancesParSemaine: 1, niveauDetail: 'simple' })).toBe('1 séance par semaine · en bref · accent tournant')
  })
  it('un niveau absent compte comme détaillé', () => {
    expect(resumeReglagesCycle({ seancesParSemaine: 3 })).toBe('3 séances par semaine · pas à pas · accent tournant')
  })
  it('dit l’organisation du cycle (H15) ; absente, c’est l’accent tournant', () => {
    expect(resumeReglagesCycle({ seancesParSemaine: 3, philosophie: 'lineaire' })).toBe('3 séances par semaine · pas à pas · linéaire')
  })
})

describe('resumePhase', () => {
  const cycle = { debut: '2026-11-30' } as Cycle // phase 1 : 30/11 au 27/12 ; phase 2 : 28/12 au 24/01
  const phase1 = { id: 'p1', ordre: 1 as const, accent: 'doigts' as const }
  const phase2 = { id: 'p2', ordre: 2 as const, accent: 'puissance' as const }
  const seances = [...Array(12)].map(() => ({ phaseId: 'p1' })).concat([{ phaseId: 'p2' }])
  it('dit « faite » une fois la phase passée', () => {
    expect(resumePhase(cycle, phase1, seances, '2026-12-28')).toBe('Phase 1 · doigts · 12 séances · faite')
  })
  it('dit « en cours » du premier au dernier jour de la phase', () => {
    expect(resumePhase(cycle, phase1, seances, '2026-11-30')).toBe('Phase 1 · doigts · 12 séances · en cours')
    expect(resumePhase(cycle, phase1, seances, '2026-12-27')).toBe('Phase 1 · doigts · 12 séances · en cours')
  })
  it('dit « à venir » avant la phase, au singulier avec une séance', () => {
    expect(resumePhase(cycle, phase2, seances, '2026-12-02')).toBe('Phase 2 · puissance · 1 séance · à venir')
  })
  it('sans accent choisi ni séance, la ligne le dit', () => {
    expect(resumePhase(cycle, { id: 'p3', ordre: 3, accent: null }, seances, '2026-12-02')).toBe('Phase 3 · accent à choisir · aucune séance · à venir')
  })
})

describe('semaineDesArrets', () => {
  const arret = [{ forme: 'arret' }]
  const avertissement = [{ forme: 'avertissement' }]
  const information = [{ forme: 'information' }]
  const table = (...numeros: number[]) => new Map(numeros.map((n) => [n, arret]))

  it('rend null sans table ou sans arrêt', () => {
    expect(semaineDesArrets(new Map(), 1)).toBeNull()
    expect(semaineDesArrets(new Map([[2, avertissement], [4, information]]), 1)).toBeNull()
  })
  it('prend la prochaine semaine qui porte un arrêt, à partir de la semaine donnée', () => {
    expect(semaineDesArrets(table(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12), 3)).toBe(3)
  })
  it('sinon la première de toutes', () => {
    expect(semaineDesArrets(table(1, 2), 5)).toBe(1)
  })
  it('un seul arrêt, plus loin', () => {
    expect(semaineDesArrets(table(7), 1)).toBe(7)
  })
})
