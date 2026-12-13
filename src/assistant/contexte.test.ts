import { describe, expect, it } from 'vitest'
import type {
  Cycle, DouleurDeclaree, ExercicePerso, PhaseCycle, SeancePlanifiee, SeanceRealisee,
} from '../donnees/modele.ts'
import { PROFIL_VIDE, type Profil } from '../donnees/profil.ts'
import { fichesDeLaBibliotheque } from '../regles/adaptateur.ts'
import { construireContexte, idsAutorisesDepuis, type EntreesContexte } from './contexte.ts'

const T = '2026-11-23T08:00:00.000Z'
const doc = { versionFormat: 1 as const, creeLe: T, modifieLe: T }

// Profil de référence (E-02) avec la poutre choisie.
const profilRef: Profil = {
  ...PROFIL_VIDE, prenom: 'Arthur', poidsCorpsKg: 70, niveauBloc: '7A', anneesPratique: 4, experiencePoutre: 'occasionnelle',
  poutreChoisie: true, tractionsStrictes: 12, tient15sSur25mm: true, majeur: true, grimpeEnTete: false,
  lieux: ['salle_bloc'], joursDisponibles: ['mardi', 'jeudi'], pointsFaibles: 'poutre, tractions\nmobilité ',
}
const entrees = (s: Partial<EntreesContexte> = {}): EntreesContexte => ({
  profil: profilRef, plan: null, realisees: [], resultatsTests: [], formes: [], douleurs: [], exercicesPerso: [],
  demande: 'Prépare ma semaine', aujourdhui: '2026-11-24', ...s,
})
const ctx = (s: Partial<EntreesContexte> = {}) => construireContexte(entrees(s))
const raison = (c: ReturnType<typeof ctx>, id: string) => c.fichesIndisponibles.find((f) => f.id === id)?.raison
const dispo = (c: ReturnType<typeof ctx>, id: string) => c.fichesDisponibles.some((f) => f.id === id)
const stIds = (c: ReturnType<typeof ctx>) => c.seancesTypes.map((s) => s.id)
const douleur = (zone: DouleurDeclaree['zone']): DouleurDeclaree => ({
  ...doc, id: `d-${zone}`, date: '2026-11-20', zone, niveau: 'reduction', signes: ['gêne'],
})

// Un cycle de 12 semaines commencé le lundi 23/11, une séance par semaine à partir de la semaine 1.
const cycle = (s: Partial<Cycle> = {}): Cycle => ({
  ...doc, id: 'c1', nom: 'Cycle', debut: '2026-11-23', nbSemaines: 12, seancesParSemaine: 3, etat: 'valide',
  avertissementsGardes: [], ...s,
})
const phases: PhaseCycle[] = ([1, 2, 3] as const).map((ordre) => ({
  ...doc, id: `p${ordre}`, cycleId: 'c1', ordre, accent: ordre === 1 ? 'technique' : 'doigts',
  semaines: [
    { numero: 1, type: 'charge' }, { numero: 2, type: 'charge' }, { numero: 3, type: 'charge' }, { numero: 4, type: 'allegee' },
  ],
}))
const seance = (id: string, date: string, s: Partial<SeancePlanifiee> = {}): SeancePlanifiee => ({
  ...doc, id, cycleId: 'c1', phaseId: 'p1', semaine: 1, date, qualite: 'doigts', groupe: null,
  solo: { nom: `Séance ${id}`, durete: 'dure', etapes: [], parties: [{ titre: 'Bloc', dureeMin: 30, principal: { source: 'bibliotheque', refId: 'puissance-bloc-limite' } }] },
  ...s,
})
const plan = (c: Cycle, seances: SeancePlanifiee[]) => ({ cycle: c, phases, seances, objectifs: [] })

describe('banque (F3)', () => {
  it('profil de référence : a_verifier, prerequis, disponible', () => {
    const c = ctx()
    expect(raison(c, 'puissance-pan-gullich-stien')).toBe('a_verifier')
    expect(raison(c, 'doigts-suspensions-max-lestees')).toBe('prerequis')
    expect(dispo(c, 'doigts-reglette-minimale-lopez')).toBe(true)
  })
  it('fiches disponibles + indisponibles + exercices perso = toutes les fiches, sans doublon', () => {
    const perso = { ...doc, id: 'ex-1', nom: 'Mon exo', qualite: 'technique', resume: '', consigne: '', dureeMin: 10, marqueurs: [], contreIndications: [], forme: 'liste', elements: [] } as unknown as ExercicePerso
    const c = ctx({ exercicesPerso: [perso] })
    const ids = [...c.fichesDisponibles, ...c.fichesIndisponibles, ...c.exercicesPerso].map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(Object.keys(fichesDeLaBibliotheque()).length + 1)
    expect(c.exercicesPerso.map((e) => e.id)).toEqual(['ex-1'])
  })
  it('douleur déclarée aux doigts : bloc limite écarté, ST-DOI-02 absente, ST-END-01 présente', () => {
    const c = ctx({ douleurs: [douleur('doigts')] })
    expect(raison(c, 'puissance-bloc-limite')).toBe('douleur')
    expect(stIds(c)).not.toContain('ST-DOI-02')
    expect(stIds(c)).toContain('ST-END-01')
  })
  it('poutre choisie sans expérience : ST-DOI-01 présente, ST-DOI-02 absente', () => {
    const c = ctx({ profil: { ...profilRef, experiencePoutre: 'aucune' } })
    expect(stIds(c)).toContain('ST-DOI-01')
    expect(stIds(c)).not.toContain('ST-DOI-02')
  })
  it('ST-DOI-02, poutre occasionnelle : variante entretien seulement', () => {
    const st = ctx().seancesTypes.find((s) => s.id === 'ST-DOI-02')
    expect(st?.variantes).toEqual(['entretien'])
  })
  it('poutre non choisie : aucune fiche poutre disponible, ST-DOI-06 présente, ST-DOI-01 et 02 absentes', () => {
    const c = ctx({ profil: { ...profilRef, poutreChoisie: false } })
    const bib = fichesDeLaBibliotheque()
    expect(c.fichesDisponibles.filter((f) => f.marqueurs.includes('poutre'))).toEqual([])
    const poutre = Object.values(bib).filter((f) => f.marqueurs?.includes('poutre'))
    expect(poutre.length).toBeGreaterThan(0)
    for (const f of poutre) expect(raison(c, f.id)).toBeDefined()
    expect(raison(c, 'doigts-reglette-minimale-lopez')).toBe('contexte')
    expect(raison(c, 'puissance-pan-gullich-stien')).toBe('a_verifier') // la raison existante reste
    expect(stIds(c)).toContain('ST-DOI-06')
    expect(stIds(c)).not.toContain('ST-DOI-01')
    expect(stIds(c)).not.toContain('ST-DOI-02')
  })
  it('poutre non choisie : pas d’objectif spécifique de poutre', () => {
    const avec = ctx().objectifsPerso.map((o) => o.id)
    const sans = ctx({ profil: { ...profilRef, poutreChoisie: false } }).objectifsPerso.map((o) => o.id)
    expect(sans.length).toBeLessThan(avec.length)
  })
})

describe('profil et douleurs', () => {
  it('ni poids du corps, ni prénom, ni douleursEnCours', () => {
    const json = JSON.stringify(ctx({ douleurs: [douleur('coude')] }))
    expect(json).not.toContain('poidsCorpsKg')
    expect(json).not.toContain('prenom')
    expect(json).not.toContain('douleursEnCours')
    expect(json).not.toContain('Arthur')
  })
  it('points faibles découpés, noms du moteur', () => {
    const p = ctx().profil
    expect(p.pointsFaibles).toEqual(['poutre', 'tractions', 'mobilité'])
    expect(p.tractionsStrictesMax).toBe(12)
    expect(p.adulte).toBe(true)
    expect(p.joursDisponibles).toEqual(['mardi', 'jeudi'])
  })
  it('poutreChoisie : valeur effective (type de format.ts)', () => {
    expect(ctx().profil.poutreChoisie).toBe(true)
    const defaut = { ...profilRef, experiencePoutre: 'reguliere' as const }
    delete defaut.poutreChoisie
    expect(ctx({ profil: defaut }).profil.poutreChoisie).toBe(true)
    expect(ctx({ profil: { ...profilRef, experiencePoutre: 'aucune', poutreChoisie: undefined } }).profil.poutreChoisie).toBe(false)
  })
  it('douleur ouverte au coude : une entrée, depuisJours calculé', () => {
    const c = ctx({ douleurs: [douleur('coude'), { ...douleur('genou'), resolueLe: '2026-11-22' }] })
    expect(c.douleursOuvertes).toEqual([{ zone: 'coude', niveau: 'reduction', depuisJours: 4, signes: ['gêne'] }])
  })
})

describe('niveau et philosophie', () => {
  it('brouillon de cycle avec un cycle en simple : niveauDetail detaille', () => {
    const c = cycle({ niveauDetail: 'simple' })
    expect(ctx({ plan: plan(c, []) }).niveauDetail).toBe('simple')
    expect(ctx({ plan: plan(c, []), brouillonDeCycle: {} }).niveauDetail).toBe('detaille')
  })
  it('séance choisie detaille, sans étapes, avec parties : niveau detaille', () => {
    const c = cycle({ niveauDetail: 'simple' })
    const r = ctx({ plan: plan(c, [seance('s1', '2026-11-26', { niveauDetail: 'detaille' }), seance('s2', '2026-11-27')]) })
    const niveaux = Object.fromEntries(r.planEnCours!.seancesAVenir.map((s) => [s.id, s.niveau]))
    expect(niveaux).toEqual({ s1: 'detaille', s2: 'simple' })
    expect(r.planEnCours!.seancesAVenir[0].etapes).toEqual(['puissance-bloc-limite']) // principaux des parties
  })
  it('philosophie : cycle en cours, défaut, ou celle choisie pour le brouillon', () => {
    expect(ctx().philosophie).toBe('accent_tournant')
    expect(ctx({ plan: plan(cycle(), []) }).philosophie).toBe('accent_tournant')
    expect(ctx({ plan: plan(cycle({ philosophie: 'lineaire' }), []) }).philosophie).toBe('lineaire')
    const p = plan(cycle({ philosophie: 'lineaire' }), [])
    expect(ctx({ plan: p, brouillonDeCycle: {} }).philosophie).toBe('lineaire')
    expect(ctx({ plan: p, brouillonDeCycle: { philosophie: 'accent_tournant' } }).philosophie).toBe('accent_tournant')
    expect(ctx({ brouillonDeCycle: { philosophie: 'lineaire' } }).philosophie).toBe('lineaire')
  })
})

describe('plan en cours et historique', () => {
  it('sans plan : null ; avec plan : semaine courante, 14 jours, séances faites exclues', () => {
    expect(ctx().planEnCours).toBeNull()
    const faite: SeanceRealisee = { ...doc, id: 'r1', date: '2026-11-24', mode: 'solo', nom: 'x', durete: 'dure', dureeMin: 60, effortPercu: 8, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], seancePlanifieeId: 's1', marqueurs: ['maximale'] }
    const p = ctx({
      plan: plan(cycle(), [seance('s1', '2026-11-24'), seance('s2', '2026-11-30'), seance('s3', '2026-12-08'), seance('s0', '2026-11-20')]),
      realisees: [faite],
    }).planEnCours!
    expect(p.seancesAVenir.map((s) => s.id)).toEqual(['s2'])
    expect(p.semaineCourante).toEqual({ lundi: '2026-11-23', numero: 1, type: 'charge', ordreBloc: 1 })
    expect(p.mode).toBe('accent_tournant')
    expect(p.blocs.map((b) => b.accent)).toEqual(['technique', 'doigts', 'doigts'])
  })
  it('historique : 4 semaines, 6 séances, dernier test, forme', () => {
    const r = (id: string, date: string, s: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
      ...doc, id, date, mode: 'libre', nom: id, durete: 'legere', dureeMin: 60, effortPercu: 5, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...s,
    })
    const realisees = [
      r('a', '2026-11-24', { durete: 'dure', marqueurs: ['maximale'], effortPercu: 8 }),
      r('b', '2026-11-17'), r('c', '2026-11-10'), r('d', '2026-11-03'), r('e', '2026-11-04'), r('f', '2026-11-05'), r('g', '2026-11-06'),
    ]
    const c = ctx({
      realisees,
      resultatsTests: [
        { ...doc, id: 't1', testId: 'test-tractions-strictes-max', date: '2026-10-01', valeur: 10 },
        { ...doc, id: 't2', testId: 'test-tractions-strictes-max', date: '2026-11-01', valeur: 12 },
      ],
      formes: [
        { ...doc, id: 'f1', date: '2026-11-24', sommeil: 1, fatigue: 2, courbatures: 4, douleur: 5, peau: 5, heuresSommeil: 6 },
        { ...doc, id: 'f2', date: '2026-11-23', sommeil: 4, fatigue: 4, courbatures: 4, douleur: 5, peau: 5, heuresSommeil: 7 },
      ],
    }).historique
    expect(c.semaines.map((s) => s.lundi)).toEqual(['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'])
    expect(c.semaines[3]).toEqual({ lundi: '2026-11-23', charge: 480, seances: 1, dures: 1, maximales: 1 })
    expect(c.semaines[0].seances).toBe(4)
    expect(c.dernieresSeances).toHaveLength(6)
    expect(c.dernieresSeances[0].date).toBe('2026-11-24')
    expect(c.tests).toEqual([{ nom: 'Tractions propres', date: '2026-11-01', valeur: 12, unite: 'tractions' }])
    expect(c.forme).toEqual({ itemsRougesAujourdhui: 2, sommeilMoyen3Nuits: 6.5 })
  })
})

describe('ids autorisés', () => {
  it('les mêmes valeurs que le contexte', () => {
    const c = ctx({ plan: plan(cycle({ niveauDetail: 'grandes_lignes' }), [seance('s1', '2026-11-26')]) })
    const ids = idsAutorisesDepuis(c)
    expect(ids.niveauDetail).toBe('grandes_lignes')
    expect(ids.niveauxSeancesAVenir.get('s1')).toBe('grandes_lignes')
    expect(ids.seancesAVenir.has('s1')).toBe(true)
    expect(ids.fiches.has('doigts-reglette-minimale-lopez')).toBe(true)
    expect(ids.fiches.has('puissance-pan-gullich-stien')).toBe(false)
    expect(ids.seancesTypes.get('ST-DOI-02')).toEqual(['entretien'])
  })
})
