import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { FicheSeance } from './FicheSeance.tsx'
import { BIBLIOTHEQUE } from '../donnees/bibliotheque/index.ts'
import { entreesDepuis } from '../donnees/bibliotheque/filtres.ts'
import { EXEMPLE_CYCLE, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { salleEffective } from '../donnees/plan.ts'
import { profilVersVerif, toutesLesFiches } from '../regles/index.ts'
import type { StatutMarque } from '../ecrans/bureau/TableauDeBord.outils.ts'

const seance = EXEMPLE_SEANCE_PLANIFIEE
const entrees = new Map(entreesDepuis(BIBLIOTHEQUE, []).map((e) => [e.id, e]))

// Rendu statique de la fiche, avec des rappels vides : on ne regarde que le texte.
function rendre(statut?: StatutMarque | null): string {
  const rien = () => {}
  return renderToStaticMarkup(
    <FicheSeance seance={seance} cycle={EXEMPLE_CYCLE} fiches={toutesLesFiches([])} entrees={entrees}
      contexte={{ profil: profilVersVerif(PROFIL_VIDE), douleurs: [], aujourdhui: '2026-11-25' }}
      couleurs={salleEffective(undefined, []).couleurs} remplacement={null} {...(statut !== undefined ? { statut } : {})}
      onChanger={rien} onSupprimer={rien} onVoirFiche={rien} onRemplacer={rien} onAnnulerRemplacement={rien} />,
  )
}

describe('FicheSeance, marque de statut (O-05)', () => {
  it('sautée : le mot, la phrase et le nom accessible', () => {
    const html = rendre('sautee')
    expect(html).toContain('Sautée')
    expect(html).toContain('Elle ne compte plus dans les avertissements de la semaine.')
    expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}, sautée"`)
  })
  it('faite : le mot et la phrase', () => {
    const html = rendre('faite')
    expect(html).toContain('Faite')
    expect(html).toContain('La modifier ne change pas la séance enregistrée.')
  })
  it('manquée : le mot et la phrase', () => {
    const html = rendre('manquee')
    expect(html).toContain('Manquée')
    expect(html).toContain('Elle n’est pas rattrapée : on continue le plan.')
  })
  it('sans statut : aucune marque', () => {
    for (const html of [rendre(), rendre(null)]) {
      expect(html).not.toContain('Faite')
      expect(html).not.toContain('Sautée')
      expect(html).not.toContain('Manquée')
      expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}"`)
    }
  })
})

// Éditeur de séance en page (sous 1 024 px) : la même fiche, sans glisser, avec des replis et un menu d'étape en feuille.
function rendreAvecEtapes(etroit: boolean): string {
  const rien = () => {}
  // L'exemple a plusieurs étapes : la poignée (qui demande au moins deux étapes) et les menus s'affichent.
  const detaillee = { ...seance, niveauDetail: 'detaille' as const }
  return renderToStaticMarkup(
    <FicheSeance seance={detaillee} cycle={EXEMPLE_CYCLE} fiches={toutesLesFiches([])} entrees={entrees}
      contexte={{ profil: profilVersVerif(PROFIL_VIDE), douleurs: [], aujourdhui: '2026-11-25' }}
      couleurs={salleEffective(undefined, []).couleurs} remplacement={null} {...(etroit ? { etroit: true } : {})}
      onGlisserEtape={rien} onChanger={rien} onSupprimer={rien} onVoirFiche={rien} onRemplacer={rien} onAnnulerRemplacement={rien} />,
  )
}

describe('FicheSeance, éditeur en page (etroit)', () => {
  it('l’exemple a au moins deux étapes', () => { expect(seance.solo.etapes.length).toBeGreaterThanOrEqual(2) })
  it('avec etroit : aucune poignée, deux replis, un bouton « Actions pour » par étape', () => {
    const html = rendreAvecEtapes(true)
    expect(html).not.toContain('class="poignee')
    expect(html.match(/aria-expanded/g)).toHaveLength(2)
    expect(html).toContain('Niveau de détail : ')
    expect(html).toContain('Réglages de la séance')
    expect(html).toContain('aria-label="Actions pour « ')
    expect(html).not.toContain('Menu de l’étape')
  })
  it('sans etroit : la poignée et le menu d’avant', () => {
    const html = rendreAvecEtapes(false)
    expect(html).toContain('class="poignee')
    expect(html).toContain('Menu de l’étape')
    expect(html).not.toContain('Actions pour « ')
    expect(html).not.toContain('Niveau de détail')
  })
})
