import { describe, expect, it } from 'vitest'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { marqueursVersionPlanifiee, type FicheVerif } from '../regles/index.ts'
import {
  brouillonRenseigne, candidatesAvec, choixParDefaut, datesPossibles, dureeParDefaut, lireDuree, modeParDefaut, seancesARenseigner,
} from './RenseignerSeance.outils.ts'

// Aujourd'hui : mercredi 2026-11-18.
const AUJOURDHUI = '2026-11-18'
const prevue = (id: string, date: string, extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee =>
  ({ ...EXEMPLE_SEANCE_PLANIFIEE, id, date, ...extra })
const realisee = (seancePlanifieeId: string): SeanceRealisee => ({
  id: `r-${seancePlanifieeId}`, versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 7, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], seancePlanifieeId,
})

describe('seancesARenseigner', () => {
  const seances = [
    prevue('faite', '2026-11-16'),
    prevue('manquee', '2026-11-17'),
    prevue('vieille', '2026-11-10'),
    prevue('limite', '2026-11-11'),
    prevue('aujourdhui', AUJOURDHUI),
    prevue('avenir', '2026-11-19'),
    prevue('sautee', '2026-11-14', { sauteeLe: 'x' }),
    prevue('supprimee', '2026-11-15', { supprimeLe: 'x' }),
  ]
  it('garde les manquées, celle d’aujourd’hui et les sautées des 7 derniers jours, de la plus récente à la plus ancienne', () => {
    expect(seancesARenseigner(seances, [realisee('faite')], AUJOURDHUI).map((s) => s.id))
      .toEqual(['aujourdhui', 'manquee', 'sautee', 'limite'])
  })
  it('exclut une séance déjà faite (jamais proposée deux fois), une de 8 jours, une à venir', () => {
    const ids = seancesARenseigner(seances, [realisee('faite'), realisee('manquee')], AUJOURDHUI).map((s) => s.id)
    expect(ids).not.toContain('faite')
    expect(ids).not.toContain('manquee')
    expect(ids).not.toContain('vieille')
    expect(ids).not.toContain('avenir')
    expect(ids).not.toContain('supprimee')
  })
})

describe('candidatesAvec', () => {
  const recente = prevue('recente', '2026-11-17')
  const vieille = prevue('vieille', '2026-10-06')
  const ids = (demandee?: string, faites: SeanceRealisee[] = []) =>
    candidatesAvec([recente], [recente, vieille, prevue('avenir', '2026-11-19')], faites, AUJOURDHUI, demandee).map((s) => s.id)
  it('ajoute la séance touchée quand elle a plus de 7 jours, une seule fois', () => {
    expect(ids('vieille')).toEqual(['recente', 'vieille'])
    expect(ids('recente')).toEqual(['recente'])
    expect(ids()).toEqual(['recente'])
  })
  it('jamais une séance à venir ou déjà faite', () => {
    expect(ids('avenir')).toEqual(['recente'])
    expect(ids('vieille', [realisee('vieille')])).toEqual(['recente'])
  })
})

describe('datesPossibles', () => {
  it('huit dates, aujourd’hui d’abord', () => {
    const dates = datesPossibles(AUJOURDHUI)
    expect(dates).toHaveLength(8)
    expect(dates[0]).toBe(AUJOURDHUI)
    expect(dates[1]).toBe('2026-11-17')
    expect(dates[7]).toBe('2026-11-11')
  })
})

describe('choixParDefaut', () => {
  const lundi = prevue('lun', '2026-11-16')
  const mardi = prevue('mar', '2026-11-17')
  const jour = prevue('jour', AUJOURDHUI)
  it('la séance demandée', () => {
    expect(choixParDefaut([jour, mardi, lundi], AUJOURDHUI, 'lun')).toEqual({ seanceId: 'lun', date: '2026-11-16' })
  })
  it('sinon celle d’aujourd’hui, si elle est à faire', () => {
    expect(choixParDefaut([jour, mardi], AUJOURDHUI)).toEqual({ seanceId: 'jour', date: AUJOURDHUI })
  })
  it('sinon la plus récente manquée', () => {
    expect(choixParDefaut([mardi, lundi], AUJOURDHUI)).toEqual({ seanceId: 'mar', date: '2026-11-17' })
    // Une séance d'aujourd'hui sautée n'est pas « à faire ».
    expect(choixParDefaut([prevue('s', AUJOURDHUI, { sauteeLe: 'x' }), lundi], AUJOURDHUI)).toEqual({ seanceId: 'lun', date: '2026-11-16' })
  })
  it('sinon une séance hors plan, aujourd’hui', () => {
    expect(choixParDefaut([], AUJOURDHUI)).toEqual({ seanceId: null, date: AUJOURDHUI })
    expect(choixParDefaut([prevue('s', '2026-11-15', { sauteeLe: 'x' })], AUJOURDHUI)).toEqual({ seanceId: null, date: AUJOURDHUI })
  })
  it('une demandée absente de la liste : hors plan, aujourd’hui', () => {
    expect(choixParDefaut([], AUJOURDHUI, 'inconnue')).toEqual({ seanceId: null, date: AUJOURDHUI })
  })
  it('un jour de repos touché sur la frise : une séance libre à cette date, même si une séance est à renseigner', () => {
    expect(choixParDefaut([prevue('p', '2026-11-16')], AUJOURDHUI, undefined, '2026-11-15')).toEqual({ seanceId: null, date: '2026-11-15' })
  })
})

describe('modeParDefaut et dureeParDefaut', () => {
  it('une séance du plan : seul, comme « Commencer la séance » ; libre : le mode habituel du profil', () => {
    expect(modeParDefaut(prevue('a', AUJOURDHUI), true)).toBe('solo')
    expect(modeParDefaut(prevue('a', AUJOURDHUI), false)).toBe('solo')
    expect(modeParDefaut(null, true)).toBe('groupe')
  })
  it('durée prévue de la version, vide hors plan ou hors bornes', () => {
    const s = prevue('a', AUJOURDHUI)
    expect(dureeParDefaut(null, 'solo')).toBeNull()
    expect(dureeParDefaut(s, 'solo')).toBe(s.solo.etapes.reduce((t, e) => t + e.dureeMin, 0))
    expect(dureeParDefaut({ ...s, groupe: { ...s.groupe!, dureeMin: 90 } }, 'groupe')).toBe(90)
    expect(dureeParDefaut({ ...s, groupe: { ...s.groupe!, dureeMin: undefined } }, 'groupe')).toBeNull()
    expect(dureeParDefaut({ ...s, solo: { ...s.solo, etapes: [] } }, 'solo')).toBeNull()
  })
})

describe('lireDuree', () => {
  it('un entier de 5 à 300', () => {
    expect(lireDuree('90')).toBe(90)
    expect(lireDuree(' 5 ')).toBe(5)
    expect(lireDuree('300')).toBe(300)
  })
  it('hors bornes, ou pas un entier', () => {
    for (const t of ['4', '301', '1,5', '1.5', 'abc', '-10', '0']) expect(lireDuree(t)).toBe('hors_bornes')
  })
  it('vide', () => {
    expect(lireDuree('')).toBe('vide')
    expect(lireDuree('   ')).toBe('vide')
  })
})

describe('brouillonRenseigne', () => {
  // Une fiche de la version solo (poutre intensive) et une de la version groupe (bloc limite).
  const fiche = (id: string, marqueurs: FicheVerif['marqueurs']): FicheVerif => ({
    id, nom: id, origine: 'bibliotheque', qualite: 'doigts', dureeMin: 10, marqueurs, prerequis: {}, contreIndications: [], solliciteDoigts: true,
  })
  const fiches = { fs: fiche('fs', ['poutre_intensive']), fg: fiche('fg', ['bloc_limite']) }
  const base = EXEMPLE_SEANCE_PLANIFIEE
  const seance = prevue('plan', '2026-11-17', {
    qualite: 'doigts',
    solo: { ...base.solo, nom: 'Version solo', durete: 'dure', etapes: base.solo.etapes.map((e, i) => (i === 0 ? { ...e, origine: { source: 'bibliotheque' as const, refId: 'fs' } } : e)) },
    groupe: { ...base.groupe!, nom: 'Version groupe', durete: 'legere', objectifs: base.groupe!.objectifs.map((o, i) => (i === 0 ? { ...o, ficheReference: 'fg' } : o)) },
  })
  const listesVides = { etapes: [], objectifs: [], blocs: [] }

  it('séance du plan en solo : lien, qualité, marqueurs de la version solo, dureté de la version', () => {
    const b = brouillonRenseigne({ seance, mode: 'solo', dureeMin: 75 }, fiches, 4, 'salle-x')
    expect(b).toMatchObject({
      mode: 'solo', nom: 'Version solo', durete: 'dure', dureeMin: 75, seancePlanifieeId: 'plan', qualite: 'doigts', salleId: 'salle-x', ...listesVides,
    })
    expect(b.marqueurs).toEqual(marqueursVersionPlanifiee(seance.solo, fiches))
    expect(b.marqueurs).toEqual(['poutre_intensive'])
  })
  it('séance du plan en groupe : version groupe et ses marqueurs', () => {
    const b = brouillonRenseigne({ seance, mode: 'groupe', dureeMin: 90 }, fiches, 9)
    expect(b).toMatchObject({ mode: 'groupe', nom: 'Version groupe', durete: 'legere', seancePlanifieeId: 'plan', ...listesVides })
    expect(b.marqueurs).toEqual(marqueursVersionPlanifiee(seance.groupe!, fiches))
    expect(b.marqueurs).toEqual(['bloc_limite'])
    // Sans salle donnée, le champ n'existe pas.
    expect(b).not.toHaveProperty('salleId')
  })
  it('hors plan, seul, effort 7 : mode libre, dure, ni lien ni marqueurs', () => {
    const b = brouillonRenseigne({ seance: null, mode: 'solo', dureeMin: 60, nom: 'Salle du coin' }, fiches, 7)
    expect(b).toMatchObject({ mode: 'libre', durete: 'dure', nom: 'Salle du coin', dureeMin: 60, ...listesVides })
    expect(b).not.toHaveProperty('seancePlanifieeId')
    expect(b).not.toHaveProperty('marqueurs')
    expect(b).not.toHaveProperty('qualite')
  })
  it('hors plan : les blocs notés sont gardés, seul comme en groupe ; jamais sur une séance du plan', () => {
    const blocs = [{ couleur: 'Bleu', essais: 2, resultat: 'enchaine' as const, objectif: 0 }]
    for (const mode of ['solo', 'groupe'] as const) {
      expect(brouillonRenseigne({ seance: null, mode, dureeMin: 60, blocs }, {}, 5).blocs).toEqual(blocs)
    }
    expect(brouillonRenseigne({ seance: EXEMPLE_SEANCE_PLANIFIEE, mode: 'solo', dureeMin: 60, blocs }, {}, 5).blocs).toEqual([])
  })
  it('hors plan, effort 6 : légère ; en groupe : mode groupe', () => {
    expect(brouillonRenseigne({ seance: null, mode: 'solo', dureeMin: 60 }, fiches, 6).durete).toBe('legere')
    expect(brouillonRenseigne({ seance: null, mode: 'groupe', dureeMin: 60 }, fiches, 6).mode).toBe('groupe')
  })
  it('nom vide ou blancs : « Séance libre » ; nom trop long coupé à 60', () => {
    expect(brouillonRenseigne({ seance: null, mode: 'solo', dureeMin: 60, nom: '   ' }, fiches, 5).nom).toBe('Séance libre')
    expect(brouillonRenseigne({ seance: null, mode: 'solo', dureeMin: 60 }, fiches, 5).nom).toBe('Séance libre')
    expect(brouillonRenseigne({ seance: null, mode: 'solo', dureeMin: 60, nom: 'a'.repeat(80) }, fiches, 5).nom).toHaveLength(60)
  })
})
