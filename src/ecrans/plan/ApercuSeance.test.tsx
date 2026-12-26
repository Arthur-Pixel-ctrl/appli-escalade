import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { StatutSeance } from '../../donnees/plan.ts'
import { ApercuSeance } from './ApercuSeance.tsx'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'

let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-12-14', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const seance = nouvelleSeanceVide(cycle, phases[0], 2, 1, 'm', 'a') // mardi 22 décembre
const rien = () => {}
const rendre = (statut: StatutSeance, plus: Partial<Parameters<typeof ApercuSeance>[0]> = {}) => renderToStaticMarkup(
  <ApercuSeance
    ligne={{ seance, statut }} marque={null} aujourdhui="2026-12-22" brouillon={false} niveau="detaille" compteLie={false} fiches={{}}
    retour={null} onLancer={rien} onSeanceLibre={rien} onRevoirDebrief={rien} onRenseigner={rien} onDeplacer={rien} onAnnulerSaut={rien} onVoir={rien} {...plus}
  />)
describe('ApercuSeance', () => {
  it('le jour même : une seule action principale, la faire', () => {
    const html = rendre('aujourdhui')
    expect(html.match(/bouton[^"]*principal/g)).toHaveLength(1)
    expect(html).toContain('Commencer la séance')
    expect(html).toContain('Remplacer par une séance libre')
    expect(html).toContain('Déplacer')
  })
  it('remplacée aujourd’hui : le débrief d’abord, la séance prévue en second', () => {
    const html = rendre('remplacee', { libreId: 'libre' })
    expect(html.match(/bouton[^"]*principal/g)).toHaveLength(1)
    expect(html).toMatch(/principal centre"><strong>Revoir le débrief.*class="bouton-second">Faire quand même la séance prévue/)
    expect(html).not.toContain('Commencer la séance')
  })
  it('à venir : on la regarde ou on la déplace', () => {
    const html = rendre('a_venir')
    expect(html).not.toContain('Commencer la séance')
    expect(html).toContain('Voir la séance')
  })
  it('pas faite : la renseigner, jamais la déplacer, et « Pas faite » se lit', () => {
    const html = rendre('manquee', { marque: { statut: 'manquee', phrase: 'Rien à rattraper : la suite du plan t’attend.' } })
    expect(html).toContain('Pas faite')
    expect(html).toContain('Rien à rattraper')
    expect(html).toContain('Je l’ai faite : la renseigner')
    expect(html).not.toContain('Déplacer')
  })
  it('un brouillon se prépare, il ne se fait pas', () => {
    const html = rendre('aujourdhui', { brouillon: true })
    expect(html).not.toContain('Commencer la séance')
    expect(html).toContain('Cycle en brouillon')
  })
  it('plus aucun avertissement ni choix seul ou en groupe', () => {
    const html = rendre('aujourdhui')
    expect(html).not.toContain('signal-arret')
    expect(html).not.toContain('Je grimpe')
  })
})
