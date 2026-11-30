import { describe, expect, it } from 'vitest'
import { contexteDeReference, PROFIL_DE_REFERENCE, seanceSolo } from './exemples.ts'
import { manquesPrerequis, prerequisNonRenseignes, verifierSeanceProfil } from './verifSeanceProfil.ts'
import type { Avertissement, ContexteVerif, DouleurVerif, ObjectifGroupeVerif, Prerequis, ProfilVerif, SeanceVerif } from './types.ts'

const JOUR = '2026-11-23'

function verifier(
  ficheIds: string[],
  surcharges: Partial<ContexteVerif> = {},
  origine: 'utilisateur' | 'assistant' = 'utilisateur',
  date = JOUR,
): Avertissement[] {
  return verifierSeanceProfil(seanceSolo('s1', date, ficheIds), contexteDeReference(surcharges), origine)
}
const codes = (a: Avertissement[]) => a.map((x) => x.code)
const profil = (surcharges: Partial<ProfilVerif>): ProfilVerif => ({ ...PROFIL_DE_REFERENCE, ...surcharges })
const douleur = (surcharges: Partial<DouleurVerif>): DouleurVerif => ({
  date: '2026-11-20',
  zone: 'coude',
  niveau: 'reduction',
  signes: [],
  ...surcharges,
})

describe('S-01 fiche inconnue', () => {
  it('une fiche inventée donne S-01 fort, et rien d\'autre', () => {
    const a = verifier(['fiche-inventee'])
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ code: 'S-01', niveau: 'fort', portee: 'etape', version: 'solo', etapeIndex: 0, seanceId: 's1' })
    expect(a[0].message).toBe("Cet exercice n'existe pas dans ta bibliothèque (fiche-inventee). Remplace-le ou supprime l'étape.")
  })
  it('une fiche connue ne donne pas S-01', () => {
    expect(codes(verifier(['technique-pieds-silencieux']))).not.toContain('S-01')
  })
  it('la fiche inconnue est ignorée par les autres règles même avec une douleur', () => {
    const a = verifier(['fiche-inventee'], { douleurs: [douleur({ zone: 'doigts' })] })
    expect(codes(a)).toEqual(['S-01'])
  })
})

describe('S-02 fiche encore à vérifier', () => {
  it('assistant : fort', () => {
    const a = verifier(['puissance-pan-gullich-stien'], {}, 'assistant').find((x) => x.code === 'S-02')
    expect(a?.niveau).toBe('fort')
    expect(a?.message).toContain("L'assistant a proposé « ")
    expect(a?.message).toContain('Remplace-la.')
  })
  it('cas 12 de B.11 : assistant avec la fiche de Güllich donne S-02 fort et S-03 fort', () => {
    const a = verifier(['puissance-pan-gullich-stien'], {}, 'assistant')
    expect(a.filter((x) => ['S-02', 'S-03'].includes(x.code)).map((x) => x.niveau)).toEqual(['fort', 'fort'])
  })
  it('utilisateur : information', () => {
    const a = verifier(['puissance-pan-gullich-stien'], {}, 'utilisateur').find((x) => x.code === 'S-02')
    expect(a?.niveau).toBe('information')
    expect(a?.message).toContain('a un réglage encore à vérifier : ')
    expect(a?.message).toContain('Garde-la seulement si tu sais la régler.')
  })
  it('fiche sans réserve : rien', () => {
    expect(codes(verifier(['technique-pieds-silencieux']))).not.toContain('S-02')
  })
})

describe('S-03 prérequis', () => {
  it('tractions non renseignées', () => {
    const a = verifier(['traction-lestee-force-lattice'], { profil: profil({ tractionsStrictesMax: null }) })
    const s03 = a.find((x) => x.code === 'S-03')
    expect(s03?.niveau).toBe('fort')
    expect(s03?.message).toContain('10 tractions strictes (non renseigné)')
  })
  it('6 tractions', () => {
    const a = verifier(['traction-lestee-force-lattice'], { profil: profil({ tractionsStrictesMax: 6 }) })
    expect(a.find((x) => x.code === 'S-03')?.message).toContain('10 tractions strictes (tu en fais 6)')
  })
  it('profil de référence : aucune S-03', () => {
    expect(codes(verifier(['traction-lestee-force-lattice']))).not.toContain('S-03')
  })
  it('poutre régulière demandée', () => {
    const a = verifier(['doigts-suspensions-max-lestees'])
    expect(a.find((x) => x.code === 'S-03')?.message).toContain('une expérience de poutre régulière')
  })
  it('niveau de bloc : 6A+ insuffisant pour 6B, 6B suffisant', () => {
    const a = verifier(['puissance-planche'], { profil: profil({ niveauBloc: '6A+' }) })
    expect(a.find((x) => x.code === 'S-03')?.message).toContain('un niveau 6B en bloc')
    expect(codes(verifier(['puissance-planche'], { profil: profil({ niveauBloc: '6B' }) }))).not.toContain('S-03')
  })
  it('une seule alerte par fiche, qui liste tous les manques', () => {
    const a = verifier(['traction-lestee-force-lattice'], { profil: profil({ tractionsStrictesMax: 3, adulte: null, test15sSur25mm: null }) })
    const s03 = a.filter((x) => x.code === 'S-03')
    expect(s03).toHaveLength(1)
    expect(s03[0].message).toContain(' ; ')
    expect(s03[0].message).toMatch(/^« .* » demande : .*\. Choisis une fiche plus accessible, ou complète ton profil si c'est déjà le cas\.$/)
  })
})

describe('manquesPrerequis', () => {
  it('années et adulte inconnu : 2 phrases, dans l\'ordre', () => {
    const m = manquesPrerequis({ anneesPratiqueMin: 2, adulte: true }, profil({ anneesPratique: 1, adulte: null }))
    expect(m).toEqual(['2 ans de pratique (tu en as 1)', '18 ans ou plus'])
  })
  it('toutes les phrases, dans l\'ordre de la spécification', () => {
    const m = manquesPrerequis(
      { anneesPratiqueMin: 5, experiencePoutreMin: 'occasionnelle', tractionsStrictesMin: 15, test15sSur25mm: true, niveauBlocMin: '7B', adulte: true },
      profil({ anneesPratique: 0, experiencePoutre: 'aucune', tractionsStrictesMax: 2, test15sSur25mm: null, niveauBloc: null, adulte: false }),
    )
    expect(m).toEqual([
      '5 ans de pratique (tu en as 0)',
      'une expérience de poutre occasionnelle',
      '15 tractions strictes (tu en fais 2)',
      'tenir 15 s sur une réglette de 25 mm',
      'un niveau 7B en bloc',
      '18 ans ou plus',
    ])
  })
  it('prérequis remplis ou vides : aucun manque', () => {
    expect(manquesPrerequis({}, profil({}))).toEqual([])
    expect(manquesPrerequis({ niveauBlocMin: '7A' }, profil({ niveauBloc: '7A' }))).toEqual([])
  })
  it('compare les positions des cotations, pas les textes', () => {
    expect(manquesPrerequis({ niveauBlocMin: '6C+' }, profil({ niveauBloc: '7A' }))).toEqual([])
    expect(manquesPrerequis({ niveauBlocMin: '7A' }, profil({ niveauBloc: '6C+' }))).toEqual(['un niveau 7A en bloc'])
  })
})

describe('S-04 douleur déclarée', () => {
  it('douleur déclarée et fiche qui la sollicite', () => {
    const a = verifier(['puissance-bloc-limite'], { douleurs: [douleur({ zone: 'doigts' })] }).find((x) => x.code === 'S-04')
    expect(a?.niveau).toBe('fort')
    expect(a?.message).toMatch(
      /^Tu as signalé une douleur \(doigts\)\. « .* » la sollicite : remplace-la par un exercice qui ne fait pas mal, ou retire-la\.$/,
    )
  })
  it('fiche qui ne sollicite pas la zone : rien', () => {
    expect(codes(verifier(['technique-pieds-silencieux'], { douleurs: [douleur({ zone: 'doigts' })] }))).not.toContain('S-04')
  })
  it('douleur ouverte déclarée avant la séance', () => {
    const a = verifier(['antagonistes-legers'], { douleurs: [douleur({})] })
    expect(codes(a)).toContain('S-04')
  })
  it('plusieurs zones : une seule alerte par étape, zones séparées par une virgule', () => {
    const fiches = contexteDeReference().fiches
    const ctx = contexteDeReference({
      fiches: { ...fiches, test: { ...fiches['technique-pieds-silencieux'], id: 'test', contreIndications: ['doigts', 'coude'] } },
      douleurs: [douleur({ zone: 'doigts' }), douleur({ zone: 'coude' })],
    })
    const a = verifierSeanceProfil(seanceSolo('s1', JOUR, ['test'], { fiches: ctx.fiches }), ctx, 'utilisateur').filter((x) => x.code === 'S-04')
    expect(a).toHaveLength(1)
    expect(a[0].message).toContain('(doigts, coude)')
  })
})

describe('S-05 signe d\'alerte', () => {
  const alerte = douleur({ niveau: 'alerte', signes: ['gonflement', 'blocage'] })
  it('séance dure : une S-05, signes listés', () => {
    const a = verifier(['puissance-bloc-limite'], { douleurs: [alerte] }).filter((x) => x.code === 'S-05')
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ niveau: 'fort', portee: 'seance' })
    expect(a[0].message).toBe(
      "Tu as signalé un signe d'alerte (gonflement, blocage). Pas de séance dure avant d'avoir consulté un médecin ou un kiné qui connaît l'escalade.",
    )
  })
  it('séance légère sans marqueur nerveux : rien', () => {
    expect(codes(verifier(['technique-pieds-silencieux'], { douleurs: [alerte] }))).not.toContain('S-05')
  })
  it('douleur résolue le 21 : rien', () => {
    expect(codes(verifier(['puissance-bloc-limite'], { douleurs: [{ ...alerte, resolueLe: '2026-11-21' }] }))).not.toContain('S-05')
  })
  it('alerte déclarée après la séance : rien', () => {
    expect(codes(verifier(['puissance-bloc-limite'], { douleurs: [{ ...alerte, date: '2026-11-25' }] }))).not.toContain('S-05')
  })
  it('une seule S-05 même avec une version groupe', () => {
    const s: SeanceVerif = {
      ...seanceSolo('s1', JOUR, ['puissance-bloc-limite']),
      groupe: { durete: 'dure', etapes: [{ ficheId: 'puissance-bloc-limite' }] },
    }
    const a = verifierSeanceProfil(s, contexteDeReference({ douleurs: [alerte] }), 'utilisateur')
    expect(a.filter((x) => x.code === 'S-05')).toHaveLength(1)
  })
})

describe('S-06 effort à risque pendant une douleur', () => {
  const fiche = 'doigts-reglette-minimale-horst'
  it('douleur du 20, séance du 23 : S-06', () => {
    const a = verifier([fiche], { douleurs: [douleur({})] }).find((x) => x.code === 'S-06')
    expect(a?.niveau).toBe('fort')
    expect(a?.message).toContain('Tu as une douleur en cours. Pendant 1 à 2 semaines, retire « ')
    expect(a?.message).toContain("pas d'arqué, de pan, de trous ni d'effort maximal. Garde de la grimpe facile qui ne fait pas mal.")
  })
  it('même séance le 5 décembre (15 jours) : pas de S-06', () => {
    expect(codes(verifier([fiche], { douleurs: [douleur({})] }, 'utilisateur', '2026-12-05'))).not.toContain('S-06')
  })
  it('14 jours : encore S-06', () => {
    expect(codes(verifier([fiche], { douleurs: [douleur({})] }, 'utilisateur', '2026-12-04'))).toContain('S-06')
  })
  it('douleur résolue ou fiche sans marqueur à risque : rien', () => {
    expect(codes(verifier([fiche], { douleurs: [douleur({ resolueLe: '2026-11-22' })] }))).not.toContain('S-06')
    expect(codes(verifier(['technique-pieds-silencieux'], { douleurs: [douleur({})] }))).not.toContain('S-06')
  })
  it('douleur de niveau alerte : pas de S-06 (c\'est S-05)', () => {
    expect(codes(verifier([fiche], { douleurs: [douleur({ niveau: 'alerte' })] }))).not.toContain('S-06')
  })
})

describe('S-07, S-08 et S-09 contexte', () => {
  it('école de vol sans savoir grimper en tête : S-07 fort, pas de S-08', () => {
    const a = verifier(['mental-ecole-de-vol'], { profil: profil({ grimpeEnTete: false }) })
    expect(codes(a)).toContain('S-07')
    expect(codes(a)).not.toContain('S-08')
    expect(a.find((x) => x.code === 'S-07')?.niveau).toBe('fort')
  })
  it('école de vol en sachant grimper en tête : S-08 information', () => {
    const a = verifier(['mental-ecole-de-vol'], { profil: profil({ grimpeEnTete: true }) })
    expect(codes(a)).not.toContain('S-07')
    expect(a.find((x) => x.code === 'S-08')?.niveau).toBe('information')
  })
  it('grimpeEnTete non renseigné compte comme non', () => {
    expect(codes(verifier(['mental-ecole-de-vol'], { profil: profil({ grimpeEnTete: null }) }))).toContain('S-07')
  })
  it('fiche sans contexte : ni S-07 ni S-08', () => {
    const a = codes(verifier(['technique-pieds-silencieux']))
    expect(a).not.toContain('S-07')
    expect(a).not.toContain('S-08')
  })
  it('S-09 : voie pour un bloqueur, rien pour un grimpeur de voie', () => {
    const bloqueur = verifier(['endurance-4x4-voies'])
    expect(bloqueur.find((x) => x.code === 'S-09')).toMatchObject({ niveau: 'information' })
    expect(bloqueur.find((x) => x.code === 'S-09')?.message).toMatch(/^« .* » se fait en voie\. Vérifie que ta salle en a\.$/)
    expect(codes(verifier(['endurance-4x4-voies'], { profil: profil({ disciplinePrincipale: 'voie' }) }))).not.toContain('S-09')
  })
})

describe('version groupe et sources', () => {
  it('la version groupe est vérifiée avec version: groupe', () => {
    const s: SeanceVerif = {
      ...seanceSolo('s1', JOUR, ['technique-pieds-silencieux']),
      groupe: { durete: 'legere', etapes: [{ ficheId: 'fiche-inventee' }] },
    }
    const a = verifierSeanceProfil(s, contexteDeReference(), 'utilisateur')
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ code: 'S-01', version: 'groupe', etapeIndex: 0 })
  })
  it('chaque avertissement a une source en clair, sans crochets', () => {
    const a = verifier(['puissance-pan-gullich-stien', 'mental-ecole-de-vol', 'fiche-inventee'], {
      profil: profil({ grimpeEnTete: false }), douleurs: [douleur({ zone: 'doigts' })],
    })
    expect(a.length).toBeGreaterThan(3)
    for (const x of a) expect(x.source).not.toMatch(/[[\]]/)
  })
  it('étape résumée (etapesDetaillees: false) : vérifiée comme les autres', () => {
    const s = seanceSolo('s1', JOUR, ['mental-ecole-de-vol'])
    s.solo.etapesDetaillees = false
    expect(codes(verifierSeanceProfil(s, contexteDeReference(), 'utilisateur'))).toContain('S-07')
  })
})

describe('principaux hors étapes (consolidation 24/11)', () => {
  const seanceAvec = (ids: string[], date = JOUR): SeanceVerif => {
    const s = seanceSolo('s1', date, ['echauffement-general', 'traction-simple-4x5'], { nom: 'Tractions et poutre' })
    s.solo.principauxHorsEtapes = ids
    return s
  }
  const P = 'doigts-suspensions-max-lestees'
  it('S-03 et S-04 : portée séance, sujet = fiche, sans etapeIndex', () => {
    const ctx = contexteDeReference({
      profil: profil({ experiencePoutre: 'occasionnelle' }), douleurs: [douleur({ zone: 'doigts' })],
    })
    const a = verifierSeanceProfil(seanceAvec([P]), ctx, 'utilisateur')
    for (const code of ['S-03', 'S-04']) {
      const x = a.find((y) => y.code === code)
      expect(x, code).toMatchObject({ niveau: 'fort', portee: 'seance', version: 'solo', sujet: P, seanceId: 's1' })
      expect(x).not.toHaveProperty('etapeIndex')
    }
    expect(a.find((y) => y.code === 'S-03')?.message).toBe(
      '« Suspensions max lestées (López) » demande : une expérience de poutre régulière. Choisis une fiche plus accessible, ou complète ton profil si c\'est déjà le cas.',
    )
  })
  it('principal inconnu : S-01 seul, même cible', () => {
    const a = verifierSeanceProfil(seanceAvec(['inconnue']), contexteDeReference(), 'utilisateur')
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ code: 'S-01', portee: 'seance', version: 'solo', sujet: 'inconnue' })
    expect(a[0]).not.toHaveProperty('etapeIndex')
  })
  it('sans principal hors étapes, rien ne change', () => {
    expect(verifierSeanceProfil(seanceAvec([]), contexteDeReference(), 'utilisateur')).toEqual([])
  })
})

describe('prerequisNonRenseignes et S-03 (consolidation 25/11, audit phase 3)', () => {
  it('un cas par champ, dans l\'ordre', () => {
    expect(prerequisNonRenseignes({ tractionsStrictesMin: 10 }, profil({ tractionsStrictesMax: null }))).toEqual(['tractionsStrictesMax'])
    expect(prerequisNonRenseignes({ test15sSur25mm: true }, profil({ test15sSur25mm: null }))).toEqual(['test15sSur25mm'])
    expect(prerequisNonRenseignes({ niveauBlocMin: '7A' }, profil({ niveauBloc: null }))).toEqual(['niveauBloc'])
    expect(prerequisNonRenseignes({ adulte: true }, profil({ adulte: null }))).toEqual(['adulte'])
    expect(
      prerequisNonRenseignes(
        { tractionsStrictesMin: 10, test15sSur25mm: true, niveauBlocMin: '7A', adulte: true },
        profil({ tractionsStrictesMax: null, test15sSur25mm: null, niveauBloc: null, adulte: null }),
      ),
    ).toEqual(['tractionsStrictesMax', 'test15sSur25mm', 'niveauBloc', 'adulte'])
  })
  it('une valeur false ou trop basse est renseignée : absente', () => {
    const exigeant: Prerequis = { tractionsStrictesMin: 10, test15sSur25mm: true, niveauBlocMin: '7A', adulte: true }
    expect(prerequisNonRenseignes(exigeant, profil({ tractionsStrictesMax: 3, test15sSur25mm: false, niveauBloc: '5A', adulte: false }))).toEqual([])
  })
  it('un prérequis non demandé n\'est jamais listé, même si le profil est vide', () => {
    expect(prerequisNonRenseignes({}, profil({ tractionsStrictesMax: null, test15sSur25mm: null, niveauBloc: null, adulte: null }))).toEqual([])
  })
  it('cas 5 de B.11 : S-03 porte nonRenseignes, sa variante à 5 tractions non', () => {
    const sans = verifier(['traction-lestee-force-lattice'], { profil: profil({ tractionsStrictesMax: null }) }).find((x) => x.code === 'S-03')
    expect(sans?.nonRenseignes).toEqual(['tractionsStrictesMax'])
    const avec = verifier(['traction-lestee-force-lattice'], { profil: profil({ tractionsStrictesMax: 5 }) }).find((x) => x.code === 'S-03')
    expect(avec?.message).toContain('10 tractions strictes (tu en fais 5)')
    expect(avec).not.toHaveProperty('nonRenseignes')
  })
  it('adulte à null avec une fiche qui demande adulte : [\'adulte\']', () => {
    const a = verifier(['doigts-suspensions-max-lestees'], { profil: profil({ adulte: null }) }).find((x) => x.code === 'S-03')
    expect(a?.nonRenseignes).toEqual(['adulte'])
  })
})

describe('S-01 sur un exercice principal de partie (consolidation 25/11, audit phase 3)', () => {
  const MESSAGE = "Cet exercice n'existe pas dans ta bibliothèque (fiche-inventee). Choisis un autre exercice principal pour la partie qui le cite."
  it('étape réelle : message actuel', () => {
    expect(verifier(['fiche-inventee'])[0].message).toBe(
      "Cet exercice n'existe pas dans ta bibliothèque (fiche-inventee). Remplace-le ou supprime l'étape.",
    )
  })
  it('principal hors étapes inconnu : nouveau message, même cible qu\'avant', () => {
    const s = seanceSolo('s1', JOUR, ['echauffement-general'])
    s.solo.principauxHorsEtapes = ['fiche-inventee']
    const a = verifierSeanceProfil(s, contexteDeReference(), 'utilisateur')
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ code: 'S-01', niveau: 'fort', portee: 'seance', version: 'solo', sujet: 'fiche-inventee', seanceId: 's1', message: MESSAGE })
    expect(a[0]).not.toHaveProperty('etapeIndex')
  })
  it('séance sans étapes détaillées dont le principal est inconnu : S-01 de portée étape, nouveau message', () => {
    const s = seanceSolo('s1', JOUR, ['fiche-inventee'])
    s.solo.etapesDetaillees = false
    const a = verifierSeanceProfil(s, contexteDeReference(), 'utilisateur')
    expect(a).toHaveLength(1)
    expect(a[0]).toMatchObject({ code: 'S-01', portee: 'etape', version: 'solo', etapeIndex: 0, message: MESSAGE })
  })
})

describe('S-04 et S-06 sur les objectifs de groupe (consolidation 30/11, audit phase 4, M-2)', () => {
  const DATE = '2026-11-24'
  const LIBELLE = '3 blocs à ta limite, 4 essais max chacun'
  const MESSAGE_S04 = `Tu as signalé une douleur (coude). L'objectif de groupe « ${LIBELLE} » la sollicite : remplace-le par un objectif qui ne fait pas mal, ou retire-le.`
  const MESSAGE_S06 = `Tu as une douleur en cours. Pendant 1 à 2 semaines, retire l'objectif de groupe « ${LIBELLE} » : pas d'arqué, de pan, de trous ni d'effort maximal. Garde de la grimpe facile qui ne fait pas mal.`
  const OG_01: ObjectifGroupeVerif = {
    libelle: LIBELLE, accents: ['puissance'], marqueurs: ['maximale', 'bloc_limite'],
    ficheReference: 'puissance-bloc-limite', blocs: 3, essaisMaxParBloc: 4,
  }
  /** Solo légère sans étape, groupe dure sans mini-bloc : seul l'objectif porte l'effort maximal. */
  function seanceGroupe(objectifs: ObjectifGroupeVerif[], miniBloc: string[] = []): SeanceVerif {
    const s = seanceSolo('s1', DATE, [], { durete: 'legere' })
    s.groupe = { durete: 'dure', etapes: miniBloc.map((ficheId) => ({ ficheId })), objectifs }
    return s
  }
  const verifierGroupe = (s: SeanceVerif, douleurs: DouleurVerif[]) =>
    verifierSeanceProfil(s, contexteDeReference({ aujourdhui: DATE, douleurs }), 'utilisateur')

  it('douleur au coude de 3 jours : S-04 puis S-06, forts, sur l\'objectif, messages exacts', () => {
    const a = verifierGroupe(seanceGroupe([OG_01]), [douleur({ date: '2026-11-21' })])
    expect(codes(a)).toEqual(['S-04', 'S-06'])
    for (const x of a) expect(x).toMatchObject({ niveau: 'fort', portee: 'seance', version: 'groupe', sujet: '0', seanceId: 's1' })
    for (const x of a) expect(x).not.toHaveProperty('etapeIndex')
    expect(a[0].message).toBe(MESSAGE_S04)
    expect(a[1].message).toBe(MESSAGE_S06)
  })
  it('douleur au dos : S-06 seul (la fiche ne contre-indique pas le dos)', () => {
    expect(codes(verifierGroupe(seanceGroupe([OG_01]), [douleur({ date: '2026-11-21', zone: 'dos' })]))).toEqual(['S-06'])
  })
  it('douleur au coude de 19 jours : S-04 seul', () => {
    expect(codes(verifierGroupe(seanceGroupe([OG_01]), [douleur({ date: '2026-11-05' })]))).toEqual(['S-04'])
  })
  it('douleur résolue la veille : rien', () => {
    expect(verifierGroupe(seanceGroupe([OG_01]), [douleur({ date: '2026-11-21', resolueLe: '2026-11-23' })])).toEqual([])
  })
  it('douleur « alerte » au coude : S-04 sur l\'objectif, S-05 une seule fois, pas de S-06', () => {
    const a = verifierGroupe(seanceGroupe([OG_01]), [douleur({ date: '2026-11-21', niveau: 'alerte', signes: ['gonflement'] })])
    expect(codes(a).sort()).toEqual(['S-04', 'S-05'])
    expect(codes(a)).not.toContain('S-06')
  })
  it('objectif sans fiche de référence, ou à fiche inconnue : rien, pas de S-01', () => {
    const sans: ObjectifGroupeVerif = { libelle: 'Flasher 3 violets', accents: [], marqueurs: [] }
    const inventee: ObjectifGroupeVerif = { ...OG_01, marqueurs: [], ficheReference: 'fiche-inventee' }
    expect(verifierGroupe(seanceGroupe([sans]), [douleur({ date: '2026-11-21' })])).toEqual([])
    expect(verifierGroupe(seanceGroupe([inventee]), [douleur({ date: '2026-11-21' })])).toEqual([])
  })
  it('deux objectifs concernés : sujets \'0\' et \'1\', chacun avec son libellé', () => {
    const second = { ...OG_01, libelle: 'Autre objectif' }
    const a = verifierGroupe(seanceGroupe([OG_01, second]), [douleur({ date: '2026-11-21' })])
    expect(a.map((x) => `${x.code}${x.sujet}`)).toEqual(['S-040', 'S-060', 'S-041', 'S-061'])
    expect(a[2].message).toContain('« Autre objectif »')
    expect(a[3].message).toContain('« Autre objectif »')
  })
  it('même fiche dans le mini-bloc et dans l\'objectif : alertes d\'étape et d\'objectif coexistent', () => {
    const a = verifierGroupe(seanceGroupe([OG_01], ['puissance-bloc-limite']), [douleur({ date: '2026-11-21' })])
    expect(a.map((x) => `${x.code}|${x.portee}|${x.etapeIndex ?? ''}|${x.sujet ?? ''}`)).toEqual([
      'S-04|etape|0|', 'S-06|etape|0|', 'S-04|seance||0', 'S-06|seance||0',
    ])
  })
})
