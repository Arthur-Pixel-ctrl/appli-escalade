import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { Cycle, SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import type { DonneesDuJour } from './donneesDuJour.ts'
import { FenetreSeanceLibre } from './FenetreSeanceLibre.tsx'
import { SeanceDuJour } from './SeanceDuJour.tsx'

// La base et l'horloge sont remplacées : on vérifie ce que chaque état montre (refonte-frise.md § 3).
const jeu = vi.hoisted(() => ({ donnees: undefined as unknown, synchro: false }))
vi.mock('./donneesDuJour.ts', () => ({
  useDonneesDuJour: () => ({ donnees: jeu.donnees, echec: false }),
  useSynchroEnCours: () => jeu.synchro,
}))
// Sans argument, c'est « aujourd'hui » ; avec une date, le calcul des jours reste le vrai.
vi.mock('../donnees/base.ts', async (original) => {
  const vraie = await original<typeof import('../donnees/base.ts')>()
  return { ...vraie, jourLocal: (d?: Date) => (d ? vraie.jourLocal(d) : '2026-11-17') }
})

const seance: SeancePlanifiee = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'mar', date: '2026-11-17' }
const realisee = (extra: Partial<SeanceRealisee>): SeanceRealisee => ({
  id: 'r1', versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-17', mode: 'libre', nom: 'Séance libre',
  durete: 'legere', dureeMin: 60, effortPercu: 6, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [], ...extra,
})

function rendre(extra: Partial<DonneesDuJour> = {}) {
  jeu.donnees = {
    cycles: [EXEMPLE_CYCLE], plan: { cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances: [seance] }, realisees: [],
    exercicesPerso: [], douleurs: [], formes: [], objectifs: [], reglages: undefined, resultatsTests: [], ...extra,
  }
  const rien = () => {}
  return renderToStaticMarkup(
    <SeanceDuJour profil={PROFIL_VIDE} onCompte={rien} onLancer={rien} onOuvrirDebrief={rien} onRenseigner={rien}
      onVoirSeance={rien} onFinirCycle={rien} onPreparer={rien} onSeanceLibre={rien} />,
  ).replace(/<dialog[\s\S]*?<\/dialog>/g, '')
}
const principaux = (html: string) => (html.match(/class="bouton principal/g) ?? []).length
const sansPlan = (cycles: Cycle[]) => rendre({ cycles, plan: null })

describe('SeanceDuJour', () => {
  beforeEach(() => { jeu.synchro = false })

  it('rappelle le mot noté au débrief de la dernière séance du même type (H49)', () => {
    expect(rendre()).not.toContain('tu as noté')
    const faite = realisee({ date: '2026-11-10', qualite: seance.qualite, aRetenir: 'Pousser sur les pieds' })
    expect(rendre({ realisees: [faite] })).toContain('Pousser sur les pieds')
  })

  it('séance prévue : « Commencer la séance », la séance libre en second, « Voir la séance »', () => {
    const html = rendre()
    expect(principaux(html)).toBe(1)
    expect(html).toContain('Commencer la séance')
    expect(html).toContain('Remplacer par une séance libre')
    expect(html).toContain('Voir la séance')
  })
  it('une douleur déclarée n’ajoute aucun avertissement', () => {
    const html = rendre({ douleurs: [{ id: 'd', versionFormat: 1, creeLe: 'x', modifieLe: 'x', zone: 'doigts', date: '2026-11-16', niveau: 'alerte', signes: [] }] })
    expect(html).not.toContain('signal-arret')
    expect(html).not.toContain('class="avertissement"')
  })
  it('faite : revoir le débrief', () => {
    const html = rendre({ realisees: [realisee({ seancePlanifieeId: 'mar' })] })
    expect(html).toContain('Séance faite')
    expect(html).toContain('Revoir le débrief')
    expect(html).not.toContain('Commencer la séance')
  })
  it('remplacée aujourd’hui : le débrief d’abord, la séance prévue reste possible', () => {
    const html = rendre({ realisees: [realisee({})] })
    expect(principaux(html)).toBe(1)
    expect(html).toContain('Séance libre faite')
    expect(html).toContain('Faire quand même la séance prévue')
  })
  it('repos : pas de bouton principal, la prochaine séance et la séance libre', () => {
    const html = rendre({ plan: { cycle: EXEMPLE_CYCLE, phases: EXEMPLE_PHASES, seances: [{ ...seance, date: '2026-11-19' }] } })
    expect(principaux(html)).toBe(0)
    expect(html).toContain('Repos')
    expect(html).toContain('Prochaine séance · jeudi 19')
    expect(html).toContain('Faire une séance libre')
  })
  it('sans plan en cours : brouillon, à venir, fini, aucun, réception', () => {
    const cas = [
      [sansPlan([{ ...EXEMPLE_CYCLE, etat: 'brouillon' }]), 'Ton cycle est en brouillon', 'Finir mon cycle'],
      [sansPlan([{ ...EXEMPLE_CYCLE, debut: '2026-12-07' }]), 'Ton cycle commence le 7 décembre', 'Faire une séance libre'],
      [sansPlan([{ ...EXEMPLE_CYCLE, debut: '2026-06-01' }]), 'Ton cycle est fini', 'Préparer le cycle suivant'],
      [sansPlan([]), 'Pas encore de plan', 'Préparer mon cycle'],
    ]
    for (const [html, titre, action] of cas) {
      expect(html).toContain(titre)
      expect(html).toContain(`<strong>${action}</strong>`)
      expect(principaux(html)).toBe(1)
    }
    jeu.synchro = true
    expect(sansPlan([])).toContain('Ton plan arrive…')
  })
})

describe('FenetreSeanceLibre', () => {
  const fenetre = (habituel: 'solo' | 'groupe', s?: SeancePlanifiee) => renderToStaticMarkup(
    <FenetreSeanceLibre {...(s ? { seance: s } : {})} habituel={habituel} onLancer={() => {}} onRenseigner={() => {}} onFermer={() => {}} />)
  const titres = (html: string) => [...html.matchAll(/<strong>([^<]*)<\/strong>/g)].map((m) => m[1])

  it('sans séance prévue : « Séance libre », l’habitude d’abord', () => {
    const html = fenetre('groupe')
    expect(html).toContain('>Séance libre</h2>')
    expect(titres(html)).toEqual(['En groupe', 'Seul'])
    expect(principaux(html)).toBe(1)
    expect(html).toContain('Je l’ai déjà faite : la renseigner')
  })
  it('avec une séance qui a une version en groupe : trois options', () => {
    const html = fenetre('solo', seance)
    expect(html).toContain('Remplacer par une séance libre')
    expect(titres(html)).toEqual(['Seul', 'En groupe', 'En groupe, avec les objectifs du jour'])
    expect(titres(fenetre('solo', { ...seance, groupe: null }))).toEqual(['Seul', 'En groupe'])
  })
})
