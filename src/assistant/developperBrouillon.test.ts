import { describe, expect, it } from 'vitest'
import { fichesDeLaBibliotheque } from '../regles/adaptateur.ts'
import { NOTE_SEMAINE_ALLEGEE } from '../regles/allegement.ts'
import { contexteDeReference } from '../regles/exemples.ts'
import { verifierPlan } from '../regles/index.ts'
import type { PlanVerif } from '../regles/types.ts'
import type { BrouillonAjustement, BrouillonCycle } from './format.ts'
import {
  appliquerAjustement, developperBloc, developperCycle, developperSemaine, seancePlanifieeDuBrouillon,
} from './developperBrouillon.ts'

const fiches = fichesDeLaBibliotheque()
const semainesBloc = [{ type: 'charge' }, { type: 'charge' }, { type: 'charge' }, { type: 'decharge', reductionPct: 50 }] as const

// Exemple 1 de D.9 (assistant-ia.md).
const exemple1: BrouillonCycle = {
  debut: '2026-11-23', seancesParSemaine: 3, mode: 'accent_tournant',
  blocs: [
    {
      ordre: 1, accent: 'doigts', objectifsPersoIds: [], semaines: [...semainesBloc],
      semaineType: [
        { jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' },
      ],
    },
    {
      ordre: 2, accent: 'puissance', objectifsPersoIds: [], semaines: [...semainesBloc],
      semaineType: [
        { jour: 'mardi', seanceTypeId: 'ST-PUI-02', variante: 'poutre_entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' },
        { jour: 'samedi', seanceTypeId: 'ST-END-02' },
      ],
    },
    {
      ordre: 3, accent: 'resistance', objectifsPersoIds: [], semaines: [...semainesBloc],
      semaineType: [
        { jour: 'mardi', seanceTypeId: 'ST-DOI-02', variante: 'entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-RES-01' },
        { jour: 'samedi', seanceTypeId: 'ST-RES-03' },
      ],
    },
  ],
}

const ajust = (operations: BrouillonAjustement['operations']): BrouillonAjustement => ({ operations })
const doi02 = (plan: PlanVerif, date: string) => plan.seances.find((s) => s.date === date)!

describe('developperCycle : exemple 1 de D.9', () => {
  const plan = developperCycle(exemple1, fiches)

  it('donne 12 semaines et 36 séances d’origine assistant', () => {
    expect(plan.origine).toBe('assistant')
    expect(plan.nbSemaines).toBe(12)
    expect(plan.semaines).toHaveLength(12)
    expect(plan.seances).toHaveLength(36)
  })

  it('les semaines 4, 8 et 12 sont de type decharge', () => {
    const decharges = plan.semaines.map((w, i) => [i + 1, w.type] as const).filter(([, t]) => t === 'decharge').map(([n]) => n)
    expect(decharges).toEqual([4, 8, 12])
    expect(plan.semaines[3].reductionPct).toBe(50)
    expect(plan.semaines[4]).toMatchObject({ mesocycleOrdre: 2, numero: 1, lundi: '2026-12-21' })
  })

  it('première séance le mardi 2026-11-24, dernière le samedi 2027-02-13', () => {
    expect(plan.seances[0].date).toBe('2026-11-24')
    expect(plan.seances[0].id).toBe('2026-11-23-b1-s1-mardi')
    expect(plan.seances[35].date).toBe('2027-02-13')
  })

  it('semaine 4, ST-DOI-02 : bloc limite à 20 min (40 × 0,5)', () => {
    const s = doi02(plan, '2026-12-15')
    expect(s.solo.etapes.find((e) => e.ficheId === 'puissance-bloc-limite')!.reglages!.dureeMin).toBe(20)
    // en semaine 3, il durait 40 min
    expect(doi02(plan, '2026-12-08').solo.etapes.find((e) => e.ficheId === 'puissance-bloc-limite')!.reglages!.dureeMin).toBe(40)
  })

  it('semaine 4 : OG-01 garde ses marqueurs, blocs 3 → 2, et la note « niveau flash » est posée', () => {
    const charge = doi02(plan, '2026-12-08').groupe!.objectifs![0]
    const allegee = doi02(plan, '2026-12-15').groupe!.objectifs![0]
    expect(charge.blocs).toBe(3)
    expect(allegee.blocs).toBe(2)
    expect(allegee.marqueurs).toEqual(charge.marqueurs)
    expect(allegee.marqueurs).toContain('bloc_limite')
    // la note « niveau flash » est testée plus bas, sur la séance planifiée intermédiaire (la vue du moteur n’a pas de champ note)
  })

  it('semaine 4 : autant de séances maximales qu’en semaine 3', () => {
    const maximales = (debut: string, fin: string) =>
      plan.seances.filter((s) => s.date >= debut && s.date <= fin && s.solo.etapes.some((e) => fiches[e.ficheId]?.marqueurs?.includes('maximale'))).length
    const s3 = maximales('2026-12-07', '2026-12-13')
    expect(s3).toBe(2)
    expect(maximales('2026-12-14', '2026-12-20')).toBe(s3)
  })

  it('est accepté par le moteur (pas d’avertissement fort)', () => {
    const avertissements = verifierPlan(plan, contexteDeReference({ aujourdhui: '2026-11-23' }))
    expect(avertissements.filter((a) => a.niveau === 'fort')).toEqual([])
  })

  it('ne modifie pas son entrée', () => {
    const avant = structuredClone(exemple1)
    developperCycle(exemple1, fiches)
    expect(exemple1).toEqual(avant)
  })
})

describe('séance planifiée intermédiaire', () => {
  it('la note « niveau flash » est sur le bloc limite en semaine allégée', async () => {
    const { allegerSeance } = await import('../regles/allegement.ts')
    const s = seancePlanifieeDuBrouillon({ jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, { id: 'x', date: '2026-12-15', semaine: 4 }, fiches)
    const a = allegerSeance(s, 50, 'allegee', fiches)
    expect(a.solo.etapes.find((e) => e.origine?.refId === 'puissance-bloc-limite')!.note).toBe(NOTE_SEMAINE_ALLEGEE)
  })
})

describe('séances composées et résumées', () => {
  const resumee = (niveau: 'simple' | 'grandes_lignes') => ({
    jour: 'jeudi' as const, nom: 'Bloc libre', qualite: 'puissance' as const, durete: 'dure' as const, effortPrevu: 8, niveau,
    recommandation: 'Bloc à ta limite : 4 essais max par bloc.',
    parties: niveau === 'simple'
      ? [{ titre: 'Bloc limite', dureeMin: 40, ficheId: 'puissance-bloc-limite' }]
      : [{ titre: 'Échauffement', dureeMin: 20 }, { titre: 'Bloc limite', dureeMin: 40, ficheId: 'puissance-bloc-limite' }],
    groupe: null,
  })

  it('séance résumée : étape par partie avec fiche, durée = somme des parties', () => {
    const plan = developperSemaine({ lundi: '2026-11-23', type: 'charge', seances: [resumee('grandes_lignes')] }, fiches)
    const v = plan.seances[0].solo
    expect(v).toMatchObject({ etapesDetaillees: false, dureeMin: 60, niveau: 'grandes_lignes' })
    expect(v.etapes.map((e) => e.ficheId)).toEqual(['puissance-bloc-limite'])
  })

  it('séance résumée en semaine allégée : chaque partie × (1 − réduction)', () => {
    const plan = developperSemaine({ lundi: '2026-11-23', type: 'decharge', reductionPct: 50, seances: [resumee('grandes_lignes')] }, fiches)
    expect(plan.seances[0].solo.dureeMin).toBe(30)
    expect(plan.seances[0].solo.etapes[0].reglages!.dureeMin).toBe(20)
    expect(plan.semaines[0]).toMatchObject({ type: 'decharge', reductionPct: 50 })
  })

  it('niveau simple gardé', () => {
    const plan = developperSemaine({ lundi: '2026-11-23', type: 'charge', seances: [resumee('simple')] }, fiches)
    expect(plan.seances[0].solo.niveau).toBe('simple')
  })

  it('séance composée avec groupe et module d’objectif : le module est suspendu en semaine allégée', () => {
    const composee = {
      jour: 'samedi' as const, nom: 'Libre', qualite: 'doigts' as const, durete: 'dure' as const, effortPrevu: 7,
      solo: { etapes: [
        { ficheId: 'echauffement-general' }, { ficheId: 'doigts-abrahangs', moduleObjectifId: 'OS-01' },
        { ficheId: 'antagonistes-legers', moduleObjectifId: 'OS-03' }, { ficheId: 'puissance-bloc-limite' },
      ] },
      groupe: { objectifs: [{ objectifId: 'OG-01' }] },
    }
    const charge = developperSemaine({ lundi: '2026-11-23', type: 'charge', seances: [composee] }, fiches).seances[0]
    expect(charge.solo.etapes.map((e) => e.moduleObjectifId)).toEqual([undefined, 'OS-01', 'OS-03', undefined])
    const allegee = developperSemaine({ lundi: '2026-11-23', type: 'affutage', reductionPct: 50, seances: [composee] }, fiches).seances[0]
    expect(allegee.solo.etapes.map((e) => e.ficheId)).toEqual(['echauffement-general', 'antagonistes-legers', 'puissance-bloc-limite'])
    expect(allegee.groupe!.objectifs![0].blocs).toBe(2)
  })
})

describe('developperBloc', () => {
  it('le bloc d’ordre 2 commence 4 semaines après le début', () => {
    const plan = developperBloc(exemple1.blocs[1], '2026-11-23', 3, fiches)
    expect(plan.nbSemaines).toBe(4)
    expect(plan.seances[0].date).toBe('2026-12-22')
    expect(plan.semaines[3].type).toBe('decharge')
  })
})

describe('appliquerAjustement', () => {
  const base = developperCycle(exemple1, fiches)
  // s-1126 : la séance du jeudi 26 novembre (ST-TRA-02).
  const plan = structuredClone(base)
  plan.seances.find((s) => s.date === '2026-11-26')!.id = 's-1126'
  const fige = structuredClone(plan)

  it('exemple 2 : s-1126 prend le déroulé de ST-END-01 et garde sa date', () => {
    const apres = appliquerAjustement(plan, ajust([
      { op: 'remplacer_seance', seanceId: 's-1126', par: { jour: 'lundi', seanceTypeId: 'ST-END-01' }, raison: 'douleur' },
    ]), fiches)
    const s = apres.seances.find((x) => x.id === 's-1126')!
    const attendu = seancePlanifieeDuBrouillon({ jour: 'jeudi', seanceTypeId: 'ST-END-01' }, { id: 'x', date: '2026-11-26', semaine: 1 }, fiches)
    expect(s.date).toBe('2026-11-26')
    expect(s.solo.etapes.map((e) => e.ficheId)).toEqual(attendu.solo.etapes.map((e) => e.origine!.refId))
    expect(plan).toEqual(fige) // entrée intacte
  })

  it('deplacer_seance : nouvelle date, mêmes étapes', () => {
    const avant = plan.seances.find((s) => s.id === 's-1126')!
    const apres = appliquerAjustement(plan, ajust([
      { op: 'deplacer_seance', seanceId: 's-1126', nouvelleDate: '2026-11-27', raison: 'repos' },
    ]), fiches)
    const s = apres.seances.find((x) => x.id === 's-1126')!
    expect(s.date).toBe('2026-11-27')
    expect(s.solo.etapes).toEqual(avant.solo.etapes)
    expect(plan).toEqual(fige)
  })

  it('alleger_seance allège une seule séance', () => {
    const cible = plan.seances.find((s) => s.date === '2026-11-24')!
    const apres = appliquerAjustement(plan, ajust([
      { op: 'alleger_seance', seanceId: cible.id, reductionPct: 50, raison: 'fatigue' },
    ]), fiches)
    const s = apres.seances.find((x) => x.id === cible.id)!
    expect(s.solo.etapes.find((e) => e.ficheId === 'puissance-bloc-limite')!.reglages!.dureeMin).toBe(20)
    expect(s.groupe!.objectifs![0].blocs).toBe(2)
    expect(apres.seances.filter((x) => x.id !== cible.id)).toEqual(plan.seances.filter((x) => x.id !== cible.id))
  })

  it('opérations sur les étapes, dans l’ordre', () => {
    const id = 's-1126'
    const apres = appliquerAjustement(plan, ajust([
      { op: 'retirer_etape', seanceId: id, version: 'solo', index: 0, raison: 'a' },
      { op: 'ajouter_etape', seanceId: id, version: 'solo', index: 0, etape: { ficheId: 'echauffement-general' }, raison: 'b' },
      { op: 'remplacer_etape', seanceId: id, version: 'solo', index: 1, par: { ficheId: 'antagonistes-legers' }, raison: 'c' },
    ]), fiches)
    const avant = plan.seances.find((s) => s.id === id)!.solo.etapes
    const etapes = apres.seances.find((s) => s.id === id)!.solo.etapes
    expect(etapes[0].ficheId).toBe('echauffement-general')
    expect(etapes[1].ficheId).toBe('antagonistes-legers')
    expect(etapes).toHaveLength(avant.length)
  })

  it('changer_semaine en decharge allège ses séances', () => {
    const apres = appliquerAjustement(plan, ajust([
      { op: 'changer_semaine', lundi: '2026-11-30', type: 'decharge', reductionPct: 50, raison: 'fatigue' },
    ]), fiches)
    expect(apres.semaines[1]).toMatchObject({ type: 'decharge', reductionPct: 50 })
    expect(doi02(apres, '2026-12-01').solo.etapes.find((e) => e.ficheId === 'puissance-bloc-limite')!.reglages!.dureeMin).toBe(20)
  })

  it('une séance introuvable lève une erreur', () => {
    expect(() => appliquerAjustement(plan, ajust([{ op: 'deplacer_seance', seanceId: 'zzz', nouvelleDate: '2026-11-27', raison: 'x' }]), fiches)).toThrow()
  })
})
