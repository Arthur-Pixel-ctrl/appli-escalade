// Bilan de départ et bilan de fin d'un cycle (décision H14, regles-planification.md A.5).
// Le bilan se fait HORS plan : aucune séance n'est placée, l'app le rappelle et ne bloque jamais.
// Rien n'est stocké ici : tout se calcule à partir des résultats enregistrés (`resultatsTests`) et des dates du cycle.
import { manquesPrerequis } from '../regles/verifSeanceProfil.ts'
import { profilVersVerif } from '../regles/passerelles.ts'
import { protocoleParId } from '../donnees/bibliotheque/index.ts'
import type { Qualite } from '../donnees/bibliotheque/types.ts'
import type { Cycle, DateISO, ResultatTest, SeanceRealisee } from '../donnees/modele.ts'
import { ajouterJours, finCycle } from '../donnees/plan.ts'
import type { Profil } from '../donnees/profil.ts'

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
}

/** Les mesures connues, dans l'ordre où le bilan les fait passer. */
export const TESTS_REPERES: TestRepere[] = [
  { id: 'test-mobilite-montee-de-pied', nom: 'Montée de pied', unite: 'cm', sensProgres: 'hausse', qualite: 'mobilite', ficheId: 'test-mobilite-montee-de-pied', decimales: true },
  { id: 'test-mobilite-ecart-debout', nom: 'Écart debout', unite: 'cm', sensProgres: 'baisse', qualite: 'mobilite', ficheId: 'test-mobilite-ecart-debout', decimales: true },
  { id: 'test-suspension-max-7s-20mm', nom: 'Suspension maximale', unite: 'kg', sensProgres: 'hausse', qualite: 'doigts', ficheId: 'test-suspension-max-7s-20mm', decimales: true },
  { id: 'bloc-repere-1', nom: 'Bloc repère 1', unite: 'mouvements', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-blocs-reperes' },
  { id: 'bloc-repere-2', nom: 'Bloc repère 2', unite: 'mouvements', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-blocs-reperes' },
  { id: 'test-powerslap', nom: 'Powerslap', unite: 'cm', sensProgres: 'hausse', qualite: 'puissance', ficheId: 'test-powerslap' },
  { id: 'test-traction-lestee-2rm', nom: 'Traction lestée sur 2 répétitions', unite: 'kg', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-traction-lestee-2rm', decimales: true },
  { id: 'test-tractions-strictes-max', nom: 'Tractions propres', unite: 'tractions', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-tractions-strictes-max' },
  { id: 'test-suspension-poids-du-corps-30mm', nom: 'Suspension sur 30 mm', unite: 's', sensProgres: 'hausse', qualite: 'doigts', ficheId: 'test-suspension-poids-du-corps-30mm', chrono: true },
  { id: 'test-suspension-bras-flechis', nom: 'Suspension bras fléchis', unite: 's', sensProgres: 'hausse', qualite: 'traction_gainage', ficheId: 'test-suspension-bras-flechis', chrono: true },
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
export interface EtapeNonProposee { titre: string; raison: string }

/**
 * La poutre est-elle choisie (H11) ? En attendant le champ du profil (tâche PHI-02),
 * on suit la valeur par défaut de H11 : oui seulement avec une expérience de poutre « régulière ».
 */
export function poutreChoisie(profil: Profil): boolean {
  const choix = (profil as Profil & { poutreChoisie?: boolean }).poutreChoisie
  return choix ?? profil.experiencePoutre === 'reguliere'
}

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
 * Traction : la lestée si ses prérequis sont remplis, sinon les tractions propres ; au bilan de fin, celle du départ.
 */
export function etapesDuBilan(
  profil: Profil, type: TypeBilan, departs: ResultatTest[] = [],
): { etapes: EtapeBilan[]; nonProposees: EtapeNonProposee[] } {
  const verif = profilVersVerif(profil)
  const manques = (ficheId: string) => manquesPrerequis(protocoleParId(ficheId)!.prerequis, verif)
  const etapes: EtapeBilan[] = []
  const nonProposees: EtapeNonProposee[] = []
  const proposer = (e: EtapeBilan) => {
    const m = manques(e.ficheId)
    if (m.length === 0) etapes.push(e)
    else nonProposees.push({ titre: e.titre, raison: `il faut ${m.join(', ')}` })
  }

  proposer(etape('test-mobilite-montee-de-pied', 'Mobilité', 'test-mobilite-montee-de-pied', 'test-mobilite-ecart-debout'))
  const suspensionMax = etape('test-suspension-max-7s-20mm', 'Suspension maximale lestée', 'test-suspension-max-7s-20mm')
  if (poutreChoisie(profil)) proposer(suspensionMax)
  else nonProposees.push({ titre: suspensionMax.titre, raison: 'la poutre ne fait pas partie de tes objectifs' })
  proposer(etape('test-blocs-reperes', 'Blocs repères', 'bloc-repere-1', 'bloc-repere-2'))
  proposer(etape('test-powerslap', 'Powerslap', 'test-powerslap'))

  const lestee = etape('test-traction-lestee-2rm', 'Traction lestée sur 2 répétitions', 'test-traction-lestee-2rm')
  const strictes = etape('test-tractions-strictes-max', 'Tractions propres au maximum', 'test-tractions-strictes-max')
  const departLeste = departs.some((r) => r.testId === 'test-traction-lestee-2rm')
  const departStrict = departs.some((r) => r.testId === 'test-tractions-strictes-max')
  // Au bilan de fin, on compare ce qui est comparable : la même traction qu'au départ.
  if (type === 'fin' && departStrict && !departLeste) proposer(strictes)
  else if (manques(lestee.ficheId).length === 0) etapes.push(lestee)
  else proposer(strictes)

  proposer(etape('test-suspension-poids-du-corps-30mm', 'Suspension sur 30 mm', 'test-suspension-poids-du-corps-30mm'))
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
  const { etapes, nonProposees } = etapesDuBilan(profil, type, departs)
  const faites = new Set(
    etapes.flatMap((e) => e.mesures).filter((m) => resultatDansFenetre(resultats, m.id, fenetre)).map((m) => m.id),
  )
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
 * Quel bilan proposer aujourd'hui pour ce cycle : le départ jusqu'à la fin de la semaine 1,
 * la fin à partir de la dernière semaine et jusqu'à 28 jours après ; sinon aucun.
 */
export function bilanDuMoment(cycle: Cycle, aujourdhui: DateISO): TypeBilan | null {
  if (cycle.etat !== 'valide' || cycle.abandonneLe) return null
  if (aujourdhui <= ajouterJours(cycle.debut, 6)) return 'depart'
  const fin = fenetreDuBilan(cycle, 'fin')
  if (aujourdhui >= fin.du && aujourdhui <= fin.au) return 'fin'
  return null
}

/** Un nombre à la française : « 12 », « 7,5 ». */
export function formaterValeur(valeur: number): string {
  return Number.isInteger(valeur) ? String(valeur) : valeur.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
}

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
