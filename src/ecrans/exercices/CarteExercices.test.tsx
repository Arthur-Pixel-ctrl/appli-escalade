import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { entreesDepuis } from '../../donnees/bibliotheque/filtres.ts'
import { BIBLIOTHEQUE } from '../../donnees/bibliotheque/index.ts'
import { PROFIL_VIDE } from '../../donnees/profil.ts'
import { profilVersVerif } from '../../regles/passerelles.ts'
import { CarteExercices } from './CarteExercices.tsx'
import { casesDepuis, exercicesDeLaCarte } from './carte.outils.ts'
import { FicheDetail } from './FicheDetail.tsx'

const contexte = { profil: profilVersVerif({ ...PROFIL_VIDE, anneesPratique: 4 }), douleurs: [], aujourdhui: '2026-12-26' }
const entrees = exercicesDeLaCarte(entreesDepuis(BIBLIOTHEQUE, []))
const [un, deux] = entrees
const cases = casesDepuis(entrees, contexte, new Set([un.id]), new Map([[un.id, '2026-12-29']]))
const rien = () => {}
const rendre = (plus: Partial<Parameters<typeof CarteExercices>[0]> = {}) => renderToStaticMarkup(
  <CarteExercices cases={cases} visible={() => true} onExercice={rien} onFamille={rien} onColonne={rien} {...plus} />)
const uneCase = (html: string, id: string) => html.match(new RegExp(`<button[^>]*data-exercice="${id}"[^>]*>.*?</button>`))?.[0] ?? ''

describe('CarteExercices', () => {
  it('une case par exercice, un bouton par type et par durée', () => {
    const html = rendre()
    expect(html.match(/data-exercice=/g)).toHaveLength(entrees.length)
    expect(html.match(/class="carte-type"/g)).toHaveLength(6)
    expect(html.match(/<button/g)).toHaveLength(entrees.length + 6 + 4)
  })
  it('la couleur et le dessin sont aussi dits en mots', () => {
    const html = uneCase(rendre(), un.id)
    expect(html).toContain('case-faite')
    expect(html).toContain('case-prevue')
    expect(html).toContain('déjà fait, prévu mardi 29 décembre')
  })
  it('une seule case reçoit la tabulation', () => expect(rendre().match(/data-exercice="[^"]*" tabindex="0"/g)).toHaveLength(1))
  it('un filtre estompe les autres cases sans les retirer', () => {
    const html = rendre({ visible: (c) => c.entree.id === un.id })
    expect(html.match(/data-exercice=/g)).toHaveLength(entrees.length)
    expect(uneCase(html, un.id)).not.toContain('en-retrait')
    expect(uneCase(html, deux.id)).toContain('en-retrait')
  })
})

describe('la fiche ouverte depuis la carte', () => {
  const fiche = (id: string, carte?: Parameters<typeof FicheDetail>[0]['carte']) => {
    const c = casesDepuis(entrees, contexte, new Set(), new Map()).find((x) => x.entree.id === id)!
    return renderToStaticMarkup(<FicheDetail donnees={{ entree: c.entree, etat: c.etat, contexte, forme: BIBLIOTHEQUE.find((p) => p.id === id)! }} onFermer={rien} onAjouter={rien} {...(carte ? { carte } : {})} />)
  }
  it('dit la place, la situation, et propose « Ajouter à une séance »', () => {
    const html = fiche(deux.id, { situation: 'à essayer', position: { rang: 2, total: 80, precedent: rien, suivant: rien } })
    expect(html).toContain('2 sur 80')
    expect(html).toContain('À essayer')
    expect(html).toContain('Ajouter à une séance')
  })
  it('ce qui manque se lit sans rien déplier', () => {
    const manque = casesDepuis(entrees, contexte, new Set(), new Map()).find((c) => c.etat.manques.length > 0)!
    expect(fiche(manque.entree.id, { situation: 'pas encore pour toi' })).toContain('Il te manque :')
  })
  it('depuis une séance, rien ne change : « Ajouter au plan », sans ‹ ›', () => {
    const html = fiche(deux.id)
    expect(html).toContain('Ajouter au plan')
    expect(html).not.toContain('Exercice suivant')
    expect(html).toContain('class="panneau"')
  })
})
