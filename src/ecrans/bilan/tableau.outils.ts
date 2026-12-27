// Le tableau « Mes tests » : une ligne par test, une colonne par bilan (H34). Fonctions pures : rien n'est stocké,
// tout se calcule à partir des cycles, du profil et des résultats enregistrés.
import { protocoleParId } from '../../donnees/bibliotheque/index.ts'
import { TESTS } from '../../donnees/bibliotheque/tests.ts'
import type { Protocole } from '../../donnees/bibliotheque/types.ts'
import type { Cycle, DateISO, ResultatTest, SeanceRealisee } from '../../donnees/modele.ts'
import { finCycle } from '../../donnees/plan.ts'
import type { Profil } from '../../donnees/profil.ts'
import {
  comparer, etatDuBilan, fenetreDuBilan, formaterValeur, resultatDansFenetre, testRepere, TESTS_REPERES, totalGrille,
  type EtatBilan, type TestRepere, type TypeBilan,
} from '../Bilan.outils.ts'

export interface BilanDeCycle { type: TypeBilan; cycle: Cycle }

/** Une colonne : un bilan, ou deux quand la fin d'un cycle sert de départ au suivant. */
export interface Colonne {
  cle: string
  bilans: BilanDeCycle[]
  du: DateISO // un résultat compte de cette date…
  au: DateISO // … à celle-ci
  moment: 'passe' | 'en_cours' | 'a_venir'
}

const NB_COLONNES = 3

/**
 * Les bilans de tous les cycles, du plus ancien au plus récent. Un cycle abandonné garde son départ, sans fin.
 * `demande` : le bilan ouvert depuis le rappel du jour ; sinon, celui dont les dates couvrent aujourd'hui.
 */
export function colonnesDesBilans(cycles: Cycle[], aujourdhui: DateISO, demande?: BilanDeCycle): Colonne[] {
  const colonnes: Colonne[] = []
  for (const cycle of cycles.filter((c) => c.etat === 'valide' && !c.supprimeLe).sort((a, b) => a.debut.localeCompare(b.debut))) {
    const depart = fenetreDuBilan(cycle, 'depart')
    const avant = colonnes.at(-1)
    // Deux cycles qui se suivent : un seul bilan. Ses résultats comptent alors toujours pour les deux.
    if (avant?.bilans[0].type === 'fin' && avant.du >= depart.du) {
      avant.bilans.push({ type: 'depart', cycle })
      avant.au = depart.au
    } else colonnes.push({ cle: `depart-${cycle.id}`, bilans: [{ type: 'depart', cycle }], ...depart, moment: 'passe' })
    if (!cycle.abandonneLe) colonnes.push({ cle: `fin-${cycle.id}`, bilans: [{ type: 'fin', cycle }], ...fenetreDuBilan(cycle, 'fin'), moment: 'passe' })
  }
  const ouverte = colonnes.find((c) => demande && c.bilans.some((b) => b.type === demande.type && b.cycle.id === demande.cycle.id))
    ?? colonnes.filter((c) => c.du <= aujourdhui && aujourdhui <= c.au && !c.bilans.at(-1)!.cycle.abandonneLe).at(-1)
  for (const c of colonnes) c.moment = c === ouverte ? 'en_cours' : c.du > aujourdhui ? 'a_venir' : 'passe'
  return colonnes
}

/** Trois colonnes au plus : le bilan en cours (ou le dernier fait), celui d'avant et le prochain. */
export function colonnesMontrees(colonnes: Colonne[]): Colonne[] {
  const prochaine = colonnes.findIndex((c) => c.moment === 'a_venir')
  const fin = prochaine === -1 ? colonnes.length : prochaine + 1
  return colonnes.slice(Math.max(0, fin - NB_COLONNES), fin)
}

/** Le bilan qui décide des tests de la colonne : pour une fin suivie d'un départ, la fin jusqu'au dernier jour du cycle. */
export function bilanDeLaColonne(colonne: Colonne, aujourdhui: DateISO): BilanDeCycle {
  const [premier, second] = colonne.bilans
  return second && aujourdhui > finCycle(premier.cycle) ? second : premier
}

export type EtatCase = 'fait' | 'a_faire' | 'pas_encore' | 'a_venir' | 'vide'
export interface CaseTest { etat: EtatCase; resultat?: ResultatTest }
export interface LigneTest {
  test: TestRepere
  raison?: string // pourquoi ce test n'est pas proposé
  cases: CaseTest[] // une par colonne montrée
}

export interface Tableau {
  colonnes: Colonne[]
  lignes: LigneTest[] // dans l'ordre de passage
  enCours: number // la colonne du bilan ouvert, -1 s'il n'y en a pas
  etat: EtatBilan | null // null sans aucun cycle
}

export function tableauDesTests(
  profil: Profil, cycles: Cycle[], resultats: ResultatTest[], realisees: SeanceRealisee[], aujourdhui: DateISO, demande?: BilanDeCycle,
): Tableau {
  const toutes = colonnesDesBilans(cycles, aujourdhui, demande)
  const colonnes = colonnesMontrees(toutes)
  const enCours = colonnes.findIndex((c) => c.moment === 'en_cours')
  // Entre deux bilans, les lignes sont celles du prochain ; après le dernier, les siennes.
  const reference = colonnes[enCours] ?? colonnes.at(-1)
  if (!reference) return { colonnes, lignes: [], enCours, etat: null }
  const { type, cycle } = bilanDeLaColonne(reference, aujourdhui)
  const etat = etatDuBilan(profil, cycle, type, resultats, realisees)
  const proposes = new Set(etat.etapes.flatMap((e) => e.mesures).map((m) => m.id))
  const raisons = new Map(etat.nonProposees.flatMap((n) => n.mesures.map((m) => [m.id, n.raison] as const)))

  const lignes = TESTS_REPERES.flatMap((test): LigneTest[] => {
    const cases = colonnes.map((c): CaseTest => {
      const resultat = resultatDansFenetre(resultats, test.id, c)
      if (resultat) return { etat: 'fait', resultat }
      if (c.moment === 'a_venir') return { etat: raisons.has(test.id) ? 'pas_encore' : 'a_venir' }
      if (c.moment === 'passe') return { etat: 'vide' }
      return { etat: proposes.has(test.id) ? 'a_faire' : raisons.has(test.id) ? 'pas_encore' : 'vide' }
    })
    const utile = proposes.has(test.id) || raisons.has(test.id) || cases.some((c) => c.resultat)
    return utile ? [{ test, cases, ...(raisons.has(test.id) ? { raison: raisons.get(test.id)! } : {}) }] : []
  })
  return { colonnes, lignes, enCours, etat }
}

/** Le résultat du bilan d'avant, pour comparer ; le plus proche d'abord. */
export function resultatPrecedent(ligne: LigneTest, colonne: number): ResultatTest | undefined {
  return ligne.cases.slice(0, colonne).reverse().find((c) => c.resultat)?.resultat
}

/** Deux blocs repères décrits autrement sont deux blocs : leurs nombres ne se comparent pas. */
export function comparables(avant: ResultatTest, apres: Pick<ResultatTest, 'note'>): boolean {
  const mots = (note?: string) => note?.trim().toLocaleLowerCase('fr')
  return !mots(avant.note) || !mots(apres.note) || mots(avant.note) === mots(apres.note)
}

const enDate = (jour: DateISO) => new Date(`${jour}T12:00:00`)
const mois = new Intl.DateTimeFormat('fr-FR', { month: 'long' })
const moisCourt = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
const jourMois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
const jourCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
export const dateCourte = (jour: DateISO) => jourCourt.format(enDate(jour))

/** « septembre », ou « le 2 décembre » quand les deux résultats sont du même mois. */
export function reperePasse(avant: DateISO, apres: DateISO): string {
  return avant.slice(0, 7) === apres.slice(0, 7) ? `le ${jourMois.format(enDate(avant))}` : mois.format(enDate(avant))
}

export interface Ecart {
  signe: string // « +4 », « −2,5 », « stable »
  texte: string // « +4 cm depuis septembre »
  progres: boolean
}

/** L'écart avec le bilan d'avant ; null sans résultat à comparer. Un résultat stable n'est jamais un échec (H13). */
export function ecartAvec(test: TestRepere, avant: ResultatTest | undefined, apres: Pick<ResultatTest, 'valeur' | 'note' | 'date'>): Ecart | null {
  if (!avant || !comparables(avant, apres)) return null
  const { ecart, progres } = comparer(test, avant.valeur, apres.valeur)
  const quand = reperePasse(avant.date, apres.date)
  if (ecart === '=') return { signe: 'stable', texte: `Comme ${/^le/.test(quand) ? quand : `en ${quand}`}`, progres }
  const diff = apres.valeur - avant.valeur
  return { signe: `${diff > 0 ? '+' : '−'}${formaterValeur(Math.abs(diff))}`, texte: `${ecart} depuis ${quand}`, progres }
}

/** Le mois écrit en tête de colonne : celui des résultats, sinon aujourd'hui pour le bilan ouvert, sinon la date du cycle. */
export function moisDeColonne(tableau: Tableau, index: number, aujourdhui: DateISO): string {
  return moisCourt.format(enDate(dateDeColonne(tableau, index, aujourdhui)))
}
export function dateDeColonne({ colonnes, lignes }: Tableau, index: number, aujourdhui: DateISO): DateISO {
  const dates = lignes.flatMap((l) => l.cases[index].resultat?.date ?? []).sort()
  const { bilans, moment } = colonnes[index]
  return dates.at(-1) ?? (moment === 'en_cours' ? aujourdhui : bilans[0].type === 'fin' ? finCycle(bilans[0].cycle) : bilans[0].cycle.debut)
}

/** « Départ Hiver », « Fin Automne » ou « Fin Automne, départ Hiver ». */
export function nomDeColonne({ bilans }: Colonne): string {
  const texte = bilans.map((b) => `${b.type === 'depart' ? 'départ' : 'fin'} ${b.cycle.nom}`).join(', ')
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

/** Les tests faits dans une colonne, et combien progressent parmi ceux qu'on peut comparer. */
export function resumeDeColonne({ lignes }: Tableau, index: number) {
  const faits = lignes.flatMap((l) => {
    const resultat = l.cases[index].resultat
    return resultat ? [{ ligne: l, resultat, ecart: ecartAvec(l.test, resultatPrecedent(l, index), resultat) }] : []
  })
  const compares = faits.filter((f) => f.ecart)
  return { faits, compares: compares.length, enProgres: compares.filter((f) => f.ecart!.progres).length }
}

/** Le prochain test à faire : le premier du bilan ouvert ni fait ni passé. */
export function prochainTest({ lignes, enCours }: Tableau, passes: ReadonlySet<string>): LigneTest | undefined {
  return enCours === -1 ? undefined : lignes.find((l) => l.cases[enCours].etat === 'a_faire' && !passes.has(l.test.id))
}

// Gardé seulement pour comparer un ancien départ fait sur 30 mm (H24).
const ANCIENS = ['test-suspension-poids-du-corps-30mm']

/**
 * Les tests qui ne sont pas dans le tableau, à faire quand on veut. Les tests d'effort maximal n'y sont jamais :
 * ils passent par un bilan, qui compte comme une séance dure (règle des 48 h).
 */
export function testsHorsBilan({ lignes }: Tableau): Protocole[] {
  const montres = new Set(lignes.map((l) => l.test.ficheId))
  return TESTS.filter((t) => !montres.has(t.id) && !ANCIENS.includes(t.id) && !t.marqueurs.includes('maximale')
    && (testRepere(t.id) !== undefined || !TESTS_REPERES.some((m) => m.ficheId === t.id)))
}

/** « Test : tractions cadencées » → « Tractions cadencées ». */
export function nomDuTest(fiche: Protocole): string {
  const nom = fiche.nom.replace(/^Test : /, '')
  return nom.charAt(0).toUpperCase() + nom.slice(1)
}

/** Tous les résultats d'un test, du plus ancien au plus récent (les six derniers). */
export function historique(resultats: ResultatTest[], testId: string): ResultatTest[] {
  return resultats.filter((r) => !r.supprimeLe && r.testId === testId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.creeLe.localeCompare(b.creeLe)).slice(-6)
}

/** Lit un nombre tapé à la française (« 7,5 ») ; null si ce n'est pas un nombre positif. */
export function lireNombre(texte: string, decimales: boolean): number | null {
  const n = Number(texte.trim().replace(',', '.'))
  if (texte.trim() === '' || !Number.isFinite(n) || n < 0) return null
  return decimales ? Math.round(n * 10) / 10 : Math.round(n)
}

/** Un appui sur « + » ou « − ». Champ vide : on part du résultat d'avant, écrit juste au-dessus, sinon de zéro. */
export function apresAppui(test: TestRepere, texte: string, sens: 1 | -1, depart = 0): string {
  const base = lireNombre(texte, test.decimales === true) ?? depart
  return enTexte(Math.max(0, base + sens * (test.pas ?? 1)))
}

/** Un nombre tel qu'on le tape : « 82,5 ». */
export const enTexte = (valeur: number) => String(Math.round(valeur * 10) / 10).replace('.', ',')

// La grille technique se note point par point : son total n'est pas tapé à la main (H12).
export const GRILLE = 'test-grille-technique'
export const pointsDeLaGrille = () => {
  const fiche = protocoleParId(GRILLE)
  return fiche?.forme === 'liste' ? fiche.elements : []
}

/** Ce qui est tapé pour un test, gardé par la page : changer de test ou fermer la fenêtre ne perd rien. */
export interface Saisie {
  texte: string
  bloc?: string // « Quel bloc ? », pour un bloc repère
  notes?: (number | undefined)[] // les points de la grille technique
}

/** La valeur à enregistrer ; null tant qu'elle n'est pas complète. */
export function valeurSaisie(test: TestRepere, saisie: Saisie): number | null {
  return test.id === GRILLE ? totalGrille(saisie.notes ?? [], pointsDeLaGrille().length) : lireNombre(saisie.texte, test.decimales === true)
}

/** Le temps passé depuis l'ouverture de la page, en minutes : de 10 à 180, pour qu'un oubli ne fausse pas la charge. */
export const dureeDepuis = (debutMs: number) => Math.min(180, Math.max(10, Math.round((Date.now() - debutMs) / 60000)))
