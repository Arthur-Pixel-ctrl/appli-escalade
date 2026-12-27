import { describe, expect, it } from 'vitest'
import type { AccentPhase } from './modele.ts'
import type { JourSemaine } from './profil.ts'
import { marqueursSeanceType, seanceTypeParId, type SeanceType } from './seancesTypes.ts'
import { accentsDeDepart, semaineType, type ChoixSeance } from './semainesTypes.ts'

const ACCENTS: AccentPhase[] = ['doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance', 'technique']
const NOMBRES = [2, 3, 4, 5] as const
const ORDRE_JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

const stDe = (id: string): SeanceType => {
  const st = seanceTypeParId(id)
  if (st === undefined) throw new Error(`Séance type introuvable : ${id}`)
  return st
}

// Les jours des semaines types de la synthèse (A.3.4 à A.3.7) : l'ordre des cases y garde 48 h entre deux efforts maximaux.
// Sur les jours choisis par le grimpeur, c'est le générateur qui espace les séances (generateur.jours.test.ts).
const JOURS_DE_REFERENCE: Record<2 | 3 | 4 | 5, JourSemaine[]> = {
  2: ['mardi', 'samedi'],
  3: ['mardi', 'jeudi', 'samedi'],
  4: ['lundi', 'mardi', 'jeudi', 'samedi'],
  5: ['lundi', 'mardi', 'jeudi', 'vendredi', 'samedi'],
}

const estMaximale = (c: ChoixSeance): boolean =>
  marqueursSeanceType(stDe(c.seanceTypeId), 'solo', c.variante).includes('maximale')

describe('semaines types : identifiants et variantes', () => {
  it('chaque séance et chaque variante citée existent dans le catalogue', () => {
    for (const accent of ACCENTS) {
      for (const n of NOMBRES) {
        for (const cas of semaineType(accent, n)) {
          for (const c of cas) {
            const st = stDe(c.seanceTypeId)
            if (c.variante !== undefined) expect(st.variantes[c.variante], `${c.seanceTypeId}/${c.variante}`).toBeDefined()
          }
        }
      }
    }
  })
})

describe('semaines types : nombre de cases', () => {
  it('chaque accent a autant de cases que de séances annoncées, et aucune case vide', () => {
    for (const accent of ACCENTS) {
      for (const n of NOMBRES) {
        const cases = semaineType(accent, n)
        expect(cases, `${accent} ${n}`).toHaveLength(n)
        for (const cas of cases) expect(cas.length).toBeGreaterThan(0)
      }
    }
  })

  it('à 5 séances, la 4e case est la séance hors grimpe', () => {
    const cinq = semaineType('doigts', 5)
    expect(cinq).toHaveLength(5)
    expect(cinq[3]).toEqual([{ seanceTypeId: 'ST-HOR-01' }])
  })
})

describe('semaines types : espacement des séances maximales', () => {
  // Jours d'un nombre de séances : 2 écarts de 48 h minimum entre deux séances maximales, y compris d'une semaine à l'autre.
  it.each(ACCENTS.flatMap((accent) => NOMBRES.map((n) => [accent, n] as const)))(
    '%s à %i séances : 48 h entre deux séances maximales',
    (accent, n) => {
      const jours = JOURS_DE_REFERENCE[n]
      const cases = semaineType(accent, n)
      const indices = cases
        .map((cas, i) => ({ index: ORDRE_JOURS.indexOf(jours[i]!), maximale: cas.some(estMaximale) }))
        .filter((x) => x.maximale)
        .map((x) => x.index)
      for (let i = 0; i + 1 < indices.length; i++) {
        expect(indices[i + 1]! - indices[i]!).toBeGreaterThanOrEqual(2)
      }
      if (indices.length >= 2) {
        expect(indices[0]! + 7 - indices[indices.length - 1]!).toBeGreaterThanOrEqual(2)
      }
    },
  )
})

describe('accentsDeDepart (A.2, H11 et H12)', () => {
  it('moins d\'un an de pratique : technique, traction et gainage, endurance', () => {
    expect(accentsDeDepart({ anneesPratique: 0.5, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'traction_gainage', 'endurance'])
    expect(accentsDeDepart({ anneesPratique: 0.5, disciplinePrincipale: 'voie', poutreChoisie: true })).toEqual(['technique', 'traction_gainage', 'endurance'])
  })

  it('bloc sans poutre : technique, puissance, résistance', () => {
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'puissance', 'resistance'])
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'bloc', experiencePoutre: 'occasionnelle' })).toEqual(['technique', 'puissance', 'resistance'])
  })

  it('bloc avec poutre : technique, doigts, puissance', () => {
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'bloc', poutreChoisie: true })).toEqual(['technique', 'doigts', 'puissance'])
    // Sans choix écrit, l'expérience régulière suffit.
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'bloc', experiencePoutre: 'reguliere' })).toEqual(['technique', 'doigts', 'puissance'])
  })

  it('voie sans poutre : technique, endurance, résistance ; avec poutre : technique, doigts, résistance', () => {
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'voie' })).toEqual(['technique', 'endurance', 'resistance'])
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'voie', poutreChoisie: true })).toEqual(['technique', 'doigts', 'resistance'])
  })

  it('un choix écrit l\'emporte sur l\'expérience', () => {
    expect(accentsDeDepart({ anneesPratique: 3, disciplinePrincipale: 'bloc', experiencePoutre: 'reguliere', poutreChoisie: false })).toEqual(['technique', 'puissance', 'resistance'])
  })
})

describe('semaines types sans poutre (H11) et phase technique (H12)', () => {
  const ids = (cases: ChoixSeance[][]) => cases.map((cas) => cas.map((c) => c.seanceTypeId + (c.variante ? `:${c.variante}` : '')))

  it('aucune séance de poutre sans poutre choisie, dans aucun accent ni nombre de séances', () => {
    for (const accent of ACCENTS) {
      for (const n of NOMBRES) {
        for (const c of semaineType(accent, n, { poutre: false, discipline: 'bloc' }).flat()) {
          expect(['ST-DOI-01', 'ST-DOI-02'], `${accent} ${n}`).not.toContain(c.seanceTypeId)
          expect(c.variante, `${accent} ${n}`).not.toBe('poutre_entretien')
        }
      }
    }
  })

  it('ST-DOI-06 prend la place de ST-DOI-01 et ST-DOI-02, la variante « entretien » est gardée', () => {
    expect(ids(semaineType('doigts', 3, { poutre: false, discipline: 'bloc' }))[0]).toEqual(['ST-DOI-06'])
    expect(ids(semaineType('resistance', 3, { poutre: false, discipline: 'bloc' }))[0]).toEqual(['ST-DOI-06:entretien', 'ST-DOI-06', 'ST-PUI-01'])
  })

  it('ST-PUI-02 : les réglettes d’entretien remplacent la poutre d’entretien', () => {
    expect(ids(semaineType('puissance', 3, { poutre: false, discipline: 'bloc' }))[0]).toEqual(['ST-PUI-02:reglettes_entretien', 'ST-PUI-02', 'ST-PUI-01'])
  })

  it('avec poutre, rien ne change', () => {
    expect(semaineType('doigts', 4, { poutre: true, discipline: 'bloc' })).toEqual(semaineType('doigts', 4))
  })

  it('une phase technique commence par une séance dure : ST-TEC-04 en bloc, ST-TEC-03 en voie, ST-TRA-01 avant un an', () => {
    for (const n of NOMBRES) {
      expect(ids(semaineType('technique', n, { poutre: true, discipline: 'bloc' }))[0], `bloc ${n}`).toEqual(['ST-TEC-04', 'ST-TEC-03'])
      expect(ids(semaineType('technique', n, { poutre: true, discipline: 'voie' }))[0], `voie ${n}`).toEqual(['ST-TEC-03', 'ST-TEC-04'])
      expect(ids(semaineType('technique', n, { poutre: false, discipline: 'bloc', debutant: true }))[0], `débutant ${n}`).toEqual(['ST-TRA-01'])
    }
  })

  it('48 h entre deux séances maximales dans toutes les combinaisons', () => {
    for (const accent of ACCENTS) {
      for (const n of NOMBRES) {
        for (const poutre of [true, false]) {
          for (const discipline of ['bloc', 'voie'] as const) {
            for (const debutant of [true, false]) {
              const jours = JOURS_DE_REFERENCE[n]
              const indices = semaineType(accent, n, { poutre, discipline, debutant })
                .map((cas, i) => ({ index: ORDRE_JOURS.indexOf(jours[i]!), maximale: cas.some(estMaximale) }))
                .filter((x) => x.maximale).map((x) => x.index)
              for (let i = 0; i + 1 < indices.length; i++) {
                expect(indices[i + 1]! - indices[i]!, `${accent} ${n} ${poutre} ${discipline}`).toBeGreaterThanOrEqual(2)
              }
              if (indices.length >= 2) expect(indices[0]! + 7 - indices[indices.length - 1]!, `${accent} ${n}`).toBeGreaterThanOrEqual(2)
            }
          }
        }
      }
    }
  })
})
