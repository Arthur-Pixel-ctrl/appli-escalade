import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { SeancePlanifiee, SeanceRealisee } from '../../donnees/modele.ts'
import { seanceTypeParId } from '../../donnees/seancesTypes.ts'
import { seanceDepuisType } from '../../regles/index.ts'
import { AjouterSeanceJour } from './AjouterSeanceJour.tsx'
import { AUCUN_AVERTISSEMENT } from './avertissementsPlan.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { SemaineEtroite } from './SemaineEtroite.tsx'

const rien = () => {}
let n = 0
// Semaine 1 : du lundi 30 novembre au dimanche 6 décembre 2026.
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: ['technique', null, null], niveauDetail: 'detaille' }, 'm', () => `id-${++n}`)

const seanceLe = (id: string, date: string, extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee => ({
  ...seanceDepuisType(seanceTypeParId('ST-DOI-02')!, undefined, {
    id, cycleId: cycle.id, phaseId: phases[0].id, semaine: 1, date, maintenant: '2026-11-29T08:00:00.000Z',
  }),
  ...extra,
})
const faiteLe = (seancePlanifieeId: string) => ({ id: `r-${seancePlanifieeId}`, seancePlanifieeId, date: '2026-11-30' }) as unknown as SeanceRealisee

function rendre(seances: SeancePlanifiee[], realisees: SeanceRealisee[] = [], aujourdhui = '2026-12-02') {
  const html = renderToStaticMarkup(
    <SemaineEtroite
      cycle={cycle} phases={phases} seances={seances} realisees={realisees} aujourdhui={aujourdhui} numero={1}
      selecteurVue={<p>Choix de la vue</p>} avertissements={AUCUN_AVERTISSEMENT} changeAilleurs={false}
      onVoirNouvelle={rien} onChoisirSemaine={rien} onChangerSeances={rien} onOuvrirSeance={rien} onGarder={rien}
    />,
  )
  // Les fenêtres fermées ne sont pas à l'écran.
  return html.replace(/<dialog[\s\S]*?<\/dialog>/g, '')
}

const semaine = [
  seanceLe('lun', '2026-11-30'), // faite
  seanceLe('mar', '2026-12-01'), // pas faite
  seanceLe('mer', '2026-12-02'), // aujourd'hui
  seanceLe('jeu', '2026-12-03', { sauteeLe: '2026-12-01T08:00:00.000Z' }), // sautée
  seanceLe('ven', '2026-12-04', { solo: { ...seanceLe('x', '2026-12-04').solo, durete: 'legere' } }), // à venir, légère
]

describe('SemaineEtroite', () => {
  const html = rendre(semaine, [faiteLe('lun')])

  it('aucune action principale : plus de « Ajouter une séance » dans l’en-tête (RU-01)', () => {
    expect(html).not.toContain('class="bouton principal')
    expect(html).not.toContain('<strong>Ajouter une séance</strong>')
  })

  it('l’en-tête : mention, titre, dates et trois chiffres dont « faites »', () => {
    expect(html).toContain('Hiver · Phase 1 · Technique')
    expect(html).toMatch(/Semaine 1 <span class="semaine-sur">sur 12<\/span>/)
    expect(html).toContain('30 nov. au 6 déc. · semaine de charge')
    expect(html).toMatch(/<b>5<\/b><span>séances<\/span>/)
    expect(html).toMatch(/<b>9 h 10<\/b><span>au total<\/span>/) // 5 × 1 h 50
    expect(html).toMatch(/<b>1\/5<\/b><span>faites<\/span>/)
  })

  it('la séance du jour : carte au bord résine, qualité, dureté, durée, exercices et profil', () => {
    const carte = html.match(/<button[^>]*data-seance="mer"[\s\S]*?<\/button>/)?.[0] ?? ''
    expect(carte).toContain('seance-doigts du-jour')
    expect(carte).toContain('Force des doigts')
    expect(carte).toContain('Dure')
    expect(carte).toContain('1 h 50 · 5 exercices')
    expect(carte).toContain('aria-label="Profil : échauffement 43 min, effort principal 47 min, antagonistes 20 min"')
    expect(html).toContain('Mercredi 2 · Aujourd’hui')
  })

  it('une séance à venir légère : étiquette en contour, pas de bord résine', () => {
    const carte = html.match(/<button[^>]*data-seance="ven"[\s\S]*?<\/button>/)?.[0] ?? ''
    expect(carte).not.toContain('du-jour')
    expect(carte).toContain('etiquette contour">Légère')
  })

  it('faite, pas faite et sautée : une carte réduite qui dit toujours son statut (RU-04)', () => {
    const reduite = (id: string) => html.match(new RegExp(`<button[^>]*data-seance="${id}"[\\s\\S]*?</button>`))?.[0] ?? ''
    expect(reduite('lun')).toContain('case-faite seance-doigts')
    expect(reduite('lun')).toContain('Faite · Force des doigts · dure')
    expect(reduite('mar')).toContain('Pas faite · Force des doigts · dure')
    expect(reduite('mar')).not.toContain('faite"')
    expect(reduite('jeu')).toContain('Sautée · Force des doigts · dure')
    // Pas de profil sur une carte réduite.
    expect(reduite('lun')).not.toContain('profil-seance')
  })

  it('la légende « Lire le profil » est au pied', () => {
    expect(html).toContain('Lire le profil')
    expect(html).toContain('Largeur = durée, hauteur = intensité.')
    expect(html.lastIndexOf('Lire le profil')).toBeGreaterThan(html.lastIndexOf('data-seance='))
  })

  it('un jour de repos à venir a son « + » ; un jour de repos passé dit « Repos » seulement', () => {
    const vide = rendre([])
    // Aujourd'hui mercredi : lundi et mardi sont passés, du mercredi au dimanche on peut ajouter.
    expect(vide.match(/class="bouton-second jour-plus"/g)).toHaveLength(5)
    expect(vide).not.toContain('aria-label="Ajouter une séance, lundi')
    expect(vide).not.toContain('aria-label="Ajouter une séance, mardi')
    expect(vide).toMatch(/aria-label="Ajouter une séance, mercredi 2 /)
    expect(vide).toMatch(/aria-label="Ajouter une séance, dimanche 6 /)
    expect(vide.match(/Repos/g)).toHaveLength(7)
    expect(vide).toContain('aria-haspopup="dialog"')
  })

  it('le « + » fait au moins 48 px (classe de bouton à 48 px, icône seule avec nom accessible)', () => {
    expect(rendre([])).toMatch(/<button[^>]*class="bouton-second jour-plus"[^>]*aria-label="Ajouter une séance, [^"]+"/)
  })
})

describe('AjouterSeanceJour (la feuille du « + »)', () => {
  const feuille = renderToStaticMarkup(<AjouterSeanceJour jour="mercredi 2 déc." onAnnuler={rien} onSeanceType={rien} onSeanceVide={rien} />)
  it('porte le jour dans son titre et offre les deux façons d’ajouter', () => {
    expect(feuille).toContain('Ajouter une séance, mercredi 2 déc.')
    expect(feuille).toContain('Ajouter une séance type')
    expect(feuille).toContain('Séance vide')
  })
})
