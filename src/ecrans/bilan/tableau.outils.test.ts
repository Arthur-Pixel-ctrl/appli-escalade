import { describe, expect, it } from 'vitest'
import type { Cycle, ResultatTest } from '../../donnees/modele.ts'
import { completerProfil } from '../../donnees/profil.ts'
import { testRepere } from '../Bilan.outils.ts'
import {
  apresAppui, bilanDeLaColonne, colonnesDesBilans, colonnesMontrees, comparables, ecartAvec, lireNombre, moisDeColonne, nomDeColonne, prochainTest,
  resultatPrecedent, resumeDeColonne, tableauDesTests, testsHorsBilan, valeurSaisie,
} from './tableau.outils.ts'

const profil = completerProfil({ anneesPratique: 3, tractionsStrictes: 8, majeur: true, experiencePoutre: 'occasionnelle' })
const cycle = (id: string, nom: string, debut: string, plus: Partial<Cycle> = {}): Cycle => ({
  id, nom, debut, versionFormat: 1, creeLe: '2026-01-01T10:00:00Z', modifieLe: '2026-01-01T10:00:00Z',
  nbSemaines: 12, seancesParSemaine: 3, etat: 'valide', avertissementsGardes: [], ...plus,
})
const resultat = (testId: string, date: string, valeur: number, note?: string): ResultatTest => ({
  id: `${testId}-${date}`, versionFormat: 1, creeLe: `${date}T10:00:00Z`, modifieLe: `${date}T10:00:00Z`, testId, date, valeur, ...(note ? { note } : {}),
})
// Automne finit le 6 décembre ; Hiver commence trois semaines plus tard.
const automne = cycle('a', 'Automne', '2026-09-14')
const hiver = cycle('h', 'Hiver', '2026-12-28')
const pied = 'test-mobilite-montee-de-pied'
const resultats = [resultat(pied, '2026-09-10', 88), resultat(pied, '2026-12-26', 92), resultat('bloc-repere-1', '2026-09-10', 8, 'Planche, 6C')]
const tableau = tableauDesTests(profil, [hiver, automne], resultats, [], '2026-12-27')
const ligne = (id: string) => tableau.lignes.find((l) => l.test.id === id)!

describe('les colonnes : un bilan chacune', () => {
  it('deux cycles qui se suivent partagent le bilan du milieu', () => {
    expect(tableau.colonnes.map(nomDeColonne)).toEqual(['Départ Automne', 'Fin Automne, départ Hiver', 'Fin Hiver'])
    expect(tableau.colonnes.map((c) => c.moment)).toEqual(['passe', 'en_cours', 'a_venir'])
    expect([0, 1, 2].map((i) => moisDeColonne(tableau, i, '2026-12-27'))).toEqual(['sept.', 'déc.', 'mars'])
  })
  it('deux cycles trop éloignés gardent chacun leur bilan : un test de fin ne compterait pas toujours au départ suivant', () => {
    expect(colonnesDesBilans([automne, cycle('p', 'Printemps', '2027-01-04')], '2026-12-27')).toHaveLength(4)
  })
  it('la fin jusqu’au dernier jour du cycle, puis le départ du suivant', () => {
    expect(bilanDeLaColonne(tableau.colonnes[1], '2026-12-05').type).toBe('fin')
    expect(bilanDeLaColonne(tableau.colonnes[1], '2026-12-07')).toEqual({ type: 'depart', cycle: hiver })
  })
  it('rien d’ouvert au milieu d’un cycle ; un brouillon ne compte pas ; un cycle abandonné n’a pas de fin', () => {
    expect(colonnesDesBilans([automne], '2026-10-20').map((c) => c.moment)).toEqual(['passe', 'a_venir'])
    expect(colonnesDesBilans([cycle('b', 'Brouillon', '2026-12-28', { etat: 'brouillon' })], '2026-12-27')).toEqual([])
    expect(colonnesDesBilans([{ ...automne, abandonneLe: '2026-10-01' }], '2026-10-20')).toHaveLength(1)
  })
  it('trois colonnes au plus, jusqu’au prochain bilan', () => {
    const quatre = colonnesDesBilans([cycle('e', 'Été', '2026-06-01'), automne, hiver], '2026-12-27')
    expect(quatre.length).toBeGreaterThan(3)
    expect(colonnesMontrees(quatre).map((c) => c.moment)).toEqual(['passe', 'en_cours', 'a_venir'])
  })
  it('sans cycle : pas de tableau, mais les tests hors bilan', () => {
    const vide = tableauDesTests(profil, [], [], [], '2026-12-27')
    expect([vide.lignes, vide.etat, vide.enCours]).toEqual([[], null, -1])
    expect(testsHorsBilan(vide).length).toBeGreaterThan(0)
  })
})

describe('les lignes : un test chacune', () => {
  it('fait, à faire, pas encore, à venir', () => {
    expect(ligne(pied).cases.map((c) => c.etat)).toEqual(['fait', 'fait', 'a_venir'])
    expect(ligne('bloc-repere-1').cases.map((c) => c.etat)).toEqual(['fait', 'a_faire', 'a_venir'])
    expect(ligne('test-suspension-max-7s-20mm').cases[1].etat).toBe('pas_encore')
    expect(ligne('test-suspension-max-7s-20mm').raison).toContain('poutre')
  })
  it('le prochain suit l’ordre de passage et saute les tests passés', () => {
    expect(prochainTest(tableau, new Set())?.test.id).toBe('test-mobilite-ecart-debout')
    expect(prochainTest(tableau, new Set(['test-mobilite-ecart-debout']))?.test.id).toBe('bloc-repere-1')
  })
  it('hors bilan : ce qui manque au tableau, jamais un test d’effort maximal', () => {
    const ids = testsHorsBilan(tableau).map((f) => f.id)
    expect(ids).toContain('test-tractions-cadencees-15-par-min')
    expect(ids).not.toContain('test-tractions-strictes-max') // déjà dans le tableau
    expect(testsHorsBilan(tableau).some((f) => f.marqueurs.includes('maximale'))).toBe(false)
  })
  it('le résumé compte les progrès parmi les tests comparés', () => {
    expect(resumeDeColonne(tableau, 1)).toMatchObject({ compares: 1, enProgres: 1 })
    expect(resumeDeColonne(tableau, 0)).toMatchObject({ compares: 0, enProgres: 0 })
  })
})

describe('comparer deux bilans', () => {
  const avant = resultatPrecedent(ligne(pied), 1)!
  it('l’écart, depuis quand, et le sens du progrès', () => {
    expect(ecartAvec(testRepere(pied)!, avant, { valeur: 92, date: '2026-12-26' })).toEqual({ signe: '+4', texte: '+4 cm depuis septembre', progres: true })
    expect(ecartAvec(testRepere('test-mobilite-ecart-debout')!, { ...avant, valeur: 34 }, { valeur: 31.5, date: '2026-12-26' })).toMatchObject({ signe: '−2,5', progres: true })
  })
  it('stable n’est pas un échec', () => {
    expect(ecartAvec(testRepere(pied)!, avant, { valeur: 88, date: '2026-12-26' })?.texte).toBe('Comme en septembre')
    expect(ecartAvec(testRepere(pied)!, avant, { valeur: 88, date: '2026-09-20' })?.texte).toBe('Comme le 10 septembre')
  })
  it('deux blocs différents ne se comparent pas', () => {
    const bloc = resultats[2]
    expect(comparables(bloc, { note: ' planche, 6c ' })).toBe(true)
    expect(comparables(bloc, {})).toBe(true)
    expect(ecartAvec(testRepere('bloc-repere-1')!, bloc, { valeur: 9, date: '2026-12-26', note: 'Dalle, bleu' })).toBeNull()
  })
})

describe('la saisie', () => {
  it('un appui part du résultat d’avant, puis avance d’un pas', () => {
    expect(apresAppui(testRepere(pied)!, '', 1, 88)).toBe('88,5')
    expect(apresAppui(testRepere('test-traction-lestee-2rm')!, '80', 1)).toBe('82,5')
    expect(apresAppui(testRepere('bloc-repere-1')!, '0', -1)).toBe('0')
  })
  it('lit un nombre à la française, refuse le reste', () => {
    expect([lireNombre('7,54', true), lireNombre('7,5', false), lireNombre('', true), lireNombre('-2', true), lireNombre('abc', true)]).toEqual([7.5, 8, null, null, null])
  })
  it('la grille ne donne son total qu’une fois complète', () => {
    const grille = testRepere('test-grille-technique')!
    expect(valeurSaisie(grille, { texte: '', notes: [3, 4] })).toBeNull()
    expect(valeurSaisie(grille, { texte: '', notes: Array(10).fill(3) })).toBe(30)
  })
})
