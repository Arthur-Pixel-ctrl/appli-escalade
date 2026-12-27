import { describe, expect, it } from 'vitest'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import {
  accentsPreselectionnes, accentsSelonPoutre, erreurJours, estPremierCycle, ETAPES_CYCLE, joursPreselectionnes, nomPropose,
  philosophiePreselectionnee, phraseBandeauPlanPropose, premiereSeance, profilSelonDemande, rappelLieux, saisieModifiee, type SaisieCycle,
} from './NouveauCycle.outils.ts'

describe('accentsPreselectionnes', () => {
  it('suit accentsDeDepart', () => {
    expect(accentsPreselectionnes({ anneesPratique: 0.5, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'traction_gainage', 'endurance'])
    expect(accentsPreselectionnes({ anneesPratique: 3, disciplinePrincipale: 'voie' })).toEqual(['technique', 'endurance', 'resistance'])
    expect(accentsPreselectionnes({ anneesPratique: 3, disciplinePrincipale: 'bloc' })).toEqual(['technique', 'puissance', 'resistance'])
    expect(accentsPreselectionnes({ anneesPratique: 3, disciplinePrincipale: 'bloc', poutreChoisie: true })).toEqual(['technique', 'doigts', 'puissance'])
  })
  it('sans profil : départ de débutant', () => {
    expect(accentsPreselectionnes(null)).toEqual(['technique', 'traction_gainage', 'endurance'])
  })
})

describe('l’organisation du cycle dans le parcours (H15)', () => {
  it('le linéaire est présélectionné au premier cycle, l’accent tournant ensuite (A1b-2)', () => {
    expect(philosophiePreselectionnee(true)).toBe('lineaire')
    expect(philosophiePreselectionnee(false)).toBe('accent_tournant')
  })
  it('premier cycle : aucun cycle validé avant ; un brouillon ne compte pas', () => {
    expect(estPremierCycle([])).toBe(true)
    expect(estPremierCycle([{ etat: 'brouillon' }])).toBe(true)
    expect(estPremierCycle([{ etat: 'brouillon' }, { etat: 'valide' }])).toBe(false)
  })
  it('les phases proposées suivent l’organisation', () => {
    const bloc = { anneesPratique: 3, disciplinePrincipale: 'bloc' as const }
    expect(accentsPreselectionnes(bloc, 'lineaire')).toEqual(['technique', 'traction_gainage', 'puissance'])
    expect(accentsSelonPoutre(bloc, true, 'lineaire')).toEqual(['technique', 'doigts', 'puissance'])
    expect(accentsSelonPoutre(bloc, false, 'accent_tournant')).toEqual(['technique', 'puissance', 'resistance'])
  })
})

describe('la poutre dans le parcours (H11)', () => {
  it('la question vient avant les phases, après l’organisation du cycle (H15)', () => {
    expect(ETAPES_CYCLE).toEqual(['debut', 'jours', 'tests', 'philosophie', 'poutre', 'phases', 'recap'])
  })
  it('les phases proposées suivent le choix', () => {
    const bloc = { anneesPratique: 3, disciplinePrincipale: 'bloc' as const }
    expect(accentsSelonPoutre(bloc, true)).toEqual(['technique', 'doigts', 'puissance'])
    expect(accentsSelonPoutre(bloc, false)).toEqual(['technique', 'puissance', 'resistance'])
    expect(accentsSelonPoutre(null, true)).toEqual(['technique', 'traction_gainage', 'endurance'])
  })
})

describe('les jours de séance (H36)', () => {
  it('sans jours au profil : un jour sur deux, à partir du lundi', () => {
    expect(joursPreselectionnes(null)).toEqual(['lundi', 'mercredi', 'vendredi'])
    expect(joursPreselectionnes({ seancesParSemaine: 4, joursDisponibles: [] })).toEqual(['lundi', 'mercredi', 'vendredi', 'dimanche'])
  })
  it('les jours du profil sont repris ; s’il y en a trop, les mieux espacés', () => {
    expect(joursPreselectionnes({ seancesParSemaine: 3, joursDisponibles: ['samedi', 'mardi', 'jeudi'] })).toEqual(['mardi', 'jeudi', 'samedi'])
    expect(joursPreselectionnes({ seancesParSemaine: 2, joursDisponibles: ['mardi', 'mercredi', 'vendredi'] })).toEqual(['mardi', 'vendredi'])
  })
  it('un seul jour au profil ne fait pas un cycle : la proposition revient', () => {
    expect(joursPreselectionnes({ seancesParSemaine: 3, joursDisponibles: ['mardi'] })).toEqual(['lundi', 'mercredi', 'vendredi'])
  })
  it('de 2 à 5 jours', () => {
    expect(erreurJours(['lundi'])).toContain('au moins 2')
    expect(erreurJours(['lundi', 'jeudi'])).toBe('')
    expect(erreurJours(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'])).toContain('5 jours au plus')
  })
  it('la première séance tombe le premier jour choisi', () => {
    expect(premiereSeance('2026-12-28', ['vendredi', 'lundi'])).toEqual({ jour: 'lundi', date: '2026-12-28' })
    expect(premiereSeance('2026-12-28', ['samedi', 'mardi'])).toEqual({ jour: 'mardi', date: '2026-12-29' })
  })
  it('le profil retient les jours et leur nombre, et ne change pas pour rien', () => {
    const profil = { ...PROFIL_VIDE, seancesParSemaine: 3, joursDisponibles: ['mardi' as const] }
    const suite = profilSelonDemande(profil, { jours: ['lundi', 'jeudi'] })
    expect(suite).toEqual({ ...profil, seancesParSemaine: 2, joursDisponibles: ['lundi', 'jeudi'] })
    expect(profilSelonDemande(suite, { jours: ['jeudi', 'lundi'] })).toBe(suite)
    expect(profilSelonDemande(profil, {})).toBe(profil)
  })
})

describe('rappels du profil', () => {
  it('dit quand rien n’est renseigné', () => {
    expect(rappelLieux([])).toContain('salle de bloc')
    expect(rappelLieux(['maison', 'salle_voie'])).toBe('Lieux : maison, salle avec des voies.')
  })
})

describe('phraseBandeauPlanPropose', () => {
  it('donne le vrai nombre de séances, sans compter d’avertissements', () => {
    expect(phraseBandeauPlanPropose({ seances: new Array(36).fill(null) as never })).toBe('Plan proposé : 36 séances. Relis-le, puis valide-le.')
    expect(phraseBandeauPlanPropose({ seances: new Array(1).fill(null) as never })).toBe('Plan proposé : 1 séance. Relis-le, puis valide-le.')
  })
})

describe('saisieModifiee', () => {
  const depart: SaisieCycle = {
    nom: '', debut: '2026-12-14', jours: ['lundi', 'mercredi', 'vendredi'], tests: true, accents: ['doigts', 'endurance', 'puissance'], niveauChoisi: null, poutre: false, philosophie: 'lineaire',
  }
  const avec = (changement: Partial<SaisieCycle>): SaisieCycle => ({ ...depart, accents: [...depart.accents], ...changement })

  it('identique : faux', () => {
    expect(saisieModifiee(depart, avec({}))).toBe(false)
  })
  it('un nom saisi : vrai', () => {
    expect(saisieModifiee(depart, avec({ nom: 'Hiver' }))).toBe(true)
  })
  it('un nom fait seulement d’espaces : faux', () => {
    expect(saisieModifiee(depart, avec({ nom: '   ' }))).toBe(false)
  })
  it('début, jours, accent, niveau choisi : chacun est une modification', () => {
    expect(saisieModifiee(depart, avec({ debut: '2026-12-21' }))).toBe(true)
    expect(saisieModifiee(depart, avec({ jours: ['lundi', 'mercredi', 'samedi'] }))).toBe(true)
    expect(saisieModifiee(depart, avec({ poutre: true }))).toBe(true)
    expect(saisieModifiee(depart, avec({ tests: false }))).toBe(true)
    expect(saisieModifiee(depart, avec({ philosophie: 'accent_tournant' }))).toBe(true)
    expect(saisieModifiee(depart, avec({ accents: ['doigts', 'endurance', 'resistance'] }))).toBe(true)
    expect(saisieModifiee(depart, avec({ niveauChoisi: 'detaille' }))).toBe(true)
  })
})

describe('nomPropose', () => {
  it('nomme le cycle d’après la saison et l’année du début', () => {
    expect(nomPropose('2026-12-14')).toBe('Cycle d’hiver 2026')
    expect(nomPropose('2027-02-01')).toBe('Cycle d’hiver 2027')
    expect(nomPropose('2027-03-01')).toBe('Cycle de printemps 2027')
    expect(nomPropose('2027-07-05')).toBe('Cycle d’été 2027')
    expect(nomPropose('2027-11-29')).toBe('Cycle d’automne 2027')
  })
})
