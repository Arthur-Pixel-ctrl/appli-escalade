import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { protocoleParId } from '../../donnees/bibliotheque/index.ts'
import type { Cycle, ResultatTest } from '../../donnees/modele.ts'
import { completerProfil } from '../../donnees/profil.ts'
import { testRepere } from '../Bilan.outils.ts'
import { FenetreTest, type VueTest } from './FenetreTest.tsx'
import { TableauTests } from './TableauTests.tsx'
import { tableauDesTests } from './tableau.outils.ts'

const profil = completerProfil({ anneesPratique: 3, tractionsStrictes: 8, majeur: true })
const cycle = { id: 'h', nom: 'Hiver', debut: '2026-12-28', nbSemaines: 12, etat: 'valide' } as Cycle
const pied = 'test-mobilite-montee-de-pied'
const r = { id: 'r', testId: pied, date: '2026-12-26', valeur: 92, creeLe: '2026-12-26', modifieLe: '2026-12-26' } as ResultatTest
const rien = () => {}

describe('TableauTests', () => {
  const html = renderToStaticMarkup(
    <TableauTests tableau={tableauDesTests(profil, [cycle], [r], [], '2026-12-27')} aujourdhui="2026-12-27" prochain="bloc-repere-1" onCase={rien} onColonne={rien} />)
  it('la couleur et le remplissage sont aussi dits en mots', () => {
    expect(html).toContain('aria-label="Montée de pied, Départ Hiver : 92 cm"')
    expect(html).toContain('aria-label="Bloc repère 1, Départ Hiver : à faire, le prochain"')
    expect(html).toContain('pas encore pour toi')
  })
  it('un seul test est le prochain', () => expect(html.match(/a_faire prochain"/g)).toHaveLength(1))
})

describe('FenetreTest', () => {
  const rendre = (id: string, vue: VueTest) => renderToStaticMarkup(
    <FenetreTest
      cle="1" titre="Test" test={testRepere(id)!} fiche={protocoleParId(testRepere(id)!.ficheId)!} vue={vue} aujourdhui="2026-12-27" historique={[]} erreurEcriture={false}
      onSaisir={rien} onEnregistrer={rien} onPasser={rien} onCorriger={rien} onEffacer={rien} onStop={rien} onFermer={rien}
    />)
  it('pendant un test : « Stop, ça fait mal » et le résultat d’avant, sans remplir le champ', () => {
    const html = rendre('test-suspension-bras-flechis', { nom: 'saisie', saisie: { texte: '' }, avant: { ...r, testId: 'test-suspension-bras-flechis', date: '2026-09-10', valeur: 28 } })
    expect(html).toContain('Stop, ça fait mal')
    expect(html).toContain('Lancer le chrono')
    expect(html).toContain('Même résultat qu’en septembre : 28')
    expect(html).toContain('value=""')
  })
  it('un résultat relu se corrige, et n’a rien à arrêter', () => {
    const html = rendre(pied, { nom: 'resultat', resultat: r })
    expect(html).toContain('Corriger ce résultat')
    expect(html).not.toContain('Stop, ça fait mal')
  })
  it('la grille technique se note sans « Stop »', () => {
    expect(rendre('test-grille-technique', { nom: 'saisie', saisie: { texte: '' } })).not.toContain('Stop, ça fait mal')
  })
})
