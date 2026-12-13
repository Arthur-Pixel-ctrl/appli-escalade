import { describe, expect, it } from 'vitest'
import { fichesDeLaBibliotheque } from '../regles/adaptateur.ts'
import { niveauPropose } from '../donnees/niveaux.ts'
import { developperBloc, developperCycle, developperSemaine } from './developperBrouillon.ts'
import { accentsDuBrouillon, decouperEnElements } from './elements.ts'
import type { BrouillonBloc, BrouillonCycle, BrouillonSemaine, ReponseAssistant } from './format.ts'

const fiches = fichesDeLaBibliotheque()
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

const reponse = (type: ReponseAssistant['type'], brouillon: ReponseAssistant['brouillon'], extra: Partial<ReponseAssistant> = {}): ReponseAssistant => ({
  version: 1, type, resume: 'Un plan.', brouillon, justification: ['Parce que.'],
  sources: [{ type: 'synthese', sujet: 'Planification' }, { type: 'methode', auteur: 'Bechtel', idee: 'Peu de volume.' }], ...extra,
})

describe('decouperEnElements', () => {
  it('cycle : un élément par phase, en attente, avec ses séances', () => {
    const plan = developperCycle(exemple1, fiches)
    const els = decouperEnElements(reponse('cycle', exemple1), plan)
    expect(els).toHaveLength(3)
    expect(els.map((e) => e.type)).toEqual(['phase', 'phase', 'phase'])
    expect(els.map((e) => e.cible.ordrePhase)).toEqual([1, 2, 3])
    expect(els.every((e) => e.statut === 'en_attente')).toBe(true)
    expect(els[0].resume).toBe('Phase 1 · doigts : 12 séances sur 4 semaines')
    expect(els[0].seanceIds).toHaveLength(12)
    expect(els[0].seanceIds.every((id) => plan.seances.some((s) => s.id === id))).toBe(true)
    expect(els[0].sources).toEqual([1, 2])
    expect(new Set(els.map((e) => e.id)).size).toBe(3)
  })

  it('bloc : un élément par semaine, la quatrième allégée', () => {
    const bloc = exemple1.blocs[0]
    const plan = developperBloc(bloc, '2026-11-23', 3, fiches)
    const els = decouperEnElements(reponse('bloc', bloc), plan)
    expect(els).toHaveLength(4)
    expect(els.every((e) => e.type === 'semaine')).toBe(true)
    expect(els[3].resume).toContain('allégée')
    expect(els[3].cible.lundi).toBe('2026-12-14')
    expect(els[1].seanceIds.every((id) => plan.seances.some((s) => s.id === id))).toBe(true)
  })

  it('semaine : un élément par séance', () => {
    const sem: BrouillonSemaine = {
      lundi: '2026-11-23', type: 'charge',
      seances: [{ jour: 'lundi', seanceTypeId: 'ST-DOI-02' }, { jour: 'mercredi', seanceTypeId: 'ST-END-01' }],
    }
    const plan = developperSemaine(sem, fiches)
    const els = decouperEnElements(reponse('semaine', sem), plan)
    expect(els).toHaveLength(2)
    expect(els.every((e) => e.type === 'ajouter')).toBe(true)
    expect(els[1].resume).toMatch(/^Ajouter « .+ » le mercredi 25\/11$/)
    expect(els[1].seanceIds[0]).toBe(plan.seances[1].id)
  })

  it('ajustement : un élément par opération, avec noms et jours d’origine', () => {
    const plan = developperCycle(exemple1, fiches)
    const vendredi = plan.seances.find((s) => s.date === '2026-11-26')! // jeudi, ST-TRA-02
    const els = decouperEnElements(reponse('ajustement', {
      operations: [
        { op: 'deplacer_seance', seanceId: vendredi.id, nouvelleDate: '2026-11-27', raison: 'Repos avant.' },
        { op: 'alleger_seance', seanceId: vendredi.id, reductionPct: 30, raison: 'Fatigue.' },
        { op: 'remplacer_seance', seanceId: vendredi.id, par: { jour: 'jeudi', seanceTypeId: 'ST-END-01' }, raison: 'Douleur.' },
        { op: 'retirer_etape', seanceId: vendredi.id, version: 'solo', index: 1, raison: 'Trop.' },
        { op: 'changer_semaine', lundi: '2026-11-30', type: 'decharge', raison: 'Fatigue.' },
      ],
    }), plan)
    expect(els.map((e) => e.type)).toEqual(['deplacer', 'regler', 'remplacer', 'retirer', 'regler'])
    expect(els[0].resume).toBe(`Déplacer « ${vendredi.nom} » de jeudi à vendredi`)
    expect(els[0].raison).toBe('Repos avant.')
    expect(els[0].cible.seanceId).toBe(vendredi.id)
    expect(els[1].resume).toBe(`Alléger « ${vendredi.nom} » de 30 %`)
    expect(els[3].resume).toBe(`Retirer l’étape 2 de « ${vendredi.nom} »`)
    expect(els[4].resume).toBe('Passer la semaine du 30/11 en semaine allégée')
    expect(els[4].cible.lundi).toBe('2026-11-30')
  })

  it('un déplacement vers une autre semaine nomme les dates', () => {
    const plan = developperCycle(exemple1, fiches)
    const s = plan.seances[0]
    const [el] = decouperEnElements(reponse('ajustement', {
      operations: [{ op: 'deplacer_seance', seanceId: s.id, nouvelleDate: '2026-12-01', raison: 'Voyage.' }],
    }), plan)
    expect(el.resume).toBe(`Déplacer « ${s.nom} » du mardi 24/11 au mardi 01/12`)
  })

  it('explication, refus et question n’ont aucun élément', () => {
    const plan = developperCycle(exemple1, fiches)
    expect(decouperEnElements(reponse('explication', undefined, { texte: 'Voilà.' }), plan)).toEqual([])
  })
})

describe('accentsDuBrouillon', () => {
  it('les accents des phases, dans l’ordre', () => {
    expect(accentsDuBrouillon(reponse('cycle', exemple1))).toEqual(['doigts', 'puissance', 'resistance'])
    expect(accentsDuBrouillon(reponse('bloc', exemple1.blocs[1]))).toEqual(['puissance'])
    expect(accentsDuBrouillon(reponse('ajustement', { operations: [] }))).toEqual([])
  })

  it('l’ordre des blocs prime sur leur place dans la liste', () => {
    const inverse = { ...exemple1, blocs: [...exemple1.blocs].reverse() }
    expect(accentsDuBrouillon(reponse('cycle', inverse))).toEqual(['doigts', 'puissance', 'resistance'])
  })

  it('endurance, résistance, technique : niveau proposé « grandes lignes »', () => {
    const calme: BrouillonCycle = {
      ...exemple1,
      blocs: [
        phase(1, 'endurance', [{ jour: 'mardi', seanceTypeId: 'ST-END-02' }]),
        phase(2, 'resistance', [{ jour: 'mardi', seanceTypeId: 'ST-RES-01' }]),
        phase(3, 'technique', [{ jour: 'mardi', seanceTypeId: 'ST-END-01' }]),
      ],
    }
    expect(niveauPropose(accentsDuBrouillon(reponse('cycle', calme))).niveau).toBe('grandes_lignes')
    expect(niveauPropose(accentsDuBrouillon(reponse('cycle', exemple1))).niveau).toBe('detaille')
  })
})
