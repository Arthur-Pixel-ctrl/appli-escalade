import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { FicheSeance } from './FicheSeance.tsx'
import { BIBLIOTHEQUE } from '../donnees/bibliotheque/index.ts'
import { entreesDepuis } from '../donnees/bibliotheque/filtres.ts'
import { EXEMPLE_CYCLE, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { PROFIL_VIDE } from '../donnees/profil.ts'
import { salleEffective } from '../donnees/plan.ts'
import { profilVersVerif, toutesLesFiches } from '../regles/index.ts'
import { PHRASES_STATUT_SEMAINE, phraseRemplacee, type MarqueStatut, type StatutMarque } from '../ecrans/plan/seances.outils.ts'

const seance = EXEMPLE_SEANCE_PLANIFIEE
const entrees = new Map(entreesDepuis(BIBLIOTHEQUE, []).map((e) => [e.id, e]))

// Rendu statique de la fiche, avec des rappels vides : on ne regarde que le texte.
function rendre(statut?: StatutMarque | null): string {
  const rien = () => {}
  const marque: MarqueStatut | null | undefined = !statut ? statut
    : { statut, phrase: statut === 'remplacee' ? phraseRemplacee('2026-11-18') : PHRASES_STATUT_SEMAINE[statut] }
  return renderToStaticMarkup(
    <FicheSeance seance={seance} cycle={EXEMPLE_CYCLE} fiches={toutesLesFiches([])} entrees={entrees}
      contexte={{ profil: profilVersVerif(PROFIL_VIDE), douleurs: [], aujourdhui: '2026-11-25' }}
      couleurs={salleEffective(undefined, []).couleurs} {...(marque !== undefined ? { marque } : {})}
      onChanger={rien} onSupprimer={rien} onVoirFiche={rien} onRemplacer={rien}
      choisie={undefined} onChoisir={rien} onAnnoncer={rien} onAjouter={rien} />,
  )
}

describe('FicheSeance, marque de statut (O-05)', () => {
  it('sautée : le mot, la phrase et le nom accessible', () => {
    const html = rendre('sautee')
    expect(html).toContain('Sautée')
    expect(html).toContain('Rien à rattraper : la suite du plan t’attend.')
    expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}, sautée"`)
  })
  it('faite : le mot et la phrase', () => {
    const html = rendre('faite')
    expect(html).toContain('Faite')
    expect(html).toContain('La modifier ne change pas la séance enregistrée.')
  })
  it('pas faite (manquee) : le mot, la phrase et le nom accessible (H13)', () => {
    const html = rendre('manquee')
    expect(html).toContain('Pas faite')
    expect(html).toContain('Rien à rattraper : la suite du plan t’attend.')
    expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}, pas faite"`)
    expect(html).not.toContain('anquée')
  })
  it('remplacée : le mot, la phrase et le nom accessible (H13)', () => {
    const html = rendre('remplacee')
    expect(html).toContain('Remplacée')
    expect(html).toContain('Remplacée par ta séance libre de mercredi.')
    expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}, remplacée"`)
  })
  it('sans statut : aucune marque', () => {
    for (const html of [rendre(), rendre(null)]) {
      expect(html).not.toContain('Faite')
      expect(html).not.toContain('Sautée')
      expect(html).not.toContain('Pas faite')
      expect(html).toContain(`aria-label="Séance : ${seance.solo.nom}"`)
    }
  })
})

// La fiche de l'éditeur : les étapes en petits carrés (H42), puis deux replis.
describe('FicheSeance, étapes et replis', () => {
  const rien = () => {}
  const avec = (choisie?: string) => renderToStaticMarkup(
    <FicheSeance seance={{ ...seance, niveauDetail: 'detaille' }} cycle={EXEMPLE_CYCLE} fiches={toutesLesFiches([])} entrees={entrees}
      contexte={{ profil: profilVersVerif(PROFIL_VIDE), douleurs: [], aujourdhui: '2026-11-25' }}
      couleurs={salleEffective(undefined, []).couleurs} onChanger={rien} onSupprimer={rien} onVoirFiche={rien} onRemplacer={rien}
      choisie={choisie} onChoisir={rien} onAnnoncer={rien} onAjouter={rien} />,
  )
  const { etapes } = seance.solo

  it('deux replis, et le choix du guidage à deux boutons (H21)', () => {
    const html = avec()
    expect(html.match(/aria-expanded/g)).toHaveLength(2)
    expect(html).toContain('Pendant la séance : ')
    expect(html).toContain('Réglages de la séance')
    expect(html).toContain('Pas à pas, avec le chrono')
    expect(html).toContain('En bref, par parties')
    expect(html).not.toContain('Comme le cycle')
  })
  it('un carré par étape, nommé pour un lecteur d’écran, puis « + », et tous les noms écrits dessous', () => {
    const html = avec()
    expect(html.match(/class="rangee-case /g)).toHaveLength(etapes.length)
    expect(html).toContain(`aria-label="Étape 1 sur ${etapes.length} : ${etapes[0].titre}, `)
    expect(html).toContain('aria-label="Ajouter un exercice"')
    for (const e of etapes) expect(html).toContain(`<span class="etape-titre">${e.titre}</span>`)
    expect(html).not.toContain('Actions pour')
  })
  it('un carré touché ouvre deux actions ; l’ordre se change en glissant ou aux flèches du clavier (H44)', () => {
    const html = avec(etapes[0].id)
    expect(html).toContain(`aria-label="Actions pour « ${etapes[0].titre} »"`)
    for (const action of ['Remplacer', 'Retirer']) expect(html).toMatch(new RegExp(`<button type="button" class="bouton-second[^>]*>${action}<`))
    expect(html.match(/class="bouton-second[^>]*>(Plus tôt|Plus tard)</g)).toBeNull()
    expect(html.match(/aria-keyshortcuts="ArrowLeft ArrowRight"/g)).toHaveLength(etapes.length)
    expect(html).not.toContain('Voir la fiche') // les étapes de cet exemple n'ont pas de fiche
  })
})
