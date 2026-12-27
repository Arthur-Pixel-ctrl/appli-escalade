// La carte des exercices : une ligne par type (les familles de la frise), une colonne par durée, une case par exercice.
// Des fonctions pures, testées sans afficher l'écran. Rien n'est stocké : « déjà fait » se lit dans les séances faites,
// « prévu » dans les séances à venir.
import { FAMILLES, familleDe, type FamilleSeance } from '../../composants/couleursSeance.ts'
import {
  etatDe, nomQualite, normaliser, texteContreIndication, type ContexteFiltre, type EntreeBibliotheque, type EtatEntree, type Terrain,
} from '../../donnees/bibliotheque/filtres.ts'
import type { DateISO, SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { statutSeance } from '../../donnees/plan.ts'
import type { EtapeSeance } from '../../moteur/types.ts'
import { ajouterEtape } from '../plan/VueSemaine.outils.ts'

// ——— Lignes et colonnes ———

export const COLONNES: { nom: string; titre: string; max: number }[] = [
  { nom: '≤ 10', titre: '10 min ou moins', max: 10 },
  { nom: '11-20', titre: 'De 11 à 20 min', max: 20 },
  { nom: '21-40', titre: 'De 21 à 40 min', max: 40 },
  { nom: '> 40', titre: 'Plus de 40 min', max: Infinity },
]
export const colonneDe = (dureeMin: number) => COLONNES.findIndex((c) => dureeMin <= c.max)

/** Le nom d'une ligne : court, il tient à gauche des cases sur un petit écran. */
export const nomDeLigne = (f: { id: FamilleSeance; nom: string }) => (f.id === 'endurance' ? 'Endurance' : f.nom)

// Une phrase par type. Tout vient de docs/theorie-entrainement.md, comme `methode.ts`, sans chiffre ni règle en plus.
export const PHRASES_FAMILLE: Record<FamilleSeance, string> = {
  technique: 'La technique fait souvent la différence. On fait des exercices à consigne simple, puis des blocs avec une contrainte, puis des blocs durs.',
  doigts: 'La force des doigts est l’une des qualités physiques qui comptent le plus. Les tendons s’adaptent lentement, donc la charge monte doucement.',
  traction: 'La force de traction compte presque autant que celle des doigts, et le gainage se travaille avec elle.',
  puissance: 'La puissance, c’est la force exprimée vite, pour les pas durs et les mouvements dynamiques.',
  endurance: 'La résistance, c’est tenir un effort intense quand les avant-bras chargent. L’endurance aide à grimper longtemps et à mieux récupérer.',
  mobilite: 'De quoi t’échauffer avant de grimper, et gagner en souplesse.',
}

/** L'ordre de la carte : par type, puis par durée. ‹ › suivent le même. Les tests ont leur propre liste. */
export function exercicesDeLaCarte(entrees: EntreeBibliotheque[]): EntreeBibliotheque[] {
  return FAMILLES.flatMap((f) => entrees
    .filter((e) => !e.fiche.estTest && f.qualites.includes(e.qualite))
    .sort((a, b) => colonneDe(a.dureeMin) - colonneDe(b.dureeMin)
      || f.qualites.indexOf(a.qualite) - f.qualites.indexOf(b.qualite)
      || a.dureeMin - b.dureeMin))
}

// ——— Où tu en es ———

/** Les exercices cochés « faits » dans une séance enregistrée. */
export function exercicesFaits(realisees: SeanceRealisee[]): Set<string> {
  return new Set(realisees.filter((r) => !r.supprimeLe).flatMap((r) =>
    (r.etapes ?? []).flatMap((e) => (e.statut === 'faite' && e.refId !== undefined ? [e.refId] : []))))
}

/** Les séances qu'on peut encore préparer, dans l'ordre des dates : ni passées, ni faites, ni sautées. */
export function seancesAVenir(seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO): SeancePlanifiee[] {
  return seances
    .filter((s) => s.date >= aujourdhui && ['aujourdhui', 'a_venir'].includes(statutSeance(s, realisees, aujourdhui, seances)))
    .sort((a, b) => a.date.localeCompare(b.date))
}

const etapesDe = (s: SeancePlanifiee): EtapeSeance[] => [...s.solo.etapes, ...(s.groupe?.miniBloc?.etapes ?? [])]
export const contientExercice = (s: SeancePlanifiee, id: string) => etapesDe(s).some((e) => e.origine?.refId === id)

const NB_PROCHAINES = 3
/** Exercice → jour de la première des trois prochaines séances qui le contient. */
export function exercicesPrevus(aVenir: SeancePlanifiee[]): Map<string, DateISO> {
  const prevus = new Map<string, DateISO>()
  for (const s of aVenir.slice(0, NB_PROCHAINES)) {
    for (const { origine } of etapesDe(s)) if (origine && !prevus.has(origine.refId)) prevus.set(origine.refId, s.date)
  }
  return prevus
}

/** Un exercice posé sur la carte, avec tout ce que sa case dit. */
export interface CaseExercice {
  entree: EntreeBibliotheque
  etat: EtatEntree
  convient: boolean
  fait: boolean
  prevuLe?: DateISO
}

export function casesDepuis(entrees: EntreeBibliotheque[], contexte: ContexteFiltre, faits: ReadonlySet<string>, prevus: ReadonlyMap<string, DateISO>): CaseExercice[] {
  return entrees.map((entree) => {
    const etat = etatDe(entree, contexte)
    const prevuLe = prevus.get(entree.id)
    return {
      entree, etat, convient: etat.manques.length === 0 && etat.contreIndications.length === 0, fait: faits.has(entree.id),
      ...(prevuLe !== undefined ? { prevuLe } : {}),
    }
  })
}

/**
 * Le dessin d'une case, comme sur la frise : pleine = déjà fait, claire = à essayer, contour = pas pour toi en ce moment.
 * Une douleur déclarée l'emporte sur « déjà fait » ; un prérequis manquant, non : l'exercice a été fait.
 */
export function dessinDe(c: CaseExercice): 'faite' | 'a_venir' | 'manquee' {
  if (c.etat.contreIndications.length > 0) return 'manquee'
  if (c.fait) return 'faite'
  return c.convient ? 'a_venir' : 'manquee'
}

/** « déjà fait », « à essayer », « pas encore pour toi » : la couleur seule ne suffit jamais. */
export function situationDe(c: CaseExercice): string {
  if (c.etat.contreIndications.length > 0) return `${c.fait ? 'déjà fait, ' : ''}déconseillé en ce moment`
  if (c.fait) return 'déjà fait'
  return c.convient ? 'à essayer' : 'pas encore pour toi'
}

/** La seconde ligne d'un exercice dans une liste : ce qui l'écarte d'abord, sinon son résumé. */
export function detailDe(c: CaseExercice): string {
  if (c.etat.contreIndications.length > 0) return texteContreIndication(c.etat.contreIndications)
  if (c.etat.manques.length > 0) return `Il te manque : ${c.etat.manques.join(' ; ')}`
  return c.entree.resume
}

const NB_PROCHES = 4
/** Pour remplacer un exercice : ceux du même type qui te conviennent, la même qualité et la durée la plus proche d'abord. */
export function exercicesProches(cases: CaseExercice[], cible: CaseExercice, dejaLa: string[]): CaseExercice[] {
  const { qualite, dureeMin } = cible.entree
  const ecart = (c: CaseExercice) => Math.abs(c.entree.dureeMin - dureeMin)
  return cases
    .filter((c) => c.convient && c.entree.id !== cible.entree.id && !dejaLa.includes(c.entree.id) && familleDe(c.entree.qualite) === familleDe(qualite))
    .sort((a, b) => Number(b.entree.qualite === qualite) - Number(a.entree.qualite === qualite) || ecart(a) - ecart(b))
    .slice(0, NB_PROCHES)
}

// ——— Filtres ———

export type IdFiltre = 'pour_toi' | 'jamais_fait' | 'salle' | 'poutre' | 'voie' | 'pan' | 'barre' | 'sol' | 'groupe' | 'les_miens'

const sur = (t: Terrain) => (c: CaseExercice) => c.entree.terrain === t
/** `lieu` : un seul à la fois, comme quand on choisit où l'on s'entraîne. */
export const FILTRES: { id: IdFiltre; nom: string; lieu?: true; garde: (c: CaseExercice) => boolean }[] = [
  { id: 'pour_toi', nom: 'Pour toi', garde: (c) => c.convient },
  { id: 'jamais_fait', nom: 'Jamais fait', garde: (c) => !c.fait },
  // Sans terrain précisé, la fiche dit « Une salle de bloc suffit » : même règle ici.
  { id: 'salle', nom: 'Salle de bloc', lieu: true, garde: (c) => c.entree.terrain === undefined || c.entree.terrain === 'bloc' },
  { id: 'poutre', nom: 'Poutre', lieu: true, garde: sur('poutre') },
  { id: 'voie', nom: 'Voie', lieu: true, garde: sur('voie') },
  { id: 'pan', nom: 'Pan', lieu: true, garde: sur('pan') },
  { id: 'barre', nom: 'Barre', lieu: true, garde: sur('barre') },
  { id: 'sol', nom: 'Au sol', lieu: true, garde: sur('sol') },
  { id: 'groupe', nom: 'En groupe', garde: (c) => c.entree.groupe },
  { id: 'les_miens', nom: 'Les miens', garde: (c) => c.entree.origine === 'perso' },
]
const filtre = (id: IdFiltre) => FILTRES.find((f) => f.id === id)!

export const passeFiltres = (c: CaseExercice, actifs: IdFiltre[]) => actifs.every((id) => filtre(id).garde(c))

export function basculerFiltre(actifs: IdFiltre[], id: IdFiltre): IdFiltre[] {
  if (actifs.includes(id)) return actifs.filter((a) => a !== id)
  return [...actifs.filter((a) => !(filtre(id).lieu && filtre(a).lieu)), id]
}

/** Combien d'exercices on verrait en touchant ce filtre, avec ceux déjà posés. */
export function compterAvec(cases: CaseExercice[], actifs: IdFiltre[], id: IdFiltre): number {
  const autres = actifs.filter((a) => a !== id)
  const poses = basculerFiltre(autres, id)
  return cases.filter((c) => passeFiltres(c, poses)).length
}

/** Nom, consigne, auteur, qualité ou niveau de preuve, sans accents ni majuscules. */
export function chercher(cases: CaseExercice[], texte: string): CaseExercice[] {
  const mot = normaliser(texte)
  if (mot === '') return cases
  return cases.filter(({ entree: e }) => normaliser([e.nom, e.consigne, e.source, nomQualite(e.qualite), e.preuve].join(' ')).includes(mot))
}

/** « 80 exercices · 74 pour toi · 12 déjà faits » */
export function phraseCarte(cases: CaseExercice[]): string {
  const faits = cases.filter((c) => c.fait).length
  return [
    nombreExercices(cases.length),
    `${cases.filter((c) => c.convient).length} pour toi`,
    ...(faits > 0 ? [`${faits} déjà ${faits > 1 ? 'faits' : 'fait'}`] : []),
  ].join(' · ')
}
export const nombreExercices = (n: number) => (n === 0 ? 'Aucun exercice' : `${n} exercice${n > 1 ? 's' : ''}`)

/** Les exercices rangés par type, sans type vide. */
export function parFamille(cases: CaseExercice[]): { cle: string; nom: string; cases: CaseExercice[] }[] {
  return FAMILLES.map((f) => ({ cle: f.id, nom: f.nom, cases: cases.filter((c) => familleDe(c.entree.qualite) === f.id) })).filter((g) => g.cases.length > 0)
}

/** Dans la fenêtre d'un type : par qualité (Résistance, Endurance), si le type en réunit plusieurs. */
export function parQualite(cases: CaseExercice[], famille: FamilleSeance): { cle: string; nom: string; cases: CaseExercice[] }[] {
  const { qualites } = FAMILLES.find((f) => f.id === famille)!
  return qualites.map((q) => ({ cle: q, nom: nomQualite(q), cases: cases.filter((c) => c.entree.qualite === q) })).filter((g) => g.cases.length > 0)
}

// ——— Adresse de la page : `?montrer=pour_toi,poutre&q=gainage` ———

export function vueDepuisAdresse(recherche: string): { actifs: IdFiltre[]; texte: string } {
  const p = new URLSearchParams(recherche)
  const demandes = (p.get('montrer') ?? '').split(',')
  // Par `basculerFiltre` : une adresse écrite à la main ne peut pas demander deux lieux.
  const actifs = FILTRES.filter((f) => demandes.includes(f.id)).reduce<IdFiltre[]>((liste, f) => basculerFiltre(liste, f.id), [])
  return { actifs, texte: p.get('q') ?? '' }
}

export function adresseDepuisVue(actifs: IdFiltre[], texte: string): string {
  const morceaux = [
    ...(actifs.length > 0 ? [`montrer=${actifs.join(',')}`] : []),
    ...(texte.trim() !== '' ? [`q=${encodeURIComponent(texte.trim())}`] : []),
  ]
  return morceaux.length > 0 ? `?${morceaux.join('&')}` : ''
}

// ——— Ajouter à une séance, et l'annuler ———

/** La séance avec l'exercice à la fin, et l'identifiant de l'étape posée : « Annuler » ne retire qu'elle. */
export function poserExercice(seance: SeancePlanifiee, etape: EtapeSeance, ou: 'solo' | 'minibloc'): { seance: SeancePlanifiee; etapeId: string } {
  const suite = ajouterEtape(seance, etape, ou)
  const etapes = ou === 'minibloc' ? suite.groupe?.miniBloc?.etapes ?? [] : suite.solo.etapes
  return { seance: suite, etapeId: etapes[etapes.length - 1].id }
}

export function retirerExercice(seance: SeancePlanifiee, etapeId: string, ou: 'solo' | 'minibloc'): SeancePlanifiee {
  if (ou === 'minibloc') {
    const mini = seance.groupe?.miniBloc
    if (!seance.groupe || !mini) return seance
    return { ...seance, groupe: { ...seance.groupe, miniBloc: { ...mini, etapes: mini.etapes.filter((e) => e.id !== etapeId) } } }
  }
  return { ...seance, solo: { ...seance.solo, etapes: seance.solo.etapes.filter((e) => e.id !== etapeId) } }
}
