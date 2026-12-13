import { describe, expect, it } from 'vitest'
import type { AccentPhase, PhilosophieCycle, Profil } from '../donnees/modele.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { NOMS_QUALITES } from './reglesParDefaut.ts'
import { accentsDeDepart } from '../donnees/semainesTypes.ts'
import { fichesDeLaBibliotheque } from './adaptateur.ts'
import { genererCycle, type EntreesGenerateur } from './generateur.ts'

// PHI-03 : la philosophie du cycle (H15, H16) vue par le générateur et par le moteur.
const fiches = fichesDeLaBibliotheque()

const entrees = (profil: Profil, philosophie: PhilosophieCycle | undefined, surcharges: Partial<EntreesGenerateur> = {}): EntreesGenerateur => {
  let compteur = 0
  return {
    profil, douleurs: [], exercicesPerso: [], debut: '2026-11-30', nom: 'Cycle test', seancesParSemaine: profil.seancesParSemaine,
    accents: accentsDeDepart(profil, philosophie), ...(philosophie !== undefined ? { philosophie } : {}),
    niveauDetail: 'detaille', aujourdhui: '2026-11-24', maintenant: '2026-11-24T08:00:00.000Z',
    nouvelId: () => `id-${compteur++}`, ...surcharges,
  }
}

const profil = (surcharges: Partial<Profil>): Profil => ({
  ...PROFIL_VIDE, niveauBloc: '7A', niveauVoie: '7a', anneesPratique: 4, experiencePoutre: 'occasionnelle', tractionsStrictes: 12,
  tient15sSur25mm: true, majeur: true, grimpeEnTete: true, seancesParSemaine: 3, lieux: ['salle_bloc', 'salle_voie'], ...surcharges,
})

const PROFILS: { nom: string; profil: Profil }[] = []
for (const disciplinePrincipale of ['bloc', 'voie'] as const) {
  for (const anneesPratique of [0, 1, 4, 8]) {
    for (const poutreChoisie of [true, false]) {
      for (const seancesParSemaine of [2, 3, 4, 5]) {
        PROFILS.push({
          nom: `${disciplinePrincipale}, ${anneesPratique} an(s), poutre ${poutreChoisie ? 'choisie' : 'non choisie'}, ${seancesParSemaine} séances`,
          profil: profil({ disciplinePrincipale, anneesPratique, poutreChoisie, seancesParSemaine }),
        })
      }
    }
  }
}
const ACCENTS: AccentPhase[] = ['doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance', 'technique']

describe('PHI-03 : accents de départ selon la philosophie (A.1 bis)', () => {
  const base = { anneesPratique: 4, poutreChoisie: true }
  it('linéaire : technique, force, puissance (bloc) ou résistance (voie)', () => {
    expect(accentsDeDepart({ ...base, disciplinePrincipale: 'bloc' }, 'lineaire')).toEqual(['technique', 'doigts', 'puissance'])
    expect(accentsDeDepart({ ...base, disciplinePrincipale: 'voie' }, 'lineaire')).toEqual(['technique', 'doigts', 'resistance'])
  })
  it('linéaire sans poutre : la force est la traction et le gainage', () => {
    expect(accentsDeDepart({ anneesPratique: 4, poutreChoisie: false, disciplinePrincipale: 'bloc' }, 'lineaire')).toEqual(['technique', 'traction_gainage', 'puissance'])
    expect(accentsDeDepart({ anneesPratique: 4, poutreChoisie: false, disciplinePrincipale: 'voie' }, 'lineaire')).toEqual(['technique', 'traction_gainage', 'resistance'])
  })
  it('moins d’un an de pratique : même ordre dans les deux philosophies', () => {
    const debutant = { anneesPratique: 0, disciplinePrincipale: 'bloc' as const }
    expect(accentsDeDepart(debutant, 'lineaire')).toEqual(['technique', 'traction_gainage', 'endurance'])
    expect(accentsDeDepart(debutant, 'accent_tournant')).toEqual(['technique', 'traction_gainage', 'endurance'])
  })
  it('sans philosophie, rien ne change (accent tournant)', () => {
    expect(accentsDeDepart({ ...base, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'doigts', 'puissance'])
    expect(accentsDeDepart({ anneesPratique: 4, poutreChoisie: false, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'puissance', 'resistance'])
  })
})

describe('PHI-03 : le générateur dans les deux philosophies', () => {
  for (const philosophie of ['lineaire', 'accent_tournant'] as const) {
    it(`${philosophie} : chaque profil, avec ou sans poutre, donne un plan sans avertissement fort`, () => {
      for (const { nom, profil: p } of PROFILS) {
        const plan = genererCycle(entrees(p, philosophie))
        expect(plan.avertissements.filter((a) => a.niveau === 'fort'), nom).toEqual([])
      }
    })
  }

  it('la philosophie choisie est écrite dans le cycle ; absente, rien n’est écrit', () => {
    const p = profil({})
    expect(genererCycle(entrees(p, 'lineaire')).cycle.philosophie).toBe('lineaire')
    expect(genererCycle(entrees(p, 'accent_tournant')).cycle.philosophie).toBe('accent_tournant')
    expect('philosophie' in genererCycle(entrees(p, undefined)).cycle).toBe(false)
  })

  it('un cycle sans philosophie donne le même plan que l’accent tournant, séance pour séance', () => {
    for (const { nom, profil: p } of PROFILS) {
      const sans = genererCycle(entrees(p, undefined))
      const tournant = genererCycle(entrees(p, 'accent_tournant'))
      expect(sans.seances.map((s) => [s.seanceTypeId, s.variante, s.date]), nom).toEqual(tournant.seances.map((s) => [s.seanceTypeId, s.variante, s.date]))
      expect(sans.avertissements.map((a) => a.code), nom).toEqual(tournant.avertissements.map((a) => a.code))
    }
  })

  it('l’accent tournant ne reçoit pas de technique en tête de séance', () => {
    const plan = genererCycle(entrees(profil({ seancesParSemaine: 4 }), 'accent_tournant', { accents: ['puissance', 'puissance', 'puissance'] }))
    const technique = plan.seances.filter((s) => s.seanceTypeId === 'ST-PUI-01' && s.solo.etapes.some((e) => fiches[e.origine!.refId].qualite === 'technique'))
    expect(technique).toEqual([])
  })
})

describe('PHI-03 : le filet minimal du linéaire (A1b-4, H16)', () => {
  // Deux tests génèrent un cycle complet par profil et par accent : environ 3 s ici, plus de 5 s sur le serveur de
  // publication quand tous les fichiers tournent en même temps. On leur laisse 20 s plutôt que les 5 s par défaut.
  const LONG_MS = 20_000
  const qualitesDe = (s: { solo: { etapes: { origine?: { refId: string } }[] } }) => s.solo.etapes.map((e) => fiches[e.origine!.refId].qualite)

  it('chaque semaine de charge a une séance dure, avec ou sans poutre, quel que soit l’accent', () => {
    for (const { nom, profil: p } of PROFILS) {
      for (const accent of ACCENTS) {
        const plan = genererCycle(entrees(p, 'lineaire', { accents: [accent, accent, accent] }))
        for (const phase of plan.phases) {
          for (const semaine of [1, 2, 3]) {
            const seances = plan.seances.filter((s) => s.phaseId === phase.id && s.semaine === semaine)
            expect(seances.some((s) => s.solo.durete === 'dure'), `${nom} ${accent} semaine ${semaine}`).toBe(true)
          }
        }
        expect(plan.avertissements.filter((a) => a.code === 'W-21'), `${nom} ${accent}`).toEqual([])
      }
    }
  }, LONG_MS)

  it('de la technique à chaque séance de grimpe, des antagonistes chaque semaine de charge', () => {
    for (const { nom, profil: p } of PROFILS) {
      const plan = genererCycle(entrees(p, 'lineaire'))
      for (const s of plan.seances) {
        if (s.seanceTypeId === 'ST-HOR-01') continue // la séance hors grimpe n’a pas de mur
        expect(qualitesDe(s), `${nom} ${s.seanceTypeId}`).toContain('technique')
      }
      for (const phase of plan.phases) {
        for (const semaine of [1, 2, 3]) {
          const seances = plan.seances.filter((s) => s.phaseId === phase.id && s.semaine === semaine)
          const n = seances.flatMap(qualitesDe).filter((q) => q === 'antagonistes').length
          expect(n, `${nom} phase ${phase.ordre} semaine ${semaine}`).toBeGreaterThanOrEqual(1)
        }
      }
    }
  })

  it('la technique vient juste après l’échauffement, avant l’effort principal', () => {
    const plan = genererCycle(entrees(profil({ seancesParSemaine: 4 }), 'lineaire', { accents: ['puissance', 'puissance', 'puissance'] }))
    const pui = plan.seances.find((s) => s.seanceTypeId === 'ST-PUI-01')!
    const q = qualitesDe(pui)
    expect(q.slice(0, 3)).toEqual(['echauffement', 'technique', 'puissance'])
  })

  it('aucun W-13 hors de l’accent : les qualités non entretenues ne sont pas signalées', () => {
    for (const { nom, profil: p } of PROFILS) {
      for (const accent of ACCENTS) {
        const plan = genererCycle(entrees(p, 'lineaire', { accents: [accent, accent, accent] }))
        // Un W-13 reste possible sur l’accent lui-même (ex. doigts avant un an de pratique : séance indisponible), jamais sur une autre qualité.
        const w13 = plan.avertissements.filter((a) => a.code === 'W-13')
        for (const a of w13) expect(a.message, `${nom} ${accent}`).toMatch(new RegExp(`rien pour : ${NOMS_QUALITES[accent]}\\.`))
      }
    }
  }, LONG_MS)

  it('pas de séance d’entretien : la phase n’a que sa qualité, la technique et le dur du filet', () => {
    const plan = genererCycle(entrees(profil({ seancesParSemaine: 4, poutreChoisie: true }), 'lineaire', { accents: ['puissance', 'puissance', 'puissance'] }))
    expect(plan.seances.some((s) => s.seanceTypeId === 'ST-DOI-02' || s.variante === 'poutre_entretien' || s.variante === 'entretien')).toBe(false)
    const tournant = genererCycle(entrees(profil({ seancesParSemaine: 4, poutreChoisie: true }), 'accent_tournant', { accents: ['puissance', 'puissance', 'puissance'] }))
    expect(tournant.seances.some((s) => s.variante === 'poutre_entretien')).toBe(true)
  })
})
