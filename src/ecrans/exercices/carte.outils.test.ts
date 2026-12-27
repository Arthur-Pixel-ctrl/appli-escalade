import { describe, expect, it } from 'vitest'
import { entreesDepuis, type ContexteFiltre, type EntreeBibliotheque } from '../../donnees/bibliotheque/filtres.ts'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import { nouveauCycleVide } from '../plan/Plan.outils.ts'
import { nouvelleSeanceVide } from '../plan/VuePhase.outils.ts'
import { etapeDepuisFiche } from '../plan/VueSemaine.outils.ts'
import {
  COLONNES, FILTRES, adresseDepuisVue, basculerFiltre, casesDepuis, chercher, colonneDe, compterAvec, contientExercice, dessinDe, detailDe, exercicesProches,
  exercicesDeLaCarte, exercicesFaits, exercicesPrevus, parFamille, parQualite, passeFiltres, phraseCarte, poserExercice, retirerExercice,
  seancesAVenir, situationDe, vueDepuisAdresse,
} from './carte.outils.ts'

const AUJOURDHUI = '2026-12-22'
const contexte: ContexteFiltre = {
  profil: profilVersVerif({ ...PROFIL_VIDE, niveauBloc: '7B', anneesPratique: 8, experiencePoutre: 'reguliere', tractionsStrictes: 20, tient15sSur25mm: true, majeur: true, grimpeEnTete: true }),
  douleurs: [], aujourdhui: AUJOURDHUI,
}
const debutant: ContexteFiltre = { ...contexte, profil: profilVersVerif({ ...PROFIL_VIDE, anneesPratique: 0 }) }
const entrees = entreesDepuis(BIBLIOTHEQUE, [])
const surLaCarte = exercicesDeLaCarte(entrees)
const VIDE = { faits: new Set<string>(), prevus: new Map<string, string>() }
const cases = (c = contexte, { faits, prevus } = VIDE) => casesDepuis(surLaCarte, c, faits, prevus)
const premier = (garde: (e: EntreeBibliotheque) => boolean) => surLaCarte.find(garde)!

let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-12-14', seancesParSemaine: 3, accents: ['doigts', null, 'traction_gainage'], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const seance = (id: string, semaine: 1 | 2 | 3 | 4, jour: 0 | 1 | 2 | 3 | 4 | 5 | 6, exercices: string[] = []): SeancePlanifiee => {
  const s = nouvelleSeanceVide(cycle, phases[0], semaine, jour, 'm', id)
  return { ...s, solo: { ...s.solo, etapes: exercices.map((x) => etapeDepuisFiche(x, [], [])!) } }
}
const [A, B, C] = surLaCarte.map((e) => e.id)

describe('la carte', () => {
  it('montre chaque exercice une fois, et laisse les tests à part', () => {
    const tests = entrees.filter((e) => e.fiche.estTest)
    expect(surLaCarte).toHaveLength(entrees.length - tests.length)
    expect(new Set(surLaCarte.map((e) => e.id)).size).toBe(surLaCarte.length)
    expect(parFamille(cases()).reduce((total, g) => total + g.cases.length, 0)).toBe(surLaCarte.length)
  })
  it('range par durée dans chaque type', () => {
    for (const g of parFamille(cases())) {
      const colonnes = g.cases.map((c) => colonneDe(c.entree.dureeMin))
      expect(colonnes).toEqual([...colonnes].sort((a, b) => a - b))
    }
  })
  it('les bornes des colonnes', () => {
    expect([1, 10, 11, 20, 21, 40, 41, 120].map(colonneDe)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
    expect(COLONNES).toHaveLength(4)
  })
  it('une fenêtre de type range par qualité', () => {
    const endurance = cases().filter((c) => ['resistance', 'endurance'].includes(c.entree.qualite))
    expect(parQualite(endurance, 'endurance').map((g) => g.nom)).toEqual(['Résistance', 'Endurance'])
  })
})

describe('où tu en es', () => {
  it('« déjà fait » : seulement les étapes faites des séances gardées', () => {
    const r = (id: string, statut: 'faite' | 'passee', supprimeLe?: string) =>
      ({ id, date: AUJOURDHUI, mode: 'solo', etapes: [{ titre: 'x', statut, refId: id }], ...(supprimeLe ? { supprimeLe } : {}) }) as unknown as SeanceRealisee
    expect([...exercicesFaits([r('a', 'faite'), r('b', 'passee'), r('c', 'faite', '2026-12-20')])]).toEqual(['a'])
  })
  it('à venir : ni passée, ni sautée, dans l’ordre des dates', () => {
    const sautee = { ...seance('s', 2, 4), sauteeLe: 'h' }
    const liste = [seance('loin', 3, 1), seance('hier', 2, 0), sautee, seance('demain', 2, 2), seance('jour', 2, 1)]
    expect(seancesAVenir(liste, [], AUJOURDHUI).map((s) => s.id)).toEqual(['jour', 'demain', 'loin'])
  })
  it('« prévu » : la première des trois prochaines séances', () => {
    const liste = [seance('1', 2, 1, [A]), seance('2', 2, 2, [A, B]), seance('3', 2, 3), seance('4', 2, 4, [C])]
    expect([...exercicesPrevus(liste)]).toEqual([[A, '2026-12-22'], [B, '2026-12-23']])
  })
  it('le dessin et les mots disent la même chose', () => {
    const [c] = cases()
    expect([dessinDe(c), situationDe(c)]).toEqual(['a_venir', 'à essayer'])
    expect([dessinDe({ ...c, fait: true }), situationDe({ ...c, fait: true })]).toEqual(['faite', 'déjà fait'])
    const manque = cases(debutant).find((x) => x.etat.manques.length > 0)!
    expect([dessinDe(manque), situationDe(manque)]).toEqual(['manquee', 'pas encore pour toi'])
    expect(detailDe(manque)).toMatch(/^Il te manque : /)
    expect(dessinDe({ ...manque, fait: true })).toBe('faite')
  })
  it('une douleur déclarée l’emporte, même sur un exercice déjà fait', () => {
    const e = premier((x) => x.fiche.contreIndications.includes('coude'))
    const avecDouleur: ContexteFiltre = { ...contexte, douleurs: [{ date: AUJOURDHUI, zone: 'coude', niveau: 'alerte', signes: [] }] }
    const [c] = casesDepuis([e], avecDouleur, new Set([e.id]), new Map())
    expect(dessinDe(c)).toBe('manquee')
    expect(situationDe(c)).toBe('déjà fait, déconseillé en ce moment')
    expect(detailDe(c)).toContain('douleur déclarée (coude)')
    expect(passeFiltres(c, ['pour_toi'])).toBe(false)
  })
})

describe('filtres et recherche', () => {
  it('un seul lieu à la fois, les autres s’ajoutent', () => {
    expect(basculerFiltre(['pour_toi', 'poutre'], 'voie')).toEqual(['pour_toi', 'voie'])
    expect(basculerFiltre(['pour_toi', 'poutre'], 'poutre')).toEqual(['pour_toi'])
  })
  it('le nombre d’un filtre est celui qu’on obtient en le touchant', () => {
    const toutes = cases(debutant)
    for (const f of FILTRES) {
      expect(compterAvec(toutes, ['pour_toi', 'salle'], f.id), f.id)
        .toBe(toutes.filter((c) => passeFiltres(c, ['pour_toi', 'salle'].includes(f.id) ? ['pour_toi', 'salle'] : basculerFiltre(['pour_toi', 'salle'], f.id))).length)
    }
  })
  it('chaque exercice a un lieu : aucun n’est introuvable par le matériel', () => {
    const lieux = FILTRES.filter((f) => f.lieu)
    expect(cases().filter((c) => lieux.filter((f) => f.garde(c)).length !== 1)).toEqual([])
  })
  it('cherche sans accents, dans le nom, l’auteur et la qualité', () => {
    expect(chercher(cases(), 'ECHELLE').length).toBeGreaterThan(0)
    expect(chercher(cases(), 'antagonistes').length).toBeGreaterThan(0)
    expect(chercher(cases(), 'zzz')).toEqual([])
  })
  it('la phrase du haut', () => {
    const un = cases(contexte, { ...VIDE, faits: new Set([A]) })
    expect(phraseCarte(un)).toBe(`${un.length} exercices · ${un.filter((c) => c.convient).length} pour toi · 1 déjà fait`)
    expect(phraseCarte(cases())).not.toContain('déjà')
  })
  it('l’adresse retrouve la vue, et ignore ce qu’elle ne connaît pas', () => {
    expect(adresseDepuisVue([], ' ')).toBe('')
    expect(adresseDepuisVue(['pour_toi', 'poutre'], 'échelle & co')).toMatch(/^\?montrer=pour_toi,poutre&q=/)
    expect(vueDepuisAdresse(adresseDepuisVue(['pour_toi', 'poutre'], 'échelle & co'))).toEqual({ actifs: ['pour_toi', 'poutre'], texte: 'échelle & co' })
    expect(vueDepuisAdresse('?montrer=lune,poutre,voie')).toEqual({ actifs: ['voie'], texte: '' })
  })
})

describe('remplacer un exercice (H42)', () => {
  it('propose les plus proches : même type, même qualité et durée voisine d’abord, jamais ceux déjà là ni ceux qui ne conviennent pas', () => {
    const toutes = cases()
    const cible = toutes.find((c) => c.entree.id === 'endurance-1-on-1-off')!
    const proches = exercicesProches(toutes, cible, [cible.entree.id, 'endurance-arc'])
    expect(proches).toHaveLength(4)
    expect(proches[0].entree.id).toBe('endurance-regeneration-5x3') // 21 min, pour 19
    expect(proches.every((c) => c.convient && ['endurance', 'resistance'].includes(c.entree.qualite))).toBe(true)
    expect(proches.map((c) => c.entree.id)).not.toContain('endurance-arc')
  })
})

describe('ajouter à une séance', () => {
  it('pose l’exercice à la fin, et « Annuler » ne retire que lui', () => {
    const s = seance('s', 2, 1, [A])
    const pose = poserExercice(s, etapeDepuisFiche(A, [], s.solo.etapes)!, 'solo')
    expect(pose.seance.solo.etapes).toHaveLength(2)
    expect(contientExercice(pose.seance, A)).toBe(true)
    expect(retirerExercice(pose.seance, pose.etapeId, 'solo')).toEqual(s)
  })
  it('dans le mini-bloc aussi', () => {
    const s: SeancePlanifiee = { ...seance('s', 2, 1), groupe: { nom: 'Groupe', durete: 'legere', reposConseilleS: 60, objectifs: [], miniBloc: { moment: 'avant', etapes: [] } } }
    const pose = poserExercice(s, etapeDepuisFiche(B, [], [])!, 'minibloc')
    expect(pose.seance.groupe?.miniBloc?.etapes).toHaveLength(1)
    expect(contientExercice(pose.seance, B)).toBe(true)
    expect(retirerExercice(pose.seance, pose.etapeId, 'minibloc')).toEqual(s)
  })
})
