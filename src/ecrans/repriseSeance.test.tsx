import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { SALLES } from '../donnees/salles.ts'
import { demarrerSeanceGroupe, noterBloc } from '../moteur/seanceGroupe.ts'
import { demarrerSeanceSolo } from '../moteur/seanceSolo.ts'
import { ouvrirSeanceEnBref } from '../moteur/seanceEnBref.ts'
import { SEANCE_LIBRE_GROUPE, SEANCE_LIBRE_SOLO } from './lancement.ts'
import { SeanceEnBref } from './SeanceEnBref.tsx'
import { SeanceGroupe } from './SeanceGroupe.tsx'
import { SeanceSolo } from './SeanceSolo.tsx'

const rien = () => {}

describe('les écrans de séance reprennent un état', () => {
  it('solo : l’étape 2 est en cours quand la première est faite', () => {
    const etat = { ...demarrerSeanceSolo(SEANCE_LIBRE_SOLO, 0), statuts: ['faite', 'a_faire'] as ('faite' | 'a_faire')[] }
    const html = renderToStaticMarkup(
      <SeanceSolo seance={SEANCE_LIBRE_SOLO} etatInitial={etat} repriseAnnoncee onTerminer={rien} onQuitter={rien} />,
    )
    expect(html).toContain('étape 2 sur 2')
    expect(html).toContain('Séance reprise là où tu l’avais laissée.')
  })

  it('solo sans les nouvelles props : comme avant, sans annotation', () => {
    const html = renderToStaticMarkup(<SeanceSolo seance={SEANCE_LIBRE_SOLO} onTerminer={rien} onQuitter={rien} />)
    expect(html).toContain('étape 1 sur 2')
    expect(html).not.toContain('Séance reprise')
  })

  it('solo : « Stop » touché avant la fermeture rouvre les mises en garde', () => {
    const html = renderToStaticMarkup(<SeanceSolo seance={SEANCE_LIBRE_SOLO} douleurInitiale onTerminer={rien} onQuitter={rien} />)
    expect(html).toContain('Tu as bien fait d’arrêter')
  })

  it('groupe : les blocs notés sont repris', () => {
    const etat = noterBloc(noterBloc(demarrerSeanceGroupe(0), 'Bleu', 1, true), 'Rouge', 2, false)
    const html = renderToStaticMarkup(
      <SeanceGroupe seance={SEANCE_LIBRE_GROUPE} salle={SALLES[0]} etatInitial={etat} onTerminer={rien} onQuitter={rien} />,
    )
    expect(html).toContain('2 blocs notés')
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
