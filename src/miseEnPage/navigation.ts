import type { DateISO } from '../donnees/modele.ts'
// Les trois espaces de l'app, les mêmes à toutes les largeurs (H1, refonte-frise.md § 2).
// Dans un fichier à part : les fichiers de composants ne doivent exporter que des composants.

export const ESPACES = [
  { nom: 'Plan', icone: 'programme' },
  { nom: 'Progression', icone: 'bilans' },
  { nom: 'Profil', icone: 'profil' },
] as const
export type Espace = (typeof ESPACES)[number]['nom']

// Une demande : un espace qui en ouvre un autre à un endroit précis (§ 4.5).
// Elle est oubliée dès qu'on choisit un espace par la barre, et ne modifie jamais de donnée.
export type Demande =
  | { espace: 'Plan'; semaine?: number; seanceId?: string; preparer?: boolean }
  | { espace: 'Progression'; renseigner?: { seancePlanifieeId?: string; date?: DateISO } }
  | { espace: 'Profil' }
