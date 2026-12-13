// Les semaines types du générateur : pour chaque accent de phase et chaque nombre de séances,
// une « case » par jour, dans l'ordre de préférence. Le générateur (G-03) pioche dedans.
// Source : docs/specs/niveaux-de-detail.md, § 2.4 (tableau des choix) ; séances de seances-types.md, C.3.
// Rien n'est calculé ici : seulement des données.

import type { AccentPhase, PhilosophieCycle } from './modele.ts'
import { poutreEffective, type JourSemaine, type Profil } from './profil.ts'

/** Une séance type possible pour un jour, avec sa variante éventuelle (« entretien », « lestee »…). */
export interface ChoixSeance {
  seanceTypeId: string
  variante?: string
}

/** Une case : la première séance disponible de la liste est prise (« a | b » dans la spec). */
type Case = ChoixSeance[]

// Petit raccourci pour garder le tableau lisible.
const ch = (seanceTypeId: string, variante?: string): ChoixSeance =>
  variante === undefined ? { seanceTypeId } : { seanceTypeId, variante }

/** Les jours conseillés selon le nombre de séances (A.3.4 à A.3.7). */
export const JOURS_CONSEILLES: Record<2 | 3 | 4 | 5, JourSemaine[]> = {
  2: ['mardi', 'samedi'],
  3: ['mardi', 'jeudi', 'samedi'],
  4: ['lundi', 'mardi', 'jeudi', 'samedi'],
  5: ['lundi', 'mardi', 'jeudi', 'vendredi', 'samedi'],
}

/** Le vendredi à 5 séances : une séance hors grimpe, jamais une séance dure. */
export const CASE_HORS_GRIMPE: Case = [ch('ST-HOR-01')]

/** Séance de repli par rôle, quand une case ne peut pas être remplie. */
export const SECOURS: Record<'N' | 'C' | 'L' | 'H', string[]> = {
  N: ['ST-TRA-01', 'ST-END-02'],
  C: ['ST-RES-01', 'ST-END-02', 'ST-END-01'],
  L: ['ST-END-01', 'ST-END-05'],
  H: ['ST-HOR-01'],
}

/** La séance d'un grimpeur de voie le dernier jour, à la place de la séance habituelle. */
export const DERNIERE_SEANCE_VOIE: ChoixSeance = ch('ST-END-03')

/** La séance dure d'une phase technique (H12), en bloc d'abord ; en voie, `semaineType` met le projet en tête. */
const CASE_TECHNIQUE_DURE: Case = [ch('ST-TEC-04'), ch('ST-TEC-03')]

/**
 * Phase technique avant un an de pratique (H12) : le dur est la traction et le gainage (ST-TRA-01) ; ni bloc limite
 * ni doigts avant un an (A.2, M-8). Une seule séance dure par semaine, le reste est léger.
 */
const TECHNIQUE_DEBUTANT: Record<2 | 3 | 4, Case[]> = {
  2: [[ch('ST-TRA-01')], [ch('ST-TEC-01')]],
  3: [[ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-END-01')]],
  4: [[ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-END-02')], [ch('ST-END-01')]],
}

// Recopié du tableau de niveaux-de-detail.md § 2.4. À 2 séances, le samedi peut porter une séance
// nerveuse (rôle N) : mardi et samedi sont espacés de 4 jours (décision du gérant, 24/11).
export const SEMAINES_TYPES: Record<AccentPhase, Record<2 | 3 | 4, Case[]>> = {
  doigts: {
    2: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-PUI-04'), ch('ST-END-02')]],
    3: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-END-02')]],
    4: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-TEC-01')], [ch('ST-PUI-02'), ch('ST-PUI-01')], [ch('ST-END-02')]],
  },
  traction_gainage: {
    2: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-PUI-04'), ch('ST-END-02')]],
    3: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-TRA-03'), ch('ST-TRA-01')], [ch('ST-END-02')]],
    4: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-TRA-03'), ch('ST-TRA-01')], [ch('ST-END-02')]],
  },
  puissance: {
    2: [[ch('ST-PUI-02', 'poutre_entretien'), ch('ST-PUI-02'), ch('ST-PUI-01')], [ch('ST-TRA-02'), ch('ST-TRA-01')]],
    3: [[ch('ST-PUI-02', 'poutre_entretien'), ch('ST-PUI-02'), ch('ST-PUI-01')], [ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-END-02')]],
    4: [
      [ch('ST-PUI-03'), ch('ST-PUI-01')],
      [ch('ST-END-01')],
      [ch('ST-PUI-02', 'poutre_entretien'), ch('ST-PUI-02'), ch('ST-TRA-02')],
      [ch('ST-RES-01')],
    ],
  },
  resistance: {
    2: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01'), ch('ST-PUI-01')], [ch('ST-RES-01')]],
    3: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01'), ch('ST-PUI-01')], [ch('ST-RES-01')], [ch('ST-RES-03'), ch('ST-RES-02')]],
    4: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01')], [ch('ST-TEC-01')], [ch('ST-RES-02')], [ch('ST-RES-01')]],
  },
  endurance: {
    2: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01'), ch('ST-PUI-01')], [ch('ST-END-02')]],
    3: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01'), ch('ST-PUI-01')], [ch('ST-END-02')], [ch('ST-END-01')]],
    4: [[ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01')], [ch('ST-END-01')], [ch('ST-TRA-01')], [ch('ST-END-02')]],
  },
  // (H12) Une phase technique garde du dur chaque semaine de charge : la séance technique sur terrain exigeant
  // (ST-TEC-04 en bloc, ST-TEC-03 en voie ; avant un an de pratique, ST-TRA-01) ouvre la semaine, et les doigts
  // restent entretenus. L'ordre bloc / voie de la première case se règle dans `semaineType`.
  technique: {
    2: [CASE_TECHNIQUE_DURE, [ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01')]],
    3: [CASE_TECHNIQUE_DURE, [ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01')], [ch('ST-TEC-01')]],
    4: [CASE_TECHNIQUE_DURE, [ch('ST-TEC-01')], [ch('ST-TRA-01')], [ch('ST-DOI-02', 'entretien'), ch('ST-DOI-01')]],
  },
}

/**
 * Semaines du « linéaire » (H15, A1b-3) : chaque phase sert une seule qualité, sans séance d'entretien des autres
 * (A.3.2 ne s'applique pas). Le filet de H16 (A1b-4) est tenu ici par les séances choisies : une séance dure et des
 * antagonistes chaque semaine ; la technique en début de séance est ajoutée par le générateur.
 */
const CASE_DURE_FILET: Case = CASE_TECHNIQUE_DURE

/** Phases technique et endurance avant un an de pratique : la traction et le gainage sont le dur (H12), le reste est léger. */
const LINEAIRE_DEBUTANT: Record<'technique' | 'endurance', Record<2 | 3 | 4, Case[]>> = {
  technique: {
    2: [[ch('ST-TRA-01')], [ch('ST-TEC-01')]],
    3: [[ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-END-02')]],
    4: [[ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-END-02')], [ch('ST-TEC-02')]],
  },
  endurance: {
    2: [[ch('ST-TRA-01')], [ch('ST-END-02')]],
    3: [[ch('ST-TRA-01')], [ch('ST-END-02')], [ch('ST-TEC-01')]],
    4: [[ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-END-02')], [ch('ST-END-01')]],
  },
}

export const SEMAINES_LINEAIRES: Record<AccentPhase, Record<2 | 3 | 4, Case[]>> = {
  doigts: {
    2: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-DOI-04'), ch('ST-DOI-03'), ch('ST-END-02')]],
    3: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-DOI-04'), ch('ST-DOI-03'), ch('ST-END-02')], [ch('ST-TEC-01')]],
    4: [[ch('ST-DOI-02'), ch('ST-DOI-01')], [ch('ST-TEC-01')], [ch('ST-DOI-04'), ch('ST-DOI-03'), ch('ST-END-02')], [ch('ST-END-02')]],
  },
  traction_gainage: {
    2: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-TRA-03'), ch('ST-TRA-01')]],
    3: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-TRA-03'), ch('ST-TRA-01')], [ch('ST-END-02')]],
    4: [[ch('ST-TRA-02'), ch('ST-TRA-01')], [ch('ST-TEC-01')], [ch('ST-TRA-03'), ch('ST-TRA-01')], [ch('ST-END-02')]],
  },
  puissance: {
    2: [[ch('ST-PUI-02'), ch('ST-PUI-01')], [ch('ST-PUI-03'), ch('ST-PUI-04'), ch('ST-PUI-01')]],
    3: [[ch('ST-PUI-02'), ch('ST-PUI-01')], [ch('ST-PUI-03'), ch('ST-PUI-04'), ch('ST-PUI-01')], [ch('ST-TEC-01')]],
    4: [[ch('ST-PUI-03'), ch('ST-PUI-01')], [ch('ST-TEC-01')], [ch('ST-PUI-02'), ch('ST-PUI-04')], [ch('ST-END-02')]],
  },
  resistance: {
    2: [[ch('ST-RES-01'), ch('ST-RES-02')], [ch('ST-RES-02'), ch('ST-RES-03'), ch('ST-END-02')]],
    3: [[ch('ST-RES-01'), ch('ST-RES-02')], [ch('ST-RES-03'), ch('ST-RES-02')], [ch('ST-END-02')]],
    4: [[ch('ST-RES-01'), ch('ST-RES-02')], [ch('ST-TEC-01')], [ch('ST-RES-02'), ch('ST-RES-03')], [ch('ST-END-02')]],
  },
  endurance: {
    2: [CASE_DURE_FILET, [ch('ST-END-02'), ch('ST-END-01')]],
    3: [CASE_DURE_FILET, [ch('ST-END-02')], [ch('ST-END-04'), ch('ST-END-01')]],
    4: [CASE_DURE_FILET, [ch('ST-END-01')], [ch('ST-END-02')], [ch('ST-END-04'), ch('ST-END-05')]],
  },
  technique: {
    2: [CASE_TECHNIQUE_DURE, [ch('ST-END-02')]],
    3: [CASE_TECHNIQUE_DURE, [ch('ST-END-02')], [ch('ST-TEC-01')]],
    4: [CASE_TECHNIQUE_DURE, [ch('ST-TEC-01')], [ch('ST-END-02')], [ch('ST-END-01')]],
  },
}

/** Ce qui change la semaine type : la poutre est-elle choisie (H11), la discipline et moins d'un an de pratique (la séance technique dure, H12). */
export interface OptionsSemaine { poutre: boolean; discipline: 'bloc' | 'voie'; debutant?: boolean; philosophie?: PhilosophieCycle }

/**
 * Sans poutre (H11) : les séances de poutre sont remplacées par du bloc dur à réglettes. ST-DOI-01 et ST-DOI-02
 * deviennent ST-DOI-06 (la variante « entretien » reste « entretien »), la poutre d'entretien de ST-PUI-02 devient
 * les réglettes d'entretien. Deux candidats qui deviennent identiques ne comptent qu'une fois.
 */
function sansPoutre(cas: Case): Case {
  const remplaces = cas.map((c): ChoixSeance => {
    if (c.seanceTypeId === 'ST-DOI-01') return ch('ST-DOI-06')
    if (c.seanceTypeId === 'ST-DOI-02') return ch('ST-DOI-06', c.variante === 'entretien' ? 'entretien' : undefined)
    if (c.seanceTypeId === 'ST-PUI-02' && c.variante === 'poutre_entretien') return ch('ST-PUI-02', 'reglettes_entretien')
    return c
  })
  return remplaces.filter((c, i) => remplaces.findIndex((x) => x.seanceTypeId === c.seanceTypeId && x.variante === c.variante) === i)
}

/** Les cases d'une semaine type pour un accent et un nombre de séances (5 : les 4 cases plus le vendredi hors grimpe). */
export function semaineType(
  accent: AccentPhase, n: 2 | 3 | 4 | 5, options: OptionsSemaine = { poutre: true, discipline: 'bloc' },
): Case[] {
  const lineaire = options.philosophie === 'lineaire'
  // Avant un an de pratique, la phase technique (et, en linéaire, la phase endurance) a la traction pour dur.
  const debutantTechnique = options.debutant === true && (accent === 'technique' || (lineaire && accent === 'endurance'))
  const preparer = (cases: Case[]): Case[] => cases.map((cas) => {
    let copie = cas.map((c) => ({ ...c }))
    // En voie, la séance technique dure est le projet après travail ; ST-TEC-04 passe derrière.
    if (options.discipline === 'voie' && cas === CASE_TECHNIQUE_DURE) {
      copie = [copie[1], copie[0]]
    }
    return options.poutre ? copie : sansPoutre(copie)
  })
  const base = (k: 2 | 3 | 4): Case[] => {
    if (lineaire) return debutantTechnique ? LINEAIRE_DEBUTANT[accent as 'technique' | 'endurance'][k] : SEMAINES_LINEAIRES[accent][k]
    return debutantTechnique ? TECHNIQUE_DEBUTANT[k] : SEMAINES_TYPES[accent][k]
  }
  if (n === 5) {
    const quatre = preparer(base(4))
    return [...quatre.slice(0, 3), ...preparer([CASE_HORS_GRIMPE]), ...quatre.slice(3)]
  }
  return preparer(base(n))
}

/**
 * Accents de départ selon l'expérience, la discipline, la poutre et la philosophie (A.2 et A.1 bis, H11, H12, H15) :
 * la technique ouvre le cycle ; `doigts` ne vient que si la poutre est choisie. Moins d'un an de pratique : technique,
 * traction et gainage, endurance. Linéaire : base, force, puis puissance (bloc) ou résistance longue (voie), sans poutre
 * la force est la traction et le gainage. `experiencePoutre` absente : pas de poutre choisie par défaut (profil non connu).
 */
export function accentsDeDepart(
  p: Pick<Profil, 'anneesPratique' | 'disciplinePrincipale'> & Partial<Pick<Profil, 'poutreChoisie' | 'experiencePoutre'>>,
  philosophie: PhilosophieCycle = 'accent_tournant',
): [AccentPhase, AccentPhase, AccentPhase] {
  if (p.anneesPratique < 1) return ['technique', 'traction_gainage', 'endurance']
  const poutre = poutreEffective({ poutreChoisie: p.poutreChoisie, experiencePoutre: p.experiencePoutre ?? 'aucune' })
  if (philosophie === 'lineaire') {
    const force: AccentPhase = poutre ? 'doigts' : 'traction_gainage'
    return ['technique', force, p.disciplinePrincipale === 'voie' ? 'resistance' : 'puissance']
  }
  if (p.disciplinePrincipale === 'voie') return poutre ? ['technique', 'doigts', 'resistance'] : ['technique', 'endurance', 'resistance']
  return poutre ? ['technique', 'doigts', 'puissance'] : ['technique', 'puissance', 'resistance']
}
