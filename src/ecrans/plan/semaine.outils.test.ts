import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../../donnees/exemplesV2.ts'
import type { SeancePlanifiee } from '../../donnees/modele.ts'
import { ajouterJours, statutSeance } from '../../donnees/plan.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { seanceTypeParId } from '../../donnees/seancesTypes.ts'
import { seanceDepuisType } from '../../regles/passerelles.ts'
import { calculerAvertissements, ranger } from './avertissementsPlan.ts'
import {
  actionsDeSeance, joursDeLaSemaineOuverte, mentionSemaine, peutAjouterCeJour, PHRASES_SANS_JOUR_LIBRE, premierJourLibre,
} from './semaine.outils.ts'

describe('semaine ouverte', () => {
  const seances = [EXEMPLE_SEANCE_PLANIFIEE, { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'jeu', date: '2026-11-19' }]
  it('7 jours à partir du lundi, les séances rangées par date avec leur statut', () => {
    const jours = joursDeLaSemaineOuverte(EXEMPLE_CYCLE, EXEMPLE_PHASES, seances, [], 1, '2026-11-18')
    expect(jours.map((j) => j.date)).toEqual(['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'])
    expect(jours[1].lignes.map((l) => l.statut)).toEqual(['manquee'])
    expect(jours[3].lignes.map((l) => l.statut)).toEqual(['a_venir'])
    expect(jours[0].lignes).toEqual([])
  })
  it('la mention dit la phase, l’accent et la semaine allégée', () => {
    expect(mentionSemaine(EXEMPLE_PHASES, 2)).toBe('Phase 1 · doigts')
    expect(mentionSemaine(EXEMPLE_PHASES, 4)).toBe('Phase 1 · doigts · semaine allégée')
    expect(mentionSemaine(EXEMPLE_PHASES, 5)).toBe('Phase 2 · puissance')
  })
})

describe('actionsDeSeance (organisation-par-usage.md § 7.7)', () => {
  const mercredi = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'mer', date: '2026-11-18' }
  const sur = (s: SeancePlanifiee, aujourdhui: string, faite = false) => {
    const realisees = faite ? [{ seancePlanifieeId: s.id } as never] : []
    return actionsDeSeance(statutSeance(s, realisees, aujourdhui), s, aujourdhui)
  }
  const AUCUNE = { lancer: false, deplacer: false, sauter: false, annulerSaut: false, revoirDebrief: false, renseigner: false }

  it('aujourd’hui un mercredi : lancer, déplacer, sauter', () => {
    expect(sur(mercredi, '2026-11-18')).toEqual({ ...AUCUNE, lancer: true, deplacer: true, sauter: true })
  })
  it('à venir : les mêmes', () => {
    expect(sur(mercredi, '2026-11-16')).toEqual({ ...AUCUNE, lancer: true, deplacer: true, sauter: true })
  })
  it('un dimanche : pas de déplacer, car aucun jour ne reste', () => {
    const dimanche = { ...mercredi, date: '2026-11-22' }
    expect(sur(dimanche, '2026-11-22')).toEqual({ ...AUCUNE, lancer: true, sauter: true })
  })
  it('manquée : seulement la renseigner, jamais déplacer ni sauter', () => {
    expect(sur(mercredi, '2026-11-20')).toEqual({ ...AUCUNE, renseigner: true })
  })
  it('remplacée le jour même : on peut encore la lancer, ni déplacer ni sauter', () => {
    expect(actionsDeSeance('remplacee', mercredi, '2026-11-18')).toEqual({ ...AUCUNE, lancer: true, renseigner: true })
  })
  it('faite : revoir le débrief', () => {
    expect(sur(mercredi, '2026-11-18', true)).toEqual({ ...AUCUNE, revoirDebrief: true })
  })
  it('sautée à venir : annuler le saut', () => {
    const sautee = { ...mercredi, sauteeLe: '2026-11-16T08:00:00.000Z' }
    expect(sur(sautee, '2026-11-16')).toEqual({ ...AUCUNE, annulerSaut: true })
    expect(sur(sautee, '2026-11-18')).toEqual({ ...AUCUNE, annulerSaut: true }) // le jour même
  })
  it('sautée passée : rien', () => {
    const sautee = { ...mercredi, sauteeLe: '2026-11-16T08:00:00.000Z' }
    expect(sur(sautee, '2026-11-20')).toEqual(AUCUNE)
  })
})

// W-01 se pose sur la séance d'après et cite celle d'avant : la page de séance lit les deux côtés comme la fiche.
describe('W-01 lié à la séance voisine', () => {
  const PROFIL_COMPLET = {
    ...PROFIL_VIDE, niveauBloc: '7B', anneesPratique: 8, experiencePoutre: 'reguliere', tractionsStrictes: 20,
    tient15sSur25mm: true, majeur: true, grimpeEnTete: true, lieux: ['salle_bloc', 'salle_voie', 'maison'], seancesParSemaine: 3,
  } satisfies Parameters<typeof calculerAvertissements>[0]['profil']
  const MAINTENANT = '2026-11-16T08:00:00.000Z'
  const creer = (id: string, type: string, date: string): SeancePlanifiee =>
    seanceDepuisType(seanceTypeParId(type)!, undefined, {
      id, cycleId: EXEMPLE_CYCLE.id, phaseId: EXEMPLE_PHASES[0].id, semaine: 1, date, maintenant: MAINTENANT,
    })
  const rangees = (seances: SeancePlanifiee[]) => ranger(calculerAvertissements({
    cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances, objectifs: [], profil: PROFIL_COMPLET,
    exercicesPerso: [], douleurs: [], formes: [], realisees: [], aujourdhui: '2026-11-16', maintenant: MAINTENANT,
  }), [], { cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances })
  const w01 = (liste: { avertissement: { code: string } }[] | undefined) => (liste ?? []).filter((e) => e.avertissement.code === 'W-01')

  const mardi = creer('mardi', 'ST-DOI-02', '2026-11-17')
  const jeudi = creer('jeudi', 'ST-TRA-02', '2026-11-19')

  it('avant le déplacement, aucun W-01', () => {
    const plan = rangees([mardi, jeudi])
    expect(w01(plan.parSeance.get('jeudi'))).toEqual([])
    expect(w01(plan.lieesParSeance.get('mardi'))).toEqual([])
  })
  it('après le déplacement du jeudi au mercredi : porté par la séance d’après, lié à celle d’avant', () => {
    const plan = rangees([mardi, { ...jeudi, date: '2026-11-18' }])
    const porte = w01(plan.parSeance.get('jeudi'))
    expect(porte.length).toBeGreaterThan(0)
    // La séance d'avant voit le même avertissement, porté par sa voisine.
    expect(w01(plan.lieesParSeance.get('mardi')).length).toBeGreaterThan(0)
  })
})

describe('premierJourLibre (I-2 : jamais sur un jour passé)', () => {
  // La semaine du lundi 7 au dimanche 13 décembre 2026 ; `pris` donne les index des jours qui ont une séance.
  const semaine = (lundi: string, pris: number[]) =>
    Array.from({ length: 7 }, (_, i) => ({ date: ajouterJours(lundi, i), nbSeances: pris.includes(i) ? 1 : 0 }))

  it('un mardi, lundi et mardi libres : le mardi', () => {
    expect(premierJourLibre(semaine('2026-12-07', []), '2026-12-08')).toEqual({ index: 1 })
  })
  it('un mardi, lundi libre mais mardi pris : le mercredi, jamais le lundi passé', () => {
    expect(premierJourLibre(semaine('2026-12-07', [1]), '2026-12-08')).toEqual({ index: 2 })
  })
  it('un mardi, mardi à dimanche pris : plus de jour libre', () => {
    expect(premierJourLibre(semaine('2026-12-07', [1, 2, 3, 4, 5, 6]), '2026-12-08')).toEqual({ raison: 'pas_de_jour_libre' })
  })
  it('semaine entièrement passée', () => {
    expect(premierJourLibre(semaine('2026-11-30', []), '2026-12-08')).toEqual({ raison: 'semaine_passee' })
  })
  it('semaine à venir, vide : le lundi', () => {
    expect(premierJourLibre(semaine('2026-12-14', []), '2026-12-08')).toEqual({ index: 0 })
  })
  it('le dimanche, déjà pris : plus de jour libre (la semaine n’est pas passée)', () => {
    expect(premierJourLibre(semaine('2026-12-07', [6]), '2026-12-13')).toEqual({ raison: 'pas_de_jour_libre' })
  })
  it('les deux phrases, mot pour mot', () => {
    expect(PHRASES_SANS_JOUR_LIBRE.semaine_passee).toBe('Semaine passée : on n’y ajoute plus de séance.')
    expect(PHRASES_SANS_JOUR_LIBRE.pas_de_jour_libre).toBe('Tous les jours restants de la semaine ont une séance.')
  })
  it('hier : pas d’ajout ; aujourd’hui : oui', () => {
    expect(peutAjouterCeJour('2026-12-07', '2026-12-08')).toBe(false)
    expect(peutAjouterCeJour('2026-12-08', '2026-12-08')).toBe(true)
  })
})

describe('actionsDeSeance d’un cycle en brouillon (M-4)', () => {
  const s = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'bro', date: '2026-11-18' }
  const AUCUNE = { lancer: false, deplacer: false, sauter: false, annulerSaut: false, revoirDebrief: false, renseigner: false }
  it('aujourd’hui et à venir : seulement la déplacer', () => {
    expect(actionsDeSeance('aujourdhui', s, '2026-11-18', true)).toEqual({ ...AUCUNE, deplacer: true })
    expect(actionsDeSeance('a_venir', s, '2026-11-16', true)).toEqual({ ...AUCUNE, deplacer: true })
  })
  it('faite : seulement revoir le débrief', () => {
    expect(actionsDeSeance('faite', s, '2026-11-18', true)).toEqual({ ...AUCUNE, revoirDebrief: true })
  })
  it('manquée : rien, pas même la renseigner', () => {
    expect(actionsDeSeance('manquee', s, '2026-11-20', true)).toEqual(AUCUNE)
  })
})
