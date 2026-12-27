// Les jours de séance choisis à la création du cycle (H36) : le plan les suit, et les efforts maximaux restent espacés.
import { describe, expect, it } from 'vitest'
import type { Profil } from '../donnees/modele.ts'
import { joursQuiSeSuivent } from '../donnees/joursSeance.ts'
import { PROFIL_VIDE, type JourSemaine } from '../donnees/profil.ts'
import { genererCycle, type EntreesGenerateur } from './generateur.ts'

const PROFIL: Profil = {
  ...PROFIL_VIDE, disciplinePrincipale: 'bloc', niveauBloc: '7A', anneesPratique: 4, experiencePoutre: 'occasionnelle', poutreChoisie: true,
  tractionsStrictes: 12, tient15sSur25mm: true, majeur: true, grimpeEnTete: false, seancesParSemaine: 3, lieux: ['salle_bloc'],
}
const generer = (jours: JourSemaine[], surcharges: Partial<EntreesGenerateur> = {}) => {
  let compteur = 0
  return genererCycle({
    profil: PROFIL, douleurs: [], exercicesPerso: [], debut: '2026-12-28', nom: 'Cycle', seancesParSemaine: jours.length, jours,
    accents: ['doigts', 'puissance', 'resistance'], niveauDetail: 'detaille', aujourdhui: '2026-12-27',
    maintenant: '2026-12-27T08:00:00.000Z', nouvelId: () => `id-${compteur++}`, ...surcharges,
  })
}
const JOURS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const jourDe = (date: string) => JOURS_FR[new Date(`${date}T12:00:00Z`).getUTCDay()]
const forts = (plan: ReturnType<typeof generer>) => plan.avertissements.filter((a) => a.niveau === 'fort')

describe('genererCycle : les jours choisis', () => {
  it('début lundi et lundi choisi : la première séance est ce lundi-là', () => {
    expect(generer(['lundi', 'mercredi', 'vendredi']).seances[0].date).toBe('2026-12-28')
  })
  it('chaque séance tombe un jour choisi', () => {
    const plan = generer(['lundi', 'jeudi', 'dimanche'])
    expect(new Set(plan.seances.map((s) => jourDe(s.date)))).toEqual(new Set(['lundi', 'jeudi', 'dimanche']))
  })
  it('les jours choisis passent devant ceux du profil', () => {
    const plan = generer(['lundi', 'vendredi'], { profil: { ...PROFIL, joursDisponibles: ['mardi', 'samedi'] } })
    expect(new Set(plan.seances.map((s) => jourDe(s.date)))).toEqual(new Set(['lundi', 'vendredi']))
  })
  it('des jours qui ne se suivent pas : aucun avertissement fort', () => {
    const choix: JourSemaine[][] = [['lundi', 'jeudi'], ['mardi', 'dimanche'], ['lundi', 'mercredi', 'vendredi'], ['mardi', 'jeudi', 'dimanche']]
    for (const jours of choix) {
      expect(joursQuiSeSuivent(jours)).toBe(false)
      for (const philosophie of ['lineaire', 'accent_tournant'] as const) expect(forts(generer(jours, { philosophie })), jours.join()).toEqual([])
    }
  })
  it('quatre séances un jour sur deux : dimanche et lundi se suivent, sans deux efforts maximaux', () => {
    expect(forts(generer(['lundi', 'mercredi', 'vendredi', 'dimanche']))).toEqual([])
  })
})
