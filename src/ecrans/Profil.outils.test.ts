import { describe, expect, it } from 'vitest'
import { PROFIL_VIDE, type Profil } from '../donnees/profil.ts'
import { champsACompleter, resumeChampsACompleter, resumeProfil } from './Profil.outils.ts'

const complet: Profil = {
  ...PROFIL_VIDE, prenom: 'Arthur', niveauBloc: '7A', seancesParSemaine: 4, poidsCorpsKg: 68, pointsFaibles: 'bidoigts', objectif: '7B',
  joursDisponibles: ['mardi', 'jeudi'], lieux: ['salle_bloc'], tractionsStrictes: 8, tient15sSur25mm: true, majeur: true, grimpeEnTete: false,
}

describe('resumeProfil', () => {
  it('profil complet', () => {
    expect(resumeProfil(complet)).toBe('Arthur · bloc 7A · 4 séances par semaine')
  })
  it('sans prénom', () => {
    expect(resumeProfil({ ...complet, prenom: '  ' })).toBe('bloc 7A · 4 séances par semaine')
  })
  it('sans niveau', () => {
    expect(resumeProfil({ ...complet, niveauBloc: '' })).toBe('Arthur · 4 séances par semaine')
  })
  it('une seule séance : singulier', () => {
    expect(resumeProfil({ ...complet, seancesParSemaine: 1 })).toBe('Arthur · bloc 7A · 1 séance par semaine')
  })
  it('grimpeur en voie : le niveau de la voie', () => {
    expect(resumeProfil({ ...complet, disciplinePrincipale: 'voie', niveauVoie: '7a' })).toBe('Arthur · voie 7a · 4 séances par semaine')
  })
  it('rien du tout : texte vide', () => {
    expect(resumeProfil({ ...complet, prenom: '', niveauBloc: '', seancesParSemaine: 0 })).toBe('')
  })
})

describe('champsACompleter', () => {
  it('profil complet : zéro', () => {
    expect(champsACompleter(complet)).toBe(0)
  })
  it('profil vide : prénom, jours et lieux attendent une réponse', () => {
    expect(champsACompleter(PROFIL_VIDE)).toBe(3)
  })
  it('un champ après l’autre', () => {
    expect(champsACompleter({ ...complet, lieux: [] })).toBe(1)
    expect(champsACompleter({ ...complet, lieux: [], joursDisponibles: [] })).toBe(2)
  })
  it('le facultatif et les exercices exigeants ne comptent pas (UX-01)', () => {
    expect(champsACompleter({ ...complet, poidsCorpsKg: null, objectif: '', majeur: null, tractionsStrictes: null })).toBe(0)
  })
})

describe('resumeChampsACompleter', () => {
  it('dit complet, un champ, plusieurs champs', () => {
    expect(resumeChampsACompleter(0)).toBe('complet')
    expect(resumeChampsACompleter(1)).toBe('1 champ à compléter')
    expect(resumeChampsACompleter(3)).toBe('3 champs à compléter')
  })
})
