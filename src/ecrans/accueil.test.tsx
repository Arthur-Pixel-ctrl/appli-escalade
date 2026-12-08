import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import type { SeancePlanifiee, SeanceRealisee } from '../donnees/modele.ts'
import { BlocMaProgression } from './BlocMaProgression.tsx'
import { BlocMonPlan } from './BlocMonPlan.tsx'
import { AUCUN_AVERTISSEMENT } from './plan/avertissementsPlan.ts'

// Le cycle d'exemple commence le lundi 2026-11-16 : le mardi 17 est dans sa semaine 1.
const AUJOURDHUI = '2026-11-17'
const seance: SeancePlanifiee = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'mar', date: AUJOURDHUI }
const realisee: SeanceRealisee = {
  id: 'r1', versionFormat: 1, creeLe: 'x', modifieLe: 'x', date: '2026-11-16', mode: 'solo', nom: 'Séance de doigts',
  durete: 'dure', dureeMin: 60, effortPercu: 7, peau: 3, douleur: false, etapes: [], objectifs: [], blocs: [],
}
const rien = () => {}

const monPlan = (large: boolean) => renderToStaticMarkup(
  <BlocMonPlan
    large={large} cycle={EXEMPLE_CYCLE} phases={EXEMPLE_PHASES} seances={[seance]} realisees={[]} objectifs={[]}
    avertissements={AUCUN_AVERTISSEMENT} aujourdhui={AUJOURDHUI} onAller={rien}
  />,
)

describe('BlocMonPlan', () => {
  it('étroit : le titre, la mention de la semaine, « Ouvrir la semaine », aucun bouton principal', () => {
    const html = monPlan(false)
    expect(html).toContain('Mon plan')
    expect(html).toContain('Semaine 1 sur 12 · Phase 1')
    expect(html).toContain('Ouvrir la semaine')
    expect(html).not.toContain('bouton principal')
    // La bande des 7 jours, pas la liste ni les sections de l’aperçu.
    expect(html).toContain('class="semaine"')
    expect(html).not.toContain('Avertissements ouverts')
  })
  it('large : les avertissements ouverts et les objectifs de la phase s’ajoutent', () => {
    const html = monPlan(true)
    expect(html).toContain('Avertissements ouverts')
    expect(html).toContain('Objectifs de la phase')
    expect(html).toContain('Ouvrir la semaine')
    expect(html).not.toContain('bouton principal')
  })
  it('un brouillon : une ligne et « Ouvrir mon plan », rien de plus', () => {
    const html = renderToStaticMarkup(
      <BlocMonPlan
        large={false} cycle={{ ...EXEMPLE_CYCLE, etat: 'brouillon' }} phases={[]} seances={[]} realisees={[]} objectifs={[]}
        avertissements={AUCUN_AVERTISSEMENT} aujourdhui={AUJOURDHUI} onAller={rien}
      />,
    )
    expect(html).toContain(`Brouillon · ${EXEMPLE_CYCLE.nom}`)
    expect(html).toContain('Ouvrir mon plan')
    expect(html).not.toContain('Ouvrir la semaine')
  })
})

describe('BlocMaProgression', () => {
  const rendu = (large: boolean) => renderToStaticMarkup(
    <BlocMaProgression large={large} realisees={[realisee]} aujourdhui={AUJOURDHUI} onAller={rien} onOuvrirSeance={rien} />,
  )
  it('la phrase du résumé et « Voir ma progression »', () => {
    const html = rendu(false)
    expect(html).toContain('Ma progression')
    expect(html).toContain('Cette semaine : 1 séance · charge')
    expect(html).not.toContain('prévue')
    expect(html).toContain('Voir ma progression')
    expect(html).not.toContain('Dernières séances')
  })
  it('large : les dernières séances s’ajoutent', () => {
    const html = rendu(true)
    expect(html).toContain('Dernières séances')
    expect(html).toContain('Séance de doigts')
  })
})
