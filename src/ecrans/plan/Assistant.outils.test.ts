import { describe, expect, it } from 'vitest'
import type { DemandeEnAttente } from '../../assistant/demandeEnAttente.ts'
import type { Application } from '../../assistant/appliquer.ts'
import type { Avertissement } from '../../regles/types.ts'
import {
  ETAT_INITIAL, annulationBloquee, avertissementsDeLElement, avertissementsDuBrouillon, compteTraites, elementsRestants,
  etatDeLaSaisie, phraseCompteur, phraseCout, phraseNiveauDuCycle, presenterSources, reduire, typeDeLaDemande,
  type ElementEtat, type EtatAssistant, type MessageEntraineur,
} from './Assistant.outils.ts'

const demande = (): DemandeEnAttente => ({
  id: 'd1', creeLe: '2026-12-13T10:00:00.000Z', typeDemande: 'cycle', texteDemande: 'Fais-moi un cycle de 12 semaines.',
  ids: { fiches: new Set(), seancesTypes: new Map(), objectifsGroupe: new Set(), seancesAVenir: new Set(), objectifsPerso: new Set(), aujourdhui: '2026-12-13', niveauDetail: 'detaille', niveauxSeancesAVenir: new Map() },
  tentative: 1,
})
const element = (id: string, extra: Partial<ElementEtat> = {}): ElementEtat => ({
  id, type: 'phase', resume: id, sources: [1], cible: {}, statut: 'en_attente', seanceIds: [],
  donnees: { genre: 'operation', operation: { op: 'alleger_seance', seanceId: 's', reductionPct: 50, raison: 'r' } },
  ...extra,
})
const message = (elements: ElementEtat[]): MessageEntraineur => ({
  genre: 'entraineur', id: 'm1', elements, avertissements: [], informations: [], trace: { modele: 'copier-coller', demande: 'x', demandeLe: 'y' },
  reponse: { version: 1, type: 'cycle', resume: 'r', justification: [], sources: [] },
})
const avecMessage = (elements: ElementEtat[]): EtatAssistant => ({ ...ETAT_INITIAL, messages: [message(elements)], etape: { nom: 'a_trier' } })
const application = (creeCycle: boolean, cycleId = 'c1'): Application => ({
  aEcrire: { cycles: creeCycle ? [{ id: cycleId } as never] : [], phases: [{ id: 'p', cycleId } as never], seances: [], objectifs: [] },
  avant: { cycles: [], phases: [], seances: [], objectifs: [] },
})

describe('machine d’états', () => {
  it('vide → demande prête dès qu’il y a du texte, et retour à vide', () => {
    let e = reduire(ETAT_INITIAL, { type: 'saisir', texte: 'Ajuste jeudi' })
    expect(e.etape.nom).toBe('demande_prete')
    e = reduire(e, { type: 'saisir', texte: '  ' })
    expect(e.etape.nom).toBe('vide')
  })
  it('une demande toute faite remplit le champ et garde son type ; modifiée, elle devient libre', () => {
    const e = reduire(ETAT_INITIAL, { type: 'choisir_demande', demande: 'cycle' })
    expect(e.typeDemande).toBe('cycle')
    expect(typeDeLaDemande(e.saisie)).toBe('cycle')
    expect(reduire(e, { type: 'saisir', texte: e.saisie + ' en 3 séances' }).typeDemande).toBe('libre')
  })
  it('copier la demande → attente de collage ; abandonner rend le texte au champ', () => {
    let e = reduire(ETAT_INITIAL, { type: 'demande_copiee', demande: demande(), presseRefuse: false })
    expect(e.etape.nom).toBe('attente_collage')
    expect(e.messages).toHaveLength(1)
    e = reduire(e, { type: 'abandonner' })
    expect(e.etape.nom).toBe('demande_prete')
    expect(e.saisie).toBe('Fais-moi un cycle de 12 semaines.')
    expect(e.messages).toHaveLength(0)
  })
  it('la demande en attente relue à l’ouverture remet l’attente de collage, sans écraser un travail en cours', () => {
    expect(reduire(ETAT_INITIAL, { type: 'demande_retrouvee', demande: demande() }).etape.nom).toBe('attente_collage')
    const enCours = reduire(ETAT_INITIAL, { type: 'reflechir', id: 'x', texte: 'a' })
    expect(reduire(enCours, { type: 'demande_retrouvee', demande: demande() })).toBe(enCours)
  })
  it('une correction garde la demande en attente et son message ; arrêter ou échouer rend la demande au champ', () => {
    let e = reduire(ETAT_INITIAL, { type: 'demande_copiee', demande: demande(), presseRefuse: false })
    e = reduire(e, { type: 'correction', demande: { ...demande(), tentative: 2 }, message: 'Corrige', presseRefuse: false })
    expect(e.etape.nom === 'attente_collage' && e.etape.correction?.message).toBe('Corrige')
    let k = reduire(ETAT_INITIAL, { type: 'reflechir', id: 'x', texte: 'Ajuste' })
    expect(k.etape.nom).toBe('reflexion')
    k = reduire(k, { type: 'echec', message: 'Ta clé a été refusée.', texteDemande: 'Ajuste', reessayable: true })
    expect(k.etape.nom).toBe('echec')
    k = reduire(k, { type: 'reessayer' })
    expect(k.saisie).toBe('Ajuste')
    expect(k.etape.nom).toBe('demande_prete')
    const a = reduire(reduire(ETAT_INITIAL, { type: 'reflechir', id: 'y', texte: 'B' }), { type: 'arreter' })
    expect(a.saisie).toBe('B')
    expect(a.messages).toHaveLength(0)
  })
  it('trier : garder, rejeter, annuler, et le compteur « 2 sur 3 traités »', () => {
    let e = avecMessage([element('a'), element('b'), element('c')])
    e = reduire(e, { type: 'garder', messageId: 'm1', elementId: 'a', application: application(true) })
    e = reduire(e, { type: 'rejeter', messageId: 'm1', elementId: 'b' })
    const m = e.messages[0] as MessageEntraineur
    expect(phraseCompteur(m.elements)).toBe('2 sur 3 traités')
    expect(compteTraites(m.elements)).toEqual({ traites: 2, total: 3 })
    e = reduire(e, { type: 'annuler', messageId: 'm1', elementId: 'a' })
    e = reduire(e, { type: 'annuler', messageId: 'm1', elementId: 'b' })
    const apres = (e.messages[0] as MessageEntraineur).elements
    expect(apres.map((x) => x.statut)).toEqual(['en_attente', 'en_attente', 'en_attente'])
    expect(apres[0].application).toBeUndefined()
  })
  it('« GARDÉ, MODIFIÉ » ; « Ne s’applique plus » grise l’élément, et il redevient gardable si le plan s’y prête à nouveau', () => {
    let e = avecMessage([element('a'), element('b')])
    e = reduire(e, { type: 'garder', messageId: 'm1', elementId: 'a', application: application(false), modifie: true })
    expect((e.messages[0] as MessageEntraineur).elements[0].modifie).toBe(true)
    e = reduire(e, { type: 'ne_s_applique_plus', messageId: 'm1', perimes: [{ id: 'b', erreur: 'Séance introuvable.' }] })
    expect(elementsRestants((e.messages[0] as MessageEntraineur).elements)).toHaveLength(0)
    e = reduire(e, { type: 'ne_s_applique_plus', messageId: 'm1', perimes: [] })
    expect(elementsRestants((e.messages[0] as MessageEntraineur).elements)).toHaveLength(1)
  })
  it('le niveau du cycle se choisit, présélectionné par la réponse', () => {
    const m = { ...message([element('a')]), niveau: { choisi: 'detaille' as const, pourquoi: 'p' } }
    const e = reduire({ ...ETAT_INITIAL, messages: [m] }, { type: 'choisir_niveau', messageId: 'm1', niveau: 'simple' })
    expect((e.messages[0] as MessageEntraineur).niveau?.choisi).toBe('simple')
  })
  it('annuler le premier élément qui a créé le cycle est bloqué tant que d’autres phases gardées s’y rattachent', () => {
    const els = [element('a', { statut: 'garde', application: application(true) }), element('b', { statut: 'garde', application: application(false) })]
    expect(annulationBloquee(els, 'a')).toBe(true)
    expect(annulationBloquee(els, 'b')).toBe(false)
    expect(annulationBloquee([els[0]], 'a')).toBe(false)
  })
})

describe('états de la saisie', () => {
  it('copier-coller : jamais besoin du réseau ni de clé', () => {
    expect(etatDeLaSaisie('copier_coller', false, false)).toBe('normal')
  })
  it('mode clé : pas de clé, hors ligne, normal', () => {
    expect(etatDeLaSaisie('cle', false, true)).toBe('pas_de_cle')
    expect(etatDeLaSaisie('cle', true, false)).toBe('hors_ligne')
    expect(etatDeLaSaisie('cle', true, true)).toBe('normal')
  })
})

describe('avertissements et sources', () => {
  const av = (extra: Partial<Avertissement>): Avertissement => ({ code: 'W-01', niveau: 'fort', message: 'm', portee: 'seance', source: 's', ...extra })
  it('un avertissement va à l’élément de sa séance, de sa semaine ou de sa phase ; le reste n’est pas perdu', () => {
    const e = element('a', { seanceIds: ['s1'], cible: { ordrePhase: 2, lundi: '2026-11-23' } })
    const liste = [av({ seanceId: 's1' }), av({ code: 'W-13', portee: 'plan', mesocycleOrdre: 2 }), av({ code: 'W-20', portee: 'semaine', lundi: '2026-11-23' }), av({ code: 'W-99', portee: 'plan' })]
    expect(avertissementsDeLElement(e, liste).map((a) => a.code)).toEqual(['W-01', 'W-13', 'W-20'])
    expect(avertissementsDuBrouillon([e], liste).map((a) => a.code)).toEqual(['W-99'])
  })
  it('un livre ne devient jamais une source numérotée : titre seul sous « Lecture conseillée »', () => {
    const s = presenterSources([
      { type: 'synthese', sujet: 'Planification' }, { type: 'livre', titre: 'Escalade Training : les secrets de la planification' },
      { type: 'methode', auteur: 'Bechtel', idee: 'Le lactique juste avant.' }, { type: 'fiche', ficheId: 'puissance-bloc-limite' },
    ], (id) => `Nom de ${id}`)
    expect(s.liste.map((x) => x.texte)).toEqual(['Synthèse du projet : Planification', 'Bechtel : Le lactique juste avant.', 'Fiche « Nom de puissance-bloc-limite »'])
    expect(s.liste.map((x) => x.numero)).toEqual([1, 2, 3])
    expect(s.livres).toEqual(['Escalade Training : les secrets de la planification'])
    expect(s.numeroAffiche(2)).toBeNull()
    expect(s.numeroAffiche(3)).toBe(2)
    expect(s.liste[2].ficheId).toBe('puissance-bloc-limite')
  })
})

describe('phrases', () => {
  it('coût estimé avec le modèle nommé', () => {
    const p = phraseCout('x'.repeat(35_000), 'claude-haiku-5-5')
    expect(p).toMatch(/^Coût estimé : (≈ \d,\d\d \$|moins de 0,01 \$) avec Haiku \(/)
    expect(phraseCout('x', 'claude-sonnet-5-5')).toContain('avec Sonnet')
  })
  it('niveau du cycle', () => {
    expect(phraseNiveauDuCycle('grandes_lignes')).toBe('Niveau : celui du cycle (grandes lignes)')
  })
})
