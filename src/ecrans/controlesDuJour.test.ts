import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { DouleurDeclaree, FormeDuJour, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { etapeDepuisProtocole } from '../regles/index.ts'
import { seanceDepuisType } from '../regles/passerelles.ts'
import { seanceTypeParId } from '../donnees/seancesTypes.ts'
import { avantDeCommencer, controlesDuJour, rienAVoir } from './controlesDuJour.ts'

const AUJOURDHUI = '2026-11-17'
const MAINTENANT = '2026-11-17T08:00:00.000Z'
const entrees = (extra: Partial<Parameters<typeof controlesDuJour>[0]> = {}): Parameters<typeof controlesDuJour>[0] => ({
  profil: { ...PROFIL_VIDE, anneesPratique: 4, experiencePoutre: 'occasionnelle', tractionsStrictes: 12, tient15sSur25mm: true, majeur: true, grimpeEnTete: false },
  exercicesPerso: [], douleurs: [], formes: [], objectifs: [], aujourdhui: AUJOURDHUI, maintenant: MAINTENANT, ...extra,
})
const forme = (extra: Partial<FormeDuJour> = {}): FormeDuJour => ({
  id: AUJOURDHUI, versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: AUJOURDHUI,
  sommeil: 4, fatigue: 4, courbatures: 4, douleur: 4, peau: 4, ...extra,
})
const douleur = (date: string, zone: DouleurDeclaree['zone']): DouleurDeclaree => ({
  id: 'd-' + zone, versionFormat: 1, creeLe: 'x', modifieLe: 'x', date, zone, niveau: 'reduction', signes: [],
})
const duJour = (seance: SeancePlanifiee = EXEMPLE_SEANCE_PLANIFIEE) => ({ seance, cycle: EXEMPLE_CYCLE })
const codes = (r: ReturnType<typeof controlesDuJour>) => r.map((c) => c.avertissement.code)

describe('controlesDuJour', () => {
  it('J-01 : deux voyants au rouge et séance dure, en information', () => {
    const r = controlesDuJour(entrees({ formes: [forme({ sommeil: 2, fatigue: 2 })] }), [], duJour())
    const j01 = r.find((c) => c.avertissement.code === 'J-01')
    expect(j01?.forme).toBe('information')
    expect(j01?.avertissement.message).toBe('Deux voyants sont au rouge ce matin. Fais plutôt la version légère, ou une séance technique.')
  })

  it('pas de J-01 pour une séance légère', () => {
    const legere: SeancePlanifiee = { ...EXEMPLE_SEANCE_PLANIFIEE, solo: { ...EXEMPLE_SEANCE_PLANIFIEE.solo, durete: 'legere' }, groupe: null }
    const r = controlesDuJour(entrees({ formes: [forme({ sommeil: 2, fatigue: 2 })] }), [], duJour(legere))
    expect(codes(r)).not.toContain('J-01')
  })

  it('J-03 : douleur signalée ce matin, séance dure', () => {
    const r = controlesDuJour(entrees({ formes: [forme({ douleur: 1 })] }), [], duJour())
    expect(codes(r)).toContain('J-03')
  })

  it('J-05 sans séance du jour : signal d’arrêt après 14 jours, rien à 13 jours', () => {
    const r = controlesDuJour(entrees({ douleurs: [douleur('2026-11-03', 'coude')] }), [])
    expect(r).toHaveLength(1)
    expect(r[0].forme).toBe('arret')
    expect(r[0].avertissement.message).toBe("Ta douleur (coude) dure depuis 14 jours. Consulte un médecin ou un kiné qui connaît l’escalade.")
    expect(controlesDuJour(entrees({ douleurs: [douleur('2026-11-04', 'coude')] }), [])).toEqual([])
  })

  it('ordre : arrêt (S-04, S-06), puis avertissement (J-04), puis information (J-01)', () => {
    const protocole = protocoleParId('puissance-bloc-limite')!
    const seance: SeancePlanifiee = {
      ...EXEMPLE_SEANCE_PLANIFIEE, groupe: null,
      solo: { nom: 'Bloc limite', durete: 'dure', etapes: [etapeDepuisProtocole(protocole, 'e1')] },
    }
    const realisee: SeanceRealisee = {
      id: 'r1', versionFormat: 1, creeLe: '2026-11-16T20:00:00.000Z', modifieLe: 'x', date: '2026-11-16', mode: 'solo', nom: 'Hier',
      durete: 'dure', dureeMin: 60, effortPercu: 8, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [],
      marqueurs: ['maximale'],
    } as SeanceRealisee
    const e = entrees({
      // Douleur déclarée au coude, du jour (décision G2) : S-06 s’ajoute à S-04.
      douleurs: [douleur(AUJOURDHUI, 'coude')],
      formes: [forme({ sommeil: 2, fatigue: 2 })],
    })
    const r = controlesDuJour(e, [realisee], duJour(seance))
    const attendu = codes(r).filter((c) => ['S-04', 'S-06', 'J-04', 'J-01'].includes(c))
    expect(attendu).toEqual(['S-04', 'S-06', 'J-04', 'J-01'])
    expect(r.find((c) => c.avertissement.code === 'S-04')?.forme).toBe('arret')
    expect(r.find((c) => c.avertissement.code === 'S-06')?.forme).toBe('arret')
    expect(r.find((c) => c.avertissement.code === 'J-04')?.forme).toBe('avertissement')
  })
})

describe('controlesDuJour : objectif de groupe et douleur (audit phase 4, M-2)', () => {
  // La contre-épreuve de l’audit : séance de groupe écrite à la main, sans mini-bloc, avec « 3 blocs à ta limite ».
  const seanceDeLaudit = (): SeancePlanifiee => {
    const tiree = seanceDepuisType(seanceTypeParId('ST-DOI-01')!, undefined, {
      id: 's-main', cycleId: EXEMPLE_CYCLE.id, phaseId: EXEMPLE_CYCLE.id, semaine: 1, date: AUJOURDHUI, maintenant: '2026-11-16T08:00:00.000Z',
    })
    return { ...tiree, solo: { nom: 'Technique', durete: 'legere', etapes: [] }, groupe: { ...tiree.groupe!, miniBloc: undefined } }
  }
  const OBJECTIF = "bjectif de groupe « 3 blocs à ta limite, 4 essais max chacun »"

  it('douleur au coude déclarée 3 jours avant : deux contrôles « arret » qui nomment l\'objectif', () => {
    const r = controlesDuJour(entrees({ douleurs: [douleur('2026-11-14', 'coude')] }), [], duJour(seanceDeLaudit()))
    const arrets = r.filter((c) => c.forme === 'arret')
    expect(arrets.map((c) => c.avertissement.code)).toEqual(['S-04', 'S-06'])
    for (const c of arrets) expect(c.avertissement.message).toContain(OBJECTIF)
  })

  it('douleur au dos : un seul contrôle, S-06', () => {
    const r = controlesDuJour(entrees({ douleurs: [douleur('2026-11-14', 'dos')] }), [], duJour(seanceDeLaudit()))
    const arrets = r.filter((c) => c.forme === 'arret')
    expect(arrets.map((c) => c.avertissement.code)).toEqual(['S-06'])
    expect(arrets[0].avertissement.message).toContain(OBJECTIF)
  })
})

describe('avantDeCommencer (audit phase 4 bis, I-3)', () => {
  const legere: SeancePlanifiee = { ...EXEMPLE_SEANCE_PLANIFIEE, solo: { ...EXEMPLE_SEANCE_PLANIFIEE.solo, durete: 'legere' }, groupe: null }
  const maximale = (): SeancePlanifiee => ({
    ...EXEMPLE_SEANCE_PLANIFIEE, groupe: null, date: '2026-11-18',
    solo: { nom: 'Bloc limite', durete: 'dure', etapes: [etapeDepuisProtocole(protocoleParId('puissance-bloc-limite')!, 'e1')] },
  })

  it('douleur aux doigts déclarée il y a 20 jours : le signal et J-05 en arrêt', () => {
    const r = avantDeCommencer(entrees({ douleurs: [douleur('2026-10-28', 'doigts')] }), [], legere, EXEMPLE_CYCLE)
    expect(r.signal?.titre).toBe('Douleur déclarée : doigts.')
    expect(r.controles.find((c) => c.avertissement.code === 'J-05')?.forme).toBe('arret')
    expect(rienAVoir(r)).toBe(false)
  })

  it('ni douleur, ni forme, ni séance faite, séance légère : rien à voir', () => {
    expect(rienAVoir(avantDeCommencer(entrees(), [], legere, EXEMPLE_CYCLE))).toBe(true)
  })

  it('séance prévue demain, vérifiée comme faite aujourd’hui : S-06 sort à 14 jours (15 avec sa date prévue)', () => {
    const e = entrees({ douleurs: [douleur('2026-11-03', 'doigts')] })
    expect(codes(controlesDuJour(e, [], duJour(maximale())))).not.toContain('S-06')
    expect(avantDeCommencer(e, [], maximale(), EXEMPLE_CYCLE).controles.map((c) => c.avertissement.code)).toContain('S-06')
  })

  it('le même S-04 dans la version solo et dans la version groupe : une seule fois', () => {
    const protocole = protocoleParId('puissance-bloc-limite')!
    const seance: SeancePlanifiee = {
      ...EXEMPLE_SEANCE_PLANIFIEE,
      solo: { nom: 'Bloc limite', durete: 'dure', etapes: [etapeDepuisProtocole(protocole, 'e1')] },
      groupe: { ...EXEMPLE_SEANCE_PLANIFIEE.groupe!, miniBloc: { moment: 'avant', etapes: [etapeDepuisProtocole(protocole, 'e2')] } },
    }
    const realisee = {
      id: 'r1', versionFormat: 1, creeLe: '2026-11-16T20:00:00.000Z', modifieLe: 'x', date: '2026-11-16', mode: 'solo', nom: 'Hier',
      durete: 'dure', dureeMin: 60, effortPercu: 8, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], marqueurs: ['maximale'],
    } as SeanceRealisee
    const r = avantDeCommencer(entrees({ douleurs: [douleur(AUJOURDHUI, 'coude')] }), [realisee], seance, EXEMPLE_CYCLE)
    const messages = r.controles.map((c) => `${c.avertissement.code}|${c.avertissement.message}`)
    expect(new Set(messages).size).toBe(messages.length)
    expect(codes(r.controles)).toContain('S-04')
  })

  it('J-01 et S-04 : l’arrêt d’abord, l’information ensuite', () => {
    const realisee = {
      id: 'r1', versionFormat: 1, creeLe: '2026-11-16T20:00:00.000Z', modifieLe: 'x', date: '2026-11-16', mode: 'solo', nom: 'Hier',
      durete: 'dure', dureeMin: 60, effortPercu: 8, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], marqueurs: ['maximale'],
    } as SeanceRealisee
    const r = avantDeCommencer(entrees({ douleurs: [douleur(AUJOURDHUI, 'coude')], formes: [forme({ sommeil: 2, fatigue: 2 })] }), [realisee], maximale(), EXEMPLE_CYCLE)
    const ordre = codes(r.controles)
    expect(ordre.indexOf('S-04')).toBeGreaterThanOrEqual(0)
    expect(ordre.indexOf('J-01')).toBeGreaterThan(ordre.indexOf('S-04'))
  })
})
