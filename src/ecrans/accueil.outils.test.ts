import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { Cycle, PhaseCycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import type { EntreeAvertissement } from './plan/avertissementsPlan.ts'
import type { SeanceEnCours } from '../donnees/seanceEnCours.ts'
import { arretsAVenir, arretsHorsPile, arretsPasses, dernieresSeances, etatAccueil, ficheSeanceGardee, jourMois, phraseProchaineSeance, resumeMonPlan, TEXTES_ACCUEIL } from './accueil.outils.ts'

// Le cycle d'exemple commence le lundi 2026-11-16 et finit le dimanche 2027-02-07 (12 semaines).
const cycle = (extra: Partial<Cycle> = {}): Cycle => ({ ...EXEMPLE_CYCLE, ...extra })
const seance = (id: string, date: string, extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee =>
  ({ ...EXEMPLE_SEANCE_PLANIFIEE, id, date, ...extra })
const realisee = (seancePlanifieeId: string): SeanceRealisee => ({
  id: `r-${seancePlanifieeId}`, versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 7, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], seancePlanifieeId,
})
const planDe = (seances: SeancePlanifiee[]) => ({ cycle: cycle(), phases: EXEMPLE_PHASES, seances })
const base = { cycles: [cycle()], plan: null, realisees: [] as SeanceRealisee[], aujourdhui: '2026-11-17', synchroEnCours: false }

describe('etatAccueil : un cycle validé couvre aujourd’hui', () => {
  const mardi = seance('mar', '2026-11-17')
  it('séance du jour à faire', () => {
    expect(etatAccueil({ ...base, plan: planDe([mardi]) })).toMatchObject({ type: 'seance', seance: { id: 'mar' } })
  })
  it('séance faite, avec la séance réalisée', () => {
    expect(etatAccueil({ ...base, plan: planDe([mardi]), realisees: [realisee('mar')] }))
      .toMatchObject({ type: 'faite', realisee: { id: 'r-mar' } })
  })
  it('séance sautée : repos, et on le dit', () => {
    const sautee = seance('mar', '2026-11-17', { sauteeLe: 'x' })
    expect(etatAccueil({ ...base, plan: planDe([sautee]) })).toEqual({ type: 'repos', sautee: true })
  })
  it('un brouillon plus récent qu’un cycle en cours ne change rien : l’état vient du cycle en cours', () => {
    const brouillon = cycle({ id: 'b', etat: 'brouillon', modifieLe: '2026-11-30T08:00:00.000Z' })
    expect(etatAccueil({ ...base, cycles: [cycle(), brouillon], plan: planDe([mardi]) })).toMatchObject({ type: 'seance' })
  })
})

describe('etatAccueil : sans plan en cours', () => {
  it('aucun cycle et synchronisation en cours : réception', () => {
    expect(etatAccueil({ ...base, cycles: [], synchroEnCours: true })).toEqual({ type: 'reception' })
  })
  it('aucun cycle, sans synchronisation : aucun', () => {
    expect(etatAccueil({ ...base, cycles: [] })).toEqual({ type: 'aucun' })
  })
  it('un cycle supprimé seul : aucun', () => {
    const supprime = cycle({ supprimeLe: '2026-11-20T08:00:00.000Z' })
    expect(etatAccueil({ ...base, cycles: [supprime] })).toEqual({ type: 'aucun' })
  })
  it('un cycle supprimé seul, synchronisation en cours : réception (rien de vivant sur l’appareil)', () => {
    const supprime = cycle({ supprimeLe: '2026-11-20T08:00:00.000Z' })
    expect(etatAccueil({ ...base, cycles: [supprime], synchroEnCours: true })).toEqual({ type: 'reception' })
  })
  it('un seul cycle, brouillon, qui couvre aujourd’hui : brouillon', () => {
    const b = cycle({ etat: 'brouillon' })
    expect(etatAccueil({ ...base, cycles: [b] })).toEqual({ type: 'brouillon', cycle: b })
  })
  it('validé qui commence dans 3 jours : à venir', () => {
    const c = cycle({ debut: '2026-11-20' })
    expect(etatAccueil({ ...base, cycles: [c] })).toEqual({ type: 'a_venir', cycle: c })
  })
  it('validé fini hier : terminé, fin = hier', () => {
    const c = cycle({ debut: '2026-08-24', nbSemaines: 12 }) // fin le dimanche 2026-11-15
    expect(etatAccueil({ ...base, cycles: [c], aujourdhui: '2026-11-16' })).toEqual({ type: 'termine', cycle: c, fin: '2026-11-15' })
  })
})

const entree = (code: string, message: string, forme: EntreeAvertissement['forme']): EntreeAvertissement => ({
  avertissement: { code, niveau: forme === 'arret' ? 'fort' : 'normal', message, portee: 'seance', source: 's' } as EntreeAvertissement['avertissement'],
  cle: `${code}|${message}`, forme, garde: false, semaine: 1, phaseOrdre: 1,
})

describe('arretsHorsPile', () => {
  const s04 = entree('S-04', 'Douleur au doigt : arrête.', 'arret')
  it('un arrêt déjà dans la pile est absent', () => {
    expect(arretsHorsPile([s04], [{ code: 'S-04', message: 'Douleur au doigt : arrête.' }])).toEqual([])
  })
  it('un arrêt absent de la pile est gardé, même avec le même code et un autre message', () => {
    expect(arretsHorsPile([s04], [{ code: 'S-04', message: 'Autre message' }])).toEqual([s04])
  })
  it('un avertissement n’est pas un arrêt : absent', () => {
    expect(arretsHorsPile([entree('W-01', 'Deux séances dures de suite.', 'avertissement')], [])).toEqual([])
  })
  it('deux arrêts identiques : un seul, dans l’ordre reçu', () => {
    const autre = entree('S-05', 'Autre arrêt.', 'arret')
    expect(arretsHorsPile([s04, autre, { ...s04 }], [])).toEqual([s04, autre])
  })
})

describe('arretsAVenir : un jeudi 3 décembre 2026', () => {
  const JEUDI = '2026-12-03'
  const arretDe = (id: string | undefined, code: string): EntreeAvertissement => ({
    ...entree(code, `Arrêt ${code}`, 'arret'), ...(id !== undefined ? { seanceId: id } : {}),
  })
  const mardi = seance('mar', '2026-12-01')
  const mercredi = seance('mer', '2026-12-02')
  const jeudiSautee = seance('jeu-sautee', JEUDI, { sauteeLe: 'x' })
  const jeudi = seance('jeu', JEUDI)
  const samedi = seance('sam', '2026-12-05')
  const seances = [mardi, mercredi, jeudiSautee, jeudi, samedi]
  const realisees = [realisee('mer')]

  it('séance manquée (mardi) : écarté', () => {
    expect(arretsAVenir([arretDe('mar', 'A')], seances, realisees, JEUDI)).toEqual([])
  })
  it('séance faite : écarté', () => {
    expect(arretsAVenir([arretDe('mer', 'A')], seances, realisees, JEUDI)).toEqual([])
  })
  it('séance du jour sautée : écarté', () => {
    expect(arretsAVenir([arretDe('jeu-sautee', 'A')], seances, realisees, JEUDI)).toEqual([])
  })
  it('séance du jour à faire : gardé', () => {
    const e = arretDe('jeu', 'A')
    expect(arretsAVenir([e], seances, realisees, JEUDI)).toEqual([e])
  })
  it('séance à venir (samedi) : gardé', () => {
    const e = arretDe('sam', 'A')
    expect(arretsAVenir([e], seances, realisees, JEUDI)).toEqual([e])
  })
  it('sans séance (portée semaine) : gardé', () => {
    const e = arretDe(undefined, 'A')
    expect(arretsAVenir([e], seances, realisees, JEUDI)).toEqual([e])
  })
  it('séance introuvable : écarté', () => {
    expect(arretsAVenir([arretDe('inconnue', 'A')], seances, realisees, JEUDI)).toEqual([])
  })
  it('l’ordre reçu est gardé', () => {
    const [a, b, c] = [arretDe('sam', 'A'), arretDe('mar', 'B'), arretDe('jeu', 'C')]
    expect(arretsAVenir([a, b, c], seances, realisees, JEUDI)).toEqual([a, c])
  })
  it('arretsPasses : le complément, seulement les séances passées connues, sans doublon', () => {
    const [mar, mer, jeu, sem, inconnue] = [arretDe('mar', 'A'), arretDe('mer', 'B'), arretDe('jeu', 'C'), arretDe(undefined, 'D'), arretDe('inconnue', 'E')]
    const marBis = arretDe('mar', 'A')
    expect(arretsPasses([mar, mer, jeu, sem, inconnue, marBis], seances, realisees, JEUDI)).toEqual([mar, mer])
  })
})

describe('resumeMonPlan', () => {
  it('semaine 6 : semaine, phase et accent en minuscules', () => {
    // Semaine 6 = lundi 2026-11-16 + 5 × 7 jours = 2026-12-21.
    expect(resumeMonPlan(cycle(), EXEMPLE_PHASES, '2026-12-23')).toBe('Semaine 6 sur 12 · Phase 2 · puissance')
  })
  it('avant le début : « Début le … »', () => {
    expect(resumeMonPlan(cycle(), EXEMPLE_PHASES, '2026-11-10')).toBe('Début le 16 novembre')
  })
  it('après la fin : « Fini le … » (le dernier dimanche)', () => {
    expect(resumeMonPlan(cycle(), EXEMPLE_PHASES, '2027-03-01')).toBe('Fini le 7 février')
  })
  it('phase sans accent : pas de troisième partie', () => {
    const sansAccent: PhaseCycle[] = EXEMPLE_PHASES.map((p) => (p.ordre === 2 ? { ...p, accent: null } : p))
    expect(resumeMonPlan(cycle(), sansAccent, '2026-12-23')).toBe('Semaine 6 sur 12 · Phase 2')
  })
})

describe('jourMois et textes', () => {
  it('le jour local, sans décalage de fuseau', () => {
    expect(jourMois('2026-12-03')).toBe('3 décembre')
    expect(jourMois('2027-01-01')).toBe('1 janvier')
  })
  it('les textes datés reprennent OU § 5.4', () => {
    expect(TEXTES_ACCUEIL.aVenir.titre('20 novembre')).toBe('Ton cycle commence le 20 novembre')
    expect(TEXTES_ACCUEIL.termine.phrase('15 novembre')).toBe('Il s’est terminé le 15 novembre.')
    expect(TEXTES_ACCUEIL.seanceManquee('lundi')).toBe('Lundi, ta séance n’a pas eu lieu. Rien à rattraper : la suite du plan t’attend.')
  })
})

describe('phraseProchaineSeance', () => {
  it('dit le jour et la qualité de la prochaine séance à venir', () => {
    const jeudi = seance('jeu', '2026-11-19', { qualite: 'technique' })
    expect(phraseProchaineSeance([seance('mar', '2026-11-17'), jeudi], [], '2026-11-17')).toBe('Prochaine séance : jeudi, technique.')
  })
  it('sans séance à venir, le dit', () => {
    expect(phraseProchaineSeance([seance('lun', '2026-11-16')], [], '2026-11-17')).toBe(TEXTES_ACCUEIL.repos.aucune)
  })
})

describe('dernieresSeances', () => {
  const faite = (id: string, date: string, extra: Partial<SeanceRealisee> = {}): SeanceRealisee => ({ ...realisee('x'), id, date, ...extra })
  it('les trois plus récentes, la plus récente d’abord, sans les supprimées', () => {
    const liste = [faite('a', '2026-11-10'), faite('b', '2026-11-14'), faite('c', '2026-11-16', { supprimeLe: 'x' }), faite('d', '2026-11-12'), faite('e', '2026-11-13')]
    expect(dernieresSeances(liste, 3).map((r) => r.id)).toEqual(['b', 'e', 'd'])
  })
})

describe('ficheSeanceGardee (H10, R-2 et R-3)', () => {
  const heure = (jour: number, h: number) => new Date(2026, 11, jour, h, 40).getTime()
  const lancement = { mode: 'solo' as const, seance: { nom: 'Doigts', etapes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] }, durete: 'dure' as const }
  const solo = {
    versionFormat: 1, commenceeLeMs: heure(6, 18), dernierGesteLeMs: heure(6, 19), douleurSignalee: false,
    vue: 'seance_solo', lancement, etat: { debutMs: heure(6, 18), statuts: ['faite', 'passee', 'a_faire'] },
  } as unknown as SeanceEnCours

  it('dit le nom, le moment et le nombre d’étapes faites', () => {
    expect(ficheSeanceGardee(solo, heure(7, 9))).toEqual({ nom: 'Doigts', quand: 'hier à 18 h 40', avancement: '1 étape faite sur 3', peutReprendre: true })
    expect(TEXTES_ACCUEIL.seanceGardee.ligne('Doigts', 'hier à 18 h 40')).toBe('Doigts · commencée hier à 18 h 40')
  })

  it('aux trois questions, on ne propose pas de la reprendre', () => {
    const questions = {
      ...solo, vue: 'questions', brouillon: { nom: 'Doigts', dureeMin: 50, etapes: [], blocs: [{}, {}] },
    } as unknown as SeanceEnCours
    expect(ficheSeanceGardee(questions, heure(7, 9))).toMatchObject({ avancement: '2 blocs notés', peutReprendre: false })
  })
})
