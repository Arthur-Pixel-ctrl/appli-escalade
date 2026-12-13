// Fonctions pures de la fenêtre « Nouveau cycle » et du bandeau « Plan proposé » (D-25).
// Rien ici ne lit ni n'écrit en base : Plan.tsx s'en charge.
import type { AccentPhase, Cycle, DateISO, NiveauDetail, PhilosophieCycle, Profil } from '../../donnees/modele.ts'
import type { JourSemaine, LieuEntrainement } from '../../donnees/profil.ts'
import { accentsDeDepart } from '../../donnees/semainesTypes.ts'
import type { PlanGenere } from '../../regles/generateur.ts'

const NOMS_JOURS: Record<JourSemaine, string> = {
  lundi: 'lundi', mardi: 'mardi', mercredi: 'mercredi', jeudi: 'jeudi', vendredi: 'vendredi', samedi: 'samedi', dimanche: 'dimanche',
}
const ORDRE_JOURS: JourSemaine[] = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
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

/** Rappel des jours du profil, dans l'ordre de la semaine. Vide = pas renseigné : le générateur les compte tous libres. */
export function rappelJours(jours: JourSemaine[]): string {
  if (jours.length === 0) return 'Jours disponibles : pas renseignés, tous les jours comptent comme libres.'
  return `Jours disponibles : ${ORDRE_JOURS.filter((j) => jours.includes(j)).map((j) => NOMS_JOURS[j]).join(', ')}.`
}

/** Rappel des lieux du profil. Vide = pas renseigné : compte comme salle de bloc (même règle que le moteur). */
export function rappelLieux(lieux: LieuEntrainement[]): string {
  if (lieux.length === 0) return 'Lieux : pas renseignés, compte comme salle de bloc.'
  return `Lieux : ${lieux.map((l) => NOMS_LIEUX[l]).join(', ')}.`
}

const pluriel = (n: number, un: string, plusieurs: string) => `${n} ${n > 1 ? plusieurs : un}`

/** Phrase du bandeau en tête de la vue 12 semaines après « Proposer un plan ». Rien n'est caché : tous les avertissements sont comptés. */
export function phraseBandeauPlanPropose(plan: Pick<PlanGenere, 'seances' | 'avertissements'>): string {
  const forts = plan.avertissements.filter((a) => a.niveau === 'fort').length
  const infos = plan.avertissements.length - forts
  return `Plan proposé : ${pluriel(plan.seances.length, 'séance', 'séances')}. `
    + `${pluriel(forts, 'avertissement fort', 'avertissements forts')}, ${pluriel(infos, 'information', 'informations')}, à voir semaine par semaine.`
}

/** Ce que la fenêtre « Nouveau cycle » permet de saisir. */
export interface SaisieCycle {
  nom: string
  debut: DateISO
  seancesParSemaine: number
  accents: AccentPhase[]
  niveauChoisi: NiveauDetail | null
  poutre: boolean
  philosophie: PhilosophieCycle
}

/** Vrai si l'utilisateur a changé quelque chose depuis l'ouverture : seul cas où quitter demande confirmation. */
export function saisieModifiee(depart: SaisieCycle, actuelle: SaisieCycle): boolean {
  return depart.nom.trim() !== actuelle.nom.trim()
    || depart.debut !== actuelle.debut
    || depart.seancesParSemaine !== actuelle.seancesParSemaine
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
export const ETAPES_CYCLE = ['debut', 'seances', 'philosophie', 'poutre', 'phases', 'recap'] as const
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
