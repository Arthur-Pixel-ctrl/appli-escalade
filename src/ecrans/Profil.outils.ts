// Petites fonctions du Profil, à part pour les tester sans afficher l'écran.
import type { Profil } from '../donnees/profil.ts'

/** La ligne sous le titre : « Arthur · bloc 7A · 4 séances par semaine ». Une partie absente est omise. */
export function resumeProfil(p: Pick<Profil, 'prenom' | 'disciplinePrincipale' | 'niveauBloc' | 'niveauVoie' | 'seancesParSemaine'>): string {
  const prenom = p.prenom.trim()
  // On montre le niveau de la discipline principale : c'est celui que le grimpeur a en tête.
  const niveau = (p.disciplinePrincipale === 'voie' ? p.niveauVoie : p.niveauBloc).trim()
  const parties = [
    prenom,
    niveau ? `${p.disciplinePrincipale === 'voie' ? 'voie' : 'bloc'} ${niveau}` : '',
    p.seancesParSemaine > 0 ? `${p.seancesParSemaine} séance${p.seancesParSemaine > 1 ? 's' : ''} par semaine` : '',
  ]
  return parties.filter((x) => x !== '').join(' · ')
}

/**
 * Le nombre de champs du formulaire qui attendent une réponse : texte vide, nombre ou réponse inconnue,
 * liste vide (jours, lieux). Les choix qui ont toujours une valeur (niveau, salle…) ne comptent pas.
 */
export function champsACompleter(p: Profil): number {
  // (UX-01, 13/12) Le facultatif (poids, point faible, objectif) et les exercices exigeants (réglés à la demande,
  // tractions remplies par le bilan) ne comptent plus : seul ce qui sert au plan attend une réponse.
  const attendent = [
    p.prenom.trim() === '',
    p.joursDisponibles.length === 0,
    p.lieux.length === 0,
  ]
  return attendent.filter(Boolean).length
}

/** Le résumé du repli « Mon profil » (RU-05) : le nombre de champs, ou « complet ». */
export function resumeChampsACompleter(n: number): string {
  if (n <= 0) return 'complet'
  return `${n} champ${n > 1 ? 's' : ''} à compléter`
}
