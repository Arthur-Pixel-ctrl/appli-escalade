import { describe, expect, it } from 'vitest'
import type { Cycle, PhaseCycle, SeancePlanifiee } from '../donnees/modele.ts'
import { niveauAffiche } from '../donnees/niveaux.ts'
import { fichesDeLaBibliotheque } from '../regles/adaptateur.ts'
import { marqueursVersionPlanifiee } from '../regles/passerelles.ts'
import { developperCycle } from './developperBrouillon.ts'
import { decouperEnElements, type ElementReponse } from './elements.ts'
import {
  annulerElement, appliquerElement, type Application, type EnvApplication, type PlanActuel,
} from './appliquer.ts'
import { TITRES_LIVRES, type BrouillonBloc, type BrouillonCycle, type ReponseAssistant } from './format.ts'

const fiches = fichesDeLaBibliotheque()
const env: EnvApplication = {
  fiches, maintenant: '2026-11-23T08:00:00.000Z',
  trace: { modele: 'modele-test', demande: 'Fais-moi un cycle.', demandeLe: '2026-11-23T07:59:00.000Z' },
}
const semaines = [{ type: 'charge' }, { type: 'charge' }, { type: 'charge' }, { type: 'decharge', reductionPct: 50 }] as const
const phase = (ordre: 1 | 2 | 3, accent: BrouillonBloc['accent'], seances: BrouillonBloc['semaineType']): BrouillonBloc =>
  ({ ordre, accent, objectifsPersoIds: [], semaines: [...semaines], semaineType: seances })

const exemple1: BrouillonCycle = {
  debut: '2026-11-23', seancesParSemaine: 3, mode: 'accent_tournant',
  blocs: [
    phase(1, 'doigts', [{ jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' }]),
    phase(2, 'puissance', [{ jour: 'mardi', seanceTypeId: 'ST-PUI-02', variante: 'poutre_entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' }]),
    phase(3, 'resistance', [{ jour: 'mardi', seanceTypeId: 'ST-DOI-02', variante: 'entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-RES-01' }, { jour: 'samedi', seanceTypeId: 'ST-RES-03' }]),
  ],
}
const reponse = (type: ReponseAssistant['type'], brouillon: ReponseAssistant['brouillon']): ReponseAssistant => ({
  version: 1, type, resume: 'Cycle de 12 semaines.', brouillon, justification: ['Les doigts d’abord.'],
  sources: [
    { type: 'synthese', sujet: 'Planification' }, { type: 'methode', auteur: 'Bechtel', idee: 'Peu de volume.' },
    { type: 'livre', titre: TITRES_LIVRES[2] }, { type: 'fiche', ficheId: 'puissance-bloc-limite' },
  ],
})

const vide: PlanActuel = { cycles: [], phases: [], seances: [] }
const elementsCycle = (b: BrouillonCycle = exemple1) => decouperEnElements(reponse('cycle', b), developperCycle(b, fiches))

/** Le plan enregistré après avoir écrit une application (ce que fera l’écran). */
function ecrire(plan: PlanActuel, a: Application): PlanActuel {
  const fusion = <T extends { id: string }>(avant: T[], neufs: T[]): T[] => [...avant.filter((x) => !neufs.some((n) => n.id === x.id)), ...neufs]
  return {
    cycles: fusion(plan.cycles, a.aEcrire.cycles), phases: fusion(plan.phases, a.aEcrire.phases),
    seances: fusion(plan.seances, a.aEcrire.seances), objectifs: fusion(plan.objectifs ?? [], a.aEcrire.objectifs),
  }
}

describe('appliquerElement : phase', () => {
  it('exemple 1 : garder la phase 1 crée un cycle brouillon, une phase et 12 séances', () => {
    const [p1] = elementsCycle()
    const a = appliquerElement(p1, vide, env)
    expect(a.aEcrire.cycles).toHaveLength(1)
    expect(a.aEcrire.phases).toHaveLength(1)
    expect(a.aEcrire.seances).toHaveLength(12)
    expect(a.avant).toEqual({ cycles: [], phases: [], seances: [], objectifs: [] })
    const cycle = a.aEcrire.cycles[0]
    expect(cycle).toMatchObject({ etat: 'brouillon', debut: '2026-11-23', nbSemaines: 12, seancesParSemaine: 3 })
    expect(cycle.assistant).toMatchObject({ modele: 'modele-test', demande: 'Fais-moi un cycle.' })
    expect(cycle.assistant!.explication).toContain('Cycle de 12 semaines.')
    // Sources en texte, un livre par son titre seul.
    expect(cycle.assistant!.sources.slice(0, 3)).toEqual(['Planification', 'Bechtel : Peu de volume.', TITRES_LIVRES[2]])
    expect(cycle.assistant!.sources[3]).toMatch(/^Fiche « .+ »$/)
    const ph = a.aEcrire.phases[0]
    expect(ph).toMatchObject({ cycleId: cycle.id, ordre: 1, accent: 'doigts' })
    expect(ph.semaines.map((w) => w.type)).toEqual(['charge', 'charge', 'charge', 'allegee']) // decharge devient allegee (R-2)
    expect(ph.semaines[3].reductionPct).toBe(50)
    expect(a.aEcrire.seances.every((s) => s.cycleId === cycle.id && s.phaseId === ph.id)).toBe(true)
    // Les ids sont ceux du plan développé : c’est ce qui rattache les avertissements du moteur à l’élément.
    expect(a.aEcrire.seances.map((s) => s.id).sort()).toEqual([...p1.seanceIds].sort())
  })

  it('annuler supprime ce qui a été créé et ne restaure rien', () => {
    const a = appliquerElement(elementsCycle()[0], vide, env)
    const annul = annulerElement(a)
    expect(annul.aEcrire).toEqual({ cycles: [], phases: [], seances: [], objectifs: [] })
    expect(annul.aSupprimer.cycles).toEqual([a.aEcrire.cycles[0].id])
    expect(annul.aSupprimer.phases).toHaveLength(1)
    expect(annul.aSupprimer.seances).toHaveLength(12)
  })

  it('la phase 2 se rattache au cycle de la phase 1 sans le recréer ; annuler ne touche pas au cycle', () => {
    const els = elementsCycle()
    const a1 = appliquerElement(els[0], vide, env)
    const plan = ecrire(vide, a1)
    const a2 = appliquerElement(els[1], plan, env)
    expect(a2.aEcrire.cycles).toEqual([])
    expect(a2.aEcrire.phases[0].cycleId).toBe(a1.aEcrire.cycles[0].id)
    expect(a2.aEcrire.phases[0].ordre).toBe(2)
    expect(a2.aEcrire.seances[0].date).toBe('2026-12-22') // 4 semaines après la phase 1, mardi
    expect(annulerElement(a2).aSupprimer.cycles).toEqual([])
  })

  it('garder deux fois le même élément : l’ancienne version est dans avant et revient à l’annulation', () => {
    const [p1] = elementsCycle()
    const plan = ecrire(vide, appliquerElement(p1, vide, env))
    const encore = appliquerElement(p1, plan, { ...env, maintenant: '2026-11-24T08:00:00.000Z' })
    expect(encore.avant.phases).toHaveLength(1)
    expect(encore.avant.seances).toHaveLength(12)
    expect(annulerElement(encore).aSupprimer.seances).toEqual([])
    expect(annulerElement(encore).aEcrire.phases[0].modifieLe).toBe('2026-11-23T08:00:00.000Z')
  })

  it('le niveau choisi à l’écran est écrit sur le cycle, jamais sur les séances', () => {
    const calme: BrouillonCycle = {
      ...exemple1,
      blocs: [
        phase(1, 'endurance', [{ jour: 'mardi', seanceTypeId: 'ST-END-02' }]),
        phase(2, 'resistance', [{ jour: 'mardi', seanceTypeId: 'ST-RES-01' }]),
        phase(3, 'technique', [{ jour: 'mardi', seanceTypeId: 'ST-END-01' }]),
      ],
    }
    const a = appliquerElement(elementsCycle(calme)[0], vide, env, 'simple')
    expect(a.aEcrire.cycles[0].niveauDetail).toBe('simple')
    expect(a.aEcrire.seances.every((s) => s.niveauDetail === undefined)).toBe(true)
    // Sans choix : le champ est absent (détaillé, comme avant les niveaux).
    expect(appliquerElement(elementsCycle(calme)[0], vide, env).aEcrire.cycles[0].niveauDetail).toBeUndefined()
  })

  it('la philosophie du contexte est écrite sur le cycle créé, pas sur un cycle existant', () => {
    const els = elementsCycle()
    const a1 = appliquerElement(els[0], vide, env, 'detaille', 'lineaire')
    expect(a1.aEcrire.cycles[0].philosophie).toBe('lineaire')
    expect(appliquerElement(els[0], vide, env).aEcrire.cycles[0]).not.toHaveProperty('philosophie')
    const a2 = appliquerElement(els[1], ecrire(vide, a1), env, 'simple', 'accent_tournant')
    expect(a2.aEcrire.cycles).toEqual([])
  })

  it('une séance résumée gardée : étapes vides, parties, recommandation, fiche principale dans les marqueurs, aucun niveau', () => {
    const resumee = {
      jour: 'mardi' as const, nom: 'Bloc limite', qualite: 'puissance' as const, durete: 'dure' as const, effortPrevu: 8,
      niveau: 'grandes_lignes' as const, recommandation: 'Quatre essais maximum, repos long.',
      parties: [
        { titre: 'Échauffement', dureeMin: 20 },
        { titre: 'Bloc limite', dureeMin: 40, ficheId: 'puissance-bloc-limite' },
      ],
      groupe: null,
    }
    const b: BrouillonCycle = { ...exemple1, blocs: [phase(1, 'puissance', [resumee]), exemple1.blocs[1], exemple1.blocs[2]] }
    const a = appliquerElement(elementsCycle(b)[0], vide, env, 'grandes_lignes')
    const s = a.aEcrire.seances.find((x) => x.date === '2026-11-24')!
    expect(s.niveauDetail).toBeUndefined() // elle suit le cycle
    expect(s.solo.etapes).toEqual([])
    expect(s.solo.recommandation).toBe('Quatre essais maximum, repos long.')
    expect(s.solo.parties![1].principal).toEqual({ source: 'bibliotheque', refId: 'puissance-bloc-limite' })
    expect(marqueursVersionPlanifiee(s.solo, fiches)).toContain('bloc_limite')
    expect(niveauAffiche(s, a.aEcrire.cycles[0])).toBe('grandes_lignes')
    // La semaine 4 est allégée : 20 min × 0,5 = 10 min.
    const allegee = a.aEcrire.seances.find((x) => x.date === '2026-12-15')!
    expect(allegee.solo.parties![1].dureeMin).toBe(20)
  })

  it('un module d’objectif spécifique devient un objectif de la phase, relié à ses étapes', () => {
    const avecModule: BrouillonCycle = {
      ...exemple1,
      blocs: [
        { ...phase(1, 'doigts', [{
          jour: 'mardi', nom: 'Doigts', qualite: 'doigts', durete: 'legere', effortPrevu: 4, groupe: null,
          solo: { etapes: [{ ficheId: 'puissance-bloc-limite' }, { ficheId: 'puissance-bloc-limite', moduleObjectifId: 'OS-01' }] },
        }]), objectifsPersoIds: ['OS-01'] },
        exemple1.blocs[1], exemple1.blocs[2],
      ],
    }
    const a = appliquerElement(elementsCycle(avecModule)[0], vide, env)
    const idPhase = a.aEcrire.phases[0].id
    expect(a.aEcrire.objectifs).toHaveLength(1)
    expect(a.aEcrire.objectifs[0]).toMatchObject({ id: `${idPhase}-OS-01`, phaseId: idPhase, modeleId: 'OS-01' })
    const s = a.aEcrire.seances[0]
    expect(s.solo.etapes[1].objectifSpecifiqueId).toBe(`${idPhase}-OS-01`)
    expect(annulerElement(a).aSupprimer.objectifs).toEqual([`${idPhase}-OS-01`])
  })
})

describe('appliquerElement : ajustement (exemple 2)', () => {
  // Plan enregistré : la phase 1 gardée. Séances : mardi 24/11 (DOI-02), jeudi 26/11 (TRA-02), samedi 28/11 (END-02)…
  const plan = ecrire(vide, appliquerElement(elementsCycle()[0], vide, env))
  const planVerif = developperCycle(exemple1, fiches)
  const id = (date: string) => plan.seances.find((s) => s.date === date)!.id

  const exemple2 = reponse('ajustement', {
    operations: [
      { op: 'remplacer_seance', seanceId: id('2026-11-26'), par: { jour: 'jeudi', seanceTypeId: 'ST-END-01' }, raison: 'Pas de bloc limite.' },
      { op: 'remplacer_seance', seanceId: id('2026-12-01'), par: { jour: 'mardi', seanceTypeId: 'ST-TRA-01' }, raison: 'Pas de poutre maximale.' },
      { op: 'remplacer_seance', seanceId: id('2026-12-03'), par: { jour: 'jeudi', seanceTypeId: 'ST-END-01' }, raison: 'Sans effort maximal.' },
    ],
  })

  it('3 éléments « remplacer », dates d’origine conservées, ids conservés', () => {
    const els = decouperEnElements(exemple2, planVerif)
    expect(els).toHaveLength(3)
    expect(els.every((e) => e.type === 'remplacer')).toBe(true)
    els.forEach((e) => {
      const a = appliquerElement(e, plan, env)
      const avant = plan.seances.find((s) => s.id === e.cible.seanceId)!
      expect(a.aEcrire.seances).toHaveLength(1)
      expect(a.aEcrire.seances[0]).toMatchObject({ id: avant.id, date: avant.date, cycleId: avant.cycleId, phaseId: avant.phaseId })
      expect(a.avant.seances).toEqual([avant])
      expect(annulerElement(a).aEcrire.seances).toEqual([avant]) // annuler restaure
      expect(annulerElement(a).aSupprimer.seances).toEqual([])
    })
    const jeudi = appliquerElement(els[0], plan, env).aEcrire.seances[0]
    expect(jeudi.seanceTypeId).toBe('ST-END-01')
    expect(jeudi.solo.nom).not.toBe(plan.seances.find((s) => s.date === '2026-11-26')!.solo.nom)
  })

  it('le planActuel n’est jamais modifié', () => {
    const copie = structuredClone(plan)
    decouperEnElements(exemple2, planVerif).forEach((e) => appliquerElement(e, plan, env))
    expect(plan).toEqual(copie)
  })

  it('une séance en « détaillé » dans un cycle « simple » reste en « détaillé » après un remplacement', () => {
    const cycle: Cycle = { ...plan.cycles[0], niveauDetail: 'simple' }
    const cible = plan.seances.find((s) => s.date === '2026-11-26')!
    const planNiveau: PlanActuel = {
      ...plan, cycles: [cycle], seances: plan.seances.map((s) => (s.id === cible.id ? { ...s, niveauDetail: 'detaille' as const } : s)),
    }
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'remplacer_seance', seanceId: cible.id, par: { jour: 'jeudi', seanceTypeId: 'ST-END-01' }, raison: 'Douleur.' }],
    }), planVerif)
    expect(appliquerElement(el, planNiveau, env).aEcrire.seances[0].niveauDetail).toBe('detaille')
    // Et une séance sans niveau propre n’en reçoit pas, même remplacée par une séance résumée.
    const resumee = {
      jour: 'jeudi' as const, nom: 'Facile', qualite: 'endurance' as const, durete: 'legere' as const, effortPrevu: 3,
      niveau: 'simple' as const, recommandation: 'Grimpe facile.', parties: [{ titre: 'Grimpe', dureeMin: 60, ficheId: 'endurance-4x4-voies' }], groupe: null,
    }
    const [el2] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'remplacer_seance', seanceId: id('2026-12-03'), par: resumee, raison: 'Calme.' }],
    }), planVerif)
    const neuve = appliquerElement(el2, planNiveau, env).aEcrire.seances[0]
    expect(neuve.niveauDetail).toBeUndefined()
    expect(neuve.solo.etapes).toEqual([])
  })

  it('une séance remplacée dans une semaine allégée est allégée', () => {
    const cible = plan.seances.find((s) => s.date === '2026-12-15')! // semaine 4
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'remplacer_seance', seanceId: cible.id, par: { jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, raison: 'Même séance.' }],
    }), planVerif)
    const neuve = appliquerElement(el, plan, env).aEcrire.seances[0]
    const etape = neuve.solo.etapes.find((e) => e.origine?.refId === 'puissance-bloc-limite')!
    expect(etape.dureeMin).toBe(20) // 40 min × 0,5
  })

  it('déplacer : nouvelle date, mêmes étapes, semaine recalculée', () => {
    const cible = plan.seances.find((s) => s.date === '2026-11-26')!
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'deplacer_seance', seanceId: cible.id, nouvelleDate: '2026-12-01', raison: 'Voyage.' }],
    }), planVerif)
    const s = appliquerElement(el, plan, env).aEcrire.seances[0]
    expect(s).toMatchObject({ date: '2026-12-01', semaine: 2, phaseId: cible.phaseId })
    expect(s.solo.etapes).toEqual(cible.solo.etapes)
  })

  it('étapes : retirer, ajouter, remplacer', () => {
    const cible = plan.seances.find((s) => s.date === '2026-11-26')!
    const n = cible.solo.etapes.length
    const appliquer = (operations: object[]) => {
      const [el] = decouperEnElements(reponse('ajustement', { operations } as never), planVerif)
      return appliquerElement(el, plan, env).aEcrire.seances[0]
    }
    expect(appliquer([{ op: 'retirer_etape', seanceId: cible.id, version: 'solo', index: 0, raison: 'Trop long.' }]).solo.etapes).toHaveLength(n - 1)
    const ajoutee = appliquer([{ op: 'ajouter_etape', seanceId: cible.id, version: 'solo', index: 1, etape: { ficheId: 'puissance-bloc-limite' }, raison: 'Ajout.' }])
    expect(ajoutee.solo.etapes).toHaveLength(n + 1)
    expect(ajoutee.solo.etapes[1].origine?.refId).toBe('puissance-bloc-limite')
    const remplacee = appliquer([{ op: 'remplacer_etape', seanceId: cible.id, version: 'solo', index: 0, par: { ficheId: 'puissance-bloc-limite' }, raison: 'Autre.' }])
    expect(remplacee.solo.etapes).toHaveLength(n)
    expect(remplacee.solo.etapes[0].origine?.refId).toBe('puissance-bloc-limite')
    expect(() => appliquer([{ op: 'retirer_etape', seanceId: cible.id, version: 'solo', index: 99, raison: 'x' }])).toThrow(/introuvable/)
  })

  it('alléger une séance et passer une semaine en allégée', () => {
    const cible = plan.seances.find((s) => s.date === '2026-12-01')! // DOI-02, semaine 2
    const [leger] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'alleger_seance', seanceId: cible.id, reductionPct: 50, raison: 'Fatigue.' }],
    }), planVerif)
    const s = appliquerElement(leger, plan, env).aEcrire.seances[0]
    expect(s.solo.etapes.find((e) => e.origine?.refId === 'puissance-bloc-limite')!.dureeMin).toBe(20)

    const [bonne] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'changer_semaine', lundi: '2026-11-30', type: 'decharge', raison: 'Fatigue.' }],
    }), planVerif)
    const a = appliquerElement(bonne, plan, env)
    expect(a.aEcrire.phases[0].semaines[1]).toMatchObject({ numero: 2, type: 'allegee', reductionPct: 50 })
    expect(a.aEcrire.seances).toHaveLength(3) // les trois séances de la semaine sont allégées
    expect(a.avant.phases[0].semaines[1].type).toBe('charge')
  })

  it('une séance disparue du plan : erreur claire', () => {
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'alleger_seance', seanceId: 's-inconnue', reductionPct: 30, raison: 'x' }],
    }), planVerif)
    expect(() => appliquerElement(el, plan, env)).toThrow('Séance introuvable')
  })

  it('une séance résumée n’a pas d’étapes à modifier : erreur claire', () => {
    const resumee: SeancePlanifiee = { ...plan.seances[0], solo: { ...plan.seances[0].solo, etapes: [], parties: [{ titre: 'Grimpe', dureeMin: 60 }] } }
    const planR: PlanActuel = { ...plan, seances: [resumee] }
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'retirer_etape', seanceId: resumee.id, version: 'solo', index: 0, raison: 'x' }],
    }), planVerif)
    expect(() => appliquerElement(el, planR, env)).toThrow('résumée')
  })
})

describe('appliquerElement : semaines d’un brouillon de phase et séances d’un brouillon de semaine', () => {
  const plan = ecrire(vide, appliquerElement(elementsCycle()[0], vide, env)) // phase 1 : du 23/11 au 20/12
  const phase1: PhaseCycle = plan.phases[0]

  it('une semaine du brouillon de phase : met la semaine à jour et ajoute ses séances sans niveau', () => {
    const bloc: BrouillonBloc = phase(1, 'doigts', [{ jour: 'lundi', seanceTypeId: 'ST-END-01' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }])
    const els = decouperEnElements(reponse('bloc', bloc), { ...developperCycle(exemple1, fiches), debut: '2026-11-23' })
    const a = appliquerElement(els[3], plan, env) // semaine 4, allégée : déjà allégée dans la phase 1
    expect(a.aEcrire.phases).toEqual([]) // la phase n’a pas à changer
    expect(a.aEcrire.seances).toHaveLength(2)
    expect(a.aEcrire.seances.every((s) => s.cycleId === phase1.cycleId && s.phaseId === phase1.id && s.semaine === 4)).toBe(true)
    expect(a.aEcrire.seances.every((s) => s.niveauDetail === undefined)).toBe(true)
    // Autre type de semaine : la phase est réécrite.
    const sem2 = { ...els[1], donnees: { ...(els[1].donnees as { genre: 'semaine' }), type: 'decharge' as const } } as ElementReponse
    expect(appliquerElement(sem2, plan, env).aEcrire.phases[0].semaines[1].type).toBe('allegee')
  })

  it('une séance d’un brouillon de semaine : ajoutée à la phase qui couvre sa date ; sinon erreur', () => {
    const sem = { lundi: '2026-12-07', type: 'charge' as const, seances: [{ jour: 'mercredi' as const, seanceTypeId: 'ST-END-01' }] }
    const [el] = decouperEnElements(reponse('semaine', sem), { ...developperCycle(exemple1, fiches), seances: [] })
    const a = appliquerElement(el, plan, env)
    expect(a.aEcrire.seances[0]).toMatchObject({ date: '2026-12-09', semaine: 3, phaseId: phase1.id })
    const hors = { ...sem, lundi: '2027-06-07' }
    const [elHors] = decouperEnElements(reponse('semaine', hors), { ...developperCycle(exemple1, fiches), seances: [] })
    expect(() => appliquerElement(elHors, plan, env)).toThrow('Aucune phase')
  })
})
