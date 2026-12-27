// Bilan de départ et bilan de fin d'un cycle (décision H14, regles-planification.md A.5).
// L'app le rappelle et ne bloque jamais. Il peut avoir sa séance dans le plan (H39), ou se faire hors plan.
// Rien n'est stocké ici : tout se calcule à partir des résultats enregistrés (`resultatsTests`) et des dates du cycle.
import { manquesPrerequis } from '../regles/verifSeanceProfil.ts'
import { profilVersVerif } from '../regles/passerelles.ts'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { Qualite } from '../donnees/bibliotheque/types.ts'
import type { Cycle, DateISO, PhaseCycle, ResultatTest, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { ORDRE_JOURS, trierJours } from '../donnees/joursSeance.ts'
import { ajouterJours, finCycle, statutSeance } from '../donnees/plan.ts'
import { poutreEffective, type JourSemaine, type Profil } from '../donnees/profil.ts'
import { estSeanceDeTests, seanceDeTests } from '../donnees/seanceTests.ts'

/** Un résultat compte pour le bilan s'il a moins de 28 jours : le bilan de fin d'un cycle sert de départ au suivant. */
export const FENETRE_REPRISE_JOURS = 28

export type TypeBilan = 'depart' | 'fin'
export const NOM_BILAN: Record<TypeBilan, string> = { depart: 'Bilan de départ', fin: 'Bilan de fin de cycle' }

/** Une mesure du catalogue des tests repères (C-08 le complétera en phase 6). */
export interface TestRepere {
  id: string // identifiant du résultat (`ResultatTest.testId`)
  nom: string
  unite: string // affichée après le nombre : « 12 tractions », « 41 s »
  sensProgres: 'hausse' | 'baisse' // l'écart debout progresse quand il baisse
  qualite: Qualite
  ficheId: string // la fiche de test de la bibliothèque (consigne, source, prérequis)
  chrono?: true // se mesure au chronomètre, en secondes
  decimales?: true // accepte une virgule (kilos, centimètres)
  pas?: number // ce qu'ajoute un appui sur « + » (1 par défaut)
  court?: string // le nom dans le tableau, quand le nom entier prendrait deux lignes sur téléphone
}

/** Les mesures connues, dans l'ordre où le bilan les fait passer. */
export const TESTS_REPERES: TestRepere[] = [
  { id: 'test-mobilite-montee-de-pied', nom: 'Montée de pied', unite: 'cm', sensProgres: 'hausse', qualite: 'mobilite', ficheId: 'test-mobilite-montee-de-pied', decimales: true, pas: 0.5 },
  { id: 'test-mobilite-ecart-debout', nom: 'Écart debout', unite: 'cm', sensProgres: 'baisse', qualite: 'mobilite', ficheId: 'test-mobilite-ecart-debout', decimales: true, pas: 0.5 },
  { id: 'test-suspension-max-7s-20mm', nom: 'Suspension maximale', court: 'Suspension max', unite: 'kg', sensProgres: 'hausse', qualite: 'doigts', ficheId: 'test-suspension-max-7s-20mm', decimales: true, pas: 2.5 },
  { id: 'bloc-repere-1', nom: 'Bloc repère 1', unite: 'mouvements', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-blocs-reperes' },
  { id: 'bloc-repere-2', nom: 'Bloc repère 2', unite: 'mouvements', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-blocs-reperes' },
  { id: 'test-powerslap', nom: 'Powerslap', unite: 'cm', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-powerslap' },
  { id: 'test-tractions-strictes-max', nom: 'Tractions propres', unite: 'tractions', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-tractions-strictes-max' },
  { id: 'test-traction-lestee-2rm', nom: 'Traction lestée sur 2 répétitions', court: 'Traction lestée', unite: 'kg', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-traction-lestee-2rm', decimales: true, pas: 2.5 },
  // H24 (13/12) : le temps au poids du corps se prend sur 20 mm. Le 30 mm reste pour comparer un départ fait dessus.
  { id: 'test-suspension-poids-du-corps-20mm', nom: 'Suspension sur 20 mm', court: 'Suspension 20 mm', unite: 's', sensProgres: 'hausse', qualite: 'doigts', ficheId: 'test-suspension-poids-du-corps-20mm', chrono: true },
  { id: 'test-suspension-poids-du-corps-30mm', nom: 'Suspension sur 30 mm', court: 'Suspension 30 mm', unite: 's', sensProgres: 'hausse', qualite: 'doigts', ficheId: 'test-suspension-poids-du-corps-30mm', chrono: true },
  { id: 'test-suspension-bras-flechis', nom: 'Suspension bras fléchis', court: 'Bras fléchis', unite: 's', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-suspension-bras-flechis', chrono: true },
  { id: 'test-tractions-cadencees-15-par-min', nom: 'Tractions cadencées', unite: 'tractions', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-tractions-cadencees-15-par-min' },
  // H12 : le progrès technique doit se voir. Toujours en dernier, pour tous.
  { id: 'test-grille-technique', nom: 'Grille technique', unite: 'points', sensProgres: 'hausse', qualite: 'technique', ficheId: 'test-grille-technique' },
]

export const testRepere = (id: string): TestRepere | undefined => TESTS_REPERES.find((t) => t.id === id)

/** Une étape du bilan : un test de la bibliothèque, avec une ou plusieurs mesures (2 pour la mobilité, 2 blocs repères). */
export interface EtapeBilan {
  ficheId: string
  titre: string
  mesures: TestRepere[]
}

/** Une étape écartée, et pourquoi : l'écran le dit en une ligne. */
export interface EtapeNonProposee { titre: string; raison: string; mesures: TestRepere[] }

function etape(ficheId: string, titre: string, ...ids: string[]): EtapeBilan {
  return { ficheId, titre, mesures: ids.map((id) => testRepere(id)!) }
}

/** La fenêtre de dates où un résultat compte pour ce bilan : 28 jours avant le début (ou la fin), et la semaine qui suit. */
export function fenetreDuBilan(cycle: Cycle, type: TypeBilan): { du: DateISO; au: DateISO } {
  if (type === 'depart') return { du: ajouterJours(cycle.debut, -FENETRE_REPRISE_JOURS), au: ajouterJours(cycle.debut, 6) }
  const fin = finCycle(cycle)
  return { du: ajouterJours(fin, -6), au: ajouterJours(fin, FENETRE_REPRISE_JOURS) }
}

/** Le dernier résultat d'un test dans la fenêtre (le plus récent gagne). */
export function resultatDansFenetre(resultats: ResultatTest[], testId: string, fenetre: { du: DateISO; au: DateISO }): ResultatTest | undefined {
  return resultats
    .filter((r) => !r.supprimeLe && r.testId === testId && r.date >= fenetre.du && r.date <= fenetre.au)
    .sort((a, b) => (a.date === b.date ? a.modifieLe.localeCompare(b.modifieLe) : a.date.localeCompare(b.date)))
    .at(-1)
}

/**
 * Les étapes du bilan, dans l'ordre de passage (A.5), avec celles qui ne sont pas proposées.
 * Un test sans ses prérequis n'est pas proposé ; la suspension maximale demande en plus la poutre choisie (H11).
 * Traction (« pour tous », A.5) : la lestée si ses prérequis sont remplis, sinon les tractions propres ; au bilan de fin,
 * celle du départ. Le profil ne demande plus les tractions (UX-01) : c'est le test des tractions propres qui les mesure,
 * donc il est proposé même quand le nombre n'est pas connu. S'il en trouve 10 ou plus, la lestée s'ajoute juste après.
 * `mesures` : les tests qui ont déjà un résultat dans la fenêtre du bilan.
 */
export function etapesDuBilan(
  profil: Profil, type: TypeBilan, departs: ResultatTest[] = [], mesures: ReadonlySet<string> = new Set(),
): { etapes: EtapeBilan[]; nonProposees: EtapeNonProposee[] } {
  const verif = profilVersVerif(profil)
  const tractionsInconnues = verif.tractionsStrictesMax === null
  const manques = (ficheId: string) => manquesPrerequis(protocoleParId(ficheId)!.prerequis, verif)
    // Sans nombre de tractions, le bilan dit où le trouver plutôt que « non renseigné ».
    .map((m) => m.replace('(non renseigné)', '(ton test de tractions propres le dira)'))
  const etapes: EtapeBilan[] = []
  const nonProposees: EtapeNonProposee[] = []
  const proposer = (e: EtapeBilan) => {
    const m = manques(e.ficheId)
    if (m.length === 0) etapes.push(e)
    else nonProposees.push({ titre: e.titre, raison: `il faut ${m.join(', ')}`, mesures: e.mesures })
  }

  proposer(etape('test-mobilite-montee-de-pied', 'Mobilité', 'test-mobilite-montee-de-pied', 'test-mobilite-ecart-debout'))
  const suspensionMax = etape('test-suspension-max-7s-20mm', 'Suspension maximale lestée', 'test-suspension-max-7s-20mm')
  if (poutreEffective(profil)) proposer(suspensionMax)
  else nonProposees.push({ titre: suspensionMax.titre, raison: 'la poutre ne fait pas partie de tes objectifs', mesures: suspensionMax.mesures })
  proposer(etape('test-blocs-reperes', 'Blocs repères', 'bloc-repere-1', 'bloc-repere-2'))
  proposer(etape('test-powerslap', 'Powerslap', 'test-powerslap'))

  const lestee = etape('test-traction-lestee-2rm', 'Traction lestée sur 2 répétitions', 'test-traction-lestee-2rm')
  const strictes = etape('test-tractions-strictes-max', 'Tractions propres au maximum', 'test-tractions-strictes-max')
  const departLeste = departs.some((r) => r.testId === 'test-traction-lestee-2rm')
  const departStrict = departs.some((r) => r.testId === 'test-tractions-strictes-max')
  // Au bilan de fin, on compare ce qui est comparable : la même traction qu'au départ.
  if (type === 'fin' && departStrict && !departLeste) proposer(strictes)
  else if (manques(lestee.ficheId).length === 0) {
    // Les tractions propres faites dans ce bilan restent affichées : elles ont ouvert la lestée.
    if (mesures.has('test-tractions-strictes-max')) etapes.push(strictes)
    etapes.push(lestee)
  } else if (tractionsInconnues) etapes.push(strictes)
  else proposer(strictes)

  // Suspension au poids du corps : 20 mm ; au bilan de fin, 30 mm si le départ s'est fait sur 30 mm (même bord pour comparer).
  const depart30 = departs.some((r) => r.testId === 'test-suspension-poids-du-corps-30mm')
  const depart20 = departs.some((r) => r.testId === 'test-suspension-poids-du-corps-20mm')
  if (type === 'fin' && depart30 && !depart20) {
    proposer(etape('test-suspension-poids-du-corps-30mm', 'Suspension sur 30 mm', 'test-suspension-poids-du-corps-30mm'))
  } else proposer(etape('test-suspension-poids-du-corps-20mm', 'Suspension sur 20 mm', 'test-suspension-poids-du-corps-20mm'))
  proposer(etape('test-suspension-bras-flechis', 'Suspension bras fléchis', 'test-suspension-bras-flechis'))
  if (type === 'fin') proposer(etape('test-tractions-cadencees-15-par-min', 'Tractions cadencées', 'test-tractions-cadencees-15-par-min'))
  proposer(etape('test-grille-technique', 'Grille technique', 'test-grille-technique'))
  return { etapes, nonProposees }
}

/** Où en est le bilan d'un cycle : ce qui est fait, ce qui reste. */
export interface EtatBilan {
  etapes: EtapeBilan[]
  nonProposees: EtapeNonProposee[]
  /** Mesures déjà couvertes par un résultat de la fenêtre (le bilan de fin du cycle d'avant compte). */
  faites: Set<string>
  /** Vrai quand toutes les mesures sont faites, ou que le bilan a été terminé (séance « Bilan … » renseignée). */
  termine: boolean
}

export function etatDuBilan(
  profil: Profil, cycle: Cycle, type: TypeBilan, resultats: ResultatTest[], realisees: SeanceRealisee[],
): EtatBilan {
  const fenetre = fenetreDuBilan(cycle, type)
  const departs = type === 'fin' ? resultatsDeDepart(cycle, resultats) : []
  const mesures = new Set(TESTS_REPERES.filter((t) => resultatDansFenetre(resultats, t.id, fenetre)).map((t) => t.id))
  const { etapes, nonProposees } = etapesDuBilan(profil, type, departs, mesures)
  const faites = new Set(etapes.flatMap((e) => e.mesures).map((m) => m.id).filter((id) => mesures.has(id)))
  const toutFait = etapes.every((e) => e.mesures.every((m) => faites.has(m.id)))
  const seanceTerminee = realisees.some((s) => !s.supprimeLe && s.nom === NOM_BILAN[type] && s.date >= fenetre.du && s.date <= fenetre.au)
  return { etapes, nonProposees, faites, termine: toutFait || seanceTerminee }
}

/** Les résultats de départ d'un cycle, un par test (le plus récent de la fenêtre). */
export function resultatsDeDepart(cycle: Cycle, resultats: ResultatTest[]): ResultatTest[] {
  const fenetre = fenetreDuBilan(cycle, 'depart')
  return TESTS_REPERES.map((t) => resultatDansFenetre(resultats, t.id, fenetre)).filter((r): r is ResultatTest => r !== undefined)
}

/**
 * Quel bilan proposer aujourd'hui pour ce cycle : le départ, de 28 jours avant le début à la fin de la semaine 1 ;
 * la fin à partir de la dernière semaine et jusqu'à 28 jours après ; sinon aucun.
 */
export function bilanDuMoment(cycle: Cycle, aujourdhui: DateISO): TypeBilan | null {
  if (cycle.etat !== 'valide' || cycle.abandonneLe) return null
  // Plus de 28 jours avant le début, un résultat ne compterait pas encore : rien à proposer.
  const depart = fenetreDuBilan(cycle, 'depart')
  if (aujourdhui < depart.du) return null
  if (aujourdhui <= depart.au) return 'depart'
  const fin = fenetreDuBilan(cycle, 'fin')
  if (aujourdhui >= fin.du && aujourdhui <= fin.au) return 'fin'
  return null
}

// ——— Une séance pour les tests, dans le plan (H39) ———

const aFaire = (s: SeancePlanifiee, seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO) =>
  ['aujourdhui', 'a_venir'].includes(statutSeance(s, realisees, aujourdhui, seances))

/** La séance de tests qui attend ce bilan : posée dans ses dates, et encore à faire. */
export function testsPrevus(
  cycle: Cycle, type: TypeBilan, seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO,
): SeancePlanifiee | undefined {
  const { du, au } = fenetreDuBilan(cycle, type)
  return seances.find((s) => s.cycleId === cycle.id && estSeanceDeTests(s) && s.date >= du && s.date <= au && aFaire(s, seances, realisees, aujourdhui))
}

/** Le premier jour de séance de la semaine 1 qui n'est pas passé ; `null` quand cette semaine est derrière nous. */
export function dateDesTests(debut: DateISO, jours: JourSemaine[], aujourdhui: DateISO): DateISO | null {
  return trierJours(jours).map((j) => ajouterJours(debut, ORDRE_JOURS.indexOf(j))).find((date) => date >= aujourdhui) ?? null
}

export interface PlacementTests { tests: SeancePlanifiee; remplacee?: SeancePlanifiee }

/**
 * Où poser les tests de départ : à la place de la première séance à venir de la semaine 1, sinon le premier jour habituel.
 * En semaine 1 seulement : plus tard, les résultats ne compteraient plus comme un départ. `null` : trop tard, ou déjà posés.
 */
export function placerTests(
  { cycle, phases, seances }: { cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] },
  { realisees, jours, aujourdhui, maintenant, id }: {
    realisees: SeanceRealisee[]; jours: JourSemaine[]; aujourdhui: DateISO; maintenant: string; id: string
  },
): PlacementTests | null {
  const phase = phases.find((p) => p.ordre === 1)
  const semaine1 = seances.filter((s) => s.date >= cycle.debut && s.date <= ajouterJours(cycle.debut, 6))
  if (!phase || semaine1.some(estSeanceDeTests)) return null
  const remplacee = semaine1.filter((s) => aFaire(s, seances, realisees, aujourdhui)).sort((a, b) => a.date.localeCompare(b.date))[0]
  const date = remplacee?.date ?? dateDesTests(cycle.debut, jours, aujourdhui)
  if (date === null) return null
  return { tests: seanceDeTests({ cycle, phase, semaine: 1, date, maintenant, id }), ...(remplacee ? { remplacee } : {}) }
}

/** Un nombre à la française : « 12 », « 7,5 ». */
export function formaterValeur(valeur: number): string {
  return Number.isInteger(valeur) ? String(valeur) : valeur.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
}

/** « 12 tractions », « 1 traction », « 41 s ». */
export function avecUnite(valeur: number, { unite }: Pick<TestRepere, 'unite'>): string {
  return `${formaterValeur(valeur)} ${accorder(valeur, unite)}`
}
/** L'unité au singulier sous 2 ; « s » et « cm » ne changent pas. */
export const accorder = (valeur: number, unite: string) => (valeur < 2 && unite.length > 2 ? unite.replace(/s$/, '') : unite)

/** Départ → fin d'une mesure, en mots, avec le sens du progrès. Un résultat qui ne bouge pas n'est jamais un échec (H13). */
export function comparer(test: TestRepere, depart: number, fin: number): { texte: string; ecart: string; progres: boolean } {
  const diff = fin - depart
  const signe = diff > 0 ? '+' : diff < 0 ? '−' : ''
  const unite = test.unite === 'mouvements' || test.unite === 'tractions' ? '' : ` ${test.unite}`
  return {
    texte: `${formaterValeur(depart)} → ${formaterValeur(fin)} ${test.unite}`,
    ecart: diff === 0 ? '=' : `${signe}${formaterValeur(Math.abs(diff))}${unite}`,
    progres: test.sensProgres === 'hausse' ? diff > 0 : diff < 0,
  }
}

/**
 * (UX-01, retour d'Arthur du 13/12) Le test des tractions propres remplit le prérequis du profil : on ne le demande
 * plus à la création du profil, puisque le bilan de départ le mesure. Rend le profil à enregistrer, ou null si rien
 * ne change (pas de résultat de tractions, ou même nombre). Le profil plafonne à 40, comme son compteur.
 */
export function profilApresTractions(profil: Profil, resultats: Pick<ResultatTest, 'testId' | 'valeur'>[]): Profil | null {
  const tractions = resultats.find((r) => r.testId === 'test-tractions-strictes-max')
  if (!tractions) return null
  const nombre = Math.max(0, Math.min(40, Math.round(tractions.valeur)))
  return nombre === profil.tractionsStrictes ? null : { ...profil, tractionsStrictes: nombre }
}

/** Les notes de la grille technique (de 1 à 5, une par point) donnent le total sur 50 ; null tant qu'un point manque. */
export function totalGrille(notes: (number | undefined)[], nbPoints: number): number | null {
  const donnees = notes.slice(0, nbPoints).filter((n): n is number => n !== undefined)
  return donnees.length === nbPoints ? donnees.reduce((total, n) => total + n, 0) : null
}
