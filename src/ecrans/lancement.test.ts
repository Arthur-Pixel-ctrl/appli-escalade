import { describe, expect, it } from 'vitest'
import { EXEMPLE_CYCLE, EXEMPLE_PHASES, EXEMPLE_SEANCE_PLANIFIEE } from '../donnees/exemplesV2.ts'
import { seanceTypeParId } from '../donnees/seancesTypes.ts'
import { seanceDepuisType } from '../regles/passerelles.ts'
import type { BlocGrimpe } from '../moteur/types.ts'
import { toutesLesFiches } from '../regles/index.ts'
import {
  brouillonDeSeanceEnCours, brouillonEnBref, brouillonGroupe, brouillonLibre, brouillonSolo, avecDureteReelle, lancementDepuisPlan, lancementLibre, rappelBlocPour,
} from './lancement.ts'

const fiches = toutesLesFiches([])
const prevue = EXEMPLE_SEANCE_PLANIFIEE

describe('séance lancée depuis le plan', () => {
  it('solo : le brouillon relie la séance prévue, sa qualité, sa salle et ses marqueurs', () => {
    const l = lancementDepuisPlan(prevue, 'solo', fiches)
    if (l?.mode !== 'solo') throw new Error('attendu : solo')
    const brouillon = brouillonSolo(l, prevue.solo.etapes.map(() => 'faite' as const), 62, 'salle-mroc')
    expect(brouillon).toMatchObject({
      mode: 'solo', nom: prevue.solo.nom, durete: 'dure', dureeMin: 62,
      seancePlanifieeId: prevue.id, qualite: 'doigts', salleId: 'salle-mroc',
    })
    expect(Array.isArray(brouillon.marqueurs)).toBe(true)
    expect(brouillon.etapes).toHaveLength(prevue.solo.etapes.length)
  })
  it('groupe : même lien, et les objectifs viennent de la version groupe', () => {
    const l = lancementDepuisPlan(prevue, 'groupe', fiches)
    if (l?.mode !== 'groupe') throw new Error('attendu : groupe')
    const blocs: BlocGrimpe[] = [{ couleur: 'Rouge', essais: 2, resultat: 'enchaine', objectif: 0 }]
    const brouillon = brouillonGroupe(l, blocs, 70, 'salle-mroc')
    expect(brouillon).toMatchObject({ mode: 'groupe', seancePlanifieeId: prevue.id, qualite: 'doigts' })
    expect(brouillon.objectifs.map((o) => o.libelle)).toEqual(prevue.groupe!.objectifs.map((o) => o.libelle))
    expect(brouillon.objectifs[0].fait).toBe(1)
  })
  it('une version qui n’existe pas ne se lance pas', () => {
    expect(lancementDepuisPlan({ ...prevue, groupe: null }, 'groupe', fiches)).toBeUndefined()
  })
  it('solo sans étapes ni parties : il s’ouvre en bref, au niveau simple', () => {
    const sansEtapes = { ...prevue, solo: { ...prevue.solo, etapes: [] } }
    const l = lancementDepuisPlan(sansEtapes, 'solo', fiches)
    expect(l).toMatchObject({ mode: 'en_bref', niveau: 'simple' })
  })
})

describe('séance en bref', () => {
  const parties = [{ titre: 'Séance', dureeMin: 60, principal: { source: 'bibliotheque' as const, refId: 'traction-simple-4x5' } }]
  const ecrite = { ...prevue, niveauDetail: 'simple' as const, solo: { ...prevue.solo, etapes: [], parties } }
  it('séance simple écrite à la main : en_bref simple, avec le lien et ses marqueurs', () => {
    const l = lancementDepuisPlan(ecrite, 'solo', fiches)
    if (l?.mode !== 'en_bref') throw new Error('attendu : en_bref')
    expect(l.niveau).toBe('simple')
    expect(l.lien).toMatchObject({ seancePlanifieeId: prevue.id, qualite: 'doigts' })
    expect(Array.isArray(l.lien.marqueurs)).toBe(true)
  })
  it('sans niveau choisi, des parties et pas d’étapes : grandes lignes', () => {
    const sansNiveau = { ...ecrite, niveauDetail: undefined }
    expect(lancementDepuisPlan(sansNiveau, 'solo', fiches, {})).toMatchObject({ mode: 'en_bref', niveau: 'grandes_lignes' })
  })
  it('cycle en grandes lignes : l’exemple s’ouvre en bref, sans cycle il reste guidé', () => {
    expect(lancementDepuisPlan(prevue, 'solo', fiches, { niveauDetail: 'grandes_lignes' })).toMatchObject({ mode: 'en_bref', niveau: 'grandes_lignes' })
    expect(lancementDepuisPlan(prevue, 'solo', fiches)?.mode).toBe('solo')
  })
  it('le brouillon relie la séance prévue et garde les étapes données', () => {
    const l = lancementDepuisPlan(ecrite, 'solo', fiches)
    if (l?.mode !== 'en_bref') throw new Error('attendu : en_bref')
    const etapes = [{ titre: 'Séance', statut: 'faite' as const, refId: 'traction-simple-4x5' }]
    const brouillon = brouillonEnBref(l, etapes, 45, 'salle-mroc')
    expect(brouillon).toMatchObject({
      mode: 'solo', seancePlanifieeId: prevue.id, qualite: 'doigts', salleId: 'salle-mroc', dureeMin: 45, etapes, objectifs: [], blocs: [],
    })
    expect(brouillon.marqueurs).toEqual(l.lien.marqueurs)
  })
  it('le rappel du bloc : vrai pour une version avec bloc limite, faux pour une séance libre', () => {
    const bloc = { ...ecrite, solo: { ...ecrite.solo, parties: [{ titre: 'Bloc', dureeMin: 40, principal: { source: 'bibliotheque' as const, refId: 'puissance-bloc-limite' } }] } }
    const l = lancementDepuisPlan(bloc, 'solo', fiches)
    expect(l && rappelBlocPour(l)).toBe(true)
    expect(rappelBlocPour(lancementLibre('solo'))).toBe(false)
  })
})

describe('séance libre', () => {
  it('solo : mode « libre », aucun lien avec le plan', () => {
    const l = lancementLibre('solo')
    if (l.mode !== 'libre') throw new Error('attendu : libre')
    const blocs: BlocGrimpe[] = [{ couleur: 'Bleu', essais: 1, resultat: 'flash', objectif: 0 }]
    const brouillon = brouillonLibre(l, blocs, 'faite', 40)
    expect(brouillon.blocs).toEqual(blocs)
    expect(brouillon.etapes).toEqual([{ titre: 'Échauffement', statut: 'faite' }])
    expect(avecDureteReelle(brouillon, 6).durete).toBe('legere')
    expect(avecDureteReelle(brouillon, 7).durete).toBe('dure')
    expect(avecDureteReelle({ ...brouillon, seancePlanifieeId: 's' }, 9).durete).toBe('legere') // le plan a déjà dit sa dureté
    expect(brouillon.mode).toBe('libre')
    expect(brouillon).not.toHaveProperty('seancePlanifieeId')
    expect(brouillon).not.toHaveProperty('marqueurs')
  })
  it('groupe sans objectif : on note seulement les blocs', () => {
    const l = lancementLibre('groupe')
    if (l.mode !== 'groupe') throw new Error('attendu : groupe')
    const brouillon = brouillonGroupe(l, [{ couleur: 'Bleu', essais: 1, resultat: 'flash', objectif: 0 }], 30)
    expect(brouillon).toMatchObject({ mode: 'groupe', objectifs: [] })
    expect(brouillon.blocs).toHaveLength(1)
    expect(brouillon).not.toHaveProperty('seancePlanifieeId')
  })
})

describe('mini-bloc d\'une séance en groupe', () => {
  const base = { id: 's1', cycleId: EXEMPLE_CYCLE.id, phaseId: EXEMPLE_PHASES[0].id, semaine: 1 as const, date: '2026-11-17', maintenant: '2026-11-24T08:00:00.000Z' }
  const depuisType = (id: string) => seanceDepuisType(seanceTypeParId(id)!, undefined, base)
  const groupe = (planifiee: typeof prevue) => {
    const l = lancementDepuisPlan(planifiee, 'groupe', fiches)
    if (l?.mode !== 'groupe') throw new Error('attendu : groupe')
    return l
  }

  it('ST-DOI-02 : un mini-bloc avant, avec ses deux étapes et son nom', () => {
    const l = groupe(depuisType('ST-DOI-02'))
    expect(l.miniBloc?.moment).toBe('avant')
    expect(l.miniBloc?.seance.etapes.map((e) => e.origine?.refId)).toEqual(['echauffement-doigts-poutre', 'doigts-reglette-minimale-lopez'])
    expect(l.miniBloc?.seance.nom).toMatch(/ · avant le groupe$/)
  })
  it('ST-TRA-01 : un mini-bloc après le groupe', () => {
    const l = groupe(depuisType('ST-TRA-01'))
    expect(l.miniBloc?.moment).toBe('apres')
    expect(l.miniBloc?.seance.nom).toMatch(/ · après le groupe$/)
  })
  it('sans mini-bloc, ou avec un mini-bloc vide : pas de miniBloc', () => {
    expect(groupe(prevue).miniBloc).toBeUndefined()
    const vide = { ...prevue, groupe: { ...prevue.groupe!, miniBloc: { moment: 'avant' as const, etapes: [] } } }
    expect(groupe(vide)).not.toHaveProperty('miniBloc')
  })
  it('le brouillon garde les étapes du mini-bloc dans l\'ordre, avec leur refId et les statuts donnés', () => {
    const l = groupe(depuisType('ST-DOI-02'))
    const brouillon = brouillonGroupe(l, [], 75, 'salle-mroc', ['faite', 'passee'])
    expect(brouillon.etapes).toEqual([
      { titre: l.miniBloc!.seance.etapes[0].titre, statut: 'faite', refId: 'echauffement-doigts-poutre' },
      { titre: l.miniBloc!.seance.etapes[1].titre, statut: 'passee', refId: 'doigts-reglette-minimale-lopez' },
    ])
    expect(brouillon.dureeMin).toBe(75)
  })
  it('sans statuts : les étapes restent à faire ; sans mini-bloc : aucune étape', () => {
    const l = groupe(depuisType('ST-DOI-02'))
    expect(brouillonGroupe(l, [], 60).etapes.map((e) => e.statut)).toEqual(['a_faire', 'a_faire'])
    expect(brouillonGroupe(groupe(prevue), [], 60).etapes).toEqual([])
  })
})

describe('terminer une séance gardée (H10, R-2)', () => {
  const MIN = 60_000
  const commun = { versionFormat: 1 as const, commenceeLeMs: 0, dernierGesteLeMs: 40 * MIN, douleurSignalee: false }

  it('libre seul : la durée s’arrête au dernier geste, les blocs et l’échauffement sont gardés', () => {
    const lancement = lancementLibre('solo') as Extract<ReturnType<typeof lancementLibre>, { mode: 'libre' }>
    const bloc: BlocGrimpe = { couleur: 'Rouge', essais: 3, resultat: 'non_enchaine', objectif: 0 }
    const etat = { debutMs: 0, blocs: [bloc], position: 0, echauffement: 'passee' as const }
    expect(brouillonDeSeanceEnCours({ ...commun, vue: 'seance_libre', lancement, etat })).toMatchObject({
      mode: 'libre', dureeMin: 40, blocs: [bloc], etapes: [{ titre: 'Échauffement', statut: 'passee' }],
    })
  })

  it('une séance libre commencée avant la mise à jour (écran guidé) reste une séance libre', () => {
    const lancement = {
      mode: 'solo' as const, durete: 'legere' as const,
      seance: { nom: 'Séance libre', etapes: [{ id: 'e', dureeMin: 20, forme: 'liste' as const, titre: 'Échauffement', resume: '', consigne: '', elements: [] }] },
    }
    expect(brouillonDeSeanceEnCours({ ...commun, vue: 'seance_solo', lancement, etat: { debutMs: 0, statuts: ['faite'] } }))
      .toMatchObject({ mode: 'libre', dureeMin: 40, etapes: [{ titre: 'Échauffement', statut: 'faite' }] })
  })

  it('groupe : les blocs notés sont gardés', () => {
    const lancement = lancementLibre('groupe') as Extract<ReturnType<typeof lancementLibre>, { mode: 'groupe' }>
    const bloc: BlocGrimpe = { couleur: 'Bleu', essais: 1, resultat: 'flash', objectif: 0 }
    const brouillon = brouillonDeSeanceEnCours({ ...commun, vue: 'seance_groupe', lancement, etat: { debutMs: 0, blocs: [bloc], position: 0 } })
    expect(brouillon).toMatchObject({ mode: 'groupe', dureeMin: 40, blocs: [bloc] })
  })
})
