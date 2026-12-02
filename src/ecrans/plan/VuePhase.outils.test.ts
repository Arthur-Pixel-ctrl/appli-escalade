import { describe, expect, it } from 'vitest'
import { nouveauCycleVide } from './Plan.outils.ts'
import {
  copierSurCase, dateDeLaCase, deplacerSurCase, formatDuree, joursDeRepos, joursLibresAVenir, libelleCaseCourte, ligneContenu, nouvelleSeanceVide, phraseRecopie, phraseSansCaseLibre, premiereCaseLibre,
  recopierSemaine1, resumeSemainePhase, seancesDeLaCase,
} from './VuePhase.outils.ts'

let n = 0
const id = () => `id-${++n}`
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', id)
const phase = phases[1] // début le 28 décembre

describe('cases', () => {
  it('calcule la date d\'une case', () => {
    expect(dateDeLaCase(cycle, phases[0], 1, 0)).toBe('2026-11-30')
    expect(dateDeLaCase(cycle, phases[0], 2, 3)).toBe('2026-12-10')
    expect(dateDeLaCase(cycle, phase, 1, 0)).toBe('2026-12-28')
  })
  it('crée une séance vide prudente', () => {
    const s = nouvelleSeanceVide(cycle, phase, 2, 1, 'm', 'a')
    expect(s).toMatchObject({ qualite: 'technique', groupe: null, semaine: 2, date: '2027-01-05' })
    expect(s.solo).toEqual({ nom: 'Nouvelle séance', durete: 'legere', etapes: [] })
  })
  it('trouve la première case libre', () => {
    const a = nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a')
    expect(premiereCaseLibre([], phase, cycle, '2020-01-01')).toEqual({ semaine: 1, jour: 0 })
    expect(premiereCaseLibre([a], phase, cycle, '2020-01-01')).toEqual({ semaine: 1, jour: 1 })
    expect(seancesDeLaCase([a], phase, cycle, 1, 0)).toHaveLength(1)
  })
})

// (consolidation 02/12, audit phase 4 bis, I-2) Cycle du lundi 30 novembre 2026, phase 1.
describe('ajouter à partir d\u2019aujourd\u2019hui', () => {
  const p1 = phases[0]
  const jeudi = '2026-12-03'
  it('un jeudi, la première case libre est le jeudi, jamais un jour passé', () => {
    expect(premiereCaseLibre([], p1, cycle, jeudi)).toEqual({ semaine: 1, jour: 3 })
  })
  it('jeudi pris : le vendredi', () => {
    const s = nouvelleSeanceVide(cycle, p1, 1, 3, 'm', 'j')
    expect(premiereCaseLibre([s], p1, cycle, jeudi)).toEqual({ semaine: 1, jour: 4 })
  })
  it('phase passée : aucune case et la phrase qui le dit', () => {
    expect(premiereCaseLibre([], p1, cycle, '2027-02-01')).toBeNull()
    expect(phraseSansCaseLibre(p1, cycle, '2027-02-01')).toBe('Phase passée : on n’y ajoute plus de séance.')
  })
  it('toutes les cases à venir prises : aucune case et l\u2019autre phrase', () => {
    const prises = [1, 2, 3, 4].flatMap((sem) => [0, 1, 2, 3, 4, 5, 6].map((j) => nouvelleSeanceVide(cycle, p1, sem as 1 | 2 | 3 | 4, j, 'm', `${sem}-${j}`)))
    // Les jours passés restent vides : ils ne comptent pas.
    expect(premiereCaseLibre(prises.filter((s) => s.date >= jeudi), p1, cycle, jeudi)).toBeNull()
    expect(phraseSansCaseLibre(p1, cycle, jeudi)).toBe('Toutes les cases restantes de la phase sont prises.')
  })
  it('jours libres à venir : passé exclu, aujourd\u2019hui inclus, jour pris exclu', () => {
    const pris = nouvelleSeanceVide(cycle, p1, 1, 5, 'm', 'sam')
    expect(joursLibresAVenir([pris], p1, cycle, 1, jeudi)).toEqual([3, 4, 6])
    expect(joursLibresAVenir([], p1, cycle, 1, '2027-01-01')).toEqual([])
  })
  it('libellé court : « jeu. 3 »', () => {
    expect(libelleCaseCourte(cycle, p1, 1, 3)).toBe('jeu. 3')
    expect(libelleCaseCourte(cycle, p1, 2, 1)).toBe('mar. 8')
  })
})

describe('copie, déplacement, recopie', () => {
  it('copie identique : nouvel id, date décalée, pas de « sautée »', () => {
    const a = { ...nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a'), sauteeLe: 'x' }
    const c = copierSurCase(a, cycle, phase, 3, 2, 'm2', 'b')
    expect(c).toMatchObject({ id: 'b', semaine: 3, date: '2027-01-13' })
    expect(c.sauteeLe).toBeUndefined()
    expect(c.solo).toEqual(a.solo)
    expect(c.solo).not.toBe(a.solo)
  })
  it('déplace sans changer l\'identifiant', () => {
    const a = nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a')
    expect(deplacerSurCase(a, cycle, phase, 4, 6)).toMatchObject({ id: 'a', semaine: 4, date: '2027-01-24' })
  })
  it('recopie la semaine 1 sur 2 et 3 sans écraser', () => {
    const s1 = nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a')
    const s2 = nouvelleSeanceVide(cycle, phase, 1, 3, 'm', 'b')
    const dejaLa = nouvelleSeanceVide(cycle, phase, 2, 0, 'm', 'c')
    const { nouvelles, ignorees } = recopierSemaine1([s1, s2, dejaLa], phase, cycle, 'm', id)
    expect(nouvelles).toHaveLength(3)
    expect(ignorees).toBe(1)
    expect(nouvelles.map((x) => x.semaine).sort()).toEqual([2, 3, 3])
  })
})

describe('affichage', () => {
  it('formate les durées', () => {
    expect(formatDuree(0)).toBeNull()
    expect(formatDuree(45)).toBe('45 min')
    expect(formatDuree(90)).toBe('1 h 30')
    expect(formatDuree(120)).toBe('2 h')
  })
  it('suit le niveau affiché sans rien effacer', () => {
    const s = nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a')
    expect(ligneContenu(s, { niveauDetail: 'detaille' })).toBe('Pas encore de contenu') // sans étapes : niveau simple
    const avecParties = { ...s, solo: { ...s.solo, parties: [{ titre: 'A', dureeMin: 20 }, { titre: 'B', dureeMin: 20 }] } }
    expect(ligneContenu(avecParties, { niveauDetail: 'detaille' })).toBe('2 parties')
    expect(ligneContenu({ ...s, solo: { ...s.solo, recommandation: 'Grimpe cool' } }, { niveauDetail: 'simple' })).toBe('Grimpe cool')
  })
})

describe('resumeSemainePhase', () => {
  const dure = (semaine: 1 | 2 | 3 | 4, jour: number, idSeance: string) => {
    const s = nouvelleSeanceVide(cycle, phase, semaine, jour, 'm', idSeance)
    return { ...s, solo: { ...s.solo, durete: 'dure' as const } }
  }
  const legere = (semaine: 1 | 2 | 3 | 4, jour: number, idSeance: string) => nouvelleSeanceVide(cycle, phase, semaine, jour, 'm', idSeance)
  // La phase 2 commence à la semaine 5 ; sa semaine 4 (S8) est allégée dans ce cycle de test.
  const allegee = { ...phase, semaines: phase.semaines.map((x) => (x.numero === 4 ? { ...x, type: 'allegee' as const } : x)) }

  it('pluriel : séances, dures', () => {
    const seances = [dure(1, 0, 'a'), dure(1, 2, 'b'), legere(1, 4, 'c')]
    expect(resumeSemainePhase(seances, phase, 1)).toBe('S5 · 3 séances · 2 dures')
  })
  it('singulier : une séance, une dure', () => {
    expect(resumeSemainePhase([dure(2, 0, 'a')], phase, 2)).toBe('S6 · 1 séance · 1 dure')
  })
  it('sans dure, on ne dit rien de la dureté', () => {
    expect(resumeSemainePhase([legere(3, 0, 'a'), legere(3, 1, 'b')], phase, 3)).toBe('S7 · 2 séances')
  })
  it('semaine allégée : le type est ajouté en minuscules', () => {
    expect(resumeSemainePhase([dure(4, 0, 'a')], allegee, 4)).toBe('S8 · 1 séance · 1 dure · allégée')
  })
  it('semaine vide : « aucune séance »', () => {
    expect(resumeSemainePhase([], phase, 2)).toBe('S6 · aucune séance')
    expect(resumeSemainePhase([], allegee, 4)).toBe('S8 · aucune séance · allégée')
  })
  it('ne compte que les séances de la phase et de la semaine demandées', () => {
    const autrePhase = { ...legere(1, 0, 'x'), phaseId: 'autre' }
    expect(resumeSemainePhase([autrePhase, legere(2, 0, 'y')], phase, 1)).toBe('S5 · aucune séance')
  })
})

describe('jours de repos et phrases partagées', () => {
  it('liste les jours sans séance, sans le point', () => {
    const seances = [nouvelleSeanceVide(cycle, phase, 1, 0, 'm', 'a'), nouvelleSeanceVide(cycle, phase, 1, 2, 'm', 'b')]
    expect(joursDeRepos(seances, phase, cycle, 1)).toEqual(['mar', 'jeu', 'ven', 'sam', 'dim'])
    expect(joursDeRepos(seances, phase, cycle, 2)).toHaveLength(7)
  })
  it('dit combien de séances sont recopiées, combien de cases sont laissées', () => {
    expect(phraseRecopie(1, 0)).toBe('1 séance recopiée sur les semaines 2 et 3.')
    expect(phraseRecopie(4, 1)).toBe('4 séances recopiées sur les semaines 2 et 3. 1 case déjà prise n’a pas été touchée.')
    expect(phraseRecopie(3, 2)).toContain('2 cases déjà prises n’ont pas été touchées.')
  })
})
