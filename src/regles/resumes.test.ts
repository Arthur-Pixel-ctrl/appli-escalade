import { describe, expect, it } from 'vitest'
import type { VersionSolo } from '../donnees/modele.ts'
import { LONGUEUR_MAX_RECOMMANDATION, NB_PARTIES_MAX } from '../donnees/niveaux.ts'
import { SEANCES_TYPES, seanceTypeParId } from '../donnees/seancesTypes.ts'
import { fichesDeLaBibliotheque } from './adaptateur.ts'
import { seanceDepuisType } from './passerelles.ts'
import { groupesDepuisEtapes, partiesAffichees, partiesDepuisEtapes, recommandationAffichee, recommandationParDefaut, resumeDeSeance } from './resumes.ts'

const fiches = fichesDeLaBibliotheque()
const base = { id: 's', cycleId: 'c', phaseId: 'p', semaine: 1 as const, date: '2026-11-24', maintenant: '2026-11-24T08:00:00.000Z' }
const depuisType = (id: string, variante?: string) => seanceDepuisType(seanceTypeParId(id)!, variante, base)

describe('partiesDepuisEtapes', () => {
  it('ST-DOI-02 : 3 parties de 43, 47 et 20 min', () => {
    const s = depuisType('ST-DOI-02')
    const parties = partiesDepuisEtapes(s.solo.etapes, s.qualite, fiches)
    expect(parties.map((p) => p.titre)).toEqual(['Échauffement', 'Effort principal', 'Antagonistes'])
    expect(parties.map((p) => p.dureeMin)).toEqual([43, 47, 20])
    expect(parties[1].consigne).toContain('Bloc limite')
    expect(parties[1].principal?.refId).toBeDefined()
  })

  it('ST-END-01 : échauffement, technique, effort principal, retour au calme', () => {
    const s = depuisType('ST-END-01')
    const titres = partiesDepuisEtapes(s.solo.etapes, s.qualite, fiches).map((p) => p.titre)
    expect(titres).toEqual(['Échauffement', 'Technique', 'Effort principal', 'Retour au calme'])
  })

  it('chacune des 26 séances types (et variantes) donne 2 à 5 parties', () => {
    expect(SEANCES_TYPES).toHaveLength(26)
    for (const st of SEANCES_TYPES) {
      for (const variante of [undefined, ...Object.keys(st.variantes)]) {
        const s = seanceDepuisType(st, variante, base)
        const n = partiesDepuisEtapes(s.solo.etapes, s.qualite, fiches).length
        expect(n, `${st.id} ${variante ?? ''}`).toBeGreaterThanOrEqual(2)
        expect(n, `${st.id} ${variante ?? ''}`).toBeLessThanOrEqual(5)
      }
    }
  })

  it('une étape sans fiche connue va en Complément, sans exercice principal', () => {
    const s = depuisType('ST-DOI-02')
    const sansOrigine = s.solo.etapes.map((e) => ({ ...e, origine: undefined }))
    const parties = partiesDepuisEtapes(sansOrigine, s.qualite, fiches)
    expect(parties).toHaveLength(1)
    expect(parties[0].titre).toBe('Complément')
    expect(parties[0].principal).toBeUndefined()
  })

  it('jamais plus de 5 parties, même si les familles alternent', () => {
    const s = depuisType('ST-DOI-02')
    const [a, b] = [s.solo.etapes[0], s.solo.etapes[4]] // échauffement, antagonistes
    const alterne = [a, b, a, b, a, b, a].map((e, i) => ({ ...e, id: `e${i}` }))
    expect(partiesDepuisEtapes(alterne, s.qualite, fiches)).toHaveLength(NB_PARTIES_MAX)
  })

  it('sans étape : aucune partie', () => {
    expect(partiesDepuisEtapes([], 'doigts', fiches)).toEqual([])
  })
})

describe('recommandations', () => {
  const vide: VersionSolo = { nom: 'x', etapes: [], durete: 'legere' }

  it('avec des étapes : les titres de l\'effort principal', () => {
    const s = depuisType('ST-DOI-02')
    const r = recommandationParDefaut(s.solo, s.qualite, 'dure', fiches)
    expect(r).toContain('Bloc limite')
    expect(r.length).toBeLessThanOrEqual(LONGUEUR_MAX_RECOMMANDATION)
  })

  it('avec des parties écrites : les deux premières reliées par « puis »', () => {
    const v: VersionSolo = { ...vide, parties: [{ titre: 'A', dureeMin: 10 }, { titre: 'B', dureeMin: 10 }, { titre: 'C', dureeMin: 10 }] }
    expect(recommandationParDefaut(v, 'doigts', 'dure', fiches)).toBe('A puis B')
  })

  it('sans rien : phrase prudente', () => {
    expect(recommandationParDefaut(vide, 'endurance', 'legere', fiches)).toBe('Séance endurance, légère : grimpe à ton idée.')
    expect(recommandationParDefaut(vide, 'doigts', 'dure', fiches)).toBe('Séance force des doigts, dure : grimpe à ton idée.')
  })

  it('une recommandation trop longue est coupée à 120 caractères', () => {
    const v: VersionSolo = { ...vide, parties: [{ titre: 'x'.repeat(100), dureeMin: 10 }, { titre: 'y'.repeat(100), dureeMin: 10 }] }
    expect(recommandationParDefaut(v, 'doigts', 'dure', fiches).length).toBe(LONGUEUR_MAX_RECOMMANDATION)
  })

  it('l\'écrit l\'emporte sur le calculé', () => {
    const s = depuisType('ST-DOI-02')
    expect(recommandationAffichee({ ...s.solo, recommandation: 'Ma ligne' }, s.qualite, 'dure', fiches)).toBe('Ma ligne')
    const sans = { ...s.solo, recommandation: undefined }
    expect(recommandationAffichee(sans, s.qualite, 'dure', fiches)).toBe(recommandationParDefaut(sans, s.qualite, 'dure', fiches))
    const parties = [{ titre: 'Écrite', dureeMin: 30 }]
    expect(partiesAffichees({ ...s.solo, parties }, s.qualite, fiches)).toBe(parties)
    expect(partiesAffichees(s.solo, s.qualite, fiches)).toHaveLength(3)
  })
})

describe('groupesDepuisEtapes', () => {
  it('garde la liste des étapes de chaque partie, dans le même ordre que partiesDepuisEtapes', () => {
    const s = depuisType('ST-DOI-02')
    const groupes = groupesDepuisEtapes(s.solo.etapes, s.qualite, fiches)
    expect(groupes.map((g) => g.famille)).toEqual(['Échauffement', 'Effort principal', 'Antagonistes'])
    expect(groupes.map((g) => g.etapes.length)).toEqual([2, 2, 1])
    expect(groupes.flatMap((g) => g.etapes)).toEqual(s.solo.etapes)
    expect(partiesDepuisEtapes(s.solo.etapes, s.qualite, fiches).map((p) => p.titre)).toEqual(groupes.map((g) => g.famille))
  })
})

describe('resumeDeSeance', () => {
  const doigts = () => depuisType('ST-DOI-02')
  const ecrite = (parties: NonNullable<VersionSolo['parties']>, durete: 'dure' | 'legere' = 'dure') => {
    const s = doigts()
    return { ...s, solo: { ...s.solo, durete, etapes: [], parties } }
  }

  it('séance type complète : durée, 5 exercices, 3 parties', () => {
    const r = resumeDeSeance(doigts(), fiches)
    expect(r.dureeMin).toBe(110)
    expect(r.nbExercices).toBe(5)
    expect(r.parties.map((p) => [p.titre, p.dureeMin])).toEqual([['Échauffement', 43], ['Effort principal', 47], ['Antagonistes', 20]])
    expect(r.parties.map((p) => p.exercices.length)).toEqual([2, 2, 1])
    expect(r.parties.every((p) => p.consigne === undefined)).toBe(true)
  })

  it('l’exercice garde sa fiche d’origine pour ouvrir sa fiche', () => {
    const r = resumeDeSeance(doigts(), fiches)
    expect(r.parties[0].exercices[0]).toMatchObject({ titre: 'Échauffement complet', ficheId: 'echauffement-general' })
  })

  it('intensité : échauffement 1, antagonistes 2, effort principal 4 si dure', () => {
    expect(resumeDeSeance(doigts(), fiches).parties.map((p) => p.intensite)).toEqual([1, 4, 2])
  })

  it('intensité : l’effort principal est à 3 si la séance est légère', () => {
    const s = doigts()
    const legere = { ...s, solo: { ...s.solo, durete: 'legere' as const } }
    expect(resumeDeSeance(legere, fiches).parties.map((p) => p.intensite)).toEqual([1, 3, 2])
  })

  it('la durée d’un exercice n’est donnée que si sa partie en a plusieurs', () => {
    const [echauffement, effort, antagonistes] = resumeDeSeance(doigts(), fiches).parties
    expect(echauffement.exercices.map((e) => e.dureeMin)).toEqual([35, 8])
    expect(effort.exercices.map((e) => e.dureeMin)).toEqual([7, 40])
    expect(antagonistes.exercices[0].dureeMin).toBeUndefined()
  })

  it('le détail est caché quand il n’est qu’une durée', () => {
    const [echauffement, effort, antagonistes] = resumeDeSeance(doigts(), fiches).parties
    expect(echauffement.exercices[0].detail).toBeUndefined() // « 35 min »
    expect(effort.exercices[1].detail).toBeUndefined() // « 40 min »
    expect(antagonistes.exercices[0].detail).toBeUndefined() // « 20 min »
  })

  it('le détail est montré quand il apprend quelque chose', () => {
    const [echauffement] = resumeDeSeance(doigts(), fiches).parties
    expect(echauffement.exercices[1].detail).toBe('3 à 8 suspensions')
  })

  it('le détail est caché quand ses nombres sont déjà ceux du titre, ou quand c’est une durée en fourchette', () => {
    const s = doigts()
    const etape = (titre: string, resume: string) => ({ ...s.solo.etapes[3], titre, resume })
    const avec = (...etapes: ReturnType<typeof etape>[]) => resumeDeSeance({ ...s, solo: { ...s.solo, etapes } }, fiches).parties.flatMap((p) => p.exercices.map((e) => e.detail))
    expect(avec(etape('Volume de blocs 4 × 4', '4 blocs × 4'))).toEqual([undefined])
    expect(avec(etape('Antagonistes, 3 séries', '20 min'))).toEqual([undefined])
    expect(avec(etape('Marche', '15 à 20 min'))).toEqual([undefined])
    expect(avec(etape('Échauffement des doigts', '3 à 8 suspensions'))).toEqual(['3 à 8 suspensions'])
    expect(avec(etape('Bloc limite', ''))).toEqual([undefined])
  })

  it('grandes lignes écrites : la famille vient de l’exercice principal, le nom de sa fiche', () => {
    const s = ecrite([
      { titre: 'Mise en route', dureeMin: 30, principal: { source: 'bibliotheque', refId: 'echauffement-general' } },
      { titre: 'Bloc limite sur réglettes', dureeMin: 45, principal: { source: 'bibliotheque', refId: 'puissance-bloc-limite' }, consigne: '4 essais max' },
      { titre: 'À ton idée', dureeMin: 15 },
    ])
    const r = resumeDeSeance(s, fiches)
    expect(r.dureeMin).toBe(90)
    expect(r.nbExercices).toBe(2) // les parties sans exercice principal ne comptent pas
    expect(r.parties.map((p) => p.titre)).toEqual(['Mise en route', 'Bloc limite sur réglettes', 'À ton idée'])
    expect(r.parties.map((p) => p.famille)).toEqual(['Échauffement', 'Effort principal', 'Complément'])
    expect(r.parties.map((p) => p.intensite)).toEqual([1, 4, 2])
    expect(r.parties[0].exercices).toEqual([{ titre: fiches['echauffement-general'].nom, ficheId: 'echauffement-general' }])
    expect(r.parties[1].consigne).toBe('4 essais max')
    expect(r.parties[2].exercices).toEqual([])
  })

  it('une partie écrite sans exercice principal prend la famille de son titre s’il en est une', () => {
    const r = resumeDeSeance(ecrite([{ titre: 'Antagonistes', dureeMin: 20 }, { titre: 'Retour au calme', dureeMin: 10 }]), fiches)
    expect(r.parties.map((p) => p.famille)).toEqual(['Antagonistes', 'Retour au calme'])
    expect(r.nbExercices).toBe(0)
  })

  it('séance simple écrite : une seule partie « Séance »', () => {
    const r = resumeDeSeance(ecrite([{ titre: 'Séance', dureeMin: 90, principal: { source: 'bibliotheque', refId: 'puissance-bloc-limite' } }]), fiches)
    expect(r.parties).toHaveLength(1)
    expect(r.parties[0]).toMatchObject({ titre: 'Séance', famille: 'Effort principal', dureeMin: 90 })
    expect(r.nbExercices).toBe(1)
    expect(r.dureeMin).toBe(90)
  })

  it('séance vide : rien, et pas de nombre d’exercices', () => {
    expect(resumeDeSeance(ecrite([]), fiches)).toEqual({ dureeMin: 0, nbExercices: 0, parties: [] })
  })
})
