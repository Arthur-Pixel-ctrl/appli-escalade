import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { serveurMemoire } from '../synchro/serveurMemoire.ts'
import { synchroniser } from '../synchro/synchro.ts'
import {
  base, dateDeReprise, enregistrerProfil, estRepriseDuProfil, exporterDonnees, horodatagesDeReprise, importerDonnees, jourLocal, lireProfil,
} from './base.ts'
import { douleursOuvertes, lireDouleursOuvertes, marquerResolue, signalDouleur } from './douleurs.ts'
import type { DouleurDeclaree } from './modele.ts'
import { PROFIL_VIDE } from './profil.ts'
import { contexteVerif, formeAffichage, verifierJourSansSeance, type EntreesContexteVerif } from '../regles/index.ts'
import { lireTous, supprimer } from './stockage.ts'

const CREE_LE = '2026-11-03T10:00:00.000Z'
const MODIFIE_LE = '2026-11-05T09:00:00.000Z'

// Un profil tel qu’il était avant la décision G2 : avec le champ des zones.
const ancienProfil = (extra: Record<string, unknown> = {}) => ({
  ...PROFIL_VIDE, id: 'profil', versionFormat: 1, creeLe: CREE_LE, modifieLe: MODIFIE_LE, aEnvoyer: 1 as const,
  douleursEnCours: ['coude', 'doigts'], ...extra,
})
const poserProfil = (extra: Record<string, unknown> = {}) => base.reglages.put(ancienProfil(extra) as never)
const brut = () => base.reglages.get('profil') as unknown as Promise<Record<string, unknown>>
const douleurs = () => base.douleurs.toArray()

beforeEach(async () => {
  await base.reglages.clear()
  await base.douleurs.clear()
})

describe('reprise des zones de l’ancien profil', () => {
  it('chaque zone devient une douleur datée du jour de création, et le champ disparaît', async () => {
    await poserProfil()
    const profil = await lireProfil()
    expect('douleursEnCours' in profil!).toBe(false)

    const apres = await brut()
    expect('douleursEnCours' in apres).toBe(false)
    expect(apres.aEnvoyer).toBe(1)
    expect(apres.modifieLe).toBe('2026-11-05T09:00:00.001Z')
    expect(apres.creeLe).toBe(CREE_LE)

    const liste = (await douleurs()).sort((a, b) => a.id.localeCompare(b.id))
    expect(liste.map((d) => d.id)).toEqual(['reprise-profil-coude', 'reprise-profil-doigts'])
    for (const d of liste) {
      expect(d).toMatchObject({ date: jourLocal(new Date(CREE_LE)), niveau: 'reduction', signes: [], aEnvoyer: 1 })
      expect(d.creeLe).toBe(MODIFIE_LE)
      expect(d.modifieLe).toBe(MODIFIE_LE)
      expect(d.resolueLe).toBeUndefined()
      expect(estRepriseDuProfil(d)).toBe(true)
    }
  })

  it('un second lireProfil n’écrit rien', async () => {
    await poserProfil()
    await lireProfil()
    const avant = [await brut(), ...(await douleurs())].map((d) => d.modifieLe)
    await new Promise((r) => setTimeout(r, 5))
    await lireProfil()
    expect([await brut(), ...(await douleurs())].map((d) => d.modifieLe)).toEqual(avant)
  })

  it('une douleur reprise puis résolue ne revient pas quand l’ancien champ revient', async () => {
    await poserProfil({ douleursEnCours: ['coude'] })
    await lireProfil()
    await marquerResolue('reprise-profil-coude', '2026-11-26')
    const resolue = await base.douleurs.get('reprise-profil-coude')

    await poserProfil({ douleursEnCours: ['coude'] }) // comme un ancien appareil
    await lireProfil()
    expect(await douleurs()).toHaveLength(1)
    expect(await base.douleurs.get('reprise-profil-coude')).toEqual(resolue)
    expect('douleursEnCours' in (await brut())).toBe(false)
  })

  it('même chose si la douleur reprise a été supprimée', async () => {
    await poserProfil({ douleursEnCours: ['coude'] })
    await lireProfil()
    await supprimer('douleurs', 'reprise-profil-coude')
    const supprimee = await base.douleurs.get('reprise-profil-coude')
    expect(supprimee?.supprimeLe).toBeDefined()

    await poserProfil({ douleursEnCours: ['coude'] })
    await lireProfil()
    expect(await douleurs()).toHaveLength(1)
    expect(await base.douleurs.get('reprise-profil-coude')).toEqual(supprimee)
    expect('douleursEnCours' in (await brut())).toBe(false)
  })

  it('un profil sans zone ne crée rien et n’est pas réécrit', async () => {
    await poserProfil({ douleursEnCours: [] })
    await lireProfil()
    expect(await douleurs()).toHaveLength(0)
    expect((await brut()).modifieLe).toBe(MODIFIE_LE)

    const { douleursEnCours: _, ...sansChamp } = ancienProfil()
    await base.reglages.put(sansChamp as never)
    await lireProfil()
    expect(await douleurs()).toHaveLength(0)
    expect((await brut()).modifieLe).toBe(MODIFIE_LE)
  })

  it('pas de profil : rien', async () => {
    expect(await lireProfil()).toBeNull()
    expect(await douleurs()).toHaveLength(0)
  })

  it('une zone inconnue est ignorée, le champ est retiré', async () => {
    await poserProfil({ douleursEnCours: ['coude', 'pied'] })
    await lireProfil()
    expect((await douleurs()).map((d) => d.id)).toEqual(['reprise-profil-coude'])
    expect('douleursEnCours' in (await brut())).toBe(false)
  })

  it('deux appareils qui reprennent le même profil écrivent le même identifiant : aucun doublon', async () => {
    await poserProfil({ douleursEnCours: ['genou'] })
    // Deux lectures en même temps, comme deux ouvertures de l’app.
    await Promise.all([lireProfil(), lireProfil()])
    expect((await douleurs()).map((d) => d.id)).toEqual(['reprise-profil-genou'])

    // « L’autre appareil » : même profil, même identifiant, sur une base vide.
    const premiere = await base.douleurs.get('reprise-profil-genou') as DouleurDeclaree
    await base.douleurs.clear()
    await poserProfil({ douleursEnCours: ['genou'] })
    await lireProfil()
    const seconde = await base.douleurs.get('reprise-profil-genou') as DouleurDeclaree
    expect(seconde.id).toBe(premiere.id)
    expect(seconde.date).toBe(premiere.date)
  })

  it('une sauvegarde ancienne avec des zones s’importe, puis est reprise', async () => {
    const fichier = JSON.stringify({
      version: 1, exporteLe: '2026-11-15T10:00:00.000Z',
      tables: {
        seancesRealisees: [],
        reglages: [{ ...ancienProfil({ douleursEnCours: ['genou'] }), aEnvoyer: undefined }],
      },
    })
    await importerDonnees(fichier)
    expect(await douleurs()).toHaveLength(0)
    await lireProfil()
    const d = await base.douleurs.get('reprise-profil-genou')
    expect(d).toMatchObject({ date: jourLocal(new Date(CREE_LE)), zone: 'genou', niveau: 'reduction' })
    // La douleur reprise part aussi dans une nouvelle sauvegarde.
    expect(JSON.parse(await exporterDonnees()).tables.douleurs).toHaveLength(1)
  })
})

describe('horodatagesDeReprise', () => {
  const normal = { douleur: MODIFIE_LE, profil: '2026-11-05T09:00:00.001Z' }
  const repli = { douleur: '1970-01-01T00:00:00.000Z', profil: '1970-01-01T00:00:00.001Z' }
  it('une date lisible : la même pour la douleur, + 1 ms pour le profil', () => {
    expect(horodatagesDeReprise({ modifieLe: MODIFIE_LE })).toEqual(normal)
  })
  it('sans millisecondes : mêmes résultats', () => {
    expect(horodatagesDeReprise({ modifieLe: '2026-11-05T09:00:00Z' })).toEqual(normal)
  })
  it('absente, illisible ou pas un texte : le 1er janvier 1970', () => {
    expect(horodatagesDeReprise({})).toEqual(repli)
    expect(horodatagesDeReprise({ modifieLe: 42 })).toEqual(repli)
    expect(horodatagesDeReprise({ modifieLe: 'pas une date' })).toEqual(repli)
  })
  it('un 1970 de repli est gardé tel quel', () => {
    expect(horodatagesDeReprise({ modifieLe: '1970-01-01T00:00:00.000Z' })).toEqual(repli)
  })
})

describe('même reprise sur tous les appareils', () => {
  it('le même ancien profil repris deux fois, à des heures différentes, donne les mêmes documents', async () => {
    await poserProfil({ douleursEnCours: ['coude'] })
    await lireProfil()
    const douleur = await base.douleurs.get('reprise-profil-coude')
    const profil = await brut()

    await base.reglages.clear()
    await base.douleurs.clear()
    await new Promise((r) => setTimeout(r, 5))
    await poserProfil({ douleursEnCours: ['coude'] })
    await lireProfil()
    expect(await base.douleurs.get('reprise-profil-coude')).toEqual(douleur)
    expect(await brut()).toEqual(profil)
  })
})

describe('dateDeReprise', () => {
  const AUJOURDHUI = '2026-11-26'
  it('creeLe lisible : son jour local', () => {
    expect(dateDeReprise({ creeLe: CREE_LE, modifieLe: MODIFIE_LE }, AUJOURDHUI)).toBe(jourLocal(new Date(CREE_LE)))
  })
  it('creeLe de 1970 : le jour de modifieLe', () => {
    expect(dateDeReprise({ creeLe: '1970-01-01T00:00:00.000Z', modifieLe: MODIFIE_LE }, AUJOURDHUI)).toBe(jourLocal(new Date(MODIFIE_LE)))
  })
  it('aucune date lisible : 14 jours avant aujourd’hui', () => {
    expect(dateDeReprise({}, AUJOURDHUI)).toBe('2026-11-12')
    expect(dateDeReprise({ creeLe: 'pas une date', modifieLe: 42 }, AUJOURDHUI)).toBe('2026-11-12')
    expect(dateDeReprise({ creeLe: '1970-01-01T00:00:00.000Z', modifieLe: '1970-01-01T00:00:00.000Z' }, AUJOURDHUI)).toBe('2026-11-12')
  })
  it('creeLe après aujourd’hui : ramené à aujourd’hui', () => {
    expect(dateDeReprise({ creeLe: '2027-03-01T10:00:00.000Z' }, AUJOURDHUI)).toBe(AUJOURDHUI)
  })
})

const verifications = (e: EntreesContexteVerif) =>
  verifierJourSansSeance(contexteVerif(e)).map((avertissement) => ({ avertissement, forme: formeAffichage(avertissement) }))

describe('chaîne avec le moteur : J-05 sur une douleur reprise', () => {
  const entrees = (douleursLues: DouleurDeclaree[], aujourdhui: string) => ({
    profil: PROFIL_VIDE, exercicesPerso: [], douleurs: douleursLues, formes: [], objectifs: [],
    aujourdhui, maintenant: `${aujourdhui}T08:00:00.000Z`,
  })
  const avecProfilCree = async (joursAvant: number) => {
    const cree = new Date(); cree.setDate(cree.getDate() - joursAvant)
    await poserProfil({ douleursEnCours: ['coude'], creeLe: cree.toISOString(), modifieLe: cree.toISOString() })
    await lireProfil()
    return (await douleurs()) as DouleurDeclaree[]
  }

  it('20 jours : signal d’arrêt J-05', async () => {
    const lues = await avecProfilCree(20)
    const r = verifications(entrees(lues, jourLocal()))
    const j05 = r.find((c) => c.avertissement.code === 'J-05')
    expect(j05?.avertissement.message).toBe('Ta douleur (coude) dure depuis 20 jours. Consulte un médecin ou un kiné qui connaît l’escalade.')
    expect(j05?.forme).toBe('arret')
  })

  it('3 jours : pas de J-05', async () => {
    const lues = await avecProfilCree(3)
    expect(verifications(entrees(lues, jourLocal())).map((c) => c.avertissement.code)).not.toContain('J-05')
  })
})

// ——— Deux appareils (audit de fin de phase 4, I-1) ———
// Un seul IndexedDB en mémoire : on passe d’un appareil à l’autre en sauvant puis rechargeant toutes les tables.
describe('deux appareils (audit de fin de phase 4, I-1)', () => {
  const MOI = 'utilisateur-1'
  const pause = () => new Promise((r) => setTimeout(r, 8))
  type Etat = Record<string, unknown[]>
  const appareils: Record<string, Etat | null> = { appareilA: null, appareilB: null }
  let courant: string | null = null

  async function sauver(): Promise<Etat> {
    const etat: Etat = {}
    for (const t of base.tables) etat[t.name] = structuredClone(await t.toArray())
    return etat
  }
  async function charger(etat: Etat | null) {
    for (const t of base.tables) {
      await t.clear()
      if (etat?.[t.name]?.length) await t.bulkPut(etat[t.name])
    }
  }
  async function sur(nom: 'appareilA' | 'appareilB') {
    if (courant) appareils[courant] = await sauver()
    await charger(appareils[nom])
    courant = nom
  }
  const poserAncien = () => base.reglages.put(ancienProfil({ douleursEnCours: ['coude'], aEnvoyer: 0 }) as never)
  const ouvertes = async (jour: string) => (await lireDouleursOuvertes(jour)).map((d) => d.zone)

  // Les attentes communes : douleur résolue, profil changé, une seule douleur.
  async function attendreResolueEtChange(niveau: string) {
    const liste = await douleurs()
    expect(liste).toHaveLength(1)
    expect(liste[0].resolueLe).toBe('2026-11-26')
    expect((await lireProfil())!.niveauBloc).toBe(niveau)
    expect(await ouvertes('2026-11-27')).toEqual([])
  }

  beforeEach(async () => {
    for (const t of base.tables) await t.clear()
    appareils.appareilA = null
    appareils.appareilB = null
    courant = null
  })

  // L’appareil A reprend, résout, change le profil, puis exporte.
  async function appareilAResoutEtExporte(): Promise<string> {
    await sur('appareilA')
    await poserAncien()
    await lireProfil()
    await pause()
    await marquerResolue('reprise-profil-coude', '2026-11-26')
    await pause()
    await enregistrerProfil({ ...(await lireProfil())!, niveauBloc: '7B' })
    return exporterDonnees()
  }

  it('(a) par fichier, l’appareil B ouvert après la résolution, puis le retour', async () => {
    const fichier = await appareilAResoutEtExporte()
    await sur('appareilB')
    await poserAncien()
    await lireProfil() // sa première ouverture
    await importerDonnees(fichier)
    await attendreResolueEtChange('7B')

    const retour = await exporterDonnees()
    await sur('appareilA')
    await importerDonnees(retour)
    await attendreResolueEtChange('7B')
    expect(signalDouleur(douleursOuvertes(await lireTous<DouleurDeclaree>('douleurs'), '2026-11-27'))).toBeNull()

    // (f) Sauvegarde ancienne rechargée après coup : rien n’est défait.
    const ancienne = JSON.stringify({
      version: 1, exporteLe: '2026-11-15T10:00:00.000Z',
      tables: { seancesRealisees: [], reglages: [{ ...ancienProfil({ douleursEnCours: ['coude'] }), aEnvoyer: undefined }] },
    })
    await importerDonnees(ancienne)
    await lireProfil()
    await attendreResolueEtChange('7B')
    expect('douleursEnCours' in (await brut())).toBe(false)
  })

  it('(b) par fichier, l’appareil B importe avant sa première lecture du profil', async () => {
    const fichier = await appareilAResoutEtExporte()
    await sur('appareilB')
    await poserAncien()
    await importerDonnees(fichier)
    await lireProfil()
    await attendreResolueEtChange('7B')
  })

  async function scenarioSynchro(appareilBSynchroniseAvant: boolean) {
    const serveur = serveurMemoire()
    await serveur.envoyer([{
      type: 'reglages', id: 'profil', modifie_le: MODIFIE_LE, supprime_le: null,
      contenu: { ...ancienProfil({ douleursEnCours: ['coude'] }), aEnvoyer: undefined },
    }] as never)
    await sur('appareilA'); await poserAncien(); await synchroniser(serveur, MOI)
    await sur('appareilB'); await poserAncien(); await synchroniser(serveur, MOI)

    await sur('appareilA')
    await lireProfil(); await synchroniser(serveur, MOI)
    await pause(); await marquerResolue('reprise-profil-coude', '2026-11-26')
    await pause(); await enregistrerProfil({ ...(await lireProfil())!, niveauBloc: '7A' })
    await synchroniser(serveur, MOI)

    await pause()
    await sur('appareilB')
    if (appareilBSynchroniseAvant) { await synchroniser(serveur, MOI); await lireProfil() } else { await lireProfil() }
    await synchroniser(serveur, MOI)
    await sur('appareilA'); await synchroniser(serveur, MOI)

    await attendreResolueEtChange('7A')
    await sur('appareilB'); await synchroniser(serveur, MOI)
    await attendreResolueEtChange('7A')
    expect(serveur.lignes.get('douleurs/reprise-profil-coude')!.contenu).toMatchObject({ resolueLe: '2026-11-26' })
    expect(serveur.lignes.get('reglages/profil')!.contenu).toMatchObject({ niveauBloc: '7A' })
  }

  it('(c) par synchronisation, l’appareil B lit le profil puis synchronise', () => scenarioSynchro(false))
  it('(d) témoin : l’appareil B synchronise avant de lire le profil', () => scenarioSynchro(true))

  it('(e) un appareil déjà repris avec l’ancienne règle', async () => {
    const ancienneRegle = '2026-11-20T08:00:00.000Z'
    await sur('appareilA')
    const { douleursEnCours: _z, ...sansChamp } = ancienProfil({ aEnvoyer: 0, modifieLe: ancienneRegle })
    await base.reglages.put(sansChamp as never)
    await base.douleurs.put({
      id: 'reprise-profil-coude', date: '2026-11-03', zone: 'coude', niveau: 'reduction', signes: [], versionFormat: 1,
      creeLe: ancienneRegle, modifieLe: ancienneRegle, aEnvoyer: 0,
    } as never)
    const fichierAppareilA = await exporterDonnees()

    await sur('appareilB')
    await poserAncien()
    await lireProfil()
    await importerDonnees(fichierAppareilA)
    const liste = await douleurs()
    expect(liste).toHaveLength(1)
    expect(liste[0].modifieLe).toBe(ancienneRegle)
    expect((await brut()).modifieLe).toBe(ancienneRegle)
    expect('douleursEnCours' in (await brut())).toBe(false)
    const fichierAppareilB = await exporterDonnees()

    await sur('appareilA')
    const avant = [await brut(), ...(await douleurs())].map((d) => d.modifieLe)
    await importerDonnees(fichierAppareilB)
    expect([await brut(), ...(await douleurs())].map((d) => d.modifieLe)).toEqual(avant)
  })
})
