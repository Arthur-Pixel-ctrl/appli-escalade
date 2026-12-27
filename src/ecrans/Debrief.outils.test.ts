import { describe, expect, it } from 'vitest'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { MROC } from '../donnees/salles.ts'
import {
  comparerEffort, conseilPourLaSuite, effortAttendu, faitsMarquants, motARelire, phraseEtapes, suiteDeLaSeance,
} from './Debrief.outils.ts'

type Resultat = SeanceRealisee['blocs'][number]['resultat']
const blocs = (couleur: string, nombre: number, resultat: Resultat = 'enchaine', essais = 2) =>
  Array.from({ length: nombre }, () => ({ couleur, resultat, essais, objectif: 0 }))
const seance = (date: string, plus: Partial<SeanceRealisee> = {}): SeanceRealisee => ({
  id: date, versionFormat: 1, creeLe: `${date}T19:00:00.000Z`, modifieLe: `${date}T19:00:00.000Z`, date,
  mode: 'libre', nom: 'Séance libre', durete: 'dure', dureeMin: 90, effortPercu: 7, peau: 3, douleur: false,
  etapes: [], objectifs: [], blocs: [], ...plus,
})
const prevue = (date: string, plus: Partial<SeancePlanifiee> = {}): SeancePlanifiee => ({ ...EXEMPLE_SEANCE_PLANIFIEE, id: `p${date}`, date, ...plus })
const jour = '2026-11-17' // un mardi

describe('ce qui ressort d’une séance', () => {
  const faits = (s: SeanceRealisee, avant: SeanceRealisee[]) => faitsMarquants(s, [s, ...avant], MROC, MROC.id)
  const violets = (n: number[]) => n.map((x, i) => seance(`2026-11-0${i + 1}`, { blocs: blocs('Violet', x) }))

  it('dit la première fois qu’une couleur est enchaînée, pas quand plus dur l’a déjà été', () => {
    expect(faits(seance(jour, { blocs: blocs('Rouge', 1) }), violets([2]))).toEqual(['Premier bloc rouge enchaîné à Mroc.'])
    expect(faits(seance(jour, { blocs: blocs('Vert', 1) }), violets([2]))).toEqual([])
  })

  it('dit le premier flash d’une couleur', () => {
    expect(faits(seance(jour, { blocs: blocs('Violet', 1, 'flash', 1) }), violets([2]))).toEqual(['Premier bloc violet flashé à Mroc.'])
  })

  it('dit un record ou un nombre au-dessus de l’habitude, à partir de trois séances', () => {
    const quatre = seance(jour, { blocs: blocs('Violet', 4) })
    expect(faits(quatre, violets([1, 2]))).toEqual([])
    expect(faits(quatre, violets([1, 2, 3]))).toEqual(['4 blocs violets enchaînés : ton record en une séance.'])
    expect(faits(quatre, violets([1, 2, 5]))).toEqual(['4 blocs violets enchaînés, contre 3 d’habitude.'])
  })

  it('ne dit rien d’une séance plus calme, d’une première séance, ni de l’échauffement', () => {
    expect(faits(seance(jour, { blocs: blocs('Violet', 1) }), violets([4, 4, 4]))).toEqual([])
    expect(faits(seance(jour, { blocs: blocs('Violet', 1) }), [])).toEqual([])
    const echauffement = violets([2, 2, 2])
    expect(faits(seance(jour, { blocs: [...blocs('Jaune', 5), ...blocs('Violet', 2)] }), echauffement)).toEqual([])
  })

  it('ne compare ni avec une autre salle, ni avec une séance plus récente', () => {
    const rouge = seance(jour, { blocs: blocs('Rouge', 1) })
    expect(faits(rouge, [seance('2026-11-01', { salleId: 'salle-arkose', blocs: blocs('Rouge', 3) })])).toEqual([])
    expect(faits(rouge, [...violets([1]), seance('2026-11-20', { blocs: blocs('Rouge', 3) })])).toEqual(['Premier bloc rouge enchaîné à Mroc.'])
  })
})

describe('les étapes', () => {
  it('ne nomme que ce qui n’a pas été fait', () => {
    expect(phraseEtapes({ etapes: [] })).toBeNull()
    expect(phraseEtapes({ etapes: [{ titre: 'A', statut: 'faite' }, { titre: 'B', statut: 'faite' }] })).toBe('Tes 2 exercices sont faits.')
    expect(phraseEtapes({ etapes: [{ titre: 'A', statut: 'faite' }, { titre: 'B', statut: 'passee' }] })).toBe('1 exercice sur 2. Pas fait : B.')
  })
})

describe('l’effort', () => {
  it('se compare à la version faite ; une séance libre n’a rien de prévu', () => {
    const plan = prevue(jour, { solo: { ...EXEMPLE_SEANCE_PLANIFIEE.solo, durete: 'legere', effortPrevu: undefined } })
    expect(effortAttendu(seance(jour, { mode: 'solo' }), plan)).toBe(4)
    expect(effortAttendu(seance(jour), undefined)).toBeUndefined()
  })

  it('un point d’écart reste « comme prévu »', () => {
    expect([2, 3, 5, 6].map((e) => comparerEffort(e, 4))).toEqual(['Plus facile que prévu', 'Comme prévu', 'Comme prévu', 'Plus dure que prévu'])
  })
})

describe('le conseil', () => {
  const conseil = (plus: Partial<SeanceRealisee>, attendu?: number) => conseilPourLaSuite(seance(jour, plus), attendu, MROC)
  const rate = blocs('Violet', 1, 'non_enchaine', 6)

  it('après une douleur, aucun', () => { expect(conseil({ douleur: true, blocs: blocs('Rouge', 5) })).toBeNull() })
  it('la peau abîmée passe avant le reste', () => { expect(conseil({ peau: 1, blocs: rate })).toMatch(/peau/) })
  it('une séance légère trop dure passe avant les blocs', () => {
    expect(conseil({ durete: 'legere', effortPercu: 7, blocs: rate }, 4)).toMatch(/devait rester légère/)
  })
  it('après cinq essais, changer de méthode', () => { expect(conseil({ blocs: rate })).toMatch(/violet a résisté à 6 essais/) })
  it('un raté dans la couleur la plus dure se retente, pas un raté plus facile', () => {
    expect(conseil({ blocs: blocs('Violet', 1, 'non_enchaine') })).toMatch(/Retente ton bloc violet/)
    expect(conseil({ blocs: [...blocs('Vert', 1, 'non_enchaine'), ...blocs('Violet', 3)] })).toBeNull()
  })
  it('tout enchaîné : la couleur au-dessus, sauf après une séance légère ou la dernière couleur', () => {
    expect(conseil({ blocs: blocs('Violet', 4) })).toBe('Tu as tout enchaîné : essaie un bloc rouge la prochaine fois.')
    expect(conseil({ durete: 'legere', blocs: blocs('Violet', 4) })).toBeNull()
    expect(conseil({ blocs: blocs('Noir', 4) })).toBeNull()
  })
  it('rien de particulier : rien', () => { expect(conseil({})).toBeNull() })
})

describe('la suite', () => {
  const dure = prevue('2026-11-18', { solo: { ...EXEMPLE_SEANCE_PLANIFIEE.solo, durete: 'dure' } })

  it('compte le repos depuis le jour de la séance, même renseignée plus tard', () => {
    const s = seance(jour, { creeLe: '2026-11-18T21:00:00.000Z' })
    expect(suiteDeLaSeance(s, [s], [], '2026-11-18')).toEqual({ repos: 'Prochaine séance dure à partir de jeudi.', repas: false })
  })

  it('montre la prochaine séance et prévient si elle est dure et trop proche', () => {
    const s = seance(jour)
    expect(suiteDeLaSeance(s, [s], [dure], jour)).toEqual({ prochaine: dure, repos: 'C’est tôt après une séance dure : fais-la légère, ou attends jeudi.', repas: true })
    const jeudi = { ...dure, date: '2026-11-19' }
    expect(suiteDeLaSeance(s, [s], [jeudi], jour)).toEqual({ prochaine: jeudi, repas: true })
  })

  it('se tait dans un vieux débrief, ou quand une autre séance a suivi', () => {
    const s = seance(jour)
    expect(suiteDeLaSeance(s, [s], [dure], '2026-11-19')).toBeNull()
    expect(suiteDeLaSeance(s, [s, seance('2026-11-18')], [], '2026-11-18')).toBeNull()
  })
})

describe('le mot à relire', () => {
  const mot = (date: string, aRetenir: string, qualite?: SeanceRealisee['qualite']) => seance(date, { aRetenir, ...(qualite ? { qualite } : {}) })

  it('d’abord celui du même type de séance, sinon celui de la dernière séance', () => {
    const toutes = [mot('2026-11-10', 'Pieds', 'technique'), mot('2026-11-12', 'Coudes', 'traction_gainage'), mot('2026-11-14', 'Souffler')]
    expect(motARelire(toutes, 'technique', jour)).toBe('Pieds')
    expect(motARelire(toutes, 'mobilite', jour)).toBe('Souffler')
    expect(motARelire([...toutes, seance('2026-11-15')], 'mobilite', jour)).toBeUndefined()
  })

  it('s’oublie après deux mois', () => { expect(motARelire([mot('2026-09-01', 'Pieds', 'technique')], 'technique', jour)).toBeUndefined() })
})
