// Les quatre espaces de l'app, les mêmes à toutes les largeurs (H1, organisation-par-usage.md § 4).
// Dans un fichier à part : les fichiers de composants ne doivent exporter que des composants.

export const ESPACES = [
  { nom: 'Aujourd’hui', icone: 'aujourdhui' },
  { nom: 'Plan', icone: 'programme' },
  { nom: 'Progression', icone: 'bilans' },
  { nom: 'Profil', icone: 'profil' },
] as const
export type Espace = (typeof ESPACES)[number]['nom']

// Une demande : un espace qui en ouvre un autre à un endroit précis (§ 4.5).
// Elle est oubliée dès qu'on choisit un espace par la barre, et ne modifie jamais de donnée.
export type Demande =
  | { espace: 'Aujourd’hui' }
  | { espace: 'Plan'; semaine?: number; seanceId?: string; preparer?: boolean }
  | { espace: 'Progression'; renseigner?: { seancePlanifieeId?: string } }
  | { espace: 'Profil' }
