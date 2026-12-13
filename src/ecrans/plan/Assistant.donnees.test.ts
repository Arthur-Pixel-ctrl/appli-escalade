import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { lireDemandeEnAttente } from '../../assistant/demandeEnAttente.ts'
import { extraireReponse } from '../../assistant/copierColler.ts'
import { base, enregistrerProfil } from '../../donnees/base.ts'
import { lireCycles, lirePlanDuCycle } from '../../donnees/plan.ts'
import { PROFIL_VIDE, type Profil } from '../../donnees/profil.ts'
import { lireTous } from '../../donnees/stockage.ts'
import {
  annulerGarde, garderElement, lireDonneesAssistant, lireLaReponseCollee, preparerEtEnregistrer, demanderAvecCle,
} from './Assistant.donnees.ts'
import { ETAT_INITIAL, reduire } from './Assistant.outils.ts'

const AUJOURDHUI = '2026-11-23'
const MAINTENANT = '2026-11-23T08:00:00.000Z'

// Profil de référence (E-02) avec la poutre choisie, comme le contexte d’E-13.
const profilRef: Profil = {
  ...PROFIL_VIDE, prenom: 'Arthur', poidsCorpsKg: 70, niveauBloc: '7A', anneesPratique: 4, experiencePoutre: 'occasionnelle',
  poutreChoisie: true, tractionsStrictes: 12, tient15sSur25mm: true, majeur: true, grimpeEnTete: false,
  lieux: ['salle_bloc'], joursDisponibles: ['mardi', 'jeudi', 'samedi'], pointsFaibles: 'poutre, tractions',
}

const semaines = [{ type: 'charge' }, { type: 'charge' }, { type: 'charge' }, { type: 'decharge', reductionPct: 50 }]
const phase = (ordre: number, accent: string, seances: object[]) => ({ ordre, accent, objectifsPersoIds: [], semaines, semaineType: seances })
// Exemple 1 de D.9 (assistant-ia.md), tel qu’un modèle le rend dans un bloc de code json.
const EXEMPLE_1 = JSON.stringify({
  version: 1, type: 'cycle', resume: 'Cycle de 12 semaines à partir du 23 novembre.',
  brouillon: {
    debut: '2026-11-23', seancesParSemaine: 3, mode: 'accent_tournant',
    blocs: [
      phase(1, 'doigts', [{ jour: 'mardi', seanceTypeId: 'ST-DOI-02' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' }]),
      phase(2, 'puissance', [{ jour: 'mardi', seanceTypeId: 'ST-PUI-02', variante: 'poutre_entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-TRA-02' }, { jour: 'samedi', seanceTypeId: 'ST-END-02' }]),
      phase(3, 'resistance', [{ jour: 'mardi', seanceTypeId: 'ST-DOI-02', variante: 'entretien' }, { jour: 'jeudi', seanceTypeId: 'ST-RES-01' }, { jour: 'samedi', seanceTypeId: 'ST-RES-03' }]),
    ],
  },
  justification: ['Les doigts d’abord.'],
  sources: [{ type: 'synthese', sujet: 'Planification : accent tournant' }, { type: 'livre', titre: 'Escalade Training : les secrets de la planification' }],
}, null, 2)
const COLLE = `Voici ton cycle :\n\n\`\`\`json\n${EXEMPLE_1}\n\`\`\`\n\nBonne séance !`

beforeEach(async () => {
  for (const t of base.tables) await t.clear()
  await enregistrerProfil(profilRef)
})

async function demandeDeCycle() {
  const d = await lireDonneesAssistant()
  return preparerEtEnregistrer(d, undefined, 'Fais-moi un cycle de 12 semaines.', 'cycle', 'accent_tournant', AUJOURDHUI, 'demande-1', MAINTENANT)
}

describe('copier-coller de bout en bout', () => {
  it('la demande copiée contient le contexte et se retrouve après « fermeture »', async () => {
    const { demande, texteACopier } = await demandeDeCycle()
    expect(texteACopier).toContain('<contexte>')
    expect(texteACopier).not.toContain('Arthur')
    // « Fermeture » de l’app : on relit la table `appareil`.
    const relue = await lireDemandeEnAttente()
    expect(relue?.id).toBe(demande.id)
    expect(relue?.philosophie).toBe('accent_tournant')
    expect(relue?.ids.seancesTypes.has('ST-DOI-02')).toBe(true)
    // Le panneau la retrouve à l’ouverture.
    const etat = reduire(ETAT_INITIAL, { type: 'demande_retrouvee', demande: relue! })
    expect(etat.etape.nom).toBe('attente_collage')
  })

  it('l’exemple 1 recollé dans un bloc de code donne 3 éléments ; garder la phase 1 crée un cycle brouillon ; annuler le retire', async () => {
    const { demande } = await demandeDeCycle()
    const r = await lireLaReponseCollee(COLLE, (await lireDemandeEnAttente())!, await lireDonneesAssistant(), undefined, AUJOURDHUI, MAINTENANT)
    if (r.etat !== 'afficher') throw new Error(`afficher attendu, ${r.etat}`)
    const { message } = r
    expect(message.elements).toHaveLength(3)
    expect(message.niveau?.choisi).toBe('detaille')
    expect(await lireDemandeEnAttente()).toBeUndefined() // effacée une fois la réponse affichée
    expect(demande.tentative).toBe(1)

    const trace = message.trace
    const phase1 = message.elements[0]
    expect(phase1.type).toBe('phase')
    const application = await garderElement(phase1, trace, MAINTENANT, 'grandes_lignes', message.philosophie)
    const cycles = await lireCycles()
    expect(cycles).toHaveLength(1)
    expect(cycles[0].etat).toBe('brouillon')
    expect(cycles[0].niveauDetail).toBe('grandes_lignes')
    expect(cycles[0].philosophie).toBe('accent_tournant')
    expect((await lirePlanDuCycle(cycles[0].id)).seances).toHaveLength(12)

    await annulerGarde(application)
    expect(await lireCycles()).toHaveLength(0)
    expect(await lireTous('seancesPlanifiees')).toHaveLength(0)
  })

  it('une réponse illisible, puis la correction recollée : tentative 2, puis la réponse s’affiche', async () => {
    await demandeDeCycle()
    const r1 = await lireLaReponseCollee('Désolé, je ne peux pas.', (await lireDemandeEnAttente())!, await lireDonneesAssistant(), undefined, AUJOURDHUI, MAINTENANT)
    if (r1.etat !== 'correction') throw new Error(`correction attendue, ${r1.etat}`)
    expect(r1.message).toContain('Ta réponse précédente pose ces problèmes.')
    expect(r1.message).toContain('bloc de code json')
    const attente = await lireDemandeEnAttente()
    expect(attente?.tentative).toBe(2)
    expect(attente?.premiereReponse).toBe('Désolé, je ne peux pas.')

    const r2 = await lireLaReponseCollee(COLLE, attente!, await lireDonneesAssistant(), undefined, AUJOURDHUI, MAINTENANT)
    expect(r2.etat).toBe('afficher')
    expect(await lireDemandeEnAttente()).toBeUndefined()
  })

  it('deux réponses illisibles : échec, rien d’écrit', async () => {
    await demandeDeCycle()
    await lireLaReponseCollee('non', (await lireDemandeEnAttente())!, await lireDonneesAssistant(), undefined, AUJOURDHUI, MAINTENANT)
    const r = await lireLaReponseCollee('toujours non', (await lireDemandeEnAttente())!, await lireDonneesAssistant(), undefined, AUJOURDHUI, MAINTENANT)
    expect(r.etat).toBe('echec')
    expect(await lireCycles()).toHaveLength(0)
  })
})

describe('mode clé', () => {
  it('un appel, une réponse lisible : affichée, sans relance', async () => {
    const d = await lireDonneesAssistant()
    const { preparerDemande } = await import('./Assistant.donnees.ts')
    const p = preparerDemande(d, undefined, 'Fais-moi un cycle de 12 semaines.', 'cycle', 'accent_tournant', AUJOURDHUI)
    let appels = 0
    const r = await demanderAvecCle(
      { cle: 'sk-ant-test', modele: 'claude-haiku-5-5', messageCle: p.messageCle, ids: p.ids, texteDemande: 'x', philosophie: 'accent_tournant' },
      d, undefined, AUJOURDHUI, MAINTENANT, () => {}, async () => { appels++; return { texte: extraireReponse(COLLE) ?? '', raisonArret: 'end_turn' } },
    )
    expect(r.etat).toBe('afficher')
    expect(appels).toBe(1)
  })
  it('une réponse illisible : une seule relance automatique, puis échec', async () => {
    const d = await lireDonneesAssistant()
    const { preparerDemande } = await import('./Assistant.donnees.ts')
    const p = preparerDemande(d, undefined, 'x', 'libre', null, AUJOURDHUI)
    let appels = 0
    let relances = 0
    const r = await demanderAvecCle(
      { cle: 'sk-ant-test', modele: 'claude-haiku-5-5', messageCle: p.messageCle, ids: p.ids, texteDemande: 'x' },
      d, undefined, AUJOURDHUI, MAINTENANT, () => { relances++ }, async () => { appels++; return { texte: 'pas du JSON', raisonArret: 'end_turn' } },
    )
    expect(r.etat).toBe('echec')
    expect(appels).toBe(2)
    expect(relances).toBe(1)
  })
})
