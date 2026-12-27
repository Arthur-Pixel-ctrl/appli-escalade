import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { Cycle } from '../../donnees/modele.ts'
import { LigneAutreCycle, ListeDesCycles } from './MesCycles.tsx'
import { confirmationSuppression, groupesDeCycles } from './MesCycles.outils.ts'
import { cycleDuPlan } from './Plan.outils.ts'

const AUJOURDHUI = '2026-12-14'
const cycle = (id: string, extra: Partial<Cycle>): Cycle => ({
  id, versionFormat: 1, creeLe: '2026-11-01T10:00:00.000Z', modifieLe: '2026-11-01T10:00:00.000Z', nom: id,
  debut: '2026-11-30', nbSemaines: 12, seancesParSemaine: 3, etat: 'brouillon', avertissementsGardes: [], ...extra,
})
// A (ancien) et B (récent) sont des brouillons ; C est le cycle en cours.
const A = cycle('A', { modifieLe: '2026-11-05T10:00:00.000Z', debut: '2027-03-01' })
const B = cycle('B', { modifieLe: '2026-12-05T10:00:00.000Z', debut: '2027-03-01' })
const C = cycle('C', { etat: 'valide', debut: '2026-11-30' })
const trois = [A, B, C]

// Les boutons de l'arbre rendu : l'arbre ne contient que des éléments du DOM, on le parcourt sans le monter.
function boutons(noeud: ReactNode, trouves: ReactElement<{ 'aria-label'?: string; onClick?: () => void }>[] = []) {
  if (Array.isArray(noeud)) noeud.forEach((n) => boutons(n, trouves))
  else if (isValidElement<{ children?: ReactNode }>(noeud)) {
    if (noeud.type === 'button') trouves.push(noeud as ReactElement<{ 'aria-label'?: string; onClick?: () => void }>)
    boutons(noeud.props.children, trouves)
  }
  return trouves
}

describe('Mes cycles, avec trois cycles', () => {
  it('A, atteint seulement ici, s’ouvre : « Ouvrir » le rend cycle montré du Plan', () => {
    // Sans choix, le Plan montre le cycle en cours : A n'est pas atteignable.
    expect(cycleDuPlan(trois, AUJOURDHUI).montre?.id).toBe('C')
    let ouvert: string | undefined
    const arbre = ListeDesCycles({ groupes: groupesDeCycles(trois, AUJOURDHUI, 'C'), idBase: 'x', onOuvrir: (id) => { ouvert = id }, onSupprimer: () => {} })
    boutons(arbre).find((b) => b.props['aria-label'] === 'Ouvrir « A »')?.props.onClick?.()
    expect(ouvert).toBe('A')
    expect(cycleDuPlan(trois, AUJOURDHUI, ouvert).montre?.id).toBe('A')
  })
  it('les trois cycles sont là, « Affiché » sur le cycle montré, une croix de suppression sur chacun (H37)', () => {
    const html = renderToStaticMarkup(<ListeDesCycles groupes={groupesDeCycles(trois, AUJOURDHUI, 'C')} idBase="x" onOuvrir={() => {}} onSupprimer={() => {}} />)
    expect((html.match(/>Ouvrir<\/button>/g) ?? [])).toHaveLength(3)
    expect((html.match(/class="croix-supprimer"/g) ?? [])).toHaveLength(3)
    expect(html).toContain('aria-label="Supprimer « A »"')
    expect(html).toContain('aria-label="Supprimer « B »"')
    expect(html).toContain('aria-label="Supprimer « C »"')
    expect((html.match(/Affiché/g) ?? [])).toHaveLength(1)
    expect(html.indexOf('En cours')).toBeLessThan(html.indexOf('Brouillons'))
  })
  it('la question nomme le cycle, et dit quand c’est celui qu’on suit', () => {
    expect(confirmationSuppression(A, AUJOURDHUI)).toEqual({
      titre: 'Supprimer ce brouillon ?',
      texte: '« A » et toutes ses séances prévues disparaîtront. Les séances que tu as déjà faites restent dans ton historique.',
    })
    expect(confirmationSuppression(C, AUJOURDHUI).titre).toBe('Supprimer ton cycle en cours ?')
    expect(confirmationSuppression(cycle('fini', { etat: 'valide', debut: '2026-01-05' }), AUJOURDHUI).titre).toBe('Supprimer ce cycle ?')
  })
  it('un cycle arrêté dit quand', () => {
    const arrete = [cycle('arrete', { etat: 'valide', debut: '2026-10-05', abandonneLe: '2026-11-03' })]
    const html = renderToStaticMarkup(<ListeDesCycles groupes={groupesDeCycles(arrete, AUJOURDHUI)} idBase="x" onOuvrir={() => {}} onSupprimer={() => {}} />)
    expect(html).toContain('arrêté le 3 nov.')
  })
})

describe('En-tête commun : « · Mes cycles »', () => {
  const rendre = (n: number) => renderToStaticMarkup(
    <LigneAutreCycle autre={B} aujourdhui={AUJOURDHUI} nombreDeCycles={n} onOuvrir={() => {}} onMesCycles={() => {}} />,
  )
  it('absent à un ou deux cycles, présent à partir de trois', () => {
    expect(rendre(1)).not.toContain('Mes cycles')
    expect(rendre(2)).not.toContain('Mes cycles')
    expect(rendre(3)).toContain('>Mes cycles</button>')
    expect(rendre(5)).toContain('>Mes cycles</button>')
  })
  it('garde la ligne « autre cycle » et son « Ouvrir »', () => {
    expect(rendre(3)).toContain('Tu prépares aussi « B » (brouillon)')
    expect(rendre(3)).toContain('>Ouvrir</button>')
  })
})
