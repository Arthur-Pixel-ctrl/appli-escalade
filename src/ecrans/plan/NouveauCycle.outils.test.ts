import { describe, expect, it } from 'vitest'
import type { Avertissement } from '../../regles/types.ts'
import { accentsPreselectionnes, accentsSelonPoutre, ETAPES_CYCLE, nomPropose, phraseBandeauPlanPropose, rappelJours, rappelLieux, saisieModifiee, type SaisieCycle } from './NouveauCycle.outils.ts'

const avertissement = (niveau: 'fort' | 'information'): Avertissement =>
  ({ code: 'W-01', niveau, message: 'm', portee: 'plan', source: 's' })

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

describe('la poutre dans le parcours (H11)', () => {
  it('la question vient avant les phases', () => {
    expect(ETAPES_CYCLE).toEqual(['debut', 'seances', 'poutre', 'phases', 'recap'])
  })
  it('les phases proposées suivent le choix', () => {
    const bloc = { anneesPratique: 3, disciplinePrincipale: 'bloc' as const }
    expect(accentsSelonPoutre(bloc, true)).toEqual(['technique', 'doigts', 'puissance'])
    expect(accentsSelonPoutre(bloc, false)).toEqual(['technique', 'puissance', 'resistance'])
    expect(accentsSelonPoutre(null, true)).toEqual(['technique', 'traction_gainage', 'endurance'])
  })
})

describe('rappels du profil', () => {
  it('range les jours dans l’ordre de la semaine', () => {
    expect(rappelJours(['samedi', 'mardi'])).toBe('Jours disponibles : mardi, samedi.')
  })
  it('dit quand rien n’est renseigné', () => {
    expect(rappelJours([])).toContain('pas renseignés')
    expect(rappelLieux([])).toContain('salle de bloc')
    expect(rappelLieux(['maison', 'salle_voie'])).toBe('Lieux : maison, salle avec des voies.')
  })
})

describe('phraseBandeauPlanPropose', () => {
  it('compte séances, avertissements forts et informations', () => {
    const phrase = phraseBandeauPlanPropose({
      seances: new Array(36).fill(null) as never,
      avertissements: [avertissement('fort'), avertissement('information'), avertissement('information')],
    })
    expect(phrase).toBe('Plan proposé : 36 séances. 1 avertissement fort, 2 informations, à voir semaine par semaine.')
  })
  it('accepte zéro', () => {
    expect(phraseBandeauPlanPropose({ seances: [], avertissements: [] }))
      .toBe('Plan proposé : 0 séance. 0 avertissement fort, 0 information, à voir semaine par semaine.')
  })
})

describe('saisieModifiee', () => {
  const depart: SaisieCycle = {
    nom: '', debut: '2026-12-14', seancesParSemaine: 3, accents: ['doigts', 'endurance', 'puissance'], niveauChoisi: null, poutre: false,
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
  it('début, séances par semaine, accent, niveau choisi : chacun est une modification', () => {
    expect(saisieModifiee(depart, avec({ debut: '2026-12-21' }))).toBe(true)
    expect(saisieModifiee(depart, avec({ seancesParSemaine: 4 }))).toBe(true)
    expect(saisieModifiee(depart, avec({ poutre: true }))).toBe(true)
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
