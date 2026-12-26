import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { StatutSeance } from '../../donnees/plan.ts'
import { ApercuSeance } from './ApercuSeance.tsx'
import type { EntreeAvertissement } from './avertissementsPlan.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'

let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-12-14', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)
const seance = nouvelleSeanceVide(cycle, phases[0], 2, 1, 'm', 'a') // mardi 22 décembre
const rien = () => {}
const rendre = (statut: StatutSeance, plus: Partial<Parameters<typeof ApercuSeance>[0]> = {}) => renderToStaticMarkup(
  <ApercuSeance
    ligne={{ seance, statut }} marque={null} aujourdhui="2026-12-22" brouillon={false} niveau="detaille" habituel="solo" compteLie={false} fiches={{}}
    avertissements={[]} actionsAvertissements={{ propres: [], liees: [], peutDecaler: () => false, onDecaler: rien, onGarder: rien, onRouvrir: rien }}
    retour={null} onLancer={rien} onRevoirDebrief={rien} onRenseigner={rien} onDeplacer={rien} onAnnulerSaut={rien} onVoir={rien} {...plus}
  />)
const entree = (forme: EntreeAvertissement['forme'], message: string): EntreeAvertissement => ({
  avertissement: { code: 'S-04', niveau: forme === 'information' ? 'information' : 'fort', message, portee: 'seance', source: 'test' },
  cle: message, forme, garde: false, semaine: 2, phaseOrdre: 1,
})

describe('ApercuSeance', () => {
  it('le jour même : une seule action principale, la faire', () => {
    const html = rendre('aujourdhui')
    expect(html.match(/bouton[^"]*principal/g)).toHaveLength(1)
    expect(html).toContain('Faire cette séance maintenant')
    expect(html).toContain('Déplacer')
  })
  it('à venir : on la regarde ou on la déplace', () => {
    const html = rendre('a_venir')
    expect(html).not.toContain('Faire cette séance maintenant')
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
    expect(html).not.toContain('Faire cette séance maintenant')
    expect(html).toContain('Cycle en brouillon')
  })
  it('un signal d’arrêt se lit en entier ; une information attend sur la page de la séance (RU-04)', () => {
    const html = rendre('aujourdhui', { avertissements: [entree('arret', 'Doigts douloureux : pas de suspension.'), entree('information', 'Un détail.')] })
    expect(html).toContain('Doigts douloureux')
    expect(html).not.toContain('Un détail.')
  })
})
