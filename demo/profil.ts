// Un faux grimpeur, « Sacha », pour essayer les écrans : un an de séances, trois cycles finis, un en cours, un à venir.
// Tout est inventé, et daté par rapport à aujourd'hui. Les nombres sont tirés avec une graine fixe : toujours les mêmes.
import { base, enregistrerProfil, jourLocal } from '../src/donnees/base.ts'
import { lundiDe } from '../src/donnees/debrief.ts'
import type { AccentPhase, PhaseCycle, ResultatTest, SeancePlanifiee, SeanceRealisee } from '../src/donnees/modele.ts'
import { ajouterJours } from '../src/donnees/plan.ts'
import { completerProfil } from '../src/donnees/profil.ts'
import { genererCycle } from '../src/regles/index.ts'
import type { BlocGrimpe } from '../src/moteur/types.ts'

let graine = 42
const hasard = () => {
  graine = (graine * 1103515245 + 12345) % 2147483648
  return graine / 2147483648
}
let numero = 0
const id = (nature: string) => `essai-${nature}-${++numero}`
const horodatage = (date: string) => `${date}T18:00:00.000Z`
const document = (nature: string, date: string) => ({ id: id(nature), versionFormat: 1 as const, creeLe: horodatage(date), modifieLe: horodatage(date) })

export const PROFIL_D_ESSAI = completerProfil({
  prenom: 'Sacha', niveauBloc: '6C', niveauVoie: '6b', objectif: 'Enchaîner un rouge par séance', anneesPratique: 3,
  experiencePoutre: 'reguliere', poutreChoisie: true, poidsCorpsKg: 66, seancesParSemaine: 3, tractionsStrictes: 11,
  tient15sSur25mm: true, majeur: true, grimpeEnTete: true, joursDisponibles: ['mardi', 'jeudi', 'samedi'], lieux: ['salle_bloc', 'maison'],
})

// Les blocs d'une séance selon le mois : on monte du vert au rouge. À partir du violet, le jaune et le vert ne sont plus notés.
const PAR_SEANCE: Record<string, number>[] = [
  { Jaune: 3, Vert: 4, Bleu: 1 }, { Jaune: 3, Vert: 4, Bleu: 2 }, { Jaune: 2, Vert: 4, Bleu: 3 }, { Jaune: 1, Vert: 3, Bleu: 4, Violet: 0.5 },
  { Vert: 2, Bleu: 4, Violet: 1 }, { Vert: 1, Bleu: 4, Violet: 2 }, { Bleu: 4, Violet: 2.5 }, { Bleu: 3, Violet: 3, Rouge: 0.4 },
  { Bleu: 3, Violet: 3.5, Rouge: 0.8 }, { Bleu: 2, Violet: 4, Rouge: 1.2 }, { Bleu: 2, Violet: 4, Rouge: 1.6 }, { Bleu: 1, Violet: 4, Rouge: 2.2 },
]
const FACILITE = ['Jaune', 'Vert', 'Bleu', 'Violet', 'Rouge']

function blocsDeLaSeance(mois: number, decalage = 0): BlocGrimpe[] {
  const etape = PAR_SEANCE[Math.min(PAR_SEANCE.length - 1, Math.max(0, mois - decalage))]
  return FACILITE.flatMap((couleur) => {
    const nombre = Math.floor((etape[couleur] ?? 0) * (0.6 + hasard() * 0.8) + hasard())
    if (!etape[couleur]) return []
    // Une couleur vient de s'ouvrir quand on en fait peu : on en rate davantage.
    const reussite = Math.min(0.95, 0.35 + etape[couleur] * 0.15)
    return Array.from({ length: nombre }, (): BlocGrimpe => {
      const tirage = hasard()
      const resultat = tirage < reussite * 0.4 ? 'flash' : tirage < reussite ? 'enchaine' : 'non_enchaine'
      return { couleur, resultat, essais: resultat === 'flash' ? 1 : 2 + Math.floor(hasard() * 4), objectif: 0 }
    })
  })
}

const blocsDe = (couleur: string, nombre: number, resultat: BlocGrimpe['resultat'], essais: number): BlocGrimpe[] =>
  Array.from({ length: nombre }, () => ({ couleur, resultat, essais, objectif: 0 }))

// Un résultat par bilan. `null` : pas fait ce jour-là.
const TESTS: Record<string, (number | null)[]> = {
  'test-mobilite-montee-de-pied': [84, 87, 88, 91],
  'test-mobilite-ecart-debout': [52, 47, 45, 41],
  'test-suspension-max-7s-20mm': [5, 10, 12.5, 17.5],
  'bloc-repere-1': [4, 6, 9, 9],
  'bloc-repere-2': [2, 3, null, 6],
  'test-powerslap': [58, 63, 62, 69],
  'test-traction-lestee-2rm': [null, 12.5, 15, 20],
  'test-tractions-strictes-max': [8, 10, 11, 11],
  'test-suspension-poids-du-corps-20mm': [18, 24, 31, 38],
  'test-suspension-bras-flechis': [22, 28, 27, 35],
  'test-grille-technique': [9, 11, 13, 15],
}

/** Remplit la base (en mémoire, voir `main.tsx`). */
export async function remplirProfilDEssai(): Promise<void> {
  const aujourdhui = jourLocal()
  const lundi = lundiDe(aujourdhui)
  const dans = (semaines: number) => ajouterJours(lundi, semaines * 7)
  const premierJour = dans(-50)
  const moisDepuisLeDebut = (date: string) => Math.floor((Date.parse(date) - Date.parse(premierJour)) / (30.4 * 86400000))

  const cycles: { nom: string; debut: string; accents: [AccentPhase, AccentPhase, AccentPhase] }[] = [
    { nom: 'Bases', debut: dans(-40), accents: ['technique', 'traction_gainage', 'doigts'] },
    { nom: 'Force', debut: dans(-28), accents: ['doigts', 'traction_gainage', 'puissance'] },
    { nom: 'Rouge', debut: dans(-16), accents: ['doigts', 'puissance', 'resistance'] },
    { nom: 'Hiver', debut: dans(-4), accents: ['technique', 'doigts', 'puissance'] },
    { nom: 'Printemps', debut: dans(8), accents: ['doigts', 'puissance', 'resistance'] },
  ]
  const phases: PhaseCycle[] = []
  const planifiees: SeancePlanifiee[] = []
  const realisees: SeanceRealisee[] = []

  for (const c of cycles) {
    const plan = genererCycle({
      profil: PROFIL_D_ESSAI, douleurs: [], exercicesPerso: [], ...c, seancesParSemaine: 3, jours: PROFIL_D_ESSAI.joursDisponibles,
      niveauDetail: 'detaille', aujourdhui: c.debut, maintenant: horodatage(c.debut), nouvelId: () => id('plan'),
    })
    await base.cycles.put({ ...plan.cycle, etat: 'valide', aEnvoyer: 0 })
    phases.push(...plan.phases)
    planifiees.push(...plan.seances)
  }

  const faite = (date: string, plus: Partial<SeanceRealisee>): SeanceRealisee => ({
    ...document('seance', date), date, mode: 'libre', nom: 'Séance libre', durete: 'legere', dureeMin: 60 + Math.floor(hasard() * 7) * 10,
    effortPercu: 4 + Math.floor(hasard() * 5), peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...plus,
  })
  for (const s of planifiees) {
    if (s.date >= aujourdhui || hasard() < 0.14) continue // quelques séances pas faites, comme tout le monde
    realisees.push(faite(s.date, {
      seancePlanifieeId: s.id, nom: s.solo.nom, mode: 'solo', durete: s.solo.durete, qualite: s.qualite,
      blocs: hasard() < 0.7 ? blocsDeLaSeance(moisDepuisLeDebut(s.date)) : [],
      // Une séance sur trois finit sans son dernier exercice.
      etapes: s.solo.etapes.map((e, i, liste) => ({ titre: e.titre, statut: i === liste.length - 1 && realisees.length % 3 === 0 ? 'passee' : 'faite' })),
    }))
  }
  // La dernière séance faite est toute fraîche : le débrief y montre la suite. Un rouge a résisté, un mot a été noté avant elle.
  const derniere = realisees.at(-1)
  if (derniere) {
    Object.assign(derniere, { date: ajouterJours(aujourdhui, -1), effortPercu: derniere.durete === 'dure' ? 7 : 5, dureeMin: 95 })
    derniere.creeLe = derniere.modifieLe = horodatage(derniere.date)
    derniere.blocs = [
      ...blocsDe('Bleu', 2, 'flash', 1), ...blocsDe('Violet', 2, 'flash', 1), ...blocsDe('Violet', 2, 'enchaine', 3),
      ...blocsDe('Rouge', 4, 'enchaine', 3), ...blocsDe('Rouge', 1, 'non_enchaine', 6),
    ]
  }
  const plusFaciles = realisees.filter((r) => r.durete === 'legere').slice(-3, -1)
  for (const r of plusFaciles) r.effortPercu = 7 // une séance légère faite trop fort
  for (const qualite of new Set(planifiees.map((s) => s.qualite))) {
    const r = realisees.findLast((x) => x.qualite === qualite)
    if (r && r !== derniere) r.aRetenir = 'Pousser plus sur les pieds avant de tirer'
  }
  // Avant le premier cycle : dix semaines de grimpe sans plan. Puis une sortie de temps en temps dans une autre salle.
  for (let semaine = -50; semaine < -40; semaine++) {
    for (const jour of [1, 5]) if (hasard() < 0.8) realisees.push(faite(ajouterJours(dans(semaine), jour), { blocs: blocsDeLaSeance(moisDepuisLeDebut(ajouterJours(dans(semaine), jour))) }))
  }
  for (let semaine = -30; semaine < 0; semaine += 5) {
    const date = ajouterJours(dans(semaine), 6)
    realisees.push(faite(date, { salleId: 'salle-arkose', blocs: blocsDeLaSeance(moisDepuisLeDebut(date), 2).filter((b) => b.couleur !== 'Violet') }))
  }

  const resultats = Object.entries(TESTS).flatMap(([testId, valeurs]) => valeurs.flatMap((valeur, i): ResultatTest[] => {
    if (valeur === null) return []
    const date = ajouterJours(cycles[i].debut, -2)
    return [{ ...document('test', date), testId, date, valeur }]
  }))

  await base.phases.bulkPut(phases.map((d) => ({ ...d, aEnvoyer: 0 as const })))
  await base.seancesPlanifiees.bulkPut(planifiees.map((d) => ({ ...d, aEnvoyer: 0 as const })))
  await base.seancesRealisees.bulkPut(realisees.map((d) => ({ ...d, aEnvoyer: 0 as const })))
  await base.resultatsTests.bulkPut(resultats.map((d) => ({ ...d, aEnvoyer: 0 as const })))
  await enregistrerProfil(PROFIL_D_ESSAI)
}
