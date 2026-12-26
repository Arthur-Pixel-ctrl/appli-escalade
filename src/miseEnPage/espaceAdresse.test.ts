import { describe, expect, it } from 'vitest'
import { espaceDepuisAdresse, hashAvecEspace } from './espaceAdresse.ts'

describe('espaceDepuisAdresse', () => {
  it('lit l’espace écrit dans l’adresse', () => {
    expect(espaceDepuisAdresse('#espace=Plan')).toBe('Plan')
  })
  it('relit ce qu’elle a écrit', () => {
    expect(hashAvecEspace('', 'Progression')).toBe('#espace=Progression')
    expect(espaceDepuisAdresse(hashAvecEspace('', 'Progression'))).toBe('Progression')
  })
  it('envoie l’ancien onglet « Aujourd’hui » sur Plan', () => {
    expect(espaceDepuisAdresse('#espace=Aujourd%E2%80%99hui')).toBe('Plan')
  })
  it('lit les cinq anciennes rubriques', () => {
    expect(espaceDepuisAdresse('#rubrique=Tableau%20de%20bord')).toBe('Plan')
    expect(espaceDepuisAdresse('#rubrique=Plan')).toBe('Plan')
    expect(espaceDepuisAdresse('#rubrique=Biblioth%C3%A8que')).toBe('Plan')
    expect(espaceDepuisAdresse('#rubrique=Bilans')).toBe('Progression')
    expect(espaceDepuisAdresse('#rubrique=Profil')).toBe('Profil')
  })
  it('ignore une adresse vide ou inconnue', () => {
    expect(espaceDepuisAdresse('')).toBeNull()
    expect(espaceDepuisAdresse('#espace=Nimporte')).toBeNull()
    expect(espaceDepuisAdresse('#rubrique=Nimporte')).toBeNull()
    expect(espaceDepuisAdresse('#rubrique=toString')).toBeNull()
    expect(espaceDepuisAdresse('#autre=1')).toBeNull()
  })
})

describe('hashAvecEspace', () => {
  it('garde les autres paramètres et retire l’ancienne rubrique', () => {
    const hash = hashAvecEspace('#x=1&rubrique=Plan', 'Profil')
    expect(hash).toContain('x=1')
    expect(hash).toContain('espace=Profil')
    expect(hash).not.toContain('rubrique')
    expect(espaceDepuisAdresse(hash)).toBe('Profil')
  })
})
