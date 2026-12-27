import { describe, expect, it } from 'vitest'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { Cycle, ResultatTest, SeanceRealisee } from '../donnees/modele.ts'
import { completerProfil, type Profil } from '../donnees/profil.ts'
import {
  bilanDuMoment, comparer, etapesDuBilan, etatDuBilan, fenetreDuBilan, NOM_BILAN, profilApresTractions, testRepere, TESTS_REPERES, totalGrille,
} from './Bilan.outils.ts'

// Un grimpeur adulte, 3 ans de pratique, 8 tractions, sans poutre régulière : le cas d'Arthur sans poutre.
const profil: Profil = completerProfil({ anneesPratique: 3, tractionsStrictes: 8, majeur: true, experiencePoutre: 'occasionnelle' })
const cycle: Cycle = {
  id: 'c1', versionFormat: 1, creeLe: '2026-12-01T10:00:00Z', modifieLe: '2026-12-01T10:00:00Z',
  nom: 'Hiver', debut: '2026-12-14', nbSemaines: 12, seancesParSemaine: 3, etat: 'valide', avertissementsGardes: [],
}
let n = 0
const resultat = (testId: string, date: string, valeur: number): ResultatTest => ({
  id: `r${n++}`, versionFormat: 1, creeLe: `${date}T10:00:00Z`, modifieLe: `${date}T10:00:00Z`, testId, date, valeur,
})
const ids = (p: Profil, type: 'depart' | 'fin' = 'depart', departs: ResultatTest[] = []) =>
  etapesDuBilan(p, type, departs).etapes.flatMap((e) => e.mesures.map((m) => m.id))

describe('bilan de départ et de fin (H14)', () => {
  it('chaque mesure renvoie à une fiche de test qui existe', () => {
    for (const t of TESTS_REPERES) expect(protocoleParId(t.ficheId)?.estTest, t.id).toBe(true)
  })

  it('sans poutre choisie : pas de suspension maximale, et la ligne dit pourquoi (H11)', () => {
    const { etapes, nonProposees } = etapesDuBilan(profil, 'depart')
    expect(etapes.map((e) => e.ficheId)).not.toContain('test-suspension-max-7s-20mm')
    expect(nonProposees).toContainEqual(expect.objectContaining({ titre: 'Suspension maximale lestée', raison: 'la poutre ne fait pas partie de tes objectifs' }))
  })

  it('H11 : le choix écrit de la poutre l’emporte sur l’expérience, dans le bilan comme ailleurs', () => {
    const fort = completerProfil({ ...profil, experiencePoutre: 'reguliere', tient15sSur25mm: true, tractionsStrictes: 12 })
    expect(ids({ ...fort, poutreChoisie: false })).not.toContain('test-suspension-max-7s-20mm')
    expect(ids({ ...fort, poutreChoisie: true })).toContain('test-suspension-max-7s-20mm')
  })

  it('ordre de passage : mobilité, blocs repères, powerslap, tractions, suspension 20 mm, bras fléchis, grille technique en dernier', () => {
    expect(ids(profil)).toEqual([
      'test-mobilite-montee-de-pied', 'test-mobilite-ecart-debout', 'bloc-repere-1', 'bloc-repere-2', 'test-powerslap',
      'test-tractions-strictes-max', 'test-suspension-poids-du-corps-20mm', 'test-suspension-bras-flechis',
      'test-grille-technique',
    ])
  })

  it('avec la poutre régulière et les prérequis : suspension maximale et traction lestée', () => {
    const fort = completerProfil({ ...profil, experiencePoutre: 'reguliere', tient15sSur25mm: true, tractionsStrictes: 12 })
    const liste = ids(fort)
    expect(liste).toContain('test-suspension-max-7s-20mm')
    expect(liste).toContain('test-traction-lestee-2rm')
    expect(liste).not.toContain('test-tractions-strictes-max')
  })

  it('au bilan de fin : la même traction qu’au départ, et les tractions cadencées en plus', () => {
    const fort = completerProfil({ ...profil, tractionsStrictes: 12 })
    const depart = [resultat('test-tractions-strictes-max', '2026-12-10', 12)]
    const liste = ids(fort, 'fin', depart)
    expect(liste).toContain('test-tractions-strictes-max')
    expect(liste).not.toContain('test-traction-lestee-2rm')
    expect(liste).toContain('test-tractions-cadencees-15-par-min')
  })

  it('tractions non renseignées (le profil ne les demande plus) : le bilan propose les tractions propres pour les mesurer', () => {
    const inconnu = completerProfil({ anneesPratique: 3, majeur: true })
    const { etapes, nonProposees } = etapesDuBilan(inconnu, 'depart')
    expect(etapes.map((e) => e.ficheId)).toContain('test-blocs-reperes')
    expect(etapes.map((e) => e.ficheId)).toContain('test-tractions-strictes-max')
    // Le powerslap attend le nombre de tractions, et la ligne dit où le trouver.
    expect(nonProposees.find((e) => e.titre === 'Powerslap')?.raison).toBe('il faut 5 tractions strictes (ton test de tractions propres le dira)')
  })

  it('zéro traction connue : pas de test de traction, et la ligne dit pourquoi', () => {
    const { etapes, nonProposees } = etapesDuBilan(completerProfil({ ...profil, tractionsStrictes: 0 }), 'depart')
    expect(etapes.map((e) => e.ficheId)).not.toContain('test-tractions-strictes-max')
    expect(nonProposees.map((e) => e.titre)).toContain('Tractions propres au maximum')
  })

  it('10 tractions propres mesurées dans ce bilan : elles restent affichées et la traction lestée s’ajoute juste après', () => {
    const apres = completerProfil({ ...profil, tractionsStrictes: 12 })
    const mesures = new Set(['test-tractions-strictes-max'])
    const liste = etapesDuBilan(apres, 'depart', [], mesures).etapes.map((e) => e.ficheId)
    expect(liste.indexOf('test-traction-lestee-2rm')).toBe(liste.indexOf('test-tractions-strictes-max') + 1)
    // Par l'état : la mesure du jour compte comme faite, la lestée reste à faire.
    const etat = etatDuBilan(apres, cycle, 'depart', [resultat('test-tractions-strictes-max', '2026-12-13', 12)], [])
    expect(etat.faites.has('test-tractions-strictes-max')).toBe(true)
    expect(etat.etapes.map((e) => e.ficheId)).toContain('test-traction-lestee-2rm')
  })

  it('suspension au poids du corps : 20 mm ; au bilan de fin, 30 mm si le départ s’est fait sur 30 mm', () => {
    expect(ids(profil)).not.toContain('test-suspension-poids-du-corps-30mm')
    const depart30 = [resultat('test-suspension-poids-du-corps-30mm', '2026-12-10', 45)]
    expect(ids(profil, 'fin', depart30)).toContain('test-suspension-poids-du-corps-30mm')
    expect(ids(profil, 'fin', depart30)).not.toContain('test-suspension-poids-du-corps-20mm')
    const depart20 = [resultat('test-suspension-poids-du-corps-20mm', '2026-12-10', 25)]
    expect(ids(profil, 'fin', depart20)).toContain('test-suspension-poids-du-corps-20mm')
  })

  it('un bilan de fin de 20 jours avant le début sert de départ ; de 35 jours, non', () => {
    const toutes = (date: string) => ids(profil).map((id) => resultat(id, date, 10))
    expect(etatDuBilan(profil, cycle, 'depart', toutes('2026-11-24'), []).termine).toBe(true)
    const ancien = etatDuBilan(profil, cycle, 'depart', toutes('2026-11-09'), [])
    expect(ancien.termine).toBe(false)
    expect(ancien.faites.size).toBe(0)
  })

  it('un test manquant seul reste à faire', () => {
    const presque = ids(profil).filter((id) => id !== 'test-powerslap').map((id) => resultat(id, '2026-12-10', 10))
    const etat = etatDuBilan(profil, cycle, 'depart', presque, [])
    expect(etat.termine).toBe(false)
    expect(etat.faites.has('test-powerslap')).toBe(false)
    expect(etat.faites.size).toBe(ids(profil).length - 1)
  })

  it('« Terminer mon bilan » le clôt même avec des tests pas faits', () => {
    const seance = { id: 's1', nom: NOM_BILAN.depart, date: '2026-12-12' } as SeanceRealisee
    expect(etatDuBilan(profil, cycle, 'depart', [], [seance]).termine).toBe(true)
  })

  it('fenêtres : départ du 16 nov. au 20 déc. ; fin de la dernière semaine à 28 jours après', () => {
    expect(fenetreDuBilan(cycle, 'depart')).toEqual({ du: '2026-11-16', au: '2026-12-20' })
    expect(fenetreDuBilan(cycle, 'fin')).toEqual({ du: '2027-03-01', au: '2027-04-04' })
  })

  it('quel bilan proposer : départ jusqu’à la fin de la semaine 1, fin en dernière semaine, rien entre les deux', () => {
    expect(bilanDuMoment(cycle, '2026-11-15')).toBeNull() // plus de 28 jours avant : le résultat ne compterait pas
    expect(bilanDuMoment(cycle, '2026-12-09')).toBe('depart')
    expect(bilanDuMoment(cycle, '2026-12-20')).toBe('depart')
    expect(bilanDuMoment(cycle, '2027-01-15')).toBeNull()
    expect(bilanDuMoment(cycle, '2027-03-01')).toBe('fin')
    expect(bilanDuMoment({ ...cycle, etat: 'brouillon' }, '2026-12-09')).toBeNull()
  })

  it('comparer : le sens du progrès suit le test, et rien ne bouge = « = »', () => {
    expect(comparer(testRepere('test-tractions-strictes-max')!, 12, 15)).toEqual({ texte: '12 → 15 tractions', ecart: '+3', progres: true })
    expect(comparer(testRepere('test-mobilite-ecart-debout')!, 31, 28)).toEqual({ texte: '31 → 28 cm', ecart: '−3 cm', progres: true })
    expect(comparer(testRepere('test-suspension-bras-flechis')!, 38, 38).ecart).toBe('=')
  })
})

describe('totalGrille', () => {
  it('le total sur 50 n’existe qu’une fois les 10 points notés', () => {
    const dix = [4, 3, 3, 2, 4, 3, 5, 2, 3, 4]
    expect(totalGrille(dix, 10)).toBe(33)
    const neuf: (number | undefined)[] = [...dix]
    neuf[6] = undefined
    expect(totalGrille(neuf, 10)).toBeNull()
    expect(totalGrille([], 10)).toBeNull()
  })
})

describe('profilApresTractions', () => {
  it('le test des tractions propres remplit le prérequis du profil', () => {
    expect(profilApresTractions(completerProfil({ tractionsStrictes: null }), [{ testId: 'test-tractions-strictes-max', valeur: 11 }])?.tractionsStrictes).toBe(11)
    expect(profilApresTractions(profil, [{ testId: 'test-tractions-strictes-max', valeur: 52 }])?.tractionsStrictes).toBe(40)
  })
  it('rien à enregistrer sans résultat de tractions ou avec le même nombre', () => {
    expect(profilApresTractions(profil, [{ testId: 'test-powerslap', valeur: 3 }])).toBeNull()
    expect(profilApresTractions(profil, [{ testId: 'test-tractions-strictes-max', valeur: 8 }])).toBeNull()
  })
})
