import { describe, expect, it } from 'vitest'
import { contexteDeReference } from '../regles/exemples.ts'
import { verifierPlan } from '../regles/index.ts'
import type { Avertissement } from '../regles/types.ts'
import { CONSIGNE_FORMAT_COPIER_COLLER, messageDeCorrection } from './copierColler.ts'
import { developperCycle } from './developperBrouillon.ts'
import type { BrouillonCycle, ReponseAssistant } from './format.ts'
import {
  MESSAGE_ECHEC, choisirMeilleure, traiterReponse, type Traitement, type TraitementAffichable,
} from './traiterReponse.ts'
import type { IdsAutorises } from './validerReponse.ts'

const ctx = contexteDeReference()
const semaines = [{ type: 'charge' }, { type: 'charge' }, { type: 'charge' }, { type: 'decharge', reductionPct: 50 }]
const phase = (ordre: number, accent: string, seances: object[]) => ({ ordre, accent, objectifsPersoIds: [], semaines, semaineType: seances })

// Exemple 1 de D.9 (assistant-ia.md).
const brouillon1 = (): BrouillonCycle => ({
  debut: '2026-11-23', seancesParSemaine: 3, mode: 'accent_tournant',
  blocs: [
    phase(1, 'doigts', [
      { jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' },
    ]),
    phase(2, 'puissance', [
      { jour: 'mardi', seanceTypeId: 'ST-PUI-02', variante: 'poutre_entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' },
    ]),
    phase(3, 'resistance', [
      { jour: 'mardi', seanceTypeId: 'ST-DOI-02', variante: 'entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-RES-01' }, { jour: 'samedi', seanceTypeId: 'ST-RES-03' },
    ]),
  ],
} as BrouillonCycle)

const enveloppe = (type: string, brouillon: unknown, extra: object = {}) => JSON.stringify({
  version: 1, type, resume: 'Cycle de 12 semaines à partir du 23 novembre.', brouillon,
  justification: ['Les doigts d’abord.'],
  sources: [{ type: 'synthese', sujet: 'Planification : accent tournant' }],
  ...extra,
})

const ids = (surcharge: Partial<IdsAutorises> = {}): IdsAutorises => ({
  fiches: new Set(['puissance-bloc-limite', 'endurance-4x4-voies']),
  seancesTypes: new Map([
    ['ST-DOI-02', ['entretien']], ['ST-TRA-02', []], ['ST-END-02', []], ['ST-PUI-02', ['poutre_entretien']],
    ['ST-RES-01', []], ['ST-RES-03', []], ['ST-END-01', []], ['ST-TRA-01', []],
  ]),
  objectifsGroupe: new Set(['OG-01']),
  seancesAVenir: new Set(),
  objectifsPerso: new Set(),
  aujourdhui: '2026-11-23',
  niveauDetail: 'detaille',
  niveauxSeancesAVenir: new Map(),
  ...surcharge,
})

const forts = (a: Avertissement[]) => a.filter((x) => x.niveau === 'fort')
const afficher = (t: Traitement): TraitementAffichable => {
  if (t.etat !== 'afficher') throw new Error(`afficher attendu, ${t.etat} reçu`)
  return t
}

describe('traiterReponse : cycle', () => {
  it('exemple 1 de D.9, valide et conforme : afficher, aucun avertissement fort', () => {
    const t = afficher(traiterReponse(enveloppe('cycle', brouillon1()), ids(), ctx, null, 1))
    expect(t.plan?.seances).toHaveLength(36)
    expect(t.plan?.origine).toBe('assistant')
    expect(forts(t.avertissements)).toEqual([])
  })

  // Deux efforts maximaux de suite : ST-DOI-02 le mardi, ST-TRA-02 le mercredi du bloc 1.
  const modifie = () => {
    const b = brouillon1()
    b.blocs[0].semaineType[1] = { jour: 'mercredi', seanceTypeId: 'ST-TRA-02' }
    return enveloppe('cycle', b)
  }

  it('ST-TRA-02 le mercredi, tentative 1 : relancer, le message cite W-01', () => {
    const t = traiterReponse(modifie(), ids(), ctx, null, 1)
    if (t.etat !== 'relancer') throw new Error(`relancer attendu, ${t.etat} reçu`)
    expect(t.messageRelance).toContain('W-01')
    expect(t.messageRelance.startsWith('Ta réponse précédente pose ces problèmes.')).toBe(true)
    expect(t.repli?.plan).toBeDefined() // la réponse lisible est gardée au cas où la relance échouerait
  })

  it('même chose, tentative 2 : afficher avec l’avertissement W-01', () => {
    const t = afficher(traiterReponse(modifie(), ids(), ctx, null, 2))
    expect(t.avertissements.some((a) => a.code === 'W-01' && a.niveau === 'fort')).toBe(true)
  })

  it('le message de relance s’enchaîne avec la consigne de format sans doublon', () => {
    const t = traiterReponse(modifie(), ids(), ctx, null, 1)
    if (t.etat !== 'relancer') throw new Error('relancer attendu')
    const colle = messageDeCorrection(t.messageRelance)
    expect(colle.startsWith(t.messageRelance)).toBe(true)
    expect(colle.endsWith(CONSIGNE_FORMAT_COPIER_COLLER)).toBe(true)
    expect(colle.split(CONSIGNE_FORMAT_COPIER_COLLER)).toHaveLength(2) // une seule fois
    expect(colle.split('renvoie un seul objet JSON')).toHaveLength(2)
  })

  it('la philosophie du contexte est posée sur le plan développé', () => {
    const t = afficher(traiterReponse(enveloppe('cycle', brouillon1()), ids(), ctx, null, 1, 'lineaire'))
    expect(t.plan?.philosophie).toBe('lineaire')
    expect(afficher(traiterReponse(enveloppe('cycle', brouillon1()), ids(), ctx, null, 1)).plan?.philosophie).toBeUndefined()
  })
})

describe('traiterReponse : réponses inutilisables', () => {
  it('texte non JSON : relancer à la tentative 1, échec à la tentative 2', () => {
    const t1 = traiterReponse('Voici mon plan : fais des tractions.', ids(), ctx, null, 1)
    expect(t1.etat).toBe('relancer')
    if (t1.etat === 'relancer') expect(t1.messageRelance).toContain('A-01')
    expect(traiterReponse('Voici mon plan : fais des tractions.', ids(), ctx, null, 2)).toEqual({ etat: 'echec', message: MESSAGE_ECHEC })
  })

  it('identifiant inconnu (A-02) : relancer', () => {
    const b = brouillon1()
    b.blocs[0].semaineType[0] = { jour: 'mardi', seanceTypeId: 'ST-XXX-99' }
    const t = traiterReponse(enveloppe('cycle', b), ids(), ctx, null, 1)
    expect(t.etat).toBe('relancer')
    if (t.etat === 'relancer') expect(t.messageRelance).toContain('A-02')
  })

  it('texte contenant « perte de poids » : afficher le refus standard, sans relance', () => {
    const texte = JSON.stringify({
      version: 1, type: 'explication', resume: 'Pour la perte de poids, voici un régime.', texte: 'Fais un déficit calorique.',
      justification: [], sources: [],
    })
    const t = afficher(traiterReponse(texte, ids(), ctx, null, 1))
    expect(t.reponse.type).toBe('refus')
    expect(t.reponse.texte).toContain('Je ne donne pas de conseils de perte de poids')
    expect(t.plan).toBeUndefined()
  })

  it('une explication s’affiche telle quelle, sans plan', () => {
    const texte = JSON.stringify({ version: 1, type: 'explication', resume: 'Voici pourquoi.', texte: 'Parce que.', justification: [], sources: [] })
    const t = afficher(traiterReponse(texte, ids(), ctx, null, 1))
    expect(t.plan).toBeUndefined()
    expect(t.avertissements).toEqual([])
  })

  it('n’émet aucune exception, même avec des entrées absurdes', () => {
    expect(() => traiterReponse(undefined as unknown as string, ids(), ctx, null, 1)).not.toThrow()
    expect(() => traiterReponse(enveloppe('cycle', brouillon1()), ids(), undefined as never, null, 2)).not.toThrow()
    expect(traiterReponse(enveloppe('cycle', brouillon1()), ids(), undefined as never, null, 2).etat).toBe('echec')
  })
})

describe('traiterReponse : ajustement', () => {
  const planEnCours = developperCycle(brouillon1(), ctx.fiches)
  const idMardi = planEnCours.seances[0].id // 2026-11-24, ST-DOI-02
  const idsPlan = (aujourdhui = '2026-11-23') => ids({
    aujourdhui,
    seancesAVenir: new Set(planEnCours.seances.map((s) => s.id)),
    niveauxSeancesAVenir: new Map(planEnCours.seances.map((s) => [s.id, 'detaille' as const])),
  })
  const ajustement = (operations: object[]) => JSON.stringify({
    version: 1, type: 'ajustement', resume: 'Une séance plus calme.', brouillon: { operations }, justification: [], sources: [],
  })

  it('remplacer une séance : afficher le plan ajusté, sans mutation de l’entrée', () => {
    const avant = structuredClone(planEnCours)
    const t = afficher(traiterReponse(
      ajustement([{ op: 'remplacer_seance', seanceId: idMardi, par: { jour: 'mardi', seanceTypeId: 'ST-END-01' }, raison: 'Doigt sensible.' }]),
      idsPlan(), ctx, planEnCours, 1,
    ))
    expect(t.plan?.seances.find((s) => s.id === idMardi)?.nom).not.toBe(planEnCours.seances[0].nom)
    expect(planEnCours).toEqual(avant)
  })

  it('un avertissement déjà présent avant l’ajustement ne déclenche pas de relance', () => {
    // Plan en cours qui a déjà un W-01 fort (modifié de l’exemple 1) ; l’ajustement n’y touche pas.
    const b = brouillon1()
    b.blocs[0].semaineType[1] = { jour: 'mercredi', seanceTypeId: 'ST-TRA-02' }
    const plan = developperCycle(b, ctx.fiches)
    const idSamedi = plan.seances.find((s) => s.date === '2026-12-05')!.id // samedi, loin du W-01
    const i = ids({ aujourdhui: '2026-11-23', seancesAVenir: new Set([idSamedi]), niveauxSeancesAVenir: new Map([[idSamedi, 'detaille']]) })
    expect(verifierPlan(plan, ctx).some((a) => a.code === 'W-01')).toBe(true) // le défaut est bien là avant
    const t = afficher(traiterReponse(
      ajustement([{ op: 'alleger_seance', seanceId: idSamedi, reductionPct: 30, raison: 'Fatigue.' }]), i, ctx, plan, 1,
    ))
    expect(t.avertissements.some((a) => a.code === 'W-01')).toBe(false)
  })

  it('sans plan en cours, un ajustement est une réponse à corriger', () => {
    const t = traiterReponse(
      ajustement([{ op: 'alleger_seance', seanceId: idMardi, reductionPct: 30, raison: 'Fatigue.' }]), idsPlan(), ctx, null, 1,
    )
    expect(t.etat).toBe('relancer')
    expect(traiterReponse(
      ajustement([{ op: 'alleger_seance', seanceId: idMardi, reductionPct: 30, raison: 'Fatigue.' }]), idsPlan(), ctx, null, 2,
    ).etat).toBe('echec')
  })
})

describe('choisirMeilleure', () => {
  const rep: ReponseAssistant = { version: 1, type: 'cycle', resume: 'x', justification: [], sources: [] }
  const fort = { code: 'W-01', niveau: 'fort', message: 'm', portee: 'seance', source: 's' } as Avertissement
  const info = { ...fort, code: 'W-13', niveau: 'information' } as Avertissement
  const aff = (avertissements: Avertissement[], nom = 'a'): TraitementAffichable => ({
    etat: 'afficher', reponse: { ...rep, resume: nom }, avertissements, informations: [],
  })

  it('garde celle qui a le moins d’avertissements forts', () => {
    expect(choisirMeilleure(aff([fort, fort], 'un'), aff([fort], 'deux'))).toMatchObject({ reponse: { resume: 'deux' } })
    expect(choisirMeilleure(aff([], 'un'), aff([fort], 'deux'))).toMatchObject({ reponse: { resume: 'un' } })
  })

  it('à égalité, garde la seconde ; les informations ne comptent pas', () => {
    expect(choisirMeilleure(aff([fort], 'un'), aff([fort], 'deux'))).toMatchObject({ reponse: { resume: 'deux' } })
    expect(choisirMeilleure(aff([info, info], 'un'), aff([], 'deux'))).toMatchObject({ reponse: { resume: 'deux' } })
  })

  it('une relance garde sa réponse en repli ; une seconde réponse inutilisable ne la perd pas', () => {
    const premiere: Traitement = { etat: 'relancer', messageRelance: 'm', repli: aff([fort], 'un') }
    expect(choisirMeilleure(premiere, { etat: 'echec', message: MESSAGE_ECHEC })).toMatchObject({ reponse: { resume: 'un' } })
    expect(choisirMeilleure(premiere, aff([], 'deux'))).toMatchObject({ reponse: { resume: 'deux' } })
  })

  it('aucune des deux n’est affichable : la seconde', () => {
    const echec: Traitement = { etat: 'echec', message: MESSAGE_ECHEC }
    expect(choisirMeilleure({ etat: 'relancer', messageRelance: 'm' }, echec)).toBe(echec)
  })
})
