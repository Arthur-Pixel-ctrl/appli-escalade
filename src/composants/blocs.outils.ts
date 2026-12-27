import type { BlocGrimpe } from '../moteur/types.ts'

/** « flashé », « enchaîné en 3 essais » ou « pas encore, 2 essais ». */
export function libelleResultat(b: Pick<BlocGrimpe, 'essais' | 'resultat'>): string {
  if (b.resultat === 'flash') return 'flashé'
  const essais = `${b.essais} ${b.essais > 1 ? 'essais' : 'essai'}`
  return b.resultat === 'enchaine' ? `enchaîné en ${essais}` : `pas encore, ${essais}`
}
