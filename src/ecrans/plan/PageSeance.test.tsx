import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import type { SeancePlanifiee } from '../../donnees/modele.ts'
import { seanceTypeParId } from '../../donnees/seancesTypes.ts'
import { niveauAffiche } from '../../donnees/niveaux.ts'
import { seanceDepuisType, toutesLesFiches } from '../../regles/index.ts'
import { AUCUN_AVERTISSEMENT, type EntreeAvertissement } from './avertissementsPlan.ts'
import { nouveauCycleVide } from './Plan.outils.ts'
import { PageSeance } from './PageSeance.tsx'

const rien = () => {}
const fiches = toutesLesFiches([])
const { cycle, phases } = nouveauCycleVide(
  { nom: 'Hiver', debut: '2026-11-30', seancesParSemaine: 3, accents: ['technique', null, null], niveauDetail: 'detaille' }, 'm', () => 'id')

const type = (extra: Partial<SeancePlanifiee> = {}): SeancePlanifiee => ({
  ...seanceDepuisType(seanceTypeParId('ST-DOI-02')!, undefined, {
    id: 's', cycleId: cycle.id, phaseId: phases[0].id, semaine: 1, date: '2026-12-02', maintenant: '2026-11-29T08:00:00.000Z',
  }),
  ...extra,
})

function rendre(
  seance: SeancePlanifiee, etat: 'brouillon' | 'valide' = 'brouillon',
  extra: Partial<Parameters<typeof PageSeance>[0]> = {},
) {
  const html = renderToStaticMarkup(
    <PageSeance
      seance={seance} statut="aujourdhui" marque={null} cycle={{ ...cycle, etat }} phases={phases} origine="Semaine 1" niveau={niveauAffiche(seance, cycle)}
      fiches={fiches} avertissements={AUCUN_AVERTISSEMENT} {...(extra.avertissements ? { avertissements: extra.avertissements } : {})} aujourdhui="2026-12-02" compteLie={false} retour={null}
      onRetour={rien} onLancer={rien} onSeanceLibre={rien} {...extra} onRevoirDebrief={rien} onRenseigner={rien} onDeplacer={rien} onSauter={rien} onAnnulerSaut={rien}
      onModifier={rien} onChangerSeance={rien} onDecaler={() => false}
    />,
  )
  // Les fenêtres fermées ne sont pas à l'écran.
  return html.replace(/<dialog[\s\S]*?<\/dialog>/g, '')
}

describe('PageSeance', () => {
  const html = rendre(type())

  it('l’en-tête : retour, jour et statut, titre, étiquettes qualité et dureté', () => {
    expect(html).toContain('← Semaine 1')
    expect(html).toContain('Mercredi 2 déc. · Aujourd’hui')
    expect(html).toContain('Suspensions max + bloc limite</h1>')
    expect(html).toContain('Force des doigts')
    expect(html).toContain('>Dure<')
  })

  it('le résumé : durée, exercices, effort prévu par défaut (7/10 si dure) et profil', () => {
    expect(html).toMatch(/<b>1 h 50<\/b><span>durée<\/span>/)
    expect(html).toMatch(/<b>5<\/b><span>exercices<\/span>/)
    expect(html).toMatch(/<b>7\/10<\/b><span>effort prévu<\/span>/)
    expect(html).toContain('class="profil-seance"')
  })

  it('l’effort écrit l’emporte sur la valeur par défaut', () => {
    const s = type()
    expect(rendre({ ...s, solo: { ...s.solo, effortPrevu: 5 } })).toMatch(/<b>5\/10<\/b><span>effort prévu<\/span>/)
  })

  it('« Au programme » : une ligne par partie, numérotée, avec sa durée', () => {
    expect(html).toContain('>Au programme</h2>')
    expect(html).toMatch(/partie-seance-numero">1<\/span><h3 class="partie-seance-titre">Échauffement<\/h3><span class="donnee">43 min</)
    expect(html).toMatch(/partie-seance-numero">2<\/span><h3 class="partie-seance-titre">Effort principal<\/h3><span class="donnee">47 min</)
    expect(html).toMatch(/partie-seance-numero">3<\/span><h3 class="partie-seance-titre">Antagonistes<\/h3><span class="donnee">20 min</)
  })

  it('les exercices : titre, détail utile, durée seulement quand la partie en a plusieurs', () => {
    expect(html.match(/class="exercice-ligne"/g)).toHaveLength(5)
    expect(html).toContain('Échauffement complet')
    expect(html).toMatch(/Échauffement des doigts<\/strong><span class="texte-3">3 à 8 suspensions<\/span>/)
    const antagonistes = html.match(/Antagonistes, 3 séries[\s\S]*?<\/li>/)?.[0] ?? ''
    expect(antagonistes).not.toContain('class="donnee"')
    const bloc = html.match(/Bloc limite[\s\S]*?<\/li>/)?.[0] ?? ''
    expect(bloc).toContain('class="donnee">40 min<')
  })

  it('un exercice qui a une fiche est un bouton qui l’ouvre ; l’effort principal a le bord épais', () => {
    expect(html.match(/<button[^>]*class="exercice-ligne"[^>]*aria-haspopup="dialog"/g)).toHaveLength(5)
    expect(html).toContain('exercices-seance effort')
  })

  it('« Pendant la séance » : une ligne d’information et « Changer »', () => {
    expect(html).toMatch(/<strong>Pendant la séance :<\/strong> pas à pas, avec le chrono\./)
    expect(html).toMatch(/aria-expanded="false"[^>]*>Changer<\/button>/)
    expect(html).not.toContain('Comme le cycle')
  })

  it('en grandes lignes (ou simple, ancien réglage) : « en bref, par parties »', () => {
    expect(rendre(type({ niveauDetail: 'grandes_lignes' }))).toMatch(/pour la séance :<\/strong> en bref, par parties\.|Pendant la séance :<\/strong> en bref, par parties\./)
    expect(rendre(type({ niveauDetail: 'simple' }))).toContain('en bref, par parties.')
  })

  it('pas à pas choisi mais sans étapes : la phrase le dit', () => {
    const s = type()
    const sansEtapes = rendre({ ...s, niveauDetail: 'detaille', solo: { ...s.solo, etapes: [], parties: [{ titre: 'Séance', dureeMin: 60 }] } })
    expect(sansEtapes).toContain('Cette séance n’a pas encore d’étapes : elle se fera en bref.')
  })

  it('séance vide : la phrase qui renvoie à « Modifier la séance »', () => {
    const s = type()
    const vide = rendre({ ...s, solo: { ...s.solo, etapes: [] } })
    expect(vide).toContain('Cette séance n’a pas encore d’exercices.')
    expect(vide).not.toMatch(/<b>[^<]*<\/b><span>exercices?<\/span>/)
    expect(vide).toContain('Modifier la séance')
  })

  it('une partie écrite à la main montre sa consigne', () => {
    const s = type()
    const ecrite = rendre({ ...s, solo: { ...s.solo, etapes: [], parties: [{ titre: 'Bloc limite', dureeMin: 45, consigne: '4 essais max' }] } })
    expect(ecrite).toContain('4 essais max')
  })

  it('les actions restent : « Commencer la séance » est le seul bouton principal', () => {
    const valide = rendre(type(), 'valide')
    expect(valide).toContain('Commencer la séance')
    expect(valide).toContain('Remplacer par une séance libre')
    expect(valide.match(/class="bouton principal/g)).toHaveLength(1)
    expect(valide).toContain('Déplacer')
    expect(valide).toContain('Sauter cette séance')
  })

  it('sans avertissement, pas de repli ; « Copier » seulement si on le propose', () => {
    expect(html).not.toContain('À savoir')
    expect(html).not.toContain('>Copier<')
    expect(rendre(type(), 'valide', { onCopier: rien })).toContain('>Copier<')
  })

  it('un signal d’arrêt se lit dans « À savoir », fermé et sans rouge', () => {
    const entree: EntreeAvertissement = {
      avertissement: { code: 'S-04', niveau: 'fort', message: 'Doigts douloureux : pas de suspension.', portee: 'seance', source: 'test', seanceId: 's' },
      cle: 'c', forme: 'arret', garde: false, semaine: 1, phaseOrdre: 1, seanceId: 's',
    }
    const avec = rendre(type(), 'valide', { avertissements: { ...AUCUN_AVERTISSEMENT, parSeance: new Map([['s', [entree]]]) } })
    expect(avec).toMatch(/aria-expanded="false"[^>]*><strong>À savoir<\/strong>/)
    expect(avec).toContain('Doigts douloureux')
    expect(avec).not.toContain('signal-arret')
  })

  it('la vue en bloc de l’ancienne page n’est plus là', () => {
    expect(html).not.toContain('aria-label="Version seul"')
  })
})
