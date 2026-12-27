import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { PhaseCycle } from '../../donnees/modele.ts'
import { FenetreCycle } from './FenetreCycle.tsx'
import { FenetrePhase } from './FenetrePhase.tsx'
import { FenetreSemaine } from './FenetreSemaine.tsx'
import { JourDeRepos } from './JourDeRepos.tsx'
import { phraseEnsuite, phraseSemaineAllegee, phrasesDeLaMethode } from './methode.ts'
import { ACCENTS, nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'

const rien = () => {}
let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: ['doigts', null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const seances = [nouvelleSeanceVide(cycle, phases[0], 1, 0, 'm', 'a')]

const semaine = (numero: number) => renderToStaticMarkup(
  <FenetreSemaine cycle={cycle} phases={phases} seances={seances} realisees={[]} aujourdhui="2026-12-02" numero={numero}
    onFermer={rien} onSemaine={rien} onJour={rien} onPhaseOuverte={rien} onChangerPhase={rien} />)
const phase = (ordre: 1 | 2 | 3) => renderToStaticMarkup(
  <FenetrePhase cycle={cycle} phases={phases} seances={seances} aujourdhui="2026-12-02" ordre={ordre}
    onFermer={rien} onOrdre={rien} onSemaine={rien} onChangerPhase={rien} onChangerSeances={rien} />)
const fenetreCycle = (etat: 'brouillon' | 'valide', champs: 'test15sSur25mm'[] = []) => renderToStaticMarkup(
  <FenetreCycle cycle={{ ...cycle, etat }} phases={phases} seances={seances} objectifs={[]} aujourdhui="2026-12-02"
    nombreDeCycles={2} champsNonRenseignes={champs} onFermer={rien} onChangerCycle={rien} onNiveau={rien}
    onPhaseOuverte={rien} onSeanceParSeance={rien} onObjectifs={rien} onMesCycles={rien} onNouveauCycle={rien} />)

const flechesMortes = (html: string) => [...html.matchAll(/aria-label="((?:Semaine|Phase) (?:précédente|suivante))" aria-disabled="true"/g)].map((m) => m[1])

describe('FenetreSemaine', () => {
  const html = semaine(1)
  it('titre, type, phase et les 7 jours', () => {
    expect(html).toContain('Semaine 1 · 30 nov. au 6 déc.')
    expect(html).toContain('Semaine de charge')
    expect(html).toContain('Phase 1 · Doigts')
    expect((html.match(/class="ligne-bouton/g) ?? [])).toHaveLength(7)
    expect(html).toContain('Pas faite')
  })
  it('un jour de repos passé n’invite pas à ajouter, les autres oui', () => {
    expect((html.match(/>Ajouter<\/span>/g) ?? [])).toHaveLength(5) // du mercredi au dimanche
  })
  it('première et dernière semaine : la flèche sans suite ne répond pas', () => {
    expect(flechesMortes(html)).toEqual(['Semaine précédente'])
    expect(flechesMortes(semaine(12))).toEqual(['Semaine suivante'])
    expect(semaine(12)).toContain('Semaine allégée')
  })
})

describe('FenetrePhase', () => {
  it('la méthode, les 4 semaines, « allégée » écrit', () => {
    const html = phase(1)
    expect(html).toContain('Phase 1 · Doigts')
    expect(html).toContain('La méthode')
    expect((html.match(/class="ligne-bouton/g) ?? [])).toHaveLength(4)
    expect(html).toContain('Aucune séance · allégée')
    expect(flechesMortes(html)).toEqual(['Phase précédente'])
  })
  it('accent non choisi : le titre le dit, le menu est ouvert, la recopie est inactive', () => {
    const html = phase(3)
    expect(html).toContain('Phase 3 · accent à choisir')
    expect(html).toContain('<select')
    expect(html).toMatch(/disabled="">Recopier la semaine 9 sur les semaines 10 et 11/)
    expect(flechesMortes(html)).toEqual(['Phase suivante'])
  })
  it('chaque accent a 2 à 4 phrases ; la semaine 4 n’est expliquée que si elle est allégée', () => {
    for (const accent of ACCENTS) expect(phrasesDeLaMethode({ ...phases[0], accent }).length).toBeLessThanOrEqual(4)
    const sansDecharge: PhaseCycle = { ...phases[0], semaines: phases[0].semaines.map((s) => ({ numero: s.numero, type: 'charge' })) }
    expect(phrasesDeLaMethode(phases[0])).toContain(phraseSemaineAllegee(4))
    expect(phrasesDeLaMethode(sansDecharge)).not.toContain(phraseSemaineAllegee(4))
  })
})

describe('numéros de semaine et suite d’une phase', () => {
  it('parle des vraies semaines du cycle', () => {
    expect(phase(2)).toContain('La semaine 5 n’a pas encore de séance.')
    expect(phraseSemaineAllegee(8)).toContain('La semaine 8 est allégée')
  })
  it('« Ensuite » suit la phase d’après, avec un lien seulement quand la théorie le dit', () => {
    const p = (a: PhaseCycle['accent'], b: PhaseCycle['accent']) => [{ ordre: 1 as const, accent: a }, { ordre: 2 as const, accent: b }]
    expect(phraseEnsuite(p('doigts', 'puissance'), 1)).toBe('Ensuite : la phase 2, accent puissance. La puissance, c’est la force exprimée vite.')
    expect(phraseEnsuite(p('technique', 'endurance'), 1)).toBe('Ensuite : la phase 2, accent endurance.')
    expect(phraseEnsuite(phases, 1)).toContain('reste à choisir')
    expect(phraseEnsuite(phases, 3)).toContain('la fin du cycle')
  })
})

describe('FenetreCycle', () => {
  it('brouillon : une action principale, et la confirmation ne parle plus d’« Aujourd’hui »', () => {
    const html = fenetreCycle('brouillon')
    expect((html.replace(/<dialog class="confirmation[\s\S]*?<\/dialog>/g, '').match(/class="bouton principal/g) ?? [])).toHaveLength(1)
    expect(html).toContain('Tes séances apparaîtront chaque jour sur ton plan.')
    expect(html).not.toMatch(/Aujourd’hui|vue Cycle/)
    expect((html.match(/class="ligne-bouton/g) ?? [])).toHaveLength(3)
    expect(html).toContain('Mes cycles · 2 cycles')
  })
  it('validé : pas de bouton principal hors des confirmations ; « À savoir » seulement si le profil est incomplet', () => {
    expect(fenetreCycle('valide')).not.toContain('<strong>Valider le cycle</strong></button><ul')
    expect(fenetreCycle('valide')).not.toContain('À savoir')
    expect(fenetreCycle('valide', ['test15sSur25mm'])).toContain('Ton profil ne dit pas encore')
  })
})

describe('JourDeRepos', () => {
  const jour = (date: string) => renderToStaticMarkup(<JourDeRepos cycle={cycle} phases={phases} date={date} aujourdhui="2026-12-02" onAjouter={rien} />)
  it('aujourd’hui ou après : deux façons d’ajouter', () => {
    expect(jour('2026-12-02')).toContain('Ajouter une séance type')
    expect(jour('2026-12-02')).toContain('Ajouter une séance vide')
    expect(jour('2026-12-02')).not.toContain('class="bouton principal')
  })
  it('jour passé : « Repos » seul', () => {
    expect(jour('2026-12-01')).toContain('Repos')
    expect(jour('2026-12-01')).not.toContain('<button')
  })
})
