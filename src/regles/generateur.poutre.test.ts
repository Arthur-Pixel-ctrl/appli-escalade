import { describe, expect, it } from 'vitest'
import type { AccentPhase, Profil } from '../donnees/modele.ts'
import { QUALITES_PHYSIQUES } from '../donnees/modele.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { accentsDeDepart } from '../donnees/semainesTypes.ts'
import { fichesDeLaBibliotheque } from './adaptateur.ts'
import { genererCycle, type EntreesGenerateur } from './generateur.ts'

// PHI-02 : la poutre au choix (H11) et la technique en phase 1 (H12), vues par le générateur.
const fiches = fichesDeLaBibliotheque()

const entrees = (profil: Profil, surcharges: Partial<EntreesGenerateur> = {}): EntreesGenerateur => {
  let compteur = 0
  return {
    profil, douleurs: [], exercicesPerso: [], debut: '2026-11-30', nom: 'Cycle test', seancesParSemaine: profil.seancesParSemaine,
    accents: accentsDeDepart(profil), niveauDetail: 'detaille', aujourdhui: '2026-11-24', maintenant: '2026-11-24T08:00:00.000Z',
    nouvelId: () => `id-${compteur++}`, ...surcharges,
  }
}

const profil = (surcharges: Partial<Profil>): Profil => ({
  ...PROFIL_VIDE, niveauBloc: '7A', niveauVoie: '7a', anneesPratique: 4, experiencePoutre: 'occasionnelle', tractionsStrictes: 12,
  tient15sSur25mm: true, majeur: true, grimpeEnTete: true, seancesParSemaine: 3, lieux: ['salle_bloc', 'salle_voie'], ...surcharges,
})

// Les profils du test : chaque discipline, de la débutante à l'expérimentée, avec et sans poutre.
const PROFILS: { nom: string; profil: Profil }[] = []
for (const disciplinePrincipale of ['bloc', 'voie'] as const) {
  for (const anneesPratique of [0, 1, 4, 8]) {
    for (const poutreChoisie of [true, false]) {
      for (const experiencePoutre of ['aucune', 'reguliere'] as const) {
        for (const seancesParSemaine of [2, 3, 4, 5]) {
          PROFILS.push({
            nom: `${disciplinePrincipale}, ${anneesPratique} an(s), poutre ${poutreChoisie ? 'choisie' : 'non choisie'}, expérience ${experiencePoutre}, ${seancesParSemaine} séances`,
            profil: profil({ disciplinePrincipale, anneesPratique, poutreChoisie, experiencePoutre, seancesParSemaine }),
          })
        }
      }
    }
  }
}

const fichesDe = (plan: ReturnType<typeof genererCycle>) => plan.seances.flatMap((s) => [
  ...s.solo.etapes.map((e) => e.origine!.refId),
  ...(s.groupe?.miniBloc?.etapes.map((e) => e.origine!.refId) ?? []),
])

describe('PHI-02 : le générateur et la poutre', () => {
  it('chaque profil, avec et sans poutre, donne un plan sans avertissement fort (accents de départ)', () => {
    for (const { nom, profil: p } of PROFILS) {
      const plan = genererCycle(entrees(p))
      expect(plan.avertissements.filter((a) => a.niveau === 'fort'), nom).toEqual([])
    }
  })

  it('même chose avec chacun des accents, sans poutre et avec poutre', () => {
    const accents: AccentPhase[] = [...QUALITES_PHYSIQUES, 'technique']
    for (const poutreChoisie of [true, false]) {
      for (const disciplinePrincipale of ['bloc', 'voie'] as const) {
        for (const accent of accents) {
          for (const n of [2, 3, 4, 5]) {
            const p = profil({ disciplinePrincipale, poutreChoisie, seancesParSemaine: n })
            const plan = genererCycle(entrees(p, { accents: [accent, accent, accent] }))
            expect(plan.avertissements.filter((a) => a.niveau === 'fort'), `${disciplinePrincipale} ${accent} ${n} poutre ${poutreChoisie}`).toEqual([])
          }
        }
      }
    }
  })

  it('aucune fiche de poutre générée sans poutre choisie, quel que soit l’accent', () => {
    const accents: AccentPhase[] = [...QUALITES_PHYSIQUES, 'technique']
    for (const accent of accents) {
      for (const n of [2, 3, 4, 5]) {
        const plan = genererCycle(entrees(profil({ poutreChoisie: false, experiencePoutre: 'reguliere', seancesParSemaine: n }), { accents: [accent, accent, accent] }))
        for (const id of fichesDe(plan)) {
          expect(fiches[id].marqueurs ?? [], `${accent} ${n} : ${id}`).not.toContain('poutre')
          expect(fiches[id].contexte?.terrain, `${accent} ${n} : ${id}`).not.toBe('poutre')
        }
      }
    }
  })

  it('poutre non choisie : ST-DOI-06 à la place de ST-DOI-01 et ST-DOI-02, sa variante « entretien » hors accent doigts', () => {
    const doigts = genererCycle(entrees(profil({ poutreChoisie: false }), { accents: ['doigts', 'doigts', 'doigts'] }))
    expect(doigts.seances.some((s) => s.seanceTypeId === 'ST-DOI-06' && s.variante === undefined)).toBe(true)
    expect(doigts.seances.some((s) => s.seanceTypeId === 'ST-DOI-01' || s.seanceTypeId === 'ST-DOI-02')).toBe(false)
    const resistance = genererCycle(entrees(profil({ poutreChoisie: false }), { accents: ['resistance', 'resistance', 'resistance'] }))
    expect(resistance.seances.find((s) => s.seanceTypeId === 'ST-DOI-06')?.variante).toBe('entretien')
  })

  it('poutre non choisie, accent puissance : « avec réglettes d’entretien » à la place de la poutre d’entretien', () => {
    const plan = genererCycle(entrees(profil({ poutreChoisie: false }), { accents: ['puissance', 'puissance', 'puissance'] }))
    const planche = plan.seances.find((s) => s.seanceTypeId === 'ST-PUI-02')
    expect(planche?.variante).toBe('reglettes_entretien')
    expect(plan.seances.some((s) => s.variante === 'poutre_entretien')).toBe(false)
  })

  it('poutre choisie : rien ne change (ST-DOI-02, poutre d’entretien)', () => {
    const plan = genererCycle(entrees(profil({ poutreChoisie: true }), { accents: ['puissance', 'doigts', 'resistance'] }))
    expect(plan.seances.some((s) => s.seanceTypeId === 'ST-DOI-02')).toBe(true)
    expect(plan.seances.some((s) => s.variante === 'poutre_entretien')).toBe(true)
    expect(plan.seances.some((s) => s.seanceTypeId === 'ST-DOI-06')).toBe(false)
  })

  it('sans choix écrit, la poutre est choisie seulement avec une expérience régulière', () => {
    const regulier = genererCycle(entrees(profil({ experiencePoutre: 'reguliere' }), { accents: ['doigts', 'doigts', 'doigts'] }))
    expect(regulier.seances.some((s) => s.seanceTypeId === 'ST-DOI-02')).toBe(true)
    const occasionnel = genererCycle(entrees(profil({ experiencePoutre: 'occasionnelle' }), { accents: ['doigts', 'doigts', 'doigts'] }))
    expect(occasionnel.seances.some((s) => s.seanceTypeId === 'ST-DOI-06')).toBe(true)
  })
})

describe('PHI-02 : une phase technique garde du dur (H12)', () => {
  it('chaque semaine de charge d’une phase technique contient au moins une séance dure, avec ou sans poutre', () => {
    for (const { nom, profil: p } of PROFILS) {
      const plan = genererCycle(entrees(p, { accents: ['technique', 'technique', 'technique'] }))
      const phase = plan.phases[0]
      for (const semaine of [1, 2, 3]) {
        const seances = plan.seances.filter((s) => s.phaseId === phase.id && s.semaine === semaine)
        expect(seances.some((s) => s.solo.durete === 'dure'), `${nom}, semaine ${semaine}`).toBe(true)
      }
    }
  })

  it('en bloc : ST-TEC-04 ; en voie : ST-TEC-03 ; avant un an de pratique : la traction', () => {
    const premiere = (p: Profil) => genererCycle(entrees(p, { accents: ['technique', 'technique', 'technique'] })).seances[0].seanceTypeId
    expect(premiere(profil({ disciplinePrincipale: 'bloc' }))).toBe('ST-TEC-04')
    expect(premiere(profil({ disciplinePrincipale: 'voie', anneesPratique: 4 }))).toBe('ST-TEC-03')
    expect(premiere(profil({ anneesPratique: 0 }))).toBe('ST-TRA-01')
  })

  it('le bloc d’une phase technique sans poutre garde les doigts entretenus : pas de W-13 sur les doigts', () => {
    for (const disciplinePrincipale of ['bloc', 'voie'] as const) {
      for (const n of [2, 3, 4, 5]) {
        const plan = genererCycle(entrees(profil({ disciplinePrincipale, poutreChoisie: false, seancesParSemaine: n }), { accents: ['technique', 'technique', 'technique'] }))
        const w13 = plan.avertissements.filter((a) => a.code === 'W-13' && a.message.includes('force des doigts'))
        expect(w13, `${disciplinePrincipale} ${n}`).toEqual([])
      }
    }
  })
})
