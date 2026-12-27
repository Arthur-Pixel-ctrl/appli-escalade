import { describe, expect, it } from 'vitest'
import type { Cycle, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import {
  colonnesDeLaFrise, couleurDuCycle, cyclesDeLaFrise, cyclesSansChevauchement, libelleCase, moisDeLaFrise, moisFonce, seancesLibresParJour, seancesParJour, voisines, type PlanDeCycle,
} from './frise.outils.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'

let n = 0
const plan = (nom: string, debut: string, plus: Partial<Cycle> = {}): PlanDeCycle => {
  const { cycle, phases } = nouveauCycleVide({ nom, debut, seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, '2026-01-01', () => `id-${++n}`)
  return { cycle: { ...cycle, etat: 'valide', ...plus }, phases, seances: [] }
}
// Trois cycles qui se suivent, puis un quatrième bien plus tard.
const automne = plan('Automne', '2026-09-21')
const hiver = plan('Hiver', '2026-12-14')
const printemps = plan('Printemps', '2027-03-08', { etat: 'brouillon' })
const noms = (cycles: Cycle[]) => cycles.map((c) => c.nom)

describe('cyclesDeLaFrise', () => {
  it('le cycle montré et ses voisins, dans l’ordre des dates', () => {
    expect(noms(cyclesDeLaFrise(hiver.cycle, [printemps.cycle, automne.cycle, hiver.cycle]))).toEqual(['Automne', 'Hiver', 'Printemps'])
  })
  it('ni cycle supprimé, ni cycle abandonné', () => {
    expect(noms(cyclesDeLaFrise(hiver.cycle, [{ ...automne.cycle, supprimeLe: 'x' }, hiver.cycle, { ...printemps.cycle, abandonneLe: 'x' }]))).toEqual(['Hiver'])
  })
  it('sur les mêmes semaines, le cycle montré gagne toujours, puis le validé sur le brouillon', () => {
    const essai = plan('Essai', '2026-12-28', { etat: 'brouillon', modifieLe: '2030-01-01' })
    expect(noms(cyclesDeLaFrise(automne.cycle, [essai.cycle, hiver.cycle, automne.cycle]))).toEqual(['Automne', 'Hiver'])
    expect(noms(cyclesDeLaFrise(essai.cycle, [essai.cycle, hiver.cycle, automne.cycle]))).toEqual(['Automne', 'Essai'])
  })
  it('s’arrête à un vide de plus de 8 semaines', () => {
    const pres = plan('Près', '2027-05-03') // 8 semaines vides après l'hiver, qui finit le 7 mars
    const loin = plan('Loin', '2027-05-10') // 9 semaines
    expect(noms(cyclesDeLaFrise(hiver.cycle, [hiver.cycle, pres.cycle]))).toEqual(['Hiver', 'Près'])
    expect(noms(cyclesDeLaFrise(hiver.cycle, [hiver.cycle, loin.cycle]))).toEqual(['Hiver'])
  })
  it('deux cycles au plus de chaque côté', () => {
    const suite = ['2026-03-30', '2026-06-22', '2026-09-14', '2026-12-07'].map((d, i) => plan(`C${i}`, d).cycle)
    expect(noms(cyclesDeLaFrise(suite[3], suite))).toEqual(['C1', 'C2', 'C3'])
  })
  it('dans Progression, tout l’historique : ni limite de nombre, ni limite de vide (H46)', () => {
    const suite = ['2025-01-06', '2026-03-30', '2026-06-22', '2026-09-14', '2026-12-07'].map((d, i) => plan(`C${i}`, d).cycle)
    expect(noms(cyclesSansChevauchement(suite[4], suite))).toEqual(['C0', 'C1', 'C2', 'C3', 'C4'])
  })
})

describe('colonnes et mois', () => {
  it('une colonne par semaine, numérotée dans son cycle, vide entre deux cycles', () => {
    const colonnes = colonnesDeLaFrise([hiver.cycle, plan('Été', '2027-03-22').cycle])
    expect(colonnes).toHaveLength(12 + 2 + 12)
    expect(colonnes[11]).toMatchObject({ lundi: '2027-03-01', numero: 12, cycleId: hiver.cycle.id })
    expect(colonnes[12]).toEqual({ lundi: '2027-03-08' })
    expect(colonnes[14].numero).toBe(1)
  })
  it('chaque mois se lit sur la semaine de son 1er ; un mois sans place est passé ; l’année en janvier', () => {
    const mois = moisDeLaFrise(colonnesDeLaFrise([hiver.cycle]))
    expect(mois.map((m) => m.nom)).toEqual(['janv. 2027', 'févr.', 'mars'])
    expect(mois[0].colonne).toBe(2) // le 1er janvier tombe dans la semaine du 28 décembre
  })
  it('les mois alternent au jour près', () => {
    expect(moisFonce('2026-12-31')).toBe(false)
    expect(moisFonce('2027-01-01')).toBe(true)
  })
})

describe('couleurDuCycle', () => {
  it('deux cycles voisins n’ont jamais la même couleur, même avec 8 semaines vides entre eux', () => {
    for (const debut of ['2027-03-08', '2027-04-05', '2027-05-03']) {
      expect(couleurDuCycle(plan('x', debut).cycle)).not.toBe(couleurDuCycle(hiver.cycle))
    }
  })
})

describe('les cases', () => {
  const seance = (id: string, p: PlanDeCycle, semaine: 1 | 2, jour: number, nom: string): SeancePlanifiee => {
    const s = nouvelleSeanceVide(p.cycle, p.phases[0], semaine, jour, 'm', id)
    return { ...s, solo: { ...s.solo, nom } }
  }
  const a = seance('a', hiver, 1, 1, 'Suspensions')
  const b = seance('b', hiver, 2, 1, 'Bloc limite')
  const c = seance('c', printemps, 1, 1, 'Continuité')
  const plans = [{ ...hiver, seances: [b, a] }, { ...printemps, seances: [c] }]
  const faite = { id: 'r', date: a.date, seancePlanifieeId: 'a', mode: 'solo' } as SeanceRealisee
  const parJour = seancesParJour(plans, [faite], '2026-12-22')

  it('chaque jour a ses séances et leur statut', () => {
    expect(parJour.get('2026-12-15')?.[0].statut).toBe('faite')
    expect(parJour.get('2026-12-22')?.[0].statut).toBe('aujourdhui')
    expect(parJour.get('2026-12-16')).toBeUndefined()
  })
  it('d’avant en après, d’un cycle à l’autre et depuis un jour de repos', () => {
    expect(voisines(parJour, { seanceId: 'b' })).toMatchObject({ avant: { seance: { id: 'a' } }, apres: { seance: { id: 'c' } } })
    expect(voisines(parJour, { seanceId: 'a' }).avant).toBeUndefined()
    expect(voisines(parJour, { date: '2026-12-18' })).toMatchObject({ avant: { seance: { id: 'a' } }, apres: { seance: { id: 'b' } } })
  })
  it('une séance libre a sa case un jour sans séance prévue, jamais deux fois', () => {
    const libre = (id: string, date: string) => ({ id, date, creeLe: date, mode: 'libre' }) as SeanceRealisee
    // Le 23 : lendemain d'une séance pas faite (le 22), elle la remplace. Le 18 : rien à remplacer. Le 15 : jour prévu.
    const libres = seancesLibresParJour(plans, [faite, libre('rempl', '2026-12-23'), libre('seule', '2026-12-18'), libre('prevu', '2026-12-15')], '2026-12-26')
    expect([...libres.keys()]).toEqual(['2026-12-18'])
    expect(seancesLibresParJour(plans, [libre('a', '2026-12-23')], '2026-12-26').size).toBe(0)
    expect(seancesLibresParJour(plans, [{ ...libre('x', '2026-12-18'), supprimeLe: 'x' }], '2026-12-26').size).toBe(0)
  })
  it('se disent en mots', () => {
    expect(libelleCase('2026-12-15', parJour.get('2026-12-15')!, '2026-12-22')).toBe('mardi 15 décembre, Suspensions, faite')
    expect(libelleCase('2026-12-22', parJour.get('2026-12-22')!, '2026-12-22')).toBe('mardi 22 décembre, aujourd’hui, Bloc limite')
    expect(libelleCase('2026-12-16', [], '2026-12-22')).toBe('mercredi 16 décembre, repos')
    expect(libelleCase('2026-12-24', [], '2026-12-26', true)).toBe('jeudi 24 décembre, Séance libre, faite')
  })
})
