import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Avertissement } from '../../regles/index.ts'
import { AUCUN_AVERTISSEMENT, ranger, type AvertissementsDuPlan } from './avertissementsPlan.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { nouvelleSeanceVide } from './VuePhase.outils.ts'
import { VueCycle } from './VueCycle.tsx'

const rien = () => {}
let n = 0
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: [null, null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)

// Trois séances, en semaines 1, 3 et 5 du cycle (la 5 est la semaine 1 de la phase 2).
const seances = [
  nouvelleSeanceVide(cycle, phases[0], 1, 0, 'm', 'a'),
  nouvelleSeanceVide(cycle, phases[0], 3, 0, 'm', 'b'),
  nouvelleSeanceVide(cycle, phases[1], 1, 0, 'm', 'c'),
]

const arretDe = (seanceId: string): Avertissement => ({
  code: 'S-04', niveau: 'fort', message: 'Doigts douloureux : pas de suspension. Voir un professionnel.', portee: 'etape', seanceId, etapeIndex: 0, source: 'test',
})
const informationDuPlan: Avertissement = { code: 'W-99', niveau: 'information', message: 'Une information du plan.', portee: 'plan', source: 'test' }

function rendre(avertissements: AvertissementsDuPlan) {
  const html = renderToStaticMarkup(
    <VueCycle
      cycle={cycle} phases={phases} seances={seances} objectifs={[]} aujourdhui="2026-12-02"
      onCycle={rien} onPhase={rien} onObjectifs={rien} onNiveau={rien} onNouveauCycle={rien} onOuvrirSemaine={rien}
      selecteurVue={<p>Choix de la vue</p>} avertissements={avertissements} onGarder={rien}
    />,
  )
  return { html, horsFenetres: html.replace(/<dialog[\s\S]*?<\/dialog>/g, ''), texte: html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
}

const avecArrets = ranger([arretDe('a'), arretDe('b'), arretDe('c'), informationDuPlan], [], { cycle, phases, seances })

describe('VueCycle, avec des signaux d’arrêt', () => {
  const { html, horsFenetres, texte } = rendre(avecArrets)

  it('aucun signal d’arrêt en entier : ni rubalise ni message', () => {
    expect(html).not.toContain('signal-arret')
    expect(html).not.toContain('Doigts douloureux')
  })
  it('le compte, la phrase et « Ouvrir la semaine 1 » (la semaine du jour porte un arrêt)', () => {
    expect(texte).toContain('3 signaux d’arrêt Les signaux')
    // L'information, elle, attend dans un repli qui dit son compte (RU-05).
    expect(texte).toContain('À savoir 1 information')
    expect(texte).toContain('Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur séance.')
    expect(horsFenetres).toContain('>Ouvrir la semaine 1</button>')
  })
  it('le repli de la phase 2 dit son compte, celui de la phase 3 rien', () => {
    expect(html).toMatch(/<strong>Phase 2 ·[^<]*<\/strong><span class="donnee">1 signal d’arrêt<\/span>/)
    expect(html).toMatch(/<strong>Phase 1 ·[^<]*<\/strong><span class="donnee">2 signaux d’arrêt<\/span>/)
    expect(html).not.toMatch(/<strong>Phase 3 ·[^<]*<\/strong><span class="donnee">/)
  })
  it('chaque semaine concernée garde son repère brique, avec son nombre', () => {
    expect((html.match(/repere-avertissements repere-arret/g) ?? [])).toHaveLength(3)
  })
  it('la confirmation de validation dit le texte exact, et « Brouillon » reste visible', () => {
    expect(html).toContain('Tes séances apparaîtront chaque jour dans Aujourd’hui. Tu pourras encore modifier le cycle.')
    expect(horsFenetres).toContain('Brouillon')
  })
  it('un seul bouton principal hors des fenêtres', () => {
    expect((horsFenetres.match(/class="bouton principal/g) ?? [])).toHaveLength(1)
  })
})

describe('VueCycle, sans signal d’arrêt', () => {
  it('ni la phrase ni « Ouvrir la semaine » dans le résumé', () => {
    const { texte } = rendre(ranger([informationDuPlan], [], { cycle, phases, seances }))
    expect(texte).not.toContain('Les signaux d’arrêt se lisent')
    expect(texte).toContain('1 information')
  })
  it('sans aucun avertissement, pas de résumé', () => {
    const { html } = rendre(AUCUN_AVERTISSEMENT)
    expect(html).not.toContain('Avertissements du plan')
  })
})

describe('VueCycle, organisation du cycle (H15)', () => {
  it('montre l’organisation du cycle, accent tournant quand elle est absente', () => {
    expect(rendre(AUCUN_AVERTISSEMENT).texte).toContain('Organisation Accent tournant')
  })
  it('montre « Linéaire, une qualité après l’autre » pour un cycle linéaire', () => {
    const html = renderToStaticMarkup(
      <VueCycle
        cycle={{ ...cycle, philosophie: 'lineaire' }} phases={phases} seances={seances} objectifs={[]} aujourdhui="2026-12-02"
        onCycle={rien} onPhase={rien} onObjectifs={rien} onNiveau={rien} onNouveauCycle={rien} onOuvrirSemaine={rien}
        selecteurVue={<p>Choix de la vue</p>} avertissements={AUCUN_AVERTISSEMENT} onGarder={rien}
      />,
    )
    expect(html).toContain('Linéaire, une qualité après l’autre')
  })
})

describe('VueCycle, ligne « Mes cycles » (M-3)', () => {
  const avec = (extra: { nombreDeCycles?: number; onMesCycles?: () => void }) => renderToStaticMarkup(
    <VueCycle
      cycle={cycle} phases={phases} seances={seances} objectifs={[]} aujourdhui="2026-12-02"
      onCycle={rien} onPhase={rien} onObjectifs={rien} onNiveau={rien} onNouveauCycle={rien} onOuvrirSemaine={rien}
      selecteurVue={<p>Choix de la vue</p>} avertissements={AUCUN_AVERTISSEMENT} onGarder={rien} {...extra}
    />,
  ).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  it('dit « Mes cycles · 3 cycles » avec « Voir »', () => {
    const texte = avec({ nombreDeCycles: 3, onMesCycles: rien })
    expect(texte).toContain('Mes cycles · 3 cycles')
    expect(texte).toContain('Voir')
  })
  it('un seul cycle : « 1 cycle » ; sans la fenêtre, pas de ligne', () => {
    expect(avec({ nombreDeCycles: 1, onMesCycles: rien })).toContain('Mes cycles · 1 cycle ')
    expect(avec({})).not.toContain('Mes cycles')
  })
})
