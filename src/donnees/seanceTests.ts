// La séance de tests physiques posée dans un cycle (H39) : une vraie séance du plan, qui se fait dans « Mes tests ».
import type { Cycle, DateISO, PhaseCycle, SeancePlanifiee } from './modele.ts'

/** À la place d'une séance type du catalogue : c'est à cela qu'on la reconnaît. */
export const ID_SEANCE_TESTS = 'ST-TESTS'
export const NOM_SEANCE_TESTS = 'Tests physiques'

export const estSeanceDeTests = (s: Pick<SeancePlanifiee, 'seanceTypeId'>): boolean => s.seanceTypeId === ID_SEANCE_TESTS

/**
 * La liste des tests n'est pas recopiée : elle dépend du profil et se calcule dans « Mes tests » (R-8).
 * Dure par prudence : plusieurs tests demandent un effort maximal.
 */
export function seanceDeTests({ cycle, phase, semaine, date, maintenant, id }: {
  cycle: Pick<Cycle, 'id'>; phase: Pick<PhaseCycle, 'id'>; semaine: 1 | 2 | 3 | 4; date: DateISO; maintenant: string; id: string
}): SeancePlanifiee {
  return {
    id, versionFormat: 1, creeLe: maintenant, modifieLe: maintenant,
    cycleId: cycle.id, phaseId: phase.id, semaine, date,
    qualite: 'traction_gainage',
    solo: {
      nom: NOM_SEANCE_TESTS, durete: 'dure', etapes: [],
      parties: [
        { titre: 'Échauffement', dureeMin: 20 },
        { titre: 'Effort principal', dureeMin: 70, consigne: 'Tes tests un par un, dans « Mes tests ». L’app note tes résultats.' },
      ],
    },
    groupe: null,
    seanceTypeId: ID_SEANCE_TESTS,
  }
}
