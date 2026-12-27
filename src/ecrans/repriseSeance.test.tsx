import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { SALLES } from '../donnees/salles.ts'
import { demarrerSeanceGroupe, noterBloc } from '../moteur/seanceGroupe.ts'
import { demarrerSeanceSolo } from '../moteur/seanceSolo.ts'
import { ouvrirSeanceEnBref } from '../moteur/seanceEnBref.ts'
import type { SeanceGuidee } from '../moteur/types.ts'
import { SEANCE_LIBRE_GROUPE, lancementLibre } from './lancement.ts'
import { SeanceEnBref } from './SeanceEnBref.tsx'
import { SeanceBlocs } from './SeanceBlocs.tsx'
import { SeanceSolo } from './SeanceSolo.tsx'

const rien = () => {}
const GUIDEE: SeanceGuidee = {
  nom: 'Séance guidée',
  etapes: [
    { id: 'echauffement', dureeMin: 20, forme: 'liste', titre: 'Échauffement', resume: '20 min', consigne: '', elements: ['Cardio'] },
    { id: 'essais', dureeMin: 40, forme: 'essais', titre: 'Essais', resume: '40 min', consigne: '', reposS: 180 },
  ],
}

describe('les écrans de séance reprennent un état', () => {
  it('solo : l’étape 2 est en cours quand la première est faite', () => {
    const etat = { ...demarrerSeanceSolo(GUIDEE, 0), statuts: ['faite', 'a_faire'] as ('faite' | 'a_faire')[] }
    const html = renderToStaticMarkup(
      <SeanceSolo seance={GUIDEE} etatInitial={etat} repriseAnnoncee onTerminer={rien} onQuitter={rien} />,
    )
    expect(html).toContain('étape 2 sur 2')
    expect(html).toContain('Séance reprise là où tu l’avais laissée.')
  })

  it('solo sans les nouvelles props : comme avant, sans annotation', () => {
    const html = renderToStaticMarkup(<SeanceSolo seance={GUIDEE} onTerminer={rien} onQuitter={rien} />)
    expect(html).toContain('étape 1 sur 2')
    expect(html).not.toContain('Séance reprise')
  })

  it('solo : « Stop » touché avant la fermeture rouvre les mises en garde', () => {
    const html = renderToStaticMarkup(<SeanceSolo seance={GUIDEE} douleurInitiale onTerminer={rien} onQuitter={rien} />)
    expect(html).toContain('Tu as bien fait d’arrêter')
  })

  it('groupe : les blocs notés sont repris', () => {
    const etat = noterBloc(noterBloc(demarrerSeanceGroupe(0), 'Bleu', 1, true), 'Rouge', 2, false)
    const html = renderToStaticMarkup(
      <SeanceBlocs seance={SEANCE_LIBRE_GROUPE} salle={SALLES[0]} etatInitial={etat} onTerminer={rien} onQuitter={rien} />,
    )
    expect(html).toContain('2 blocs notés')
    expect(html).toContain('En groupe')
    expect(html).toContain('Bleu, flashé : modifier')
    expect(html).toContain('Rouge, pas encore, 2 essais : modifier')
    expect(html).not.toContain('Échauffement')
  })

  it('libre seul : l’échauffement d’abord, et les mêmes blocs à noter qu’en groupe', () => {
    const l = lancementLibre('solo')
    if (l.mode !== 'libre') throw new Error('attendu : libre')
    const ecran = (etatInitial = demarrerSeanceGroupe(0)) => renderToStaticMarkup(
      <SeanceBlocs seance={l.seance} salle={SALLES[0]} seul echauffement={l.echauffement} etatInitial={etatInitial} onTerminer={rien} onQuitter={rien} />,
    )
    const debut = ecran()
    expect(debut).toContain('Mobilité dynamique')
    for (const c of SALLES[0].couleurs) expect(debut).toContain(`Noter un bloc, ${c.nom.toLowerCase()}`)
    expect(debut).not.toContain('Stop, ça fait mal') // pas pendant l'échauffement (H19)
    expect(ecran(noterBloc(demarrerSeanceGroupe(0), 'Jaune', 1, true))).toContain('Stop, ça fait mal') // il grimpe déjà
    const ensuite = ecran({ ...demarrerSeanceGroupe(0), echauffement: 'faite' })
    expect(ensuite).not.toContain('Mobilité dynamique')
    expect(ensuite).toContain('Stop, ça fait mal')
  })

  it('en bref : les parties cochées sont reprises', () => {
    const etat = ouvrirSeanceEnBref([{ titre: 'Échauffement' }], 0)
    etat.parties[0].statut = 'faite'
    const html = renderToStaticMarkup(
      <SeanceEnBref
        seance={EXEMPLE_SEANCE_PLANIFIEE} niveau="grandes_lignes" fiches={{}} exercicesPerso={[]} rappelBloc={false}
        etatInitial={etat} onTerminer={rien} onQuitter={rien}
      />,
    )
    expect(html).toContain('partie-en-bref traitee')
  })
})
