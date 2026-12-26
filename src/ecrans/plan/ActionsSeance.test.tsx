import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../../donnees/exemplesV2.ts'
import type { StatutSeance } from '../../donnees/plan.ts'
import { ActionsSeance } from './ActionsSeance.tsx'

const rien = () => {}
const mercredi = { ...EXEMPLE_SEANCE_PLANIFIEE, id: 'mer', date: '2026-11-18' }

function rendre(statut: StatutSeance, principal: boolean, extra: Partial<Parameters<typeof ActionsSeance>[0]> = {}) {
  const html = renderToStaticMarkup(
    <ActionsSeance
      seance={mercredi} statut={statut} niveau="detaille" aujourdhui="2026-11-18" compteLie={false} principal={principal}
      onLancer={rien} onSeanceLibre={rien} onRevoirDebrief={rien} onRenseigner={rien} onDeplacer={rien} onSauter={rien} onAnnulerSaut={rien} {...extra}
    />,
  )
  // Les fenêtres fermées (confirmation) ne comptent pas : elles ne sont pas à l'écran.
  return html.replace(/<dialog[\s\S]*?<\/dialog>/g, '')
}
const principaux = (html: string) => (html.match(/class="bouton principal/g) ?? []).length

describe('ActionsSeance', () => {
  it('séance du jour avec `principal` : « Commencer la séance » en résine, la séance libre en second', () => {
    const html = rendre('aujourdhui', true)
    expect(principaux(html)).toBe(1)
    expect(html).toContain('Commencer la séance')
    expect(html).toContain('Remplacer par une séance libre')
    expect(html).not.toContain('Je grimpe')
    expect(html).toContain('Déplacer')
    expect(html).toContain('Sauter cette séance')
  })
  it('sans `principal` (fiche large) : aucun bouton en résine, mêmes actions', () => {
    const html = rendre('a_venir', false)
    expect(principaux(html)).toBe(0)
    expect(html).toContain('Faire cette séance maintenant')
    expect(html).toContain('Sauter cette séance')
  })
  it('remplacée le jour même : on peut encore la commencer, sans la remplacer une seconde fois', () => {
    const html = rendre('remplacee', true)
    expect(html).toContain('Commencer la séance')
    expect(html).not.toContain('Remplacer par une séance libre')
    expect(html).not.toContain('Déplacer')
  })
  it('manquée : la renseigner, ni « Déplacer » ni « Sauter cette séance »', () => {
    const html = rendre('manquee', true)
    expect(html).toContain('Je l’ai faite : la renseigner')
    expect(html).not.toContain('Déplacer')
    expect(html).not.toContain('Sauter cette séance')
    expect(principaux(html)).toBe(0)
  })
  it('sautée à venir : « Annuler le saut » ; passée : aucune action', () => {
    expect(rendre('sautee', false)).toContain('Annuler le saut')
    const passee = renderToStaticMarkup(
      <ActionsSeance seance={{ ...mercredi, date: '2026-11-16' }} statut="sautee" niveau="detaille" aujourdhui="2026-11-18"
        compteLie={false} principal onLancer={rien} onSeanceLibre={rien} onRevoirDebrief={rien} onRenseigner={rien} onDeplacer={rien} onSauter={rien} onAnnulerSaut={rien} />,
    )
    expect(passee).not.toContain('Annuler le saut')
  })
  it('faite : « Revoir le débrief », en résine seulement sur la page', () => {
    expect(principaux(rendre('faite', true, { realiseeId: 'r1' }))).toBe(1)
    expect(rendre('faite', false, { realiseeId: 'r1' })).toContain('Revoir le débrief')
    expect(principaux(rendre('faite', false, { realiseeId: 'r1' }))).toBe(0)
  })
  it('cycle en brouillon : on la déplace seulement, ni lancer, ni sauter, ni renseigner', () => {
    for (const statut of ['aujourdhui', 'a_venir', 'manquee'] as const) {
      const html = rendre(statut, true, { brouillon: true })
      expect(html).toContain('Cycle en brouillon : valide-le pour faire cette séance.')
      expect(html).not.toContain('Commencer la séance')
      expect(html).not.toContain('Faire cette séance maintenant')
      expect(html).not.toContain('Sauter cette séance')
      expect(html).not.toContain('Je l’ai faite : la renseigner')
      expect(principaux(html)).toBe(0)
    }
    expect(rendre('a_venir', true, { brouillon: true })).toContain('Déplacer')
  })
  it('le message de retour s’annonce ; sur un compte lié, il le dit', () => {
    const sans = rendre('a_venir', false, { retour: { type: 'ok', texte: 'Séance déplacée à jeudi 19.' } })
    expect(sans).toContain('role="status"')
    expect(sans).not.toContain('autres appareils')
    expect(rendre('a_venir', false, { compteLie: true, retour: { type: 'ok', texte: 'Séance sautée.' } })).toContain('Ce changement sera aussi visible sur tes autres appareils.')
  })
  it('un échec avertit sans bloquer', () => {
    const html = rendre('a_venir', false, { retour: { type: 'echec', texte: 'Le changement n’a pas été enregistré. Réessaie.' } })
    expect(html).toContain('Le changement n’a pas été enregistré. Réessaie.')
    expect(html).toContain('Déplacer')
  })
})
