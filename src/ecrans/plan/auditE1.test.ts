import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../../donnees/exemplesV2.ts'
import type { Cycle, SeanceRealisee } from '../../donnees/modele.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { etatAccueil } from '../accueil.outils.ts'
import { conseilsDuJour, lignesASavoir, sourceAffichee, type EntreeAvertissement } from './avertissementsPlan.ts'
import { cycleAMontrer, dateCourte, en1er } from './Plan.outils.ts'
import { intervalleDeLaSemaine, libelleDuJour } from './semaine.outils.ts'

const entree = (code: string, message: string, forme: EntreeAvertissement['forme'] = 'avertissement'): EntreeAvertissement => ({
  avertissement: { code, niveau: 'fort', portee: 'seance', message, source: 'Synthèse' },
  cle: `${code}|${message}`, forme, garde: false, semaine: null, phaseOrdre: null,
})

describe('« À savoir »', () => {
  it('signaux d’arrêt d’abord, sans doublon, les phrases identiques réunies', () => {
    const lignes = lignesASavoir([
      entree('S-07', '« A » se fait avec un partenaire. Prévois-le.'),
      entree('S-07', '« B » se fait avec un partenaire. Prévois-le.'),
      entree('S-07', '« A » se fait avec un partenaire. Prévois-le.'),
      entree('J-05', 'Consulte.', 'arret'),
      entree('J-05', 'Consulte.', 'arret'),
    ])
    expect(lignes.map((l) => l.entree.avertissement.code)).toEqual(['J-05', 'S-07'])
    expect(lignes[1].aussi).toEqual(['B'])
  })

  it('les sources internes ne se montrent pas, les auteurs oui', () => {
    expect(sourceAffichee('Modèle de données, Synthèse (réduction ciblée)')).toBeNull()
    expect(sourceAffichee('Synthèse de l’entraînement')).toBeNull()
    expect(sourceAffichee('Audit de la bibliothèque (B-1, B-3), Synthèse (López, Hörst, BMC, Lattice)')).toBe('López, Hörst, BMC, Lattice')
    expect(sourceAffichee('Walsh et al.')).toBe('Walsh et al.')
  })
})

describe('le 1er du mois', () => {
  it('s’écrit « 1er »', () => {
    expect(en1er('jeudi 1 janvier')).toBe('jeudi 1er janvier')
    expect(en1er('11 janvier')).toBe('11 janvier')
    expect(libelleDuJour('2027-01-01')).toBe('vendredi 1er')
    expect(libelleDuJour('2027-01-11')).toBe('lundi 11')
    expect(dateCourte('2027-01-01')).toBe('1er janv.')
    expect(intervalleDeLaSemaine('2027-02-01')).toBe('1er au 7 févr.')
  })
})

describe('cycle fini et suite validée', () => {
  const fini: Cycle = { ...EXEMPLE_CYCLE, id: 'fini', debut: '2026-09-21', etat: 'valide', modifieLe: '2026-12-20' }
  const suite: Cycle = { ...EXEMPLE_CYCLE, id: 'suite', debut: '2027-01-04', etat: 'valide', modifieLe: '2026-12-01' }

  it('le cycle validé à venir passe devant le cycle fini', () => {
    expect(cycleAMontrer([fini, suite], '2026-12-26')?.id).toBe('suite')
    const etat = etatAccueil({ cycles: [fini, suite], plan: null, realisees: [], aujourdhui: '2026-12-26', synchroEnCours: false })
    expect(etat.type).toBe('a_venir')
  })
  it('sans suite validée, le cycle reste « fini »', () => {
    expect(cycleAMontrer([fini, { ...suite, etat: 'brouillon' }], '2026-12-26')?.id).toBe('fini')
  })
})

describe('conseils du jour', () => {
  it('deux voyants au rouge et une séance dure : J-01', () => {
    const seance = { ...EXEMPLE_SEANCE_PLANIFIEE, date: '2026-11-17', solo: { ...EXEMPLE_SEANCE_PLANIFIEE.solo, durete: 'dure' as const } }
    const conseils = conseilsDuJour({
      cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances: [seance], objectifs: [], profil: PROFIL_VIDE, exercicesPerso: [], douleurs: [],
      formes: [{ id: 'f', versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', sommeil: 1, fatigue: 1, courbatures: 1, peau: 3, douleur: 3 }],
      realisees: [], aujourdhui: '2026-11-17', maintenant: '2026-11-17T08:00:00.000Z',
    }, seance)
    expect(conseils.map((c) => c.avertissement.code)).toContain('J-01')
  })
})

describe('séance sautée et séance libre le même jour', () => {
  it('la fiche du jour montre la séance libre', () => {
    const seance = { ...EXEMPLE_SEANCE_PLANIFIEE, date: '2026-11-17', sauteeLe: '2026-11-17T07:00:00.000Z' }
    const libre = { id: 'r', date: '2026-11-17', mode: 'solo', nom: 'Bloc' } as SeanceRealisee
    const etat = etatAccueil({
      cycles: [EXEMPLE_CYCLE], plan: { cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances: [seance] }, realisees: [libre],
      aujourdhui: '2026-11-17', synchroEnCours: false,
    })
    expect(etat.type).toBe('libre')
  })
})
