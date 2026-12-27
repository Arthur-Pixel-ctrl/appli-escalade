import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { base, exporterDonnees } from './base.ts'
import { lancementLibre, type Lancement } from '../ecrans/lancement.ts'
import { demarrerSeanceGroupe, noterBloc } from '../moteur/seanceGroupe.ts'
import { demarrerChrono, mettreEnPauseChrono, ouvrirSeanceEnBref } from '../moteur/seanceEnBref.ts'
import { demarrerSeanceSolo } from '../moteur/seanceSolo.ts'
import { ecrireAppareil, TABLES_SYNCHRONISEES } from './stockage.ts'
import {
  aReprendre, dateDeLaSeance, decalerApresInterruption, dureeArreteeAuDernierGeste, effacerSeanceEnCours, garderSeanceEnCours,
  lireSeanceEnCours, resumeSeanceEnCours, type SeanceEnCours,
} from './seanceEnCours.ts'
import { EXEMPLE_SEANCE_PLANIFIEE } from './exemplesV2.ts'

beforeEach(async () => { for (const t of base.tables) await t.clear() })

// Heures locales : les tests ne dépendent pas du fuseau de la machine.
const h = (jour: number, heure: number, minute = 0) => new Date(2026, 11, jour, heure, minute).getTime()
const MIN = 60_000

const lancementSolo: Extract<Lancement, { mode: 'solo' }> = {
  mode: 'solo', durete: 'legere',
  seance: {
    nom: 'Séance libre',
    etapes: [
      { id: 'echauffement', dureeMin: 20, forme: 'liste', titre: 'Échauffement', resume: '20 min', consigne: '', elements: [] },
      { id: 'essais', dureeMin: 40, forme: 'essais', titre: 'Essais', resume: '40 min', consigne: '', reposS: 180 },
    ],
  },
}
const lancementSeul = lancementLibre('solo') as Extract<Lancement, { mode: 'libre' }>
const lancementGroupe = lancementLibre('groupe') as Extract<ReturnType<typeof lancementLibre>, { mode: 'groupe' }>

const commun = (commenceeLeMs: number, dernierGesteLeMs: number) =>
  ({ versionFormat: 1 as const, commenceeLeMs, dernierGesteLeMs, douleurSignalee: false })

const solo = (commence: number, geste: number): SeanceEnCours => ({
  ...commun(commence, geste), vue: 'seance_solo', lancement: lancementSolo, etat: demarrerSeanceSolo(lancementSolo.seance, commence),
})
const groupe = (commence: number, geste: number): SeanceEnCours => ({
  ...commun(commence, geste), vue: 'seance_groupe', lancement: lancementGroupe, etat: demarrerSeanceGroupe(commence),
})
const enBref = (commence: number, geste: number, etat = ouvrirSeanceEnBref([{ titre: 'A' }, { titre: 'B' }], commence)): SeanceEnCours => ({
  ...commun(commence, geste), vue: 'seance_en_bref',
  lancement: { mode: 'en_bref', seance: EXEMPLE_SEANCE_PLANIFIEE, niveau: 'grandes_lignes', durete: 'legere', lien: { seancePlanifieeId: 's', qualite: 'technique', marqueurs: [] } },
  etat,
})

describe('aReprendre', () => {
  it('moins de 3 h : on rouvre ; 3 h pile ou plus : on propose', () => {
    const s = solo(h(7, 9), h(7, 10))
    expect(aReprendre(s, h(7, 10) + 3 * 60 * MIN - 1)).toBe('rouvrir')
    expect(aReprendre(s, h(7, 10) + 3 * 60 * MIN)).toBe('proposer')
  })
  it('séance de la veille à 23 h 50, reprise à 0 h 10 : on propose', () => {
    const s = solo(h(6, 23, 40), h(6, 23, 50))
    expect(aReprendre(s, h(7, 0, 10))).toBe('proposer')
  })
})

describe('decalerApresInterruption', () => {
  it('10 min fermée : rien n’est retiré', () => {
    const s = solo(h(7, 9), h(7, 10))
    expect(decalerApresInterruption(s, h(7, 10, 10))).toEqual(s)
  })
  it('2 h fermée : 1 h 45 retirée du début', () => {
    const s = solo(h(7, 9), h(7, 10))
    const r = decalerApresInterruption(s, h(7, 12))
    expect(r.vue === 'seance_solo' && r.etat.debutMs).toBe(h(7, 9) + 105 * MIN)
  })
  it('séance en groupe : le début avance aussi', () => {
    const r = decalerApresInterruption(groupe(h(7, 9), h(7, 10)), h(7, 12))
    expect(r.vue === 'seance_groupe' && r.etat.debutMs).toBe(h(7, 9) + 105 * MIN)
  })
  it('chrono libre en marche : le départ avance', () => {
    const etat = demarrerChrono(ouvrirSeanceEnBref([{ titre: 'A' }], h(7, 9)), h(7, 9, 5))
    const r = decalerApresInterruption(enBref(h(7, 9), h(7, 10), etat), h(7, 12))
    expect(r.vue === 'seance_en_bref' && r.etat.horloge.departMs).toBe(h(7, 9, 5) + 105 * MIN)
  })
  it('chrono libre en pause : rien à décaler', () => {
    const etat = mettreEnPauseChrono(demarrerChrono(ouvrirSeanceEnBref([{ titre: 'A' }], h(7, 9)), h(7, 9, 5)), h(7, 9, 20))
    const r = decalerApresInterruption(enBref(h(7, 9), h(7, 10), etat), h(7, 12))
    expect(r.vue === 'seance_en_bref' && r.etat.horloge).toEqual(etat.horloge)
  })
})

describe('durée, date et résumé', () => {
  it('la durée s’arrête au dernier geste', () => {
    expect(dureeArreteeAuDernierGeste(solo(h(7, 9), h(7, 9, 40)))).toBe(40)
    expect(dureeArreteeAuDernierGeste(groupe(h(7, 9), h(7, 10)))).toBe(60)
  })
  it('la date est le jour local du début', () => {
    expect(dateDeLaSeance(solo(h(6, 23, 40), h(7, 0, 10)))).toBe('2026-12-06')
  })
  it('le résumé dit le nom, le moment et l’avancement', () => {
    const s = solo(h(7, 9, 5), h(7, 9, 30))
    expect(resumeSeanceEnCours(s, h(7, 14))).toEqual({ nom: 'Séance libre', quand: 'aujourd’hui à 9 h 05', avancement: '0 étape faite sur 2' })
    expect(resumeSeanceEnCours(s, h(8, 14)).quand).toBe('hier à 9 h 05')
    expect(resumeSeanceEnCours(s, h(10, 14)).quand).toMatch(/^lundi 7 déc\.? à 9 h 05$/)
    expect(resumeSeanceEnCours(groupe(h(7, 9), h(7, 10)), h(7, 14)).avancement).toBe('0 bloc noté')
  })
})

describe('garder, relire, effacer', () => {
  it('aller-retour', async () => {
    const s = solo(h(7, 9), h(7, 10))
    await garderSeanceEnCours(s)
    expect(await lireSeanceEnCours()).toEqual(s)
    await effacerSeanceEnCours()
    expect(await lireSeanceEnCours()).toBeUndefined()
  })
  it('séance libre seul : les blocs et l’échauffement reviennent, une forme abîmée est refusée', async () => {
    const etat = { ...noterBloc(demarrerSeanceGroupe(h(7, 9)), 'Bleu', 2, false), echauffement: 'faite' as const }
    const s: SeanceEnCours = { ...commun(h(7, 9), h(7, 10)), vue: 'seance_libre', lancement: lancementSeul, etat }
    await garderSeanceEnCours(s)
    expect(await lireSeanceEnCours()).toEqual(s)
    expect(resumeSeanceEnCours(s, h(7, 14))).toMatchObject({ nom: 'Séance libre', avancement: '1 bloc noté' })
    expect(dureeArreteeAuDernierGeste(s)).toBe(60)
    const r = decalerApresInterruption(s, h(7, 12))
    expect(r.vue === 'seance_libre' && r.etat.debutMs).toBe(h(7, 9) + 105 * MIN)
    await ecrireAppareil('seanceEnCours', { ...s, etat: { ...etat, echauffement: 'autre' } })
    expect(await lireSeanceEnCours()).toBe('illisible')
  })
  it('un document illisible est effacé et signalé (cinq formes)', async () => {
    const bon = solo(h(7, 9), h(7, 10))
    const formes: unknown[] = [
      'n’importe quoi',
      { ...bon, versionFormat: 2 },
      { ...bon, dernierGesteLeMs: undefined },
      { ...bon, vue: 'inconnue' },
      { ...bon, etat: { debutMs: 1, statuts: ['a_faire'] } }, // pas le bon nombre d'étapes
    ]
    for (const forme of formes) {
      await ecrireAppareil('seanceEnCours', forme)
      expect(await lireSeanceEnCours()).toBe('illisible')
      expect(await lireSeanceEnCours()).toBeUndefined() // effacé
    }
  })
  it('n’est ni exportée ni synchronisée', async () => {
    await garderSeanceEnCours(solo(h(7, 9), h(7, 10)))
    expect(await exporterDonnees()).not.toContain('seanceEnCours')
    expect(TABLES_SYNCHRONISEES).not.toContain('seanceEnCours' as never)
  })
})
