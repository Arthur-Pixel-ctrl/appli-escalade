// Fonctions pures de la fenêtre « Nouveau cycle » et du bandeau « Plan proposé » (D-25).
// Rien ici ne lit ni n'écrit en base : Plan.tsx s'en charge.
import type { AccentPhase, Cycle, DateISO, NiveauDetail, PhilosophieCycle, Profil } from '../../donnees/modele.ts'
import { ORDRE_JOURS, bornerSeances, joursProposes, trierJours } from '../../donnees/joursSeance.ts'
import { ajouterJours } from '../../donnees/plan.ts'
import { poutreEffective, type JourSemaine, type LieuEntrainement } from '../../donnees/profil.ts'
import { accentsDeDepart } from '../../donnees/semainesTypes.ts'
import type { PlanGenere } from '../../regles/generateur.ts'
import type { DemandeCycle } from './Plan.outils.ts'

const NOMS_LIEUX: Record<LieuEntrainement, string> = {
  salle_bloc: 'salle de bloc', salle_voie: 'salle avec des voies', maison: 'maison',
}

/** Les accents présélectionnés : ceux de départ selon le profil (A.2). Sans profil, on suppose un débutant en bloc. */
export function accentsPreselectionnes(
  profil: (Pick<Profil, 'anneesPratique' | 'disciplinePrincipale'> & Partial<Pick<Profil, 'poutreChoisie' | 'experiencePoutre'>>) | null,
  philosophie: PhilosophieCycle = 'accent_tournant',
): [AccentPhase, AccentPhase, AccentPhase] {
  return accentsDeDepart(profil ?? { anneesPratique: 0, disciplinePrincipale: 'bloc' }, philosophie)
}

/** Premier cycle : aucun cycle validé avant (A1b-2). Le linéaire y est présélectionné, l'accent tournant ensuite. */
export function estPremierCycle(cycles: Pick<Cycle, 'etat'>[]): boolean {
  return !cycles.some((c) => c.etat === 'valide')
}

/** L'organisation présélectionnée (A1b-2) : jamais imposée, toujours modifiable. */
export function philosophiePreselectionnee(premierCycle: boolean): PhilosophieCycle {
  return premierCycle ? 'lineaire' : 'accent_tournant'
}

// ——— Les jours de séance (H36) ———

/**
 * Les jours présélectionnés : ceux du profil s'il en a, sinon un jour sur deux à partir du lundi. Le profil compte plus de
 * jours que de séances : les mieux espacés. Un seul jour ne fait pas un cycle : on repart de la proposition.
 */
export function joursPreselectionnes(profil: Pick<Profil, 'seancesParSemaine' | 'joursDisponibles'> | null): JourSemaine[] {
  const duProfil = profil?.joursDisponibles ?? []
  return joursProposes(duProfil.length >= 2 ? duProfil : [], bornerSeances(profil?.seancesParSemaine ?? 3))
}

/** Ce qui empêche de continuer avec ces jours ; vide = rien. Le générateur compose de 2 à 5 séances. */
export function erreurJours(jours: JourSemaine[]): string {
  if (jours.length < 2) return 'Choisis au moins 2 jours.'
  if (jours.length > 5) return 'Choisis 5 jours au plus, pour garder au moins 2 jours de repos.'
  return ''
}

/** La date de la première séance : le premier jour choisi, la première semaine du cycle. */
export function premiereSeance(debut: DateISO, jours: JourSemaine[]): { jour: JourSemaine; date: DateISO } {
  const [jour] = trierJours(jours)
  return { jour, date: ajouterJours(debut, ORDRE_JOURS.indexOf(jour)) }
}

/** Le profil avec les choix de la fenêtre qui lui appartiennent (poutre H11, jours H36) ; le même objet si rien ne change. */
export function profilSelonDemande(profil: Profil, demande: Pick<DemandeCycle, 'poutreChoisie' | 'jours'>): Profil {
  const { poutreChoisie, jours } = demande
  const poutreChange = poutreChoisie !== undefined && poutreEffective(profil) !== poutreChoisie
  const joursChangent = jours !== undefined
    && (jours.length !== profil.seancesParSemaine || trierJours(jours).join() !== trierJours(profil.joursDisponibles).join())
  if (!poutreChange && !joursChangent) return profil
  return {
    ...profil,
    ...(poutreChange ? { poutreChoisie } : {}),
    ...(joursChangent ? { joursDisponibles: jours, seancesParSemaine: jours.length } : {}),
  }
}

/** Rappel des lieux du profil. Vide = pas renseigné : compte comme salle de bloc (même règle que le moteur). */
export function rappelLieux(lieux: LieuEntrainement[]): string {
  if (lieux.length === 0) return 'Lieux : pas renseignés, compte comme salle de bloc.'
  return `Lieux : ${lieux.map((l) => NOMS_LIEUX[l]).join(', ')}.`
}

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`

/** Phrase du bandeau en tête du Plan après « Proposer un plan » : les conseils se lisent dans chaque séance. */
export function phraseBandeauPlanPropose(plan: Pick<PlanGenere, 'seances'>): string {
  return `Plan proposé : ${pluriel(plan.seances.length, 'séance', 'séances')}. Relis-le, puis valide-le.`
}

/** Ce que la fenêtre « Nouveau cycle » permet de saisir. */
export interface SaisieCycle {
  nom: string
  debut: DateISO
  jours: JourSemaine[]
  tests: boolean
  accents: AccentPhase[]
  niveauChoisi: NiveauDetail | null
  poutre: boolean
  philosophie: PhilosophieCycle
}

/** Vrai si l'utilisateur a changé quelque chose depuis l'ouverture : seul cas où quitter demande confirmation. */
export function saisieModifiee(depart: SaisieCycle, actuelle: SaisieCycle): boolean {
  return depart.nom.trim() !== actuelle.nom.trim()
    || depart.debut !== actuelle.debut
    || trierJours(depart.jours).join() !== trierJours(actuelle.jours).join()
    || depart.tests !== actuelle.tests
    || depart.niveauChoisi !== actuelle.niveauChoisi
    || depart.poutre !== actuelle.poutre
    || depart.philosophie !== actuelle.philosophie
    || depart.accents.length !== actuelle.accents.length
    || depart.accents.some((a, i) => a !== actuelle.accents[i])
}

// ——— Parcours en écrans successifs (UX-01) ———

/**
 * Les étapes du parcours « Nouveau cycle », une question par écran, puis le récapitulatif. L'organisation (H15) vient
 * d'abord, puis la poutre (H11) : toutes deux décident des phases qu'on propose, et la poutre se dit autrement en linéaire.
 */
export const ETAPES_CYCLE = ['debut', 'jours', 'tests', 'philosophie', 'poutre', 'phases', 'recap'] as const
export type EtapeCycle = typeof ETAPES_CYCLE[number]

/**
 * Un nom proposé d'après la saison du début, pour qu'il n'y ait rien à écrire : « Cycle d’hiver 2026 ».
 * Décembre à février : hiver ; mars à mai : printemps ; juin à août : été ; septembre à novembre : automne.
 */
export function nomPropose(debut: DateISO): string {
  const [annee, mois] = debut.split('-').map(Number)
  const saison = mois === 12 || mois <= 2 ? 'd’hiver' : mois <= 5 ? 'de printemps' : mois <= 8 ? 'd’été' : 'd’automne'
  return `Cycle ${saison} ${annee}`
}

/** Les phases proposées pour ce profil, ce choix de poutre et cette organisation (A.2, A.1 bis). Sans profil, on suppose un débutant en bloc. */
export function accentsSelonPoutre(
  profil: Pick<Profil, 'anneesPratique' | 'disciplinePrincipale'> | null, poutre: boolean, philosophie: PhilosophieCycle = 'accent_tournant',
): [AccentPhase, AccentPhase, AccentPhase] {
  return accentsPreselectionnes({
    anneesPratique: profil?.anneesPratique ?? 0, disciplinePrincipale: profil?.disciplinePrincipale ?? 'bloc', poutreChoisie: poutre,
  }, philosophie)
}
