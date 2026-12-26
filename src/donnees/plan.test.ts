import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { serveurMemoire } from '../synchro/serveurMemoire.ts'
import { synchroniser } from '../synchro/synchro.ts'
import { base } from './base.ts'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from './exemplesV2.ts'
import type { Cycle, SallePerso, SeancePlanifiee, SeanceRealisee } from './modele.ts'
import {
  ajouterJours, annulerSaut, avecDate, avecSaut, sansSaut, cycleEnCours, deplacerSeance, joursPossibles, sauterSeance, cycleTermine, debutPhase, debutSemaine, dureeEtapes, enregistrerCycle,
  enregistrerExercicePerso, enregistrerPhase, enregistrerSallePerso, enregistrerSeancePlanifiee, finCycle,
  lireCycles, lireExercicesPerso, lirePlanDuCycle, lirePlanEnCours, lireSeancePlanifiee, lireSallesPerso, lireSeancesEntre, salleEffective,
  remplacements, statutSeance, supprimerBrouillon, supprimerCycle,
} from './plan.ts'
import { ARKOSE, MROC } from './salles.ts'

const cycle = EXEMPLE_CYCLE
const [phase1, phase2, phase3] = EXEMPLE_PHASES
const seance = EXEMPLE_SEANCE_PLANIFIEE // le 2026-11-17

const realisee = (extra: Partial<SeanceRealisee>): SeanceRealisee => ({
  id: 'r1', versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', mode: 'solo', nom: 'Séance',
  durete: 'dure', dureeMin: 60, effortPercu: 7, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...extra,
})

const jourDeSemaine = (jour: string) => {
  const [a, m, j] = jour.split('-').map(Number)
  return new Date(a, m - 1, j).getDay()
}

describe('dates', () => {
  it('calcule le début des phases, des semaines et la fin du cycle', () => {
    expect(debutPhase(cycle, phase1)).toBe('2026-11-16')
    expect(debutPhase(cycle, phase2)).toBe('2026-12-14')
    expect(debutPhase(cycle, phase3)).toBe('2027-01-11')
    expect(debutSemaine(cycle, phase1, 4)).toBe('2026-12-07')
    expect(debutSemaine(cycle, phase3, 1)).toBe('2027-01-11')
    expect(finCycle(cycle)).toBe('2027-02-07')
  })

  it('ajouterJours traverse les changements d’heure sans décalage', () => {
    expect(ajouterJours('2027-03-27', 2)).toBe('2027-03-29') // heure d'été (Europe), nuit du 27 au 28
    expect(ajouterJours('2026-10-24', 2)).toBe('2026-10-26') // heure d'hiver (Europe)
    expect(ajouterJours('2027-03-13', 2)).toBe('2027-03-15') // heure d'été (États-Unis)
    expect(ajouterJours('2026-12-31', 1)).toBe('2027-01-01')
    expect(ajouterJours('2028-02-28', 1)).toBe('2028-02-29')
    expect(ajouterJours('2026-11-17', -17)).toBe('2026-10-31')
  })

  it('un cycle qui traverse un changement d’heure garde des semaines qui commencent un lundi', () => {
    for (const debut of ['2026-10-19', '2027-03-15']) { // passage à l'heure d'hiver, puis d'été
      const c: Cycle = { ...cycle, debut }
      for (const phase of EXEMPLE_PHASES) {
        for (const semaine of [1, 2, 3, 4] as const) {
          const jour = debutSemaine(c, phase, semaine)
          expect(jourDeSemaine(jour)).toBe(1) // lundi
        }
      }
      expect(jourDeSemaine(finCycle(c))).toBe(0) // dimanche
    }
    expect(debutPhase({ ...cycle, debut: '2026-10-19' }, phase2)).toBe('2026-11-16')
    expect(finCycle({ ...cycle, debut: '2027-03-15' })).toBe('2027-06-06')
  })
})

describe('cycleEnCours et cycleTermine', () => {
  it('prend le cycle validé qui couvre la date', () => {
    expect(cycleEnCours([cycle], '2026-11-16')).toBe(cycle)
    expect(cycleEnCours([cycle], '2027-02-07')).toBe(cycle)
  })
  it('ignore brouillon, abandonné, supprimé et hors dates', () => {
    expect(cycleEnCours([{ ...cycle, etat: 'brouillon' }], '2026-12-01')).toBeUndefined()
    expect(cycleEnCours([{ ...cycle, abandonneLe: '2026-11-30' }], '2026-12-01')).toBeUndefined()
    expect(cycleEnCours([{ ...cycle, supprimeLe: '2026-11-30T10:00:00.000Z' }], '2026-12-01')).toBeUndefined()
    expect(cycleEnCours([cycle], '2026-11-15')).toBeUndefined()
    expect(cycleEnCours([cycle], '2027-02-08')).toBeUndefined()
  })
  it('si deux cycles se chevauchent, prend le plus récemment modifié', () => {
    const recent: Cycle = { ...cycle, id: 'autre', modifieLe: '2026-11-20T08:00:00.000Z' }
    expect(cycleEnCours([cycle, recent], '2026-12-01')?.id).toBe('autre')
    expect(cycleEnCours([recent, cycle], '2026-12-01')?.id).toBe('autre')
  })
  it('cycleTermine : après la fin, sans abandon', () => {
    expect(cycleTermine(cycle, '2027-02-07')).toBe(false)
    expect(cycleTermine(cycle, '2027-02-08')).toBe(true)
    expect(cycleTermine({ ...cycle, abandonneLe: '2026-12-01' }, '2027-03-01')).toBe(false)
  })
})

describe('statutSeance', () => {
  it('faite : une séance réalisée non supprimée la cite', () => {
    expect(statutSeance(seance, [realisee({ seancePlanifieeId: seance.id })], '2026-11-20')).toBe('faite')
  })
  it('faite l’emporte sur sautée', () => {
    const sautee = { ...seance, sauteeLe: '2026-11-17T09:00:00.000Z' }
    expect(statutSeance(sautee, [realisee({ seancePlanifieeId: seance.id })], '2026-11-17')).toBe('faite')
  })
  it('une réalisée supprimée ou qui cite une autre séance ne compte pas', () => {
    const rs = [realisee({ seancePlanifieeId: seance.id, supprimeLe: 'x' }), realisee({ id: 'r2', seancePlanifieeId: 'autre' })]
    expect(statutSeance(seance, rs, '2026-11-17')).toBe('aujourdhui')
  })
  it('sautée, même si la date est passée', () => {
    expect(statutSeance({ ...seance, sauteeLe: 'x' }, [], '2026-11-20')).toBe('sautee')
  })
  it('pas faite (manquee), aujourd’hui, à venir', () => {
    expect(statutSeance(seance, [], '2026-11-18')).toBe('manquee')
    expect(statutSeance(seance, [], '2026-11-17')).toBe('aujourdhui')
    expect(statutSeance(seance, [], '2026-11-16')).toBe('a_venir')
  })
})

describe('statutSeance : remplacée par une séance libre (H13)', () => {
  // La séance du plan est le mardi 17/11 ; on regarde le vendredi 20/11.
  const libre = (id: string, date: string, extra: Partial<SeanceRealisee> = {}) =>
    realisee({ id, date, mode: 'libre', creeLe: `${date}T18:00:00.000Z`, ...extra })
  it('remplacée par une séance libre du même jour', () => {
    expect(statutSeance(seance, [libre('l', '2026-11-17')], '2026-11-20')).toBe('remplacee')
  })
  it('remplacée par une séance libre du lendemain', () => {
    expect(statutSeance(seance, [libre('l', '2026-11-18')], '2026-11-20')).toBe('remplacee')
  })
  it('pas remplacée par une séance libre du surlendemain, ni de la veille', () => {
    expect(statutSeance(seance, [libre('l', '2026-11-19')], '2026-11-20')).toBe('manquee')
    expect(statutSeance(seance, [libre('l', '2026-11-16')], '2026-11-20')).toBe('manquee')
  })
  it('pas remplacée par une séance libre supprimée', () => {
    expect(statutSeance(seance, [libre('l', '2026-11-17', { supprimeLe: 'x' })], '2026-11-20')).toBe('manquee')
  })
  it('une séance libre faite le jour même remplace tout de suite ; une séance à venir, jamais', () => {
    expect(statutSeance(seance, [libre('l', '2026-11-17')], '2026-11-17')).toBe('remplacee')
    expect(statutSeance(seance, [libre('l', '2026-11-17')], '2026-11-16')).toBe('a_venir')
    // Une séance libre d’hier ne remplace pas celle d’aujourd’hui.
    expect(statutSeance(seance, [libre('l', '2026-11-16')], '2026-11-17')).toBe('aujourdhui')
  })
  it('s’il y a le choix, elle remplace celle de son jour avant celle de la veille', () => {
    const mercredi = { ...seance, id: 'mercredi', date: '2026-11-18' }
    const toutes = [seance, mercredi]
    expect(statutSeance(mercredi, [libre('l', '2026-11-18')], '2026-11-18', toutes)).toBe('remplacee')
    expect(statutSeance(seance, [libre('l', '2026-11-18')], '2026-11-18', toutes)).toBe('manquee')
  })
  it('faite et sautée passent avant', () => {
    const rs = [libre('l', '2026-11-17'), realisee({ id: 'p', seancePlanifieeId: seance.id })]
    expect(statutSeance(seance, rs, '2026-11-20')).toBe('faite')
    expect(statutSeance({ ...seance, sauteeLe: 'x' }, [libre('l', '2026-11-17')], '2026-11-20')).toBe('sautee')
  })
  it('deux séances prévues pour une séance libre : seule la plus ancienne est remplacée', () => {
    const mercredi = { ...seance, id: 'mercredi', date: '2026-11-18' }
    const toutes = [mercredi, seance]
    const rs = [libre('l', '2026-11-19')]
    const jeudi = { ...seance, id: 'jeudi', date: '2026-11-19' }
    expect(statutSeance(jeudi, rs, '2026-11-20', [...toutes, jeudi])).toBe('remplacee')
    // Sans séance ce jour-là : celle de la veille, une seule.
    expect(statutSeance(mercredi, rs, '2026-11-20', toutes)).toBe('remplacee')
    expect(statutSeance(seance, rs, '2026-11-20', toutes)).toBe('manquee')
  })
  it('deux séances libres remplacent chacune la leur', () => {
    const mercredi = { ...seance, id: 'mercredi', date: '2026-11-18' }
    const toutes = [mercredi, seance]
    const rs = [libre('l', '2026-11-18')]
    expect(statutSeance(mercredi, rs, '2026-11-20', toutes)).toBe('remplacee')
    expect(statutSeance(seance, rs, '2026-11-20', toutes)).toBe('manquee')
    // Une seconde séance libre le mardi remplace alors celle du mardi.
    expect(statutSeance(seance, [...rs, libre('l2', '2026-11-17')], '2026-11-20', toutes)).toBe('remplacee')
  })
  it('remplacements donne la séance libre de chaque séance remplacée', () => {
    const l = libre('l', '2026-11-18')
    expect([...remplacements([seance], [l], '2026-11-20')]).toEqual([[seance.id, l]])
    expect(remplacements([seance], [l], '2026-11-16').size).toBe(0)
  })
})

describe('dureeEtapes et salleEffective', () => {
  it('additionne les durées des étapes', () => {
    expect(dureeEtapes(seance.solo.etapes)).toBe(seance.solo.etapes.reduce((t, e) => t + e.dureeMin, 0))
    expect(dureeEtapes([])).toBe(0)
  })
  const perso = (extra: Partial<SallePerso> = {}): SallePerso =>
    ({ id: MROC.id, nom: 'Mroc perso', couleurs: [], versionFormat: 1, creeLe: 'x', modifieLe: 'x', ...extra })
  it('la salle personnelle est prioritaire', () => {
    expect(salleEffective(MROC.id, [perso()]).nom).toBe('Mroc perso')
  })
  it('une salle personnelle supprimée est ignorée', () => {
    expect(salleEffective(MROC.id, [perso({ supprimeLe: 'x' })])).toBe(MROC)
  })
  it('sans salle personnelle : le préréglage', () => {
    expect(salleEffective(ARKOSE.id, [perso()])).toBe(ARKOSE)
  })
})

describe('lecture et écriture dans la base', () => {
  beforeEach(async () => {
    for (const t of [base.cycles, base.phases, base.seancesPlanifiees, base.objectifsSpecifiques, base.exercicesPerso, base.salles]) await t.clear()
  })

  const seanceLe = (id: string, date: string): SeancePlanifiee => ({ ...seance, id, date })

  it('enregistre et relit le plan du cycle, dans l’ordre', async () => {
    await enregistrerCycle(cycle)
    await enregistrerPhase(phase2)
    await enregistrerPhase(phase1)
    await enregistrerSeancePlanifiee(seanceLe('s2', '2026-11-19'))
    await enregistrerSeancePlanifiee(seanceLe('s1', '2026-11-17'))
    await enregistrerSeancePlanifiee({ ...seanceLe('s3', '2026-11-18'), cycleId: 'un-autre-cycle' })
    expect((await lireCycles()).map((c) => c.id)).toEqual([cycle.id])
    const plan = await lirePlanDuCycle(cycle.id)
    expect(plan.phases.map((p) => p.ordre)).toEqual([1, 2])
    expect(plan.seances.map((s) => s.id)).toEqual(['s1', 's2'])
    expect((await base.cycles.get(cycle.id))?.aEnvoyer).toBe(1)
  })

  it('lireSeancesEntre borne les dates (incluses)', async () => {
    for (const [id, date] of [['a', '2026-11-16'], ['b', '2026-11-17'], ['c', '2026-11-23'], ['d', '2026-11-24']]) {
      await enregistrerSeancePlanifiee(seanceLe(id, date))
    }
    expect((await lireSeancesEntre('2026-11-17', '2026-11-23')).map((s) => s.id).sort()).toEqual(['b', 'c'])
  })

  it('supprimerCycle masque le cycle, ses phases, ses objectifs et ses séances', async () => {
    await enregistrerCycle(cycle)
    await enregistrerPhase(phase1)
    await enregistrerSeancePlanifiee(seance)
    await base.objectifsSpecifiques.put({ id: 'o1', phaseId: phase1.id, libelle: 'Bidoigts', versionFormat: 1, creeLe: 'x', modifieLe: 'x', aEnvoyer: 0 })
    await enregistrerCycle({ ...cycle, id: 'garde', nom: 'À garder' })
    await enregistrerSeancePlanifiee({ ...seance, id: 'autre', cycleId: 'garde' })

    await supprimerCycle(cycle.id)

    expect(await lireSeancesEntre('2026-11-01', '2026-12-31')).toEqual([expect.objectContaining({ id: 'autre' })])
    expect((await lireCycles()).map((c) => c.id)).toEqual(['garde'])
    expect(await lirePlanDuCycle(cycle.id)).toEqual({ phases: [], seances: [] })
    const objectif = await base.objectifsSpecifiques.get('o1')
    expect(objectif?.supprimeLe).toBeTruthy()
    expect(objectif?.aEnvoyer).toBe(1) // la suppression doit partir au serveur
  })

  describe('supprimerBrouillon (M-3)', () => {
    const brouillon: Cycle = { ...cycle, etat: 'brouillon' }

    it('masque le brouillon, ses phases, ses objectifs et ses séances, sans toucher aux autres ni aux séances réalisées', async () => {
      await enregistrerCycle(brouillon)
      await enregistrerPhase(phase1)
      await enregistrerSeancePlanifiee(seance)
      await base.objectifsSpecifiques.put({ id: 'o1', phaseId: phase1.id, libelle: 'Bidoigts', versionFormat: 1, creeLe: 'x', modifieLe: 'x', aEnvoyer: 0 })
      await enregistrerCycle({ ...cycle, id: 'garde', nom: 'À garder', etat: 'brouillon' })
      await enregistrerSeancePlanifiee({ ...seance, id: 'autre', cycleId: 'garde' })
      await base.seancesRealisees.put({ ...realisee({ id: 'fait', seancePlanifieeId: seance.id }), aEnvoyer: 0 })

      await supprimerBrouillon(cycle.id)

      expect((await lireCycles()).map((c) => c.id)).toEqual(['garde'])
      expect(await lirePlanDuCycle(cycle.id)).toEqual({ phases: [], seances: [] })
      expect((await lirePlanDuCycle('garde')).seances.map((s) => s.id)).toEqual(['autre'])
      const objectif = await base.objectifsSpecifiques.get('o1')
      expect(objectif?.supprimeLe).toBeTruthy()
      expect(objectif?.aEnvoyer).toBe(1) // la suppression part au serveur
      const faite = await base.seancesRealisees.get('fait')
      expect(faite?.supprimeLe).toBeUndefined() // la séance réalisée reste dans l'historique
      expect(faite?.seancePlanifieeId).toBe(seance.id)
    })

    it('refuse un cycle validé : rien n’est supprimé', async () => {
      await enregistrerCycle({ ...cycle, etat: 'valide' })
      await enregistrerPhase(phase1)
      await enregistrerSeancePlanifiee(seance)
      await expect(supprimerBrouillon(cycle.id)).rejects.toThrow()
      expect((await lireCycles()).map((c) => c.id)).toEqual([cycle.id])
      expect((await lirePlanDuCycle(cycle.id)).seances).toHaveLength(1)
    })

    it('refuse un cycle inconnu', async () => {
      await expect(supprimerBrouillon('inconnu')).rejects.toThrow()
    })
  })

  it('enregistre et relit exercices et salles personnels', async () => {
    await enregistrerSallePerso({ id: 'sp', nom: 'Chez moi', couleurs: [], versionFormat: 1, creeLe: 'x', modifieLe: 'x' })
    await enregistrerExercicePerso({
      id: 'e1', versionFormat: 1, creeLe: 'x', modifieLe: 'x', nom: 'Mon exo', qualite: 'doigts', resume: 'r', consigne: 'c',
      dureeMin: 10, marqueurs: null, contreIndications: [], modele: 'liste', items: [],
    } as never)
    expect((await lireSallesPerso()).map((s) => s.id)).toEqual(['sp'])
    expect((await lireExercicesPerso()).map((e) => e.id)).toEqual(['e1'])
  })

  describe('lirePlanEnCours (amendement 7 de D-22)', () => {
    const AUJOURDHUI = '2026-11-17'
    const autreCycle: Cycle = { ...cycle, id: 'autre-cycle', nom: 'Autre', etat: 'brouillon' }

    it('un cycle brouillon qui couvre aujourd’hui, avec une séance aujourd’hui : rien', async () => {
      await enregistrerCycle({ ...cycle, etat: 'brouillon' })
      await enregistrerPhase(phase1)
      await enregistrerSeancePlanifiee(seanceLe('s1', AUJOURDHUI))
      expect(await lirePlanEnCours(AUJOURDHUI)).toBeNull()
    })

    it('un cycle validé et un brouillon le même jour : seule la séance du cycle validé', async () => {
      await enregistrerCycle(cycle)
      await enregistrerPhase(phase1)
      await enregistrerSeancePlanifiee(seanceLe('valide', AUJOURDHUI))
      await enregistrerCycle(autreCycle)
      await enregistrerPhase({ ...phase1, id: 'phase-autre', cycleId: autreCycle.id })
      await enregistrerSeancePlanifiee({ ...seanceLe('brouillon', AUJOURDHUI), cycleId: autreCycle.id, phaseId: 'phase-autre' })
      const plan = await lirePlanEnCours(AUJOURDHUI)
      expect(plan?.cycle.id).toBe(cycle.id)
      expect(plan?.seances.map((s) => s.id)).toEqual(['valide'])
    })

    it('une séance dont la phase est supprimée, ou inconnue, est absente', async () => {
      await enregistrerCycle(cycle)
      await enregistrerPhase(phase1)
      await enregistrerPhase(phase2)
      await enregistrerSeancePlanifiee(seanceLe('bonne', AUJOURDHUI))
      await enregistrerSeancePlanifiee({ ...seanceLe('phase-supprimee', '2026-12-15'), phaseId: phase2.id })
      await enregistrerSeancePlanifiee({ ...seanceLe('orpheline', '2026-11-18'), phaseId: 'phase-qui-n-existe-pas' })
      await base.phases.update(phase2.id, { supprimeLe: '2026-11-17T08:00:00.000Z' })
      const plan = await lirePlanEnCours(AUJOURDHUI)
      expect(plan?.phases.map((p) => p.id)).toEqual([phase1.id])
      expect(plan?.seances.map((s) => s.id)).toEqual(['bonne'])
    })

    it('le cycle validé supprimé par supprimerCycle : rien', async () => {
      await enregistrerCycle(cycle)
      await enregistrerPhase(phase1)
      await enregistrerSeancePlanifiee(seanceLe('s1', AUJOURDHUI))
      await supprimerCycle(cycle.id)
      expect(await lirePlanEnCours(AUJOURDHUI)).toBeNull()
    })

    it('aucun cycle, ou un cycle qui ne couvre pas la date : rien', async () => {
      expect(await lirePlanEnCours(AUJOURDHUI)).toBeNull()
      await enregistrerCycle(cycle)
      expect(await lirePlanEnCours('2026-11-15')).toBeNull()
      expect(await lirePlanEnCours('2027-02-08')).toBeNull()
    })
  })

  it('lireSeancePlanifiee relit une séance, pas une séance supprimée', async () => {
    await enregistrerSeancePlanifiee(seanceLe('s1', '2026-11-17'))
    expect((await lireSeancePlanifiee('s1'))?.id).toBe('s1')
    expect(await lireSeancePlanifiee('inconnue')).toBeUndefined()
    await base.seancesPlanifiees.update('s1', { supprimeLe: 'x' })
    expect(await lireSeancePlanifiee('s1')).toBeUndefined()
  })
})

describe('petits ajustements faits sur un appareil (B11)', () => {
  beforeEach(async () => {
    for (const t of base.tables) await t.clear()
  })
  // Rend l'horloge réelle après chaque test, pour ne pas gêner les autres.
  afterEach(() => { vi.useRealTimers() })

  describe('joursPossibles', () => {
    // Le 17/11/2026 est en semaine 1 : la phase va du lundi 16/11 au dimanche 13/12.
    it('les jours restants de la phase, sauf le jour de la séance', () => {
      const jours = joursPossibles(seance, '2026-11-16')
      expect(jours).toHaveLength(27)
      expect(jours.slice(0, 2)).toEqual(['2026-11-16', '2026-11-18'])
      expect(jours.at(-1)).toBe('2026-12-13')
    })
    it('jamais un jour passé ; une semaine d’avant dans la phase reste possible', () => {
      const troisieme = { ...seance, date: '2026-12-01', semaine: 3 as const }
      expect(joursPossibles(troisieme, '2026-11-27')[0]).toBe('2026-11-27')
      expect(joursPossibles(troisieme, '2026-11-27').at(-1)).toBe('2026-12-13')
      expect(joursPossibles({ ...seance, date: '2026-12-13', semaine: 4 }, '2026-12-13')).toEqual([])
    })
    it('une séance manquée ou sautée n’a aucun jour : pas de rattrapage', () => {
      expect(joursPossibles(seance, '2026-11-18')).toEqual([])
      expect(joursPossibles({ ...seance, date: '2026-11-19', sauteeLe: '2026-11-17T08:00:00.000Z' }, '2026-11-18')).toEqual([])
    })
    it('un jour qui a déjà une séance reste possible', () => {
      expect(joursPossibles(seance, '2026-11-16')).toContain('2026-11-19') // même s'il en porte déjà une
    })
  })

  describe('avecDate, avecSaut, sansSaut (fonctions pures)', () => {
    it('avecDate change la date seulement, sans toucher à l’original', () => {
      const deplacee = avecDate(seance, '2026-11-19', '2026-11-16')
      expect(deplacee).toEqual({ ...seance, date: '2026-11-19' })
      expect(seance.date).toBe('2026-11-17')
    })
    it('avecDate : le numéro de semaine suit le nouveau jour', () => {
      expect(avecDate(seance, '2026-12-01', '2026-11-16')).toEqual({ ...seance, date: '2026-12-01', semaine: 3 })
    })
    it('avecDate refuse un jour passé, d’une autre phase ou une séance manquée', () => {
      expect(() => avecDate(seance, '2026-11-15', '2026-11-16')).toThrow('Ce jour n’est pas possible')
      expect(() => avecDate(seance, '2026-12-14', '2026-11-16')).toThrow('Ce jour n’est pas possible')
      expect(() => avecDate(seance, '2026-11-20', '2026-11-18')).toThrow('Ce jour n’est pas possible')
    })
    it('avecSaut pose l’instant du choix ; sansSaut retire le champ', () => {
      const sautee = avecSaut(seance, '2026-11-16T08:00:00.000Z')
      expect(sautee.sauteeLe).toBe('2026-11-16T08:00:00.000Z')
      expect(seance.sauteeLe).toBeUndefined()
      const reprise = sansSaut(sautee)
      expect('sauteeLe' in reprise).toBe(false)
      expect(reprise).toEqual(seance)
    })
  })

  describe('deplacerSeance', () => {
    it('change la date seulement, et marque le document à envoyer', async () => {
      // Horloge fixée : le test ne dépend plus de la finesse de l'horloge (audit de fin de phase 4 bis, M-8).
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date('2026-11-16T08:00:00.000Z'))
      await enregistrerSeancePlanifiee(seance)
      const avant = (await base.seancesPlanifiees.get(seance.id))!
      vi.setSystemTime(new Date('2026-11-16T08:00:05.000Z'))
      await deplacerSeance(seance.id, '2026-11-19', '2026-11-16')
      const apres = (await base.seancesPlanifiees.get(seance.id))!
      expect(apres.date).toBe('2026-11-19')
      expect(apres.semaine).toBe(avant.semaine)
      expect(apres.phaseId).toBe(avant.phaseId)
      expect(apres.solo).toEqual(avant.solo)
      expect(apres.groupe).toEqual(avant.groupe)
      expect(apres.modifieLe > avant.modifieLe).toBe(true)
      expect(apres.aEnvoyer).toBe(1)
    })
    it('refuse un jour passé ou d’une autre phase : rien n’est écrit', async () => {
      await enregistrerSeancePlanifiee(seance)
      const avant = await base.seancesPlanifiees.get(seance.id)
      await expect(deplacerSeance(seance.id, '2026-11-15', '2026-11-16')).rejects.toThrow('Ce jour n’est pas possible')
      await expect(deplacerSeance(seance.id, '2026-12-14', '2026-11-16')).rejects.toThrow('Ce jour n’est pas possible')
      expect(await base.seancesPlanifiees.get(seance.id)).toEqual(avant)
    })
    it('refuse une séance manquée', async () => {
      await enregistrerSeancePlanifiee(seance)
      await expect(deplacerSeance(seance.id, '2026-11-20', '2026-11-18')).rejects.toThrow('Ce jour n’est pas possible')
    })
    it('refuse un identifiant inconnu', async () => {
      await expect(deplacerSeance('inconnue', '2026-11-19', '2026-11-16')).rejects.toThrow('Séance introuvable.')
    })
  })

  describe('sauterSeance et annulerSaut', () => {
    it('sautée puis annulée : le statut se calcule, le champ disparaît', async () => {
      await enregistrerSeancePlanifiee(seance)
      await sauterSeance(seance.id)
      const sautee = (await lireSeancePlanifiee(seance.id))!
      expect(sautee.sauteeLe).toBeTruthy()
      expect(statutSeance(sautee, [], '2026-11-16')).toBe('sautee')
      await annulerSaut(seance.id)
      const relue = (await base.seancesPlanifiees.get(seance.id))!
      expect('sauteeLe' in relue).toBe(false)
      expect(statutSeance(relue, [], '2026-11-16')).toBe('a_venir')
    })
    it('refuse un identifiant inconnu', async () => {
      await expect(sauterSeance('inconnue')).rejects.toThrow('Séance introuvable.')
      await expect(annulerSaut('inconnue')).rejects.toThrow('Séance introuvable.')
    })
  })

  describe('conflit avec un autre appareil : la dernière modification gagne', () => {
    const MOI = 'utilisateur-1'
    const ligneAutreAppareil = (modifieLe: string, date: string) => ({
      user_id: MOI, type: 'seancesPlanifiees' as const, id: seance.id, modifie_le: modifieLe, supprime_le: null,
      contenu: { ...seance, date, modifieLe },
    })

    it('une version plus récente de l’autre appareil l’emporte, en entier', async () => {
      const serveur = serveurMemoire()
      await enregistrerSeancePlanifiee(seance)
      await deplacerSeance(seance.id, '2026-11-19', '2026-11-16')
      const local = (await base.seancesPlanifiees.get(seance.id))!
      const apres = new Date(Date.parse(local.modifieLe) + 60_000).toISOString()
      await serveur.envoyer([ligneAutreAppareil(apres, '2026-11-20')])
      await synchroniser(serveur, MOI)
      const final = (await base.seancesPlanifiees.get(seance.id))!
      expect(final.date).toBe('2026-11-20')
      expect(final.modifieLe).toBe(apres)
      expect(final.aEnvoyer).toBe(0)
    })

    it('une version plus ancienne de l’autre appareil n’efface pas le déplacement, qui part au serveur', async () => {
      const serveur = serveurMemoire()
      await enregistrerSeancePlanifiee(seance)
      await deplacerSeance(seance.id, '2026-11-19', '2026-11-16')
      const local = (await base.seancesPlanifiees.get(seance.id))!
      const avant = new Date(Date.parse(local.modifieLe) - 60_000).toISOString()
      await serveur.envoyer([ligneAutreAppareil(avant, '2026-11-20')])
      await synchroniser(serveur, MOI)
      expect((await base.seancesPlanifiees.get(seance.id))!.date).toBe('2026-11-19')
      expect(serveur.lignes.get(`seancesPlanifiees/${seance.id}`)?.contenu.date).toBe('2026-11-19')
    })
  })
})

describe('un bilan ne remplace pas une séance du plan', () => {
  const faite = (nom: string, mode: 'libre' | 'solo'): SeanceRealisee => ({
    id: 'r', versionFormat: 1, creeLe: '2026-11-17T18:00:00.000Z', modifieLe: 'x', date: '2026-11-17', mode, nom, durete: 'dure',
    dureeMin: 40, effortPercu: 6, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [],
  })
  it.each(['Bilan de départ', 'Bilan de fin de cycle'])('« %s »', (nom) => {
    expect(remplacements([seance], [faite(nom, 'libre')], '2026-11-17').size).toBe(0)
    expect(statutSeance(seance, [faite(nom, 'libre')], '2026-11-17')).toBe('aujourdhui')
  })
  it('une séance libre ordinaire remplace toujours', () => {
    expect(remplacements([seance], [faite('Bloc entre amis', 'solo')], '2026-11-17').size).toBe(1)
  })
})
