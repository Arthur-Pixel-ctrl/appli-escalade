import { describe, expect, it } from 'vitest'
import { assemblerDemande, CONSIGNE_FORMAT_COPIER_COLLER, extraireReponse, messageDeCorrection } from './copierColler.ts'

describe('assemblerDemande', () => {
  const texte = assemblerDemande({ systeme: 'SYSTEME', contexte: { a: 1, b: ['x'] }, demande: 'Mon plan' })

  it('met en-tête, consignes, contexte, demande et consigne de format dans l’ordre', () => {
    const places = ['Demande préparée par Get me to 9a.', '<consignes>', 'SYSTEME', '</consignes>', '<contexte>', '</contexte>', '<demande>', 'Mon plan', '</demande>', CONSIGNE_FORMAT_COPIER_COLLER]
      .map((p) => texte.indexOf(p))
    expect(places.every((p) => p >= 0)).toBe(true)
    expect([...places].sort((x, y) => x - y)).toEqual(places)
    expect(texte.endsWith(CONSIGNE_FORMAT_COPIER_COLLER)).toBe(true)
  })

  it('met le contexte en JSON indenté', () => {
    expect(texte).toContain('<contexte>\n{\n  "a": 1,\n  "b": [\n    "x"\n  ]\n}\n</contexte>')
  })

  it('demande un seul bloc de code json et utilise l’apostrophe typographique', () => {
    expect(CONSIGNE_FORMAT_COPIER_COLLER).toContain('bloc de code json')
    expect(CONSIGNE_FORMAT_COPIER_COLLER).toContain('l’objet')
  })
})

describe('extraireReponse', () => {
  const objet = '{"version":1,"type":"cycle"}'

  it('lit un bloc ```json', () => {
    expect(extraireReponse('```json\n' + objet + '\n```')).toBe(objet)
  })
  it('lit un bloc ``` sans langue', () => {
    expect(extraireReponse('```\n' + objet + '\n```')).toBe(objet)
  })
  it('ignore la phrase avant et après le bloc', () => {
    expect(extraireReponse('Voici ton plan :\n```json\n' + objet + '\n```\nBonne séance !')).toBe(objet)
  })
  it('lit un objet nu, avec ou sans phrases autour', () => {
    expect(extraireReponse(objet)).toBe(objet)
    expect(extraireReponse('Voilà : ' + objet + ' et voilà.')).toBe(objet)
  })
  it('garde un objet multiligne imbriqué', () => {
    const multi = '{\n  "a": {"b": 1},\n  "c": [1, 2]\n}'
    expect(extraireReponse('Texte\n' + multi + '\nFin')).toBe(multi)
  })
  it('gère les fins de ligne Windows', () => {
    const r = extraireReponse('Voici :\r\n```json\r\n{\r\n  "a": 1\r\n}\r\n```\r\n')
    expect(r).toBe('{\n  "a": 1\n}')
    expect(JSON.parse(r as string)).toEqual({ a: 1 })
  })
  it('rend null sans accolade', () => {
    expect(extraireReponse('Je ne peux pas faire ça.')).toBeNull()
    expect(extraireReponse('')).toBeNull()
    expect(extraireReponse('```\nrien\n```')).toBeNull()
  })
  it('rend null si l’accolade fermante précède l’ouvrante', () => {
    expect(extraireReponse('} puis {')).toBeNull()
  })
  it('prend le premier de deux blocs de code', () => {
    const autre = '{"autre":true}'
    expect(extraireReponse('```json\n' + objet + '\n```\net\n```json\n' + autre + '\n```')).toBe(objet)
  })
  it('lit un bloc jamais refermé', () => {
    expect(extraireReponse('```json\n' + objet)).toBe(objet)
  })
  it('retombe sur les accolades si le premier bloc n’en contient pas', () => {
    expect(extraireReponse('```\nnote\n```\n' + objet)).toBe(objet)
  })
})

describe('messageDeCorrection', () => {
  it('met la consigne de format après le message de relance', () => {
    const m = messageDeCorrection('Ta réponse précédente pose ces problèmes.\nA-01 : x')
    expect(m.startsWith('Ta réponse précédente pose ces problèmes.\nA-01 : x')).toBe(true)
    expect(m.endsWith(CONSIGNE_FORMAT_COPIER_COLLER)).toBe(true)
  })
})
