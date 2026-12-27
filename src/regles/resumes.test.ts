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

  it('chacune des 28 séances types (et variantes) donne 2 à 5 parties', () => {
    expect(SEANCES_TYPES).toHaveLength(28)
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

  it('séance type complète : durée, et un carré par exercice, dans l’ordre', () => {
    const r = resumeDeSeance(doigts(), fiches)
    expect(r.dureeMin).toBe(110)
    expect(r.nbExercices).toBe(5)
    expect(r.cases.map((c) => [c.dureeMin, c.qualite, c.principal])).toEqual([
      [35, 'echauffement', false], [8, 'echauffement', false], [7, 'doigts', true], [40, 'puissance', true], [20, 'antagonistes', false],
    ])
  })

  it('l’exercice garde sa fiche d’origine pour ouvrir sa fiche', () => {
    expect(resumeDeSeance(doigts(), fiches).cases[0]).toMatchObject({ titre: 'Échauffement complet', ficheId: 'echauffement-general' })
  })

  it('une étape sans fiche connue prend la couleur de la séance', () => {
    const s = doigts()
    const inconnue = { ...s.solo.etapes[0], titre: 'À moi', origine: { source: 'perso' as const, refId: 'disparu' } }
    expect(resumeDeSeance({ ...s, solo: { ...s.solo, etapes: [inconnue] } }, fiches).cases[0]).toMatchObject({ qualite: 'doigts', principal: false })
  })

  it('le détail est caché quand il n’est qu’une durée, montré quand il apprend quelque chose', () => {
    const { cases } = resumeDeSeance(doigts(), fiches)
    expect(cases[0].detail).toBeUndefined() // « 35 min »
    expect(cases[1].detail).toBe('3 à 8 suspensions')
    expect(cases[3].detail).toBeUndefined() // « 40 min »
  })

  it('le détail est caché quand ses nombres sont déjà ceux du titre, ou quand c’est une durée en fourchette', () => {
    const s = doigts()
    const etape = (titre: string, resume: string) => ({ ...s.solo.etapes[3], titre, resume })
    const avec = (e: ReturnType<typeof etape>) => resumeDeSeance({ ...s, solo: { ...s.solo, etapes: [e] } }, fiches).cases[0].detail
    expect(avec(etape('Volume de blocs 4 × 4', '4 blocs × 4'))).toBeUndefined()
    expect(avec(etape('Antagonistes, 3 séries', '20 min'))).toBeUndefined()
    expect(avec(etape('Marche', '15 à 20 min'))).toBeUndefined()
    expect(avec(etape('Échauffement des doigts', '3 à 8 suspensions'))).toBe('3 à 8 suspensions')
    expect(avec(etape('Bloc limite', ''))).toBeUndefined()
  })

  it('grandes lignes écrites : un carré par partie, son exercice et sa consigne dessous', () => {
    const r = resumeDeSeance(ecrite([
      { titre: 'Mise en route', dureeMin: 30, principal: { source: 'bibliotheque', refId: 'echauffement-general' } },
      { titre: 'Bloc limite sur réglettes', dureeMin: 45, principal: { source: 'bibliotheque', refId: 'puissance-bloc-limite' }, consigne: '4 essais max' },
      { titre: 'À ton idée', dureeMin: 15 },
    ]), fiches)
    expect(r.dureeMin).toBe(90)
    expect(r.nbExercices).toBe(2) // les parties sans exercice principal ne comptent pas
    expect(r.cases).toEqual([
      { titre: 'Mise en route', dureeMin: 30, qualite: 'echauffement', principal: false, detail: 'Échauffement complet', ficheId: 'echauffement-general' },
      { titre: 'Bloc limite sur réglettes', dureeMin: 45, qualite: 'puissance', principal: true, detail: 'Bloc limite · 4 essais max', ficheId: 'puissance-bloc-limite' },
      { titre: 'À ton idée', dureeMin: 15, qualite: 'doigts', principal: false },
    ])
  })

  it('une partie écrite sans exercice prend la couleur de son titre s’il en dit une', () => {
    const r = resumeDeSeance(ecrite([{ titre: 'Antagonistes', dureeMin: 20 }, { titre: 'Retour au calme', dureeMin: 10 }]), fiches)
    expect(r.cases.map((c) => c.qualite)).toEqual(['antagonistes', 'mobilite'])
    expect(r.nbExercices).toBe(0)
  })

  it('séance vide : rien, et pas de nombre d’exercices', () => {
    expect(resumeDeSeance(ecrite([]), fiches)).toEqual({ dureeMin: 0, nbExercices: 0, cases: [] })
  })
})
