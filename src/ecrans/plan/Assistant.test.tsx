import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ASavoir, ElementProposition } from '../../composants/ElementProposition.tsx'
import type { ElementEtat } from './Assistant.outils.ts'

const el = (extra: Partial<ElementEtat> = {}): ElementEtat => ({
  id: 'operation-1', type: 'deplacer', resume: 'Déplacer « Puissance au pan » de vendredi à samedi', raison: 'Deux séances dures de suite.',
  sources: [1], cible: { seanceId: 's1' }, statut: 'en_attente', seanceIds: ['s1'],
  donnees: { genre: 'operation', operation: { op: 'alleger_seance', seanceId: 's1', reductionPct: 50, raison: 'r' } }, ...extra,
})
const rendre = (e: ElementEtat, voir = false) => renderToStaticMarkup(
  <ul><ElementProposition element={e} numeros={[1]} avertissements={[]} annulable={e.statut !== 'en_attente'} annulationBloquee={false} occupe={false}
    voirDansLePlan={voir} onGarder={() => {}} onModifier={() => {}} onRejeter={() => {}} onAnnuler={() => {}} onVoir={() => {}} onSurvol={() => {}} /></ul>,
)

describe('élément de la proposition', () => {
  it('en attente : Garder, Modifier, Rejeter ; aucune action en résine', () => {
    const html = rendre(el())
    expect(html).toContain('>Garder</button>')
    expect(html).toContain('>Modifier</button>')
    expect(html).toContain('>Rejeter</button>')
    expect(html).not.toContain('principal')
    expect(html).toContain('Sources : 1')
  })
  it('les conseils du moteur sont dans un repli fermé « À savoir », sans rouge', () => {
    const html = renderToStaticMarkup(<ASavoir avertissements={[{ code: 'S-01', niveau: 'fort', portee: 'seance', message: 'Douleur au doigt', source: 'Règle S-01' }]} />)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('À savoir')
    expect(html).not.toContain('signal-arret')
  })
  it('gardé : étiquette et « Annuler » ; « Voir dans le plan » sous 1 024 px seulement', () => {
    const html = rendre(el({ statut: 'garde' }), true)
    expect(html).toContain('>Gardé</span>')
    expect(html).toContain('>Annuler</button>')
    expect(html).toContain('>Voir dans le plan</button>')
    expect(html).not.toContain('>Garder</button>')
    expect(rendre(el({ statut: 'garde' }), false)).not.toContain('Voir dans le plan')
  })
  it('gardé et modifié, rejeté, qui ne s’applique plus', () => {
    expect(rendre(el({ statut: 'garde', modifie: true }))).toContain('Gardé, modifié')
    expect(rendre(el({ statut: 'rejete' }))).toContain('>Rejeté</span>')
    const perime = rendre(el({ perime: true, erreur: 'Séance introuvable dans le plan : s1' }))
    expect(perime).toContain('Ne s’applique plus.')
    expect(perime).not.toContain('>Garder</button>')
    expect(perime).toContain('>Rejeter</button>')
  })
})
