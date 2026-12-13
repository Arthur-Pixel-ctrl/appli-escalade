# B. Moteur de vérification

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Le moteur reçoit un plan (fait à la main, proposé par le générateur ou par l'assistant) ou une seule séance, et rend une liste d'avertissements. Il est fait de **fonctions pures** (`src/regles/`) : aucune lecture de base de données, aucune date « maintenant » cachée (le jour et l'heure sont des paramètres). Les points d'entrée (B.4) sont dans `src/regles/index.ts`.

Principes :
- **Avertir, jamais bloquer** [PLAN], [MOD], `CLAUDE.md`. Le moteur ne modifie, ne retire et ne masque rien ; l'écran décide comment afficher.
- Le moteur vérifie toujours **le contenu le plus fin qui existe**, quel que soit le niveau de détail affiché (`docs/specs/niveaux-de-detail.md` § 3) : une séance affichée « simple » qui a des étapes est vérifiée sur ses étapes. Seul S-15 dépend du niveau affiché (le chrono réglé n'est lancé qu'en détaillé).
- À l'écran, la période de 4 semaines s'appelle « phase » (décision B9) et la semaine de décharge « allégée » : les messages le disent. Les noms internes du moteur (`mesocycleOrdre`, `mesocycles`, semaine `decharge`) restent.
- Tout ce que propose l'assistant passe par les mêmes vérifications (B.9).

Sources : mêmes codes que `regles-planification.md` (`[SYN]`, `[VER n]`, `[AUD x]`, `[PLAN]`, `[MOD]`, `[CDC]`).

---

## B.1 Entrées

Le moteur ne lit pas les documents enregistrés. Il reçoit une **vue** simple, construite par la passerelle (C-01, `src/regles/passerelles.ts`) : il se teste ainsi sans base.

```ts
type Jour = string // "2026-11-17"
type Qualite = 'doigts' | 'traction_gainage' | 'puissance' | 'resistance' | 'endurance'
  | 'technique' | 'mental' | 'antagonistes' | 'mobilite' | 'echauffement' // = Qualite de la bibliothèque
type Marqueur = 'maximale' | 'poutre_intensive' | 'bloc_limite' | 'pan_gullich' | 'arque'
  | 'bidoigts' | 'poutre' | 'trou' | 'pan'
  | 'resistance_voie'                   // résistance en voie, comptée par W-20 ; = Marqueur de la bibliothèque
type ZoneDouleur = 'doigts' | 'poignet' | 'coude' | 'epaule' | 'hanche' | 'genou' | 'cheville' | 'dos' | 'autre' // = ZoneDouleur du profil

/** Ce que le moteur sait du grimpeur. null = pas encore renseigné (compte comme « non rempli »). */
interface ProfilVerif {
  disciplinePrincipale: 'bloc' | 'voie'
  niveauBloc: string | null           // "7A"
  anneesPratique: number
  experiencePoutre: 'aucune' | 'occasionnelle' | 'reguliere'
  tractionsStrictesMax: number | null
  test15sSur25mm: boolean | null
  adulte: boolean | null
  grimpeEnTete: boolean | null
  seancesParSemaine: number
  lieux: ('salle_bloc' | 'salle_voie' | 'maison')[] // jamais vide : la passerelle met ['salle_bloc'] si le profil n'en dit rien
}

/** Une fiche de la bibliothèque OU un exercice personnel, ramenés à la même forme. */
interface FicheVerif {
  id: string
  nom: string
  origine: 'bibliotheque' | 'perso'
  qualite: Qualite
  dureeMin: number
  marqueurs: Marqueur[] | null        // null = exercice perso dont l'utilisateur n'a pas dit s'il est intense
  prerequis: Prerequis                 // = Prerequis de la bibliothèque ; {} pour un exercice perso sans condition
  contexte?: Contexte                  // = Contexte de la bibliothèque
  contreIndications: ZoneDouleur[]
  maxParSemaine?: number
  exclureDeLaGeneration?: string
  reposEntreEffortsS?: number          // calculé par l'adaptateur (B.2)
  solliciteDoigts: boolean             // table B.2
  estTest?: boolean                    // fiche de test repère (aucune aujourd'hui)
}

interface EtapeVerif {
  ficheId: string
  reglages?: { series?: number; reposS?: number; dureeMin?: number }
  moduleObjectifId?: string            // présent si l'étape est le module d'un objectif spécifique
}

interface ObjectifGroupeVerif {
  libelle: string
  accents: Qualite[]                   // qualités avec lesquelles l'objectif est cohérent
  marqueurs: Marqueur[]
  ficheReference?: string              // fiche solo de référence ; S-04 y lit les contre-indications.
                                       // Absente = objectif sans fiche (OG-11) : ni marqueur ni contre-indication
  blocs?: number
  essaisMaxParBloc?: number
  reposConseilleS?: number
}

interface VersionVerif {
  durete: 'dure' | 'legere'
  effortPrevu?: number                 // 1 à 10 ; absent = valeur par défaut (B.2)
  etapes: EtapeVerif[]                 // solo : tout le déroulé ; groupe : le mini-bloc (peut être vide)
  objectifs?: ObjectifGroupeVerif[]    // groupe seulement
  dureeMin?: number                    // groupe : durée annoncée ; solo : présente seulement sans étapes réelles (somme des parties)
  niveau?: 'simple' | 'grandes_lignes' | 'detaille' // niveau affiché ; absent = détaillé
  etapesDetaillees?: boolean           // faux = étapes résumées (une par exercice principal) ; absent = vrai
  principauxHorsEtapes?: string[]      // solo avec étapes réelles : fiches des principaux des parties écrites, absentes des étapes ;
                                       // exercices de la séance sans place dans l'ordre (niveaux-de-detail.md § 3.4) ; absent = aucun
}

interface SeanceVerif {
  id: string
  nom: string
  date: Jour
  qualite: Qualite                     // qualité dominante
  solo: VersionVerif
  groupe?: VersionVerif
  realisee?: {                         // présent si la séance a eu lieu
    version: 'solo' | 'groupe'
    finLe: string                      // horodatage ISO de fin ; séance renseignée après coup : l'heure où elle est renseignée (H5)
    dureeMin: number
    effortPercu: number
    marqueurs: Marqueur[]
    peau?: 1 | 2 | 3
  }
  horsPlan?: true                      // séance réalisée sans séance planifiée dans ce plan (faite hors plan, ou sa séance
                                       // planifiée a été supprimée) : son `id` est celui de la séance réalisée.
                                       // Posé par `realiseeVersVerif` ; absent = séance du plan. Calculé, jamais stocké
}

interface SemaineVerif {
  lundi: Jour
  type: 'charge' | 'decharge' | 'affutage' | 'transition'
  reductionPct?: number
  mesocycleOrdre: number               // la phase : 1, 2, 3
  numero: number                       // 1 à 4 dans la phase
}

interface ObjectifPersoVerif {
  id: string
  nom: string
  marqueurs: Marqueur[]
  prerequis: Prerequis
  contreIndications: ZoneDouleur[]
  remplacementNom?: string
}

interface PlanVerif {
  origine: 'utilisateur' | 'assistant'
  debut: Jour
  nbSemaines: number
  seancesParSemaine: number
  mode: 'accent_tournant' | 'objectif_date'
  philosophie?: 'lineaire' | 'accent_tournant' // PHI-03 (H15) ; absent = accent tournant ; lu par W-13, W-14 (source) et W-21
  objectif?: { date: Jour; semainesAffutage: number; reductionVolumePct: number }
  mesocycles: { ordre: number; accent: Qualite | null; objectifsPersoIds: string[] }[] // accent null = pas encore choisi
  semaines: SemaineVerif[]             // dans l'ordre
  seances: SeanceVerif[]
  cycleSuivantDebut?: Jour
}

interface DouleurVerif {
  date: Jour
  zone: ZoneDouleur
  niveau: 'alerte' | 'reduction'
  signes: string[]
  resolueLe?: Jour
}

interface FormeVerif {
  date: Jour
  sommeil: number; fatigue: number; courbatures: number; douleur: number; peau: number // 1 à 5
  heuresSommeil?: number
}

interface ResultatTestVerif { testNom: string; date: Jour; valeur: number; sensProgres: 'hausse' | 'baisse' }

interface ContexteVerif {
  aujourdhui: Jour
  maintenant: string                   // horodatage ISO
  profil: ProfilVerif
  fiches: Record<string, FicheVerif>   // bibliothèque + exercices perso
  objectifsPerso: Record<string, ObjectifPersoVerif>
  douleurs: DouleurVerif[]
  formes: FormeVerif[]
  resultatsTests: ResultatTestVerif[]
  regles: Regles
}

interface Regles {
  heuresEntreSeancesMax: number        // 48       [SYN], [MOD]
  poutreIntensiveParSemaine: number    // 2        [SYN]
  blocLimiteParSemaine: number         // 2        [SYN]
  poutreParSemaine: number             // 3        [AUD I-8]
  joursDoigtsMaxParSemaine: number     // 4        [VER 9]
  reposEffortMaxS: number              // 180      [SYN] (3 à 5 min)
  dechargeActive: boolean              // true     [SYN]
  dechargeReductionPct: number         // 50       [SYN], [MOD] (40 à 60)
  seuilSommeilH: number                // 7        [SYN]
  hausseChargeMaxPct: number           // 10       [SYN] (repère FFME, non validé)
  dureeBlocNerveuxMaxMin: number       // 60       [SYN] (gabarit : 30 à 60 min)
  toleranceDechargePts: number         // 10       [CDC]
  seuilDechargeOublieePct: number      // 90       [CDC]
  joursSansPoutreAvantObjectif: number // 3        [CDC]
}
```

Ce que la passerelle met dans la vue :
- **Séances du plan.** Une séance prévue puis faite est une seule `SeanceVerif`, avec `realisee`. Une séance réalisée sans séance planifiée dans le plan y entre avec `horsPlan`. Une séance supprimée n'y est pas ; une séance sautée non plus, sauf si elle a été faite.
- **Version solo sans étapes** : une étape résumée par partie qui a un exercice principal (`etapesDetaillees: false`, `dureeMin` = somme des parties).
- **Version solo avec étapes et parties écrites** : les principaux des parties absents des étapes vont dans `principauxHorsEtapes` (`niveaux-de-detail.md` § 3.4).
- **Objectif de groupe** : `marqueurs` et `ficheReference` viennent de sa fiche solo de référence.
- **Douleurs** : une seule source, `ContexteVerif.douleurs`, les douleurs déclarées et datées non supprimées (décision G2) ; le profil n'en porte aucune. Les zones d'un ancien profil sont reprises une fois en douleurs `reduction` sans signe, datées comme le dit `docs/architecture-v2.md` § 4.4 : une douleur reprise de 14 jours ou plus donne J-05 dès la mise à jour ; plus récente, elle donne S-06 jusqu'à 14 jours, puis J-05. Les deux règles se suivent sans trou.
- **Accent de phase** : une qualité physique, `'technique'` (décision B13) ou `null` tant qu'il n'est pas choisi. W-14, P-03, P-04 et P-07 ignorent un accent `null`.
- **Règles** : `REGLES_PAR_DEFAUT` (`reglesParDefaut.ts`), chaque valeur remplacée par le réglage de l'utilisateur s'il existe et a le même type.
- `resultatsTests` reste vide jusqu'au catalogue des tests repères (C-08, prévu en phase 6).

## B.2 Fonctions de base

Toutes les dates se calculent en UTC, pour ne pas être faussées par le changement d'heure.

| Nom | Définition | Source |
|---|---|---|
| `QUALITES_PHYSIQUES` | `['doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance']` | [SYN] |
| `MARQUEURS_NERVEUX` | `['maximale', 'poutre_intensive', 'bloc_limite', 'pan_gullich']` | [CDC] |
| `MARQUEURS_QUOTA` | `['maximale', 'poutre_intensive', 'bloc_limite', 'pan_gullich', 'poutre']` | [CDC] |
| `MARQUEURS_RISQUE_DOULEUR` | `['maximale', 'arque', 'pan_gullich', 'trou', 'pan']` | [SYN] (pendant une douleur : pas d'arqué, de pan, de trous ni d'effort maximal) |
| `RESISTANCE_VOIE_PAR_SEMAINE` | `{ bloc: 1, voie: 2 }`, lu avec `profil.disciplinePrincipale` (W-20). Constante de `reglesParDefaut.ts`, pas un champ de `Regles` : la valeur dépend du profil, personne ne la règle à l'écran, et c'est une décision, comme `EFFORT_PREVU_PAR_DEFAUT`. `resistance_voie` n'entre pas dans `MARQUEURS_QUOTA` : cela changerait W-05, S-21 et P-11 | Décision F2 d'Arthur, point 13 ; audit B21, I-8 (Lattice [VER 4] : 2 au plus) |
| `NOMS_MARQUEURS` | Libellé d'un marqueur dans un message (`reglesParDefaut.ts`) : `maximale` « effort maximal » ; `poutre_intensive` « poutre intensive » ; `bloc_limite` « bloc limite » ; `pan_gullich` « pan sans pieds » ; `poutre` « poutre » ; `arque` « arqué » ; `bidoigts` « bidoigts » ; `trou` « trous » ; `pan` « pan pieds posés » ; `resistance_voie` « résistance en voie ». Un message n'affiche jamais l'identifiant brut d'un marqueur (S-21, P-11) | [CDC] : mots déjà employés par W-02, W-03, S-06, S-19 et les questions de l'exercice personnel (O-08) |
| `NOMS_QUALITES` | Libellé d'une qualité dans un message (S-23, W-13, W-14, P-03) : `doigts` « force des doigts » ; `traction_gainage` « traction et gainage » ; `puissance` « puissance » ; `resistance` « résistance » ; `endurance` « endurance » ; `technique` « technique » ; `mental` « mental » ; `antagonistes` « antagonistes » ; `mobilite` « mobilité » ; `echauffement` « échauffement » | — |
| `NOMS_ZONES` | Libellé d'une zone dans un message (S-04, P-12, J-05) : le nom de la zone, avec accent (« épaule »), et `autre` « autre zone » | — |
| `marqueursDe(f)` | `f.marqueurs ?? []` | — |
| `estNerveuse(f)` | `marqueursDe(f) ∩ MARQUEURS_NERVEUX ≠ ∅` | [CDC] |
| `dureeEtape(e, f)` | `e.reglages?.dureeMin ?? f.dureeMin` | — |
| `estCongestionnante(e, f)` | `f.qualite === 'resistance' OU (f.qualite === 'endurance' ET dureeEtape(e, f) ≥ 20)` | [SYN] (« résistance congestionnante », « gros volume ») ; 20 min : [CDC] |
| `marqueursVersion(v)` | union des `marqueursDe(f)` des étapes connues, des `v.principauxHorsEtapes` connus et des `o.marqueurs` des objectifs. Rien de plus : une version `sansContenuConnu` n'a aucun marqueur, même dure (séance dure ordinaire) | [CDC] ; décision F7 d'Arthur ; principaux : `niveaux-de-detail.md` § 3.4 |
| `marqueursSeance(s)` | `s.realisee ? s.realisee.marqueurs : marqueursVersion(s.solo) ∪ (s.groupe ? marqueursVersion(s.groupe) : ∅)` : une séance prévue porte les marqueurs de ses deux versions, par prudence | [CDC] |
| `estMaximale(s)` | `'maximale' ∈ marqueursSeance(s)` | [SYN] |
| `estPoutreIntensive(s)` | `'poutre_intensive' ∈ marqueursSeance(s)` | [SYN] |
| `estDure(s)` | `s.solo.durete === 'dure' OU s.groupe?.durete === 'dure' OU estMaximale(s)` | [CDC] |
| `dureeVersion(v)` | `v.dureeMin ?? Σ dureeEtape(e, f)` sur les étapes connues | — |
| `sansContenuConnu(v)` | version **solo** dont aucune étape n'a de fiche connue (`etapes` vide ou toutes inconnues). Ne lit pas `principauxHorsEtapes`, comme `dureeVersion` et `chargePrevue` : étapes seulement | — |
| `effortPrevu(v)` | `v.effortPrevu ?? EFFORT_PREVU_PAR_DEFAUT[v.durete]`, soit 7 pour une version dure, 4 pour une légère | [CDC] : valeurs par défaut prudentes, décision B17 d'Arthur |
| `chargePrevue(s)` | `s.realisee ? s.realisee.effortPercu × s.realisee.dureeMin : max(effortPrevu(solo) × dureeVersion(solo), effortPrevu(groupe) × dureeVersion(groupe))` | [SYN], [MOD] (`chargeSeance = effort perçu × minutes`) |
| `chargeSemaine(lundi)` | `Σ chargePrevue(s)` des séances du lundi au dimanche | [MOD] |
| `lundiDe(jour)` | lundi de la semaine (un lundi reste lui-même) | — |
| `joursEntre(a, b)` | nombre de jours calendaires de `a` à `b` (b − a) | — |
| `solliciteDoigts(f)` | faux pour les identifiants de la liste ci-dessous et pour toute fiche de qualité `antagonistes` ou `mobilite` ; vrai sinon. Exercice perso : vrai si `contexte.terrain` vaut `bloc`, `voie`, `pan` ou `poutre`, faux sinon | [VER 9] (Hörst : jours de grimpe et de poutre) ; liste : [CDC] |
| `seanceSolliciteDoigts(s)` | une étape connue de la version solo, ou un principal hors étapes connu, qui a `solliciteDoigts` ; ou une version groupe avec au moins un objectif ; ou `sansContenuConnu(s.solo)` ET `s.qualite ∉ {mobilite, antagonistes}` (prudence : sans exercice connu, on suppose les doigts sollicités) | [CDC] |
| `reposEntreEffortsS(f)` (adaptateur) | forme `essais` : `reposS` ; chrono `repetition_unique` : `reposSeriesS` ; chrono `intermittent` : `reposRepetitionsS` si `repetitions > 1`, sinon `reposSeriesS` ; chrono `depart_minute` : `creneauS − effortS` ; `echelle` et `liste` : non défini | — |
| `zonesDouloureuses(ctx, jour)` | zones des `ctx.douleurs` (alerte ou réduction) ouvertes au `jour` (`resolueLe` absent ou postérieur) et déclarées avant ou le `jour` | [MOD] |
| `itemsRouges(forme)` | nombre de valeurs ≤ 2 parmi sommeil, fatigue, courbatures, douleur, peau | [MOD] |
| `nbDuresMax(n)` | `min(n, 3)` : 2 séances → 2, 3 → 3, 4 et plus → 3 | [SYN] (Lattice : chaque séance dure suit un jour de repos ; semaine à 4 séances : 3 dures) ; plafond de 3 au-delà : [CDC] |
| `capPoutreAnciennete(a)` | `a < 1 → 0 ; 1 ≤ a < 4 → 1 ; 4 ≤ a < 7 → 2 ; a ≥ 7 → 3` | [SYN] (Bechtel : 1 séance courte entre 1 et 4 ans, jusqu'à 2 entre 4 et 6, 1 à 3 au-delà de 7 ; coachs Lattice : poutre après un an). Lecture 6 à 7 ans → 2 : [CDC]. Affiché en information seulement (décision B18) |

**Fiches de la bibliothèque qui ne sollicitent pas les doigts** (en plus des qualités `antagonistes` et `mobilite`) : `traction-simple-4x5`, `traction-negatives`, `traction-lestee-force-lattice`, `traction-lestee-5x5-horst`, `traction-blocages-90-120`, `traction-prises-decalees`, `puissance-tractions-explosives`, `puissance-tractions-rapides-nelson`, `mental-rituel-entre-essais`, `mental-bilan-a-vue`, `technique-lecture-a-vue`, `echauffement-dynamique-vagy`.

**Séance dure sans exercice connu : ce que fait chaque règle** (décision F7). Version solo `sansContenuConnu` et `durete === 'dure'` (par exemple une séance simple écrite à la main sans exercice principal). Elle compte comme une **séance dure ordinaire**, pas comme un effort maximal :

| Règle | Pour cette séance |
|---|---|
| `marqueursVersion`, `estMaximale`, `estPoutreIntensive` | aucun marqueur ; ni maximale, ni poutre intensive |
| `estDure` | vrai (dureté déclarée) |
| **W-01** 48 h | muette : W-01 ne vise que les séances maximales et de poutre intensive, pas toute séance dure (A3-1, A.3.8) |
| **W-06** jours de doigts | un jour de doigts, sauf qualité `mobilite` ou `antagonistes` (`seanceSolliciteDoigts`) |
| **W-08** séances dures, **W-09** et **W-10** charge | comptée, comme toute séance dure (effort prévu 7 × somme des parties) |
| **W-12** efforts max en semaine allégée | pas comptée parmi les séances maximales |
| **W-13** entretien | elle entretient sa qualité dominante `s.qualite` |
| **S-05**, **J-01**, **J-03**, **J-07** | s'appliquent, comme à toute séance dure (`estDure`) |
| **J-02** sommeil, **J-04** récupération | muettes : ni séance maximale du jour, ni dernière séance maximale réalisée (sa séance réalisée n'a pas de marqueur) |
| **S-21** solo et groupe | peut signaler une différence si la version groupe porte un marqueur à quota : c'est voulu, la version solo n'en déclare aucun |
| **S-26** | information (B.5) : propose de choisir l'exercice principal |
| **P-15** | la séance est comptée parmi celles sans étapes |

## B.3 Sortie

```ts
interface Avertissement {
  code: string                         // "W-01"
  niveau: 'information' | 'fort'
  message: string                      // déjà rempli, prêt à afficher
  portee: 'plan' | 'semaine' | 'seance' | 'etape' | 'jour'
  seanceId?: string
  version?: 'solo' | 'groupe'
  etapeIndex?: number
  lundi?: Jour
  mesocycleOrdre?: number
  sujet?: string                       // ce que vise l'alerte quand une vérification en émet plusieurs pour la même cible (tableau ci-dessous)
  seanceLieeId?: string                // W-01 seulement : la séance d'avant (`a`), quand c'est une séance du plan ;
                                       // absent si elle a été réalisée hors plan (`a.horsPlan`). Ni dans la cible, ni dans `cleAvertissement`
  nonRenseignes?: PrerequisNonRenseigne[] // S-03 seulement : prérequis demandés que le profil laisse à null,
                                       // dans l'ordre ci-dessous ; absent si aucun. Ni dans la cible, ni dans `cleAvertissement`
  source: string                       // texte court affichable, la colonne Source en clair : « Synthèse (López) », « Choix de l’app »
}

/** Noms des champs de ProfilVerif qu'un prérequis de fiche peut demander et qui peuvent valoir null. */
type PrerequisNonRenseigne = 'tractionsStrictesMax' | 'test15sSur25mm' | 'niveauBloc' | 'adulte'
```

- **Tri** : `fort` avant `information`, puis par date (celle de la séance visée, sinon `lundi`, sinon une date de repère : début du plan, lundi vérifié, date de la séance ou jour vérifié selon le point d'entrée), puis par code.
- **Pas de doublon** : un même `code` pour la même cible (`seanceId`, `version`, `etapeIndex`, `lundi`, `mesocycleOrdre`, `sujet`) n'apparaît qu'une fois ; un champ absent compte comme vide, et la première alerte est gardée. Le `sujet` fait partie de la cible : sans lui, deux objectifs oubliés la même semaine donneraient deux W-18 de même cible, et le dédoublonnage en supprimerait un. Seules ces vérifications le remplissent :

| Code | Plusieurs alertes pour la même cible | `sujet` |
|---|---|---|
| S-22 | une par objectif de groupe sans plafond, même version | rang de l'objectif dans `objectifs`, en texte (`'0'`, `'1'`, `'2'`) : l'objectif de groupe n'a pas d'identifiant |
| W-05 | une par fiche au-delà de son plafond, même semaine | `f.id` |
| W-18 | une par objectif spécifique de la phase, même semaine | identifiant de l'objectif (`o.id`) |
| P-11 | une par paire d'objectifs, même phase | `idA + '+' + idB`, dans l'ordre de `objectifsPersoIds` |
| P-12 | une par objectif, même phase | identifiant de l'objectif |
| S-01 à S-04, S-06 à S-09, S-18, S-19, S-27 | une par principal hors étapes, même séance (portée `seance`, version `solo`, sans `etapeIndex`) | identifiant de la fiche (`ficheId`) |
| S-04, S-06 | une par objectif de groupe concerné, même séance (portée `seance`, version `groupe`, sans `etapeIndex`) | rang de l'objectif dans `objectifs`, en texte, comme S-22. Pas l'identifiant de la fiche : deux objectifs tirés de la même fiche donnent deux alertes, chacune avec son libellé |

  Les autres vérifications émettent au plus une alerte par cible, déjà distinguée par ses champs : par étape, avec `etapeIndex` (S-01 à S-04, S-06 à S-13, S-15, S-18, S-19, S-24, S-25, W-11 ; sauf sur un principal hors étapes et sauf S-04 et S-06 sur un objectif de groupe, lignes ci-dessus) ; par version ou par séance (S-05, S-14, S-16, S-17, S-20, S-21, S-23, S-26, W-01, W-17, W-19, P-08) ; par semaine (W-02 à W-04, W-06 à W-10, W-12 à W-16, W-20, W-21) ; par phase ou suite de semaines (P-02 à P-04, P-06, P-09, P-10) ; une fois par plan ou par jour (P-01, P-05, P-07, P-13 à P-15, J-01 à J-07 ; J-05 cite la plus ancienne douleur). Une vérification future qui émet plusieurs alertes pour la même cible remplit `sujet`.
- **Clé « Je garde ce choix »** (`cleAvertissement`, passerelle) : `code|seanceId|version|etapeIndex|lundi|mesocycleOrdre` (champ absent = vide), puis `|{sujet}` **seulement s'il est présent** : les clés sans `sujet` ne changent pas, et garder le W-18 d'un objectif ne replie pas celui d'un autre.
- **`seanceLieeId` et `nonRenseignes`** donnent à l'écran une donnée qu'il ne doit jamais retrouver en lisant le message (un lien par le nom se trompe avec deux séances homonymes, et une reformulation le casserait sans bruit). Ils ne font partie ni de la cible ni de `cleAvertissement`, et ne changent pas le message.
  - `seanceLieeId` : **seule W-01** le remplit (B.6). Les autres vérifications qui parlent d'une seconde séance ne nomment pas une séance du plan à repérer : W-19 parle de « toute autre séance » du jour, J-04 et J-07 de la dernière séance réalisée, W-02 à W-05 (« déplace la dernière ») sont de portée semaine, S-12 cite deux étapes d'une même séance. Une vérification future qui nomme une autre séance du plan le remplit.
  - `nonRenseignes` : **seule S-03** le remplit (B.5), pour que l'écran écrive une seule fois « Ton profil ne dit pas encore : … » (`parcours-et-ecrans.md` § 4). P-12 ne le remplit pas : elle sort une fois par objectif et par phase, et son message dit déjà la raison.
- Les étapes dont la fiche est inconnue ne déclenchent que S-01 ; les autres vérifications les ignorent.
- Deux niveaux : **information** (« à savoir, c'est peut-être voulu ») et **fort** (« risque pour ton corps ou plan incohérent : change-le, sauf raison précise »). Aucun des deux n'empêche d'enregistrer.
- **Forme d'affichage** (`formeAffichage`, passerelle) : S-04, S-05, S-06 et J-05 sont des **signaux d'arrêt** (`'arret'`), jamais repliés ; les autres alertes fortes sont des avertissements, les autres des informations.

## B.4 Points d'entrée

```ts
verifierSeance(s: SeanceVerif, ctx: ContexteVerif, origine: 'utilisateur' | 'assistant' = 'utilisateur'): Avertissement[]
  // S-01 à S-27 sur chaque version présente
verifierSemaine(lundi: Jour, plan: PlanVerif, ctx: ContexteVerif): Avertissement[]
  // W-01 (calculé sur toute la frise, gardé pour les séances de la semaine) et W-02 à W-21
verifierPlan(plan: PlanVerif, ctx: ContexteVerif): Avertissement[]
  // toutes les séances (origine du plan), W-01 une fois sur toute la frise, toutes les semaines, P-01 à P-15
verifierJour(seanceDuJour: SeanceVerif, ctx: ContexteVerif, realisees: SeanceVerif[]): Avertissement[]
  // J-01 à J-07, plus S-04, S-05 et S-06 sur la séance du jour
verifierJourSansSeance(ctx: ContexteVerif): Avertissement[]
  // un jour sans séance à faire : verifierJour sur une séance neutre (légère, sans étapes,
  // qualité technique) et sans séance réalisée ; seules J-05 et J-06 peuvent sortir
```

Chaque point d'entrée dédoublonne et trie (B.3). `verifierJour` contient S-06 parce que c'est un signal d'arrêt qui ne vit que par les douleurs déclarées en réduction : la séance du jour est l'endroit où le dire avant d'agir. `verifierJourSansSeance` existe parce que J-05 et J-06 ne regardent pas la séance : une douleur qui dure depuis 14 jours doit être signalée aussi un jour de repos, puisqu'un signal d'arrêt reste toujours visible. `realisees` : toutes les séances réalisées non supprimées, chacune par `realiseeVersVerif` ; J-04 et J-07 ne lisent que `realisee` et `date`.

---

## B.5 Vérifications d'une séance (S)

Chaque vérification s'applique à **chaque version** présente (`solo`, puis `groupe`), sauf mention contraire. Dans la version groupe, les « étapes » sont celles du mini-bloc. `f` désigne `ctx.fiches[e.ficheId]`. `{nom}` est `f.nom`, `{seance}` le nom de la séance.

**Selon le contenu.** Quand `etapesDetaillees === false` (étapes résumées d'une séance sans étapes), S-10 à S-14, S-16, S-24 et S-25 ne s'appliquent pas : l'ordre réel n'est pas connu (P-15 le dit, et l'écran de séance rappelle ces règles). **S-15** ne s'applique que si `niveau` est absent ou vaut `'detaille'`. Les autres vérifications s'appliquent à toutes les étapes, réelles ou résumées.

**Principaux hors étapes** (`v.principauxHorsEtapes`, solo seulement ; `niveaux-de-detail.md` § 3.4). S-01 à S-04, S-06 à S-09, S-18 et S-19 s'appliquent à chacun comme à une étape, mêmes conditions et mêmes messages (sauf S-01, qui a son message propre), avec une alerte de portée `seance`, version `solo`, sans `etapeIndex`, `sujet` = identifiant de la fiche (B.3). S-17 et S-21 le voient par `marqueursVersion`. Les contrôles d'ordre (S-10 à S-14, S-16, S-24, S-25) et S-15 ne lisent que `v.etapes` : un principal hors étapes n'a pas de place dans le déroulé. S-27 le signale.

**Objectifs de groupe et douleurs.** Dans la version groupe, **S-04 et S-06** s'appliquent aussi à chaque objectif `o` de `v.objectifs`, après les étapes du mini-bloc, dans l'ordre des objectifs :
- **S-04** : `o.ficheReference` désigne une fiche connue `g` et `g.contreIndications ∩ zonesDouloureuses(ctx, s.date) ≠ ∅` ;
- **S-06** : même condition de douleur que pour une étape et `o.marqueurs ∩ MARQUEURS_RISQUE_DOULEUR ≠ ∅` ;
- cible : portée `seance`, version `groupe`, sans `etapeIndex`, `sujet` = rang de l'objectif en texte (B.3) ; niveau **fort** ; même source que pour une étape ; messages propres (lignes S-04 et S-06) ;
- un objectif sans fiche de référence, ou dont la fiche est inconnue, ne donne rien (ni S-04, ni S-06, ni S-01) : ses marqueurs sont vides et ses zones inconnues. S-01 reste propre aux étapes et aux exercices principaux ;
- les autres vérifications de fiche (S-02, S-03, S-07 à S-09, S-18, S-19) ne lisent pas les objectifs. Pourquoi : S-04 et S-06 sont les deux contrôles de douleur par exercice, des signaux d'arrêt, qui ne dépendent ni du niveau ni du lieu ; un objectif de groupe se règle sur le niveau du jour de chacun (« à ta limite »), et la banque écarte déjà les séances types dont un objectif ne convient pas.

| Code | Condition | Niveau | Message | Source |
|---|---|---|---|---|
| **S-01** Fiche inconnue | `ctx.fiches[e.ficheId]` absent. **Exercice principal d'une partie** : la fiche inconnue vient d'un principal hors étapes (portée `seance`, `sujet`) ou d'une étape résumée (version `etapesDetaillees === false`, portée `etape`) ; même condition, même cible, message propre | fort | Étape : Cet exercice n’existe pas dans ta bibliothèque ({ficheId}). Remplace-le ou supprime l’étape. — Exercice principal d'une partie : Cet exercice n’existe pas dans ta bibliothèque ({ficheId}). Choisis un autre exercice principal pour la partie qui le cite. | [CDC] (intégrité ; protège contre une invention de l'assistant). Message propre : il n'y a pas d'étape à supprimer, on change l'exercice principal de la partie |
| **S-02** Fiche encore à vérifier | `f.exclureDeLaGeneration` défini (`{raison}`). Niveau **fort** si `origine === 'assistant'`, **information** sinon | voir condition | Assistant : L’assistant a proposé « {nom} », qui n’est pas encore prête : {raison}. Remplace-la. — Utilisateur : « {nom} » a un réglage encore à vérifier : {raison}. Garde-la seulement si tu sais la régler. | [AUD I-2, I-9, I-10] |
| **S-03** Prérequis non remplis | Un des tests ci-dessous est vrai (une seule alerte par fiche, qui liste tous les manques dans cet ordre) : `anneesPratiqueMin` : `profil.anneesPratique < v` ; `experiencePoutreMin` : `rang(profil.experiencePoutre) < rang(v)` avec aucune 0, occasionnelle 1, reguliere 2 ; `tractionsStrictesMin` : `profil.tractionsStrictesMax === null OU < v` ; `test15sSur25mm` : `profil.test15sSur25mm !== true` ; `niveauBlocMin` : `profil.niveauBloc === null OU index(COTATIONS_BLOC, niveauBloc) < index(COTATIONS_BLOC, v)` (on compare des positions, jamais des textes) ; `adulte` : `profil.adulte !== true`. L'alerte porte `nonRenseignes` (B.3) : les prérequis demandés par la fiche dont la valeur du profil est `null`, dans cet ordre : `tractionsStrictesMax` (si `tractionsStrictesMin`), `test15sSur25mm` (si demandé), `niveauBloc` (si `niveauBlocMin`), `adulte` (si demandé). Une valeur `false` ou trop basse est renseignée. Absent si la liste est vide. Fonctions exportées `manquesPrerequis(prerequis, profil)` (sert aussi à P-12 et à l'assistant) et `prerequisNonRenseignes(prerequis, profil)` | fort | « {nom} » demande : {manques}. Choisis une fiche plus accessible, ou complète ton profil si c’est déjà le cas. — Manques, séparés par « ; » : « {v} ans de pratique (tu en as {x}) » ; « une expérience de poutre {occasionnelle \| régulière} » ; « {v} tractions strictes (tu en fais {x}) » ou « {v} tractions strictes (non renseigné) » ; « tenir 15 s sur une réglette de 25 mm » ; « un niveau {v} en bloc » ; « 18 ans ou plus » | [AUD B-1, B-3], [SYN] (López, Hörst, BMC, Lattice) |
| **S-04** Douleur déclarée | `f.contreIndications ∩ zonesDouloureuses(ctx, s.date) ≠ ∅`. Aussi pour un objectif de groupe, par sa fiche de référence (paragraphe « Objectifs de groupe et douleurs ») | fort | Tu as signalé une douleur ({zone}). « {nom} » la sollicite : remplace-la par un exercice qui ne fait pas mal, ou retire-la. — Objectif de groupe : Tu as signalé une douleur ({zone}). L’objectif de groupe « {libelle} » la sollicite : remplace-le par un objectif qui ne fait pas mal, ou retire-le. — `{zone}` : les zones touchées, noms de `NOMS_ZONES`, séparées par « , » | [MOD], [SYN] (réduction ciblée). Message propre à l'objectif : il se remplace par un autre objectif, et c'est son libellé que le grimpeur voit en groupe |
| **S-05** Signe d'alerte non résolu | `∃ d ∈ ctx.douleurs : d.niveau === 'alerte' ET d ouverte au s.date ET d.date ≤ s.date ET estDure(s)`. Une alerte par séance (portée séance, sans version) | fort | Tu as signalé un signe d’alerte ({signes}). Pas de séance dure avant d’avoir consulté un médecin ou un kiné qui connaît l’escalade. — `{signes}` : les signes de ces douleurs, sans doublon, séparés par « , » | [SYN] (arrêt immédiat et consultation) |
| **S-06** Effort à risque pendant une douleur | `∃ d : d.niveau === 'reduction' ET d ouverte au s.date ET 0 ≤ joursEntre(d.date, s.date) ≤ 14 ET marqueursDe(f) ∩ MARQUEURS_RISQUE_DOULEUR ≠ ∅`, quelle que soit la zone. Aussi pour un objectif de groupe, par `o.marqueurs` | fort | Tu as une douleur en cours. Pendant 1 à 2 semaines, retire « {nom} » : pas d’arqué, de pan, de trous ni d’effort maximal. Garde de la grimpe facile qui ne fait pas mal. — Objectif de groupe : Tu as une douleur en cours. Pendant 1 à 2 semaines, retire l’objectif de groupe « {libelle} » : pas d’arqué, de pan, de trous ni d’effort maximal. Garde de la grimpe facile qui ne fait pas mal. | [SYN] |
| **S-07** Grimpe en tête exigée | `f.contexte?.grimpeEnTete === true ET profil.grimpeEnTete !== true` | fort | « {nom} » demande de savoir grimper et tomber en tête, avec un assureur formé à l’assurage dynamique. Fais-toi d’abord former. | [SYN], [AUD I-13] |
| **S-08** Partenaire nécessaire | `f.contexte?.partenaire === true` et S-07 non émis pour cette étape | information | « {nom} » se fait avec un partenaire (assureur ou observateur). Prévois-le. | [AUD I-13] |
| **S-09** Fiche en voie pour un bloqueur | `f.contexte?.terrain === 'voie' ET profil.disciplinePrincipale === 'bloc'` | information | « {nom} » se fait en voie. Vérifie que ta salle en a. | [AUD I-13] |
| **S-10** Pas d'échauffement | Solo seulement : `i` = index de la première étape `estNerveuse` ; aucune étape d'index `< i` n'a `qualite === 'echauffement'`. Alerte sur l'étape `i`. En groupe, l'échauffement se fait en commun avant le mini-bloc et les objectifs : l'écran de séance le rappelle toujours, le moteur ne le vérifie pas | fort | Ajoute un échauffement avant « {nom} » : 20 à 30 min de grimpe de plus en plus dure. | [VER 6], [SYN] |
| **S-11** Pas d'échauffement des doigts | Étape `i` avec `'poutre_intensive'` ; aucune étape d'index `< i` n'a `ficheId === 'echauffement-doigts-poutre'` | information | Avant « {nom} », fais 3 à 8 suspensions progressives (fiche Échauffement des doigts) : la dernière te donne la charge du jour. | [SYN] (López) |
| **S-12** Effort maximal après un travail congestionnant | `∃ i < j : estCongestionnante(etapes[i]) ET estNerveuse(fiche j)`. Une alerte par étape `j`, qui cite la première étape congestionnante `i` | fort | « {nom j} » vient après « {nom i} » : les efforts maximaux se font frais. Place-le avant, ou dans une autre séance. | [SYN] (« à séparer : force maximale et résistance congestionnante ; poutre maximale après un gros volume ») |
| **S-13** Pan ou bloc sans pieds trop tard | Étape `j` avec `'pan_gullich'` ou `ficheId === 'puissance-bloc-sans-pieds'` ; `∃ i < j` avec `estNerveuse(fiche i)` | fort | « {nom} » se fait en début de séance, jamais fatigué : place-le juste après l’échauffement. | [SYN] (BMC ; Anderson), fiches `puissance-pan-gullich-initiation` et `puissance-bloc-sans-pieds` |
| **S-14** Deux protocoles de suspensions max | Nombre d'étapes dont la fiche porte `'maximale'` et `'poutre_intensive'` `≥ 2` | information | Deux protocoles de suspensions maximales dans la même séance : garde-en un, ou réduis le volume de chacun de 25 à 30 %. | [SYN] (López : −25 à 30 % ; Hörst : pas le 7-53 avec le 10 s lesté) |
| **S-15** Repos trop court entre efforts max | Niveau affiché détaillé (ou absent). Étape avec `'maximale'` ; `repos = e.reglages?.reposS ?? f.reposEntreEffortsS` ; si `repos` défini ET `repos < regles.reposEffortMaxS` ET NON (`f.origine === 'bibliotheque'` ET `repos ≥ f.reposEntreEffortsS`) | fort | {repos} s de repos entre deux efforts maximaux dans « {nom} » : prends au moins 3 min. | [SYN] (3 à 5 min), [MOD]. Exception pour les protocoles conçus ainsi (7-53 : 53 s) : [AUD I-11] |
| **S-16** Bloc nerveux trop long | `Σ dureeEtape` des étapes `estNerveuse` `> regles.dureeBlocNerveuxMaxMin` | information | {total} min d’efforts maximaux dans cette séance : le repère est de 30 à 60 min. Raccourcis, ou répartis sur deux séances. | [SYN] (gabarit de séance) |
| **S-17** Séance légère qui contient un effort maximal | `v.durete === 'legere' ET marqueursVersion(v) ∩ MARQUEURS_NERVEUX ≠ ∅` | information | Cette séance est notée légère mais contient un effort maximal. Passe-la en dure : la récupération sera comptée de toute façon. | [CDC] |
| **S-18** Bidoigts sous forte charge | `'bidoigts' ∈ marqueursDe(f) ET ('maximale' ∈ marqueursDe(f) OU 'poutre_intensive' ∈ marqueursDe(f))` | fort | Les bidoigts se travaillent à faible charge seulement. Retire le lest ou l’intensité maximale de « {nom} ». | [SYN] (lombricaux) |
| **S-19** Exercice perso non qualifié | `f.origine === 'perso' ET f.marqueurs === null` | information | Pour « {nom} », dis si c’est un effort maximal, sur poutre ou en bloc limite : sinon les règles de récupération ne le comptent pas. | [CDC] |
| **S-20** Nombre d'objectifs de groupe | Groupe seulement : `objectifs.length < 1 OU > 3` | information | Une séance en groupe tient en 1 à 3 objectifs. Tu en as {n}. | [MOD], [PLAN] |
| **S-21** Solo et groupe d'intensité différente | Séance avec groupe : `(marqueursVersion(solo) ∩ MARQUEURS_QUOTA) ≠ (marqueursVersion(groupe) ∩ MARQUEURS_QUOTA)` OU `solo.durete ≠ groupe.durete`. Une alerte par séance, portée séance, sans version | information | Les versions solo et groupe de « {seance} » n’ont pas la même intensité ({différence}). Aligne-les pour que la semaine reste équilibrée quel que soit ton choix. — `{différence}` : pour chaque marqueur de `MARQUEURS_QUOTA`, **dans l'ordre de cette liste**, présent d'un seul côté : « {nom} en solo seulement » ou « {nom} en groupe seulement », avec `{nom}` = `NOMS_MARQUEURS` ; puis, si les duretés diffèrent, « solo {dure \| légère}, groupe {dure \| légère} » ; morceaux séparés par « ; ». Exemples : « (bloc limite en solo seulement) » ; « (effort maximal en groupe seulement ; solo légère, groupe dure) » ; « (solo légère, groupe dure) » | [CDC] (A6-1, A6-2) |
| **S-22** Objectif à la limite sans plafond | Objectif `o` avec `o.marqueurs ∩ {maximale, bloc_limite} ≠ ∅` ET (`o.blocs` absent OU `o.essaisMaxParBloc` absent) | information | Fixe un nombre de blocs et d’essais pour « {libelle} » : un objectif à la limite sans plafond pousse à trop en faire. | [CDC] (A6-4) |
| **S-23** Version groupe hors qualité | Groupe seulement, une fois par séance : `s.qualite ∈ QUALITES_PHYSIQUES` ET aucun objectif n'a `s.qualite` dans `accents` ET aucune étape du mini-bloc n'a `f.qualite === s.qualite`. (Un objectif complémentaire d'une autre qualité est normal, comme une étape complémentaire en solo) | information | La version groupe de « {seance} » ne travaille pas sa qualité dominante ({qualite}). Ajoute un objectif qui la travaille. — `{qualite}` : `NOMS_QUALITES` | [MOD] (`ObjectifGroupe.accents`), [CDC] (A6-1) |
| **S-24** Module hors format | Étape avec `moduleObjectifId` ET (`dureeEtape < 10 OU > 15`) | information | Le module « {nom} » dure {d} min : un objectif spécifique tient en 10 à 15 min. | [PLAN], [MOD] |
| **S-25** Module intense un jour léger | Étape avec `moduleObjectifId` ET `estNerveuse(f)` ET `v.durete === 'legere'` | information | Le module « {nom} » est un effort intense : place-le en début de séance dure, juste après l’échauffement. | [SYN] (intense à frais), [CDC] (A7-5) |
| **S-26** Séance dure sans exercice connu | Solo seulement : `sansContenuConnu(v)` ET `v.durete === 'dure'` | information | « {seance} » est notée dure, sans exercice de la bibliothèque : l’app la compte comme une séance dure ordinaire. Si tu y fais de la poutre ou du bloc à ta limite, choisis son exercice principal : la règle des 48 h et les quotas en tiendront compte. | [CDC] ; décision F7 d'Arthur |
| **S-27** Exercice des grandes lignes absent des étapes | Solo seulement : pour chaque `id` de `v.principauxHorsEtapes` dont la fiche est connue (une fiche inconnue ne donne que S-01). Portée `seance`, version `solo`, `sujet` = `id` | information | « {nom} » est dans les grandes lignes de « {seance} », pas dans ses étapes. L’app vérifie ses prérequis, tes douleurs et la récupération, mais pas sa place dans la séance. Mets-les d’accord : ajoute cet exercice aux étapes, ou recalcule les grandes lignes. | [CDC] (`niveaux-de-detail.md` § 3.4) |

## B.6 Vérifications d'une semaine (W)

« Les séances de la semaine » = celles dont `lundiDe(date) === lundi`, prévues et réalisées. Les comptes se font en **séances**, pas en étapes, sauf mention contraire. Cibles : W-01 porte sur une séance ; W-02 à W-08 et W-20 portent sur la semaine (`lundi`, sans `mesocycleOrdre`) ; W-09, W-10, W-12 à W-16 et W-18 sur la semaine avec `lundi` et `mesocycleOrdre` ; W-11 sur une étape (avec `lundi` et `mesocycleOrdre`) ; W-17 et W-19 sur une séance (avec `lundi`).

| Code | Condition | Niveau | Message | Source |
|---|---|---|---|---|
| **W-01** Moins de 48 h entre deux séances exigeantes | Sur **toute la frise** (un dimanche et le lundi suivant sont dans deux semaines). Pour chaque type, séances maximales (`estMaximale`) puis de poutre intensive (`estPoutreIntensive`) : on range les séances de ce type par date (à date égale, par heure de fin, une séance prévue d'abord) et on compare chacune, `b`, à la précédente du même type, `a` ; une séance d'un autre type entre les deux n'interrompt pas la comparaison. Si `a` et `b` sont toutes deux réalisées : trop court si `heures(début de b − a.realisee.finLe) < regles.heuresEntreSeancesMax`, avec début de b = `b.realisee.finLe − b.realisee.dureeMin`. Sinon : trop court si `joursEntre(a.date, b.date) < regles.heuresEntreSeancesMax / 24` (2 jours). Une alerte, portée séance `b`, avec `seanceLieeId = a.id`, **sauf** si `a.horsPlan` (aucune vue du plan ne montre cette séance). Une séance des deux types ne reçoit qu'une alerte : celle du premier type qui la trouve trop proche, avec son `a` | fort | « {b} » ({jour b}) arrive moins de 48 h après « {a} » ({jour a}) : deux séances {maximales \| de poutre intensive}. Décale-la d’un jour ou fais sa version légère. — `{jour}` : le nom du jour et son numéro, « mardi 24 » | [SYN] (48 h ; jamais deux jours de suite ; López : 48 h sur une même prise), [MOD] |
| **W-02** Quota poutre intensive | `nb séances avec estPoutreIntensive > regles.poutreIntensiveParSemaine` | fort | {n} séances de poutre intensive cette semaine : {max} au plus. Allège ou déplace la dernière. | [SYN], [PLAN] |
| **W-03** Quota bloc limite | `nb séances avec 'bloc_limite' ∈ marqueursSeance > regles.blocLimiteParSemaine` | fort | {n} séances de bloc limite cette semaine : {max} au plus. Remplace la dernière par du volume ou des intervalles plus faciles. | [SYN], [PLAN] |
| **W-04** Poutre, tous types | `nb séances avec 'poutre' ∈ marqueursSeance > regles.poutreParSemaine` | fort | {n} séances avec poutre cette semaine : {max} au plus, tous exercices confondus. — `{max}` = `regles.poutreParSemaine` (3) | [AUD I-8] |
| **W-05** Plafond d'une fiche | Pour chaque fiche `f` avec `maxParSemaine` : `nb séances contenant f > f.maxParSemaine`. « Contenant » : dans une étape ou parmi les principaux hors étapes ; d'une séance réalisée, seule la version faite compte ; d'une séance prévue, ses deux versions. Niveau **fort** si `marqueursDe(f) ∩ MARQUEURS_QUOTA ≠ ∅`, **information** sinon | voir condition | « {nom} » est prévue {n} fois cette semaine ; sa fiche conseille {max} fois au plus. | Fiches de la bibliothèque |
| **W-06** Trop de jours de doigts | `nb de dates distinctes portant au moins une séance avec seanceSolliciteDoigts > regles.joursDoigtsMaxParSemaine` | fort | Tu sollicites tes doigts {n} jours cette semaine : {max} au plus, et au moins {7 − max} jours de repos des doigts. Remplace une séance par de la mobilité ou du gainage au sol. — Par défaut : « 4 au plus, et au moins 3 jours de repos des doigts » | [VER 9] (Hörst) |
| **W-07** Plus de séances que choisi | `nb séances > plan.seancesParSemaine` | information | {n} séances prévues pour {m} choisies : ton plan est plus chargé que prévu. Retire-en une ou change ton nombre de séances. | [CDC] |
| **W-08** Trop de séances dures | `nb séances avec estDure > nbDuresMax(plan.seancesParSemaine)` | fort | {n} séances dures cette semaine : avec {m} séances par semaine, garde-en {max} au plus et rends les autres légères. | [SYN] (semaines types), [CDC] (A.3.8) |
| **W-09** Charge en forte hausse | Semaine `k` de type `charge` ; `k'` = dernière semaine de type `charge` avant `k` dans le plan (les autres types sont sautés) ; `chargeSemaine(k') > 0` et `chargeSemaine(k) > chargeSemaine(k') × (1 + regles.hausseChargeMaxPct / 100)`. `{p}` arrondi à l'unité | information | La charge prévue monte de {p} % par rapport à ta dernière semaine de charge. Le repère prudent est {max} % au plus. | [SYN] (FFME, repère non validé) |
| **W-10** Semaine allégée oubliée ou trop chargée | Semaine de type `decharge`, `regles.dechargeActive` ; `moy` = moyenne de `chargeSemaine` des semaines `charge` de la même phase (rien s'il n'y en a pas ou si `moy` vaut 0) ; `r = semaine.reductionPct ?? regles.dechargeReductionPct` ; `cible = moy × (1 − r/100)`. **Fort** si `charge ≥ moy × regles.seuilDechargeOublieePct / 100`. Sinon **information** si `charge > cible + moy × regles.toleranceDechargePts / 100`. `{cible}` arrondie à la dizaine, `{r}` à l'unité | voir condition | Fort : Ta semaine allégée est presque aussi chargée qu’une semaine normale. Divise les séries par deux et vise environ {cible} unités. — Information : Ta semaine allégée reste un peu chargée : vise environ {cible} unités ({r} % de moins que tes semaines de charge). | [SYN] (Lattice : 40 à 60 %), [MOD] ; seuils 90 % et 10 points : [CDC] |
| **W-11** Exercice nouveau en semaine allégée ou d'affûtage | Semaine `decharge` (ou `affutage`) ; étape de la version solo dont la fiche est absente de toutes les étapes (solo et mini-bloc) des semaines `charge` de la même phase (pour l'affûtage : de la phase qui le contient et de la précédente). Rien s'il n'y a aucune semaine de charge à comparer | information | « {nom} » n’apparaît pas dans tes semaines de charge : en semaine {allégée \| d’affûtage}, garde des exercices connus. | [SYN] (Lattice : aucun exercice nouveau) |
| **W-12** Plus d'efforts max en semaine allégée qu'en charge | Semaine `decharge` ; `n` = nb séances avec `estMaximale` cette semaine ; `m` = même nombre dans la dernière semaine `charge` de la même phase avant elle ; `n > m` | information | Ta semaine allégée compte plus de séances maximales ({n}) que ta dernière semaine de charge ({m}) : garde-en {m} au plus. | [SYN] (Lattice : quelques efforts intenses conservés), [CDC] (A4-4) |
| **W-13** Qualité non entretenue | Semaine `charge` ; liste des `q ∈ QUALITES_PHYSIQUES` telles qu'aucune étape de version solo (ni du mini-bloc groupe) n'a `f.qualite === q`, et qu'aucun objectif de groupe n'a `q` dans `accents`. Une séance dont la version solo est `sansContenuConnu` entretient sa qualité dominante `s.qualite`. Exception : pour `profil.disciplinePrincipale === 'bloc'`, `resistance` est aussi entretenue par une étape `endurance-1-on-1-off`. Une alerte si la liste n'est pas vide. **En linéaire** (`plan.philosophie === 'lineaire'`, PHI-03) : la liste est limitée à l'accent de la phase (rien si l'accent est la technique ou n'est pas choisi) | information | Cette semaine ne contient rien pour : {liste}. Ajoute une étape courte pour {l’ \| les }entretenir (10 à 20 min suffisent). — `{liste}` : noms de `NOMS_QUALITES` séparés par « , » ; « l’ » pour une seule qualité | [PLAN], [SYN] (toutes les qualités entretenues ; bloqueur : « un bloc d'endurance ciblé, Boulder Triples ou 1 on / 1 off ») |
| **W-14** Accent de la phase absent ou minoritaire | Semaine `charge`, accent `a` de la phase choisi ; `n(q)` = nombre de séances de la semaine dont `s.qualite === q`. Si `n(a) = 0` → message 1 ; sinon s'il existe `q ∈ QUALITES_PHYSIQUES, q ≠ a, n(q) > n(a)` → message 2, avec la `q` la plus fréquente (la première de la liste en cas d'égalité). Compter en séances et non en minutes : une poutre maximale dure 7 min, un bloc limite 40 | information | 1 : Cette phase met en avant {a}, mais aucune séance de la semaine n’a cette qualité. — 2 : Plus de séances {q} que de séances {a}, l’accent de cette phase. C’est voulu ? — Noms de `NOMS_QUALITES` | [PLAN] (accent tournant), [CDC] |
| **W-15** Poutre et ancienneté | Toute semaine : `cap = capPoutreAnciennete(profil.anneesPratique)` ; `nb séances avec 'poutre' > cap` | information | cap = 0 : Moins d’un an de pratique : la grimpe suffit, la poutre viendra après un an sans blessure. — Sinon : Avec {a} ans de pratique, Bechtel conseille {cap} séance{s} de poutre par semaine au plus. Tu en prévois {n}. | [SYN] (Bechtel ; coachs Lattice) ; information seulement (décision B18) |
| **W-16** Antagonistes insuffisants | Semaine `charge` ; nb d'étapes de version solo de qualité `antagonistes` `< 2` | information | {Aucune séance \| Une seule séance} d’antagonistes cette semaine : 2 courtes séances après la grimpe protègent épaules et coudes. | [VER 5] |
| **W-17** Antagonistes un jour sans grimpe | Séance dont la version solo contient une étape `antagonistes` et aucune étape qui a `solliciteDoigts` | information | Fais les antagonistes après une séance de grimpe, pas un jour de repos. | [VER 5] |
| **W-18** Module d'objectif spécifique oublié ou trop fréquent | Semaine `charge` ; pour chaque objectif connu `o` de la phase : `n` = nb d'étapes de version solo avec `moduleObjectifId === o.id` ; `n = 0` ou `n > 2` | information | Le module « {nom} » est prévu {n} fois cette semaine : 1 à 2 fois par semaine. — `{nom}` : nom de l'objectif | [PLAN], [MOD] |
| **W-19** Suspensions légères trop proches d'une autre séance | Version solo contenant une étape `doigts-abrahangs`, et : une autre étape de grimpe ou de poutre dans la même séance (une fiche qui a `solliciteDoigts`, hors échauffement), ou une autre séance du plan le même jour | information | Laisse au moins 6 h entre les suspensions légères pieds au sol et toute autre séance. | [SYN] (Gilmore et al.), fiche `doigts-abrahangs` |
| **W-20** Résistance en voie au-delà du plafond | `max = RESISTANCE_VOIE_PAR_SEMAINE[profil.disciplinePrincipale]` ; `n` = nb séances de la semaine avec `'resistance_voie' ∈ marqueursSeance(s)` ; `n > max`. Une alerte par semaine, portée semaine, avec `lundi` et sans `mesocycleOrdre` | fort | Profil bloc : {n} séances de résistance en voie cette semaine : 1 au plus avec un profil « bloc ». Garde-en une et fais le reste en bloc, ou change ton profil si ton objectif devient la voie. — Profil voie : {n} séances de résistance en voie cette semaine : 2 au plus. Remplace la dernière par de l’endurance ou de la technique. | Décision F2 d'Arthur, point 13 ; audit B21, I-8 (Lattice [VER 4] : 2 séances par semaine au plus ; Barrows : 1,5 à 2) |
| **W-21** Pas de séance dure en linéaire | `plan.philosophie === 'lineaire'` ; semaine `charge` avec au moins une séance, aucune n'a `estDure` (version solo ou groupe `dure`, ou séance maximale). Une alerte par semaine, portée semaine, avec `lundi` et `mesocycleOrdre`. Muette en accent tournant (qui entretient déjà toutes les qualités) | information | Cette semaine n’a pas de séance dure : garde un bloc limite pour ne pas perdre ton niveau. | Décision H16 (filet minimal du linéaire), `regles-planification.md` A1b-4 |

**W-20 : précisions**
- **Ce qui compte.** Les séances qui portent le marqueur `resistance_voie` (aujourd'hui `resistance-capacity-power`, `resistance-voies-repetees`, `resistance-circuits-30-mouvements`). Une séance compte une fois, même avec deux fiches de résistance en voie. La résistance en bloc ou sur poutre n'est pas comptée : la décision vise la voie, et W-13 et W-14 demandent de la résistance chaque semaine.
- **Séance prévue.** `marqueursSeance` porte les marqueurs de ses deux versions, par prudence (comme W-03 et W-04) : une séance dont seule la version groupe contient de la résistance en voie compte.
- **Séance réalisée.** Seuls `realisee.marqueurs` comptent : la version faite. Une séance réalisée hors plan compte aussi ; une séance sautée n'est pas dans le plan. Une séance prévue puis faite est une seule `SeanceVerif` : rien n'est compté deux fois.
- **Semaine à cheval sur deux phases.** On compte par semaine du calendrier, comme W-02 à W-08, quels que soient la phase, le type de semaine et l'accent : l'alerte sort une seule fois. Une phase d'accent `resistance` ne relève pas le plafond.
- **Profil.** Seul `disciplinePrincipale` compte, au moment de la vérification, pour toutes les semaines du plan (le profil n'a pas d'historique). Les lieux ne changent pas le plafond : ils décident seulement si la fiche est proposée (G-01), et S-09 signale déjà une fiche en voie à un bloqueur.
- **Assureur.** « Toujours avec un assureur » est déjà couvert : les trois fiches ont `contexte.partenaire` (S-08). W-20 ne le répète pas.
- **Avec W-05.** La même fiche deux fois dans la semaine donne aussi W-05, en information (`resistance_voie` n'est pas dans `MARQUEURS_QUOTA`) : c'est voulu, l'une parle de la fiche, l'autre du total.
- **Pourquoi fort.** C'est un quota « au plus », comme W-02 à W-04, posé par Arthur ; le test du générateur « aucun avertissement fort » (G-03) le fait donc aussi respecter.

## B.7 Vérifications du plan (P)

Portée `plan`. Cibles : P-02 et P-06 portent `mesocycleOrdre` et `lundi` (première semaine de la suite, ou semaine visée) ; P-03 la seconde des deux phases ; P-04 la première phase de la suite ; P-07 la dernière phase dont l'accent est choisi ; P-09 à P-12 leur phase ; P-08 la séance (`seanceId`).

| Code | Condition | Niveau | Message | Source |
|---|---|---|---|---|
| **P-01** Format inhabituel | Mode `accent_tournant` et (`nbSemaines ≠ 12` OU `mesocycles.length ≠ 3` OU une phase n'a pas 4 semaines) | information | Ton cycle s’écarte du format 12 semaines en 3 phases de 4. C’est possible, mais les repères de l’app sont faits pour ce format. | [PLAN] |
| **P-02** Semaine allégée oubliée | `regles.dechargeActive` ; une suite de semaines consécutives de type `charge` de longueur `> 3` (toute semaine d'un autre type coupe la suite). `{a}` et `{b}` : rangs des semaines dans le plan, à partir de 1 | fort | {n} semaines de charge d’affilée (semaines {a} à {b}) : place une semaine allégée après la troisième. | [SYN] (3 de charge, 1 de décharge), [PLAN] |
| **P-03** Deux phases de force ou de puissance de suite | Deux phases consécutives avec le même accent `∈ {doigts, traction_gainage, puissance}`. `{k}` : la seconde | information | Deux phases de suite sur {accent} : pour la force et la puissance, la BMC conseille 3 à 5 semaines. Change l’accent de la phase {k}. — `{accent}` : `NOMS_QUALITES` | [SYN] (BMC) |
| **P-04** Résistance trop longue | Suite de phases consécutives d'accent `resistance` totalisant `> 8` semaines (une alerte par suite) | information | Plus de 8 semaines d’accent résistance : le travail lactique se limite à 3 à 8 semaines. | [SYN] (consensus minimal) |
| **P-05** Objectif daté sans affûtage | Mode `objectif_date` ; aucune semaine de type `affutage` dont le lundi est 0 à 21 jours avant `objectif.date` | information | Ton objectif du {date} n’a pas de semaines d’affûtage. Prévois-en 2, avec 40 à 60 % de volume en moins. — `{date}` : « 14 février 2027 », « 1er mars 2027 » | [SYN] (Bosquet) |
| **P-06** Réduction hors plage | Semaine `decharge` ou `affutage` avec `reductionPct` défini hors `[40, 60]` | information | Réduction de {r} % en semaine {allégée \| d’affûtage} : le repère est de 40 à 60 %. | [SYN] |
| **P-07** Ordre des accents en objectif daté | Mode `objectif_date`, sur les phases dont l'accent est choisi : une phase `resistance` précède une phase `puissance`, OU l'accent de la dernière n'est ni `puissance` ni `resistance` | information | Pour un objectif daté, finis par la puissance puis la résistance (en voie), juste avant l’affûtage. | [SYN] (Lattice ; Bechtel) |
| **P-08** Poutre intensive juste avant l'objectif | Mode `objectif_date` ; séance avec `estPoutreIntensive` et `0 ≤ joursEntre(s.date, objectif.date) ≤ regles.joursSansPoutreAvantObjectif`. Une alerte par séance | information | Pas de poutre intensive dans les {j} jours avant ton objectif : tes doigts doivent arriver frais. — `{j}` = `regles.joursSansPoutreAvantObjectif` (3) | [SYN] (Lattice), 3 jours : [CDC] |
| **P-09** Pas de test en fin de phase | Active seulement si au moins une fiche a `estTest`. Phase dont la dernière semaine ne contient aucune étape (version solo) avec `estTest`. **Prévu, phase 6** : aucune fiche n'est un test avant le catalogue des tests repères (C-08) | information | La phase {k} n’a pas de test en fin de semaine allégée. Ajoute au moins tes tractions strictes et un bloc repère pour voir tes progrès. | [SYN] |
| **P-10** Trop d'objectifs spécifiques | Phase avec `objectifsPersoIds.length > 2` | information | {n} objectifs spécifiques sur cette phase : 2 au plus, pour qu’ils restent courts. | [PLAN], [MOD] |
| **P-11** Deux objectifs dans le même quota | Deux objectifs connus de la même phase partagent un marqueur de `MARQUEURS_QUOTA` | information | « {a} » et « {b} » comptent dans le même quota ({marqueur}). Garde-en un pour cette phase. — `{marqueur}` = `NOMS_MARQUEURS[m]` du premier marqueur de `MARQUEURS_QUOTA` qu'ils partagent : « (poutre) », « (poutre intensive) », jamais « (poutre_intensive) » | [MOD] |
| **P-12** Objectif spécifique inadapté | Pour chaque objectif connu d'une phase : prérequis non remplis (`manquesPrerequis`, comme S-03) ou contre-indication dans `zonesDouloureuses(ctx, ctx.aujourdhui)` | fort | L’objectif « {nom} » ne te convient pas aujourd’hui : {raison}. {Essaie plutôt « {remplacementNom} ».} — `{raison}` : les manques de S-03, puis « douleur déclarée ({zones}) », séparés par « ; » ; la dernière phrase seulement si `remplacementNom` existe | [MOD] (`objectifsProposables`) |
| **P-13** Plan et profil en désaccord | `plan.seancesParSemaine ≠ profil.seancesParSemaine` | information | Ton plan compte {p} séances par semaine, ton profil {q}. Mets-les d’accord. | [CDC] |
| **P-14** Pas de transition avant le cycle suivant | `cycleSuivantDebut` défini, `joursEntre(fin du plan, cycleSuivantDebut) < 7` (fin du plan = dimanche de la dernière semaine) et la dernière semaine n'est pas de type `transition` | information | Le cycle suivant commence tout de suite : une semaine de transition, en grimpe libre, aide à récupérer. | [SYN] |
| **P-15** Séances sans étapes | Au moins une séance du plan dont la version solo a `etapesDetaillees === false` ou est `sansContenuConnu` ; une seule alerte, `{n}` = nombre de ces séances | information | {n} séances n’ont pas d’étapes détaillées : l’app vérifie la récupération, les quotas et tes douleurs, mais pas l’ordre des exercices ni les repos. L’app te rappellera ces règles pendant la séance. — Au singulier : « 1 séance n’a pas d’étapes détaillées : … » | [CDC] |

## B.8 Vérifications du jour (J)

Appliquées à la séance du jour encore à faire (statut `aujourdhui`), au carrefour Aujourd'hui, et à toute séance lancée depuis le Plan, à toutes les largeurs : l'écran montre alors le résultat dans « Avant de commencer » (`organisation-par-usage.md` § 7.7). La séance lancée est vérifiée **comme si elle était faite aujourd'hui** : sa date devient le jour local et `maintenant` l'heure du toucher, quelle que soit sa date prévue. Un jour sans séance à faire (repos, séance du jour déjà faite ou sautée, pas de plan), l'écran appelle `verifierJourSansSeance` (B.4) : seules J-05 et J-06 peuvent sortir. `verifierJour` y ajoute S-04, S-05 et S-06 sur la séance du jour (B.4).

Les alertes J ont la portée `jour` et le `seanceId` de la séance vérifiée.

| Code | Condition | Niveau | Message | Source |
|---|---|---|---|---|
| **J-01** Deux voyants rouges | Forme du jour présente ; `itemsRouges(forme) ≥ 2` ; `estDure(s)` | information | Deux voyants sont au rouge ce matin. Fais plutôt la version légère, ou une séance technique. | [SYN], [MOD] |
| **J-02** Manque de sommeil | Les formes d'aujourd'hui, d'hier et d'avant-hier existent toutes avec `heuresSommeil` ; leur moyenne `< regles.seuilSommeilH` ; `estMaximale(s)` | information | Moins de {seuil} h de sommeil en moyenne sur 3 nuits : transforme la séance maximale en séance technique ou de volume. | [SYN] (Walsh et al.) |
| **J-03** Douleur signalée ce matin | Forme du jour avec `douleur ≤ 2` ; `estDure(s)`. Lit la note « Douleur » de la forme du jour, un ressenti du matin sans zone : ce n'est pas une douleur déclarée, et la forme du jour n'en crée pas | information | Tu signales une douleur ce matin. Allège la séance, et arrête si elle dépasse 2 sur 10 pendant l’effort. | [SYN] |
| **J-04** Récupération pas finie | `m` = dernière séance réalisée (par heure de fin) avec `estMaximale` ; `0 ≤ heures(ctx.maintenant − m.realisee.finLe) < regles.heuresEntreSeancesMax` ; `estMaximale(s)`. `{h}` : heures écoulées, arrondies à l'heure inférieure ; `{reste}` : heures restantes, arrondies à l'heure supérieure | fort | Ta dernière séance maximale date de {h} h. Attends encore {reste} h, ou fais la version légère. | [SYN], [MOD] ; le débrief affiche le même délai de 48 h (`prochaineSeanceDurePossible`) |
| **J-05** Douleur qui dure | Douleur `reduction` ouverte avec `joursEntre(d.date, aujourdhui) ≥ 14`. Une seule alerte, qui cite la plus ancienne | fort | Ta douleur ({zone}) dure depuis {n} jours. Consulte un médecin ou un kiné qui connaît l’escalade. | [SYN] |
| **J-06** Test en baisse avec fatigue | Pour un même test : dernier résultat moins bon que le précédent (selon `sensProgres`) ; et au moins 2 formes des 14 derniers jours (aujourd'hui compris) avec `fatigue ≤ 2`. Cite le premier test en baisse. **Prévu, phase 6** : `resultatsTests` reste vide jusqu'aux tests repères (C-08) | information | Ton test « {nom} » baisse et tu es fatigué : prends une semaine allégée avant de continuer. | [SYN] |
| **J-07** Peau abîmée | La plus récente séance réalisée qui note la peau a `peau === 1` et date d'aujourd'hui ou d'hier (une séance plus récente avec une meilleure peau l'emporte) (`0 ≤ joursEntre(sa date, aujourdhui) ≤ 1`) ; `estDure(s)` | information | Ta peau était abîmée à la dernière séance. Si tes pulpes sont roses et brillantes, prends un jour de repos. | [SYN] (pratique de grimpeurs) |

## B.9 Contrôles propres aux brouillons de l'assistant (A)

Appliqués **avant** le moteur, par le validateur de réponses (`assistant-ia.md` § D.5 ; `src/assistant/validerReponse.ts`). Ils ne remplacent pas S, W et P : un brouillon valide passe ensuite par `verifierPlan`. L'assistant et ses écrans sont **prévus en phase 5** ; le validateur est déjà écrit.

| Code | Condition | Conséquence | Message |
|---|---|---|---|
| **A-01** Réponse illisible | JSON invalide ou non conforme au schéma | Réponse non affichée ; une relance automatique avec l'erreur ; ensuite message d'échec | L’assistant n’a pas pu proposer de brouillon. Réessaie, ou reformule ta demande. |
| **A-02** Identifiant inventé | `ficheId` absent de la liste envoyée à l'assistant | Une relance avec la liste des identifiants inconnus ; ensuite étape affichée barrée avec S-01 | (S-01) |
| **A-03** Fiche exclue | `ficheId` d'une fiche avec `exclureDeLaGeneration` | S-02 niveau fort | (S-02) |
| **A-04** Dates incohérentes | `debut` qui n'est pas un lundi, séance hors des dates du plan, semaine sans numéro | Réponse non affichée ; une relance | L’assistant a proposé des dates incohérentes. Réessaie. |
| **A-05** Livre cité avec un contenu | Source de type `livre` avec une page, un numéro d'exercice ou une citation | Le champ en trop est retiré ; information | Les livres sont cités par leur titre seulement. |
| **A-06** Source inconnue | Source de type `livre` dont le titre n'est pas un des trois titres autorisés | Source retirée ; information | Une source citée par l’assistant n’est pas reconnue : elle a été retirée. |
| **A-07** Contenu interdit | Texte de la réponse qui parle de perte de poids, de poids cible, de régime ou de calories à réduire (liste de motifs dans `assistant-ia.md`, D.5) | Texte remplacé par le message standard | Je ne donne pas de conseils de perte de poids. Pour progresser, mange assez, surtout les jours durs : je peux t’expliquer les repères d’assiette. |

---

## B.10 Décompte

| Groupe | Nombre | Codes |
|---|---|---|
| Séance | 27 | S-01 à S-27 |
| Semaine | 21 | W-01 à W-21 |
| Plan | 15 | P-01 à P-15 |
| Jour | 7 | J-01 à J-07 |
| Brouillon de l'assistant | 7 | A-01 à A-07 |
| **Total** | **77** | dont 70 dans le moteur (S, W, P, J) et 7 dans le validateur de l'assistant |

Niveau fort : S-01, S-02 (assistant), S-03 à S-07, S-10, S-12, S-13, S-15, S-18, W-01 à W-04, W-05 (fiches à quota), W-06, W-08, W-10 (oubliée), W-20, P-02, P-12, J-04, J-05.

Signaux d'arrêt (`formeAffichage`, B.3) : S-04, S-05, S-06, J-05.

## B.11 Cas chiffrés de référence

Ces cas sont les tests d'intégration du moteur (`src/regles/integration.test.ts`). Profil par défaut : bloc, 7A, 4 ans de pratique, poutre `occasionnelle`, `test15sSur25mm: true`, 12 tractions strictes, adulte, `grimpeEnTete: false`, aucune douleur, 3 séances par semaine. Règles par défaut.

1. **Semaine conforme** (lundi 2026-11-23, semaine `charge`, phase d'accent `doigts`) : mardi 24 `Doigts : réglette minimale + bloc limite` (ST-DOI-02 de `seances-types.md`), jeudi 26 `Traction : bloc limite + tractions lestées` (ST-TRA-02), samedi 28 `Endurance : 1 min / 1 min` (ST-END-02, légère). Attendu, avec `verifierSemaine` et `verifierSeance` sur chaque séance (pas `verifierPlan`, qui signalerait un plan d'une seule semaine) : aucun avertissement, ni fort ni information.
2. **Deux maximales de suite** : mêmes séances, mais ST-TRA-02 déplacée au mercredi 25. Attendu : `W-01` fort sur la séance du 25, avec `seanceLieeId` = identifiant de la séance du 24 (cas 20).
3. **Frontière de semaine** : séance maximale le dimanche 2026-11-29 et le lundi 2026-11-30. Attendu : `W-01` fort sur celle du 30, avec `seanceLieeId` = identifiant de celle du 29.
4. **Quota poutre intensive** : poutre intensive le lundi, le mercredi et le vendredi. Attendu : `W-02` fort (3 > 2) ; `W-01` muet (écarts de 2 jours).
5. **Prérequis** : profil avec `tractionsStrictesMax: null`, fiche `traction-lestee-force-lattice`. Attendu : `S-03` fort, message contenant « 10 tractions strictes (non renseigné) », avec `nonRenseignes: ['tractionsStrictesMax']`. Variante : `tractionsStrictesMax: 5` → même code, message contenant « 10 tractions strictes (tu en fais 5) », **sans** `nonRenseignes` ; `cleAvertissement` identique dans les deux cas.
6. **Douleur** : douleur déclarée `{ date: '2026-11-20', zone: 'doigts', niveau: 'reduction', signes: [] }`, fiche `puissance-bloc-limite`, séance du 24. Attendu : `S-04` fort, et aussi `S-06` fort (douleur de moins de 14 jours et effort maximal). `verifierJour` le 24 rend aussi `S-04`.
7. **Semaine allégée** : semaines de charge à 1 500, 1 600, 1 700 (moyenne 1 600, réduction 50 %, cible 800). Semaine allégée à 1 500 → `W-10` fort (≥ 1 440). À 1 000 → `W-10` information (> 960). À 950 → rien.
8. **Allégée oubliée** : phase de 4 semaines toutes `charge`. Attendu : `P-02` fort.
9. **Hausse de charge** : semaine 1 à 1 500, semaine 2 à 1 700. Attendu : `W-09` information (+13 %). Semaine 2 à 1 640 : rien (+9 %).
10. **Repos raccourci** : étape `doigts-suspensions-max-lestees` avec `reglages.reposS: 120`. Attendu : `S-15` fort. Étape `doigts-7-53-horst` sans réglage (53 s) : rien. Même étape avec `reglages.reposS: 40` : `S-15` fort.
11. **Ordre** : `resistance-boulder-triples` puis `puissance-bloc-limite` dans la même séance. Attendu : `S-12` fort.
12. **Assistant** : plan d'origine `assistant` contenant `puissance-pan-gullich-stien`. Attendu : `S-02` fort (et `S-03` fort pour ce profil, poutre non régulière).

**Niveaux de détail**

13. **Même semaine au niveau simple** : le cas 1 avec `niveau: 'simple'` sur chaque version solo (étapes gardées). Attendu : aucun avertissement, comme au cas 1.
14. **Séance dure sans contenu** : le cas 1, mais la séance du jeudi 26 est remplacée par une séance le mercredi 25 : qualité `traction_gainage`, version solo dure, `etapes: []`, `dureeMin: 90`, sans version groupe. Attendu : `S-26` information sur la séance du 25, et rien d'autre. Pas de `W-01` : c'est une séance dure ordinaire, pas maximale. Pas de `W-13` : elle entretient sa qualité dominante. Pas de `W-06` : 3 jours de doigts (le 25 compris, par prudence). Pas de `W-08` : 2 séances dures pour 3 au plus.
15. **Même séance avec un exercice principal** : la séance du 25 a une étape résumée `traction-simple-4x5` (`etapesDetaillees: false`, `dureeMin: 90`). Attendu : ni `W-01` ni `S-26` ; `S-10` muet (l'ordre n'est pas connu). Variante : même forme, avec `traction-lestee-force-lattice` (marqueur `maximale`) comme exercice principal. Attendu : `W-01` fort sur la séance du 25 (deux séances maximales de suite, le 24 et le 25) ; `S-26` et `S-10` muets. C'est ce que propose S-26 : choisir l'exercice principal pour que la règle des 48 h le compte.
16. **Repos raccourci selon le niveau** : le cas 10 (`doigts-suspensions-max-lestees`, `reglages.reposS: 120`) avec `niveau: 'grandes_lignes'`. Attendu : `S-15` muet. Avec `niveau: 'detaille'` : `S-15` fort.

**W-20 et unicité**

17. **Résistance en voie** (W-20) : profil par défaut (bloc). Semaine `charge` du lundi 2026-11-23 : mardi 24 une séance de qualité `resistance` avec `resistance-voies-repetees`, jeudi 26 une autre avec `resistance-circuits-30-mouvements` (dures, sans version groupe). Attendu, avec `verifierSemaine` (on ne regarde ici que W-05 et W-20) : `W-20` fort, message « 2 séances de résistance en voie cette semaine : 1 au plus avec un profil « bloc ». Garde-en une et fais le reste en bloc, ou change ton profil si ton objectif devient la voie. » ; `W-05` muet (chaque fiche une fois). Variantes :
    - (a) `disciplinePrincipale: 'voie'` → `W-20` muet. Plus une séance `resistance-capacity-power` le samedi 28 → `W-20` fort, message « 3 séances de résistance en voie cette semaine : 2 au plus. Remplace la dernière par de l’endurance ou de la technique. »
    - (b) Profil bloc ; la séance du 26 a une version solo `resistance-boulder-triples` (sans marqueur) et le circuit seulement dans le mini-bloc de sa version groupe. Prévue → `W-20` fort (une séance prévue compte ses deux versions). Réalisée en solo, `realisee.marqueurs: []` → `W-20` muet (seule la version faite compte).
    - (c) Profil bloc ; les deux séances le dimanche 29 et le lundi 30 : deux semaines du calendrier, même si le 30 ouvre une autre phase → `W-20` muet.
18. **Deux alertes du même code pour la même cible** (unicité, B.3) : le cas 1, avec deux objectifs spécifiques `o1` et `o2` sur la phase 1 et aucun module dans la semaine. Attendu, avec `verifierSemaine` : **deux** `W-18` information, `sujet` `'o1'` et `'o2'`, chacun avec le nom de son objectif ; les deux restent après le dédoublonnage, et leurs `cleAvertissement` diffèrent. Variante, sans objectifs : `antagonistes-legers` du samedi remplacée par `antagonistes-lattice`, et `mobilite-grand-ecart-lattice` ajoutée en fin des trois séances → **deux** `W-05` information (3 fois pour un plafond de 2), `sujet` `'antagonistes-lattice'` et `'mobilite-grand-ecart-lattice'`.

**Grandes lignes et étapes en désaccord**

19. **Principal hors étapes** (`niveaux-de-detail.md` § 3.4) : le cas 1, mais la séance du jeudi 26 est remplacée par une séance « Tractions et poutre » le mercredi 25 : qualité `traction_gainage`, solo dure, sans version groupe, sans niveau propre (détaillé). Étapes réelles : `echauffement-general` puis `traction-simple-4x5`. Parties écrites : « Échauffement » 30 min sans principal, puis « Effort principal » 40 min, principal `doigts-suspensions-max-lestees`. La séance est une `SeancePlanifiee` passée par `seanceVersVerif` : `principauxHorsEtapes` vaut `['doigts-suspensions-max-lestees']`, les étapes de la vue sont les deux étapes réelles. Attendu, comme au cas 1 (`verifierSemaine` et `verifierSeance` sur chaque séance), trois avertissements, tous sur la séance du 25 :
    - `S-03` fort, portée séance, version solo, `sujet` `'doigts-suspensions-max-lestees'`, sans `etapeIndex` : « « Suspensions max lestées (López) » demande : une expérience de poutre régulière. Choisis une fiche plus accessible, ou complète ton profil si c’est déjà le cas. »
    - `S-27` information, même cible : « « Suspensions max lestées (López) » est dans les grandes lignes de « Tractions et poutre », pas dans ses étapes. L’app vérifie ses prérequis, tes douleurs et la récupération, mais pas sa place dans la séance. Mets-les d’accord : ajoute cet exercice aux étapes, ou recalcule les grandes lignes. »
    - `W-01` fort : deux séances maximales de suite, le 24 et le 25.
    - Rien d'autre. En particulier ni `S-10`, ni `S-11`, ni `S-15` : le principal n'a pas de place dans le déroulé (placé en dernière étape, il aurait donné `S-11`).

    Variantes :
    - (a) même séance avec `niveauDetail: 'grandes_lignes'` → les mêmes trois avertissements : le niveau affiché ne change rien.
    - (b) douleur déclarée `{ date: '2026-11-25', zone: 'doigts', niveau: 'reduction', signes: [] }` → `verifierJour` sur la séance du 25 rend exactement `S-04` puis `S-06`, forts, de même cible (portée séance, version solo, `sujet` `'doigts-suspensions-max-lestees'`, sans `etapeIndex`), tous deux de forme `'arret'`. S-06 vient du principal hors étapes, un effort maximal pendant une douleur de moins de 14 jours. Ni `S-27` ni `S-03`.
    - (c) parties effacées (« Recalculer les grandes lignes ») → `principauxHorsEtapes` absent, et plus aucun avertissement dans la semaine : ni `S-03`, ni `S-27`, ni `W-01`.
    - (d) principal `fiche-inventee` au lieu de `doigts-suspensions-max-lestees` → sur la séance du 25, `S-01` fort seul : portée séance, version solo, `sujet` `'fiche-inventee'`, sans `etapeIndex`, message « Cet exercice n’existe pas dans ta bibliothèque (fiche-inventee). Choisis un autre exercice principal pour la partie qui le cite. » Ni `S-27` (fiche inconnue), ni `W-01` (une fiche inconnue n'a pas de marqueur). Même séance **sans étapes** (parties seules, `etapesDetaillees: false`) → `S-01` de portée étape, `etapeIndex: 0` (la partie « Effort principal » est la première qui a un principal), même message ; et `S-26` information, puisque la version n'a plus aucune fiche connue (comme au cas 14).

**Séance liée de W-01**

20. **Séance liée de W-01** : un plan dont la semaine du lundi 2026-11-23 est celle du cas 2, vérifié par `verifierPlan` (on ne regarde ici que W-01). Attendu : `W-01` fort sur la séance du 25 avec `seanceLieeId` = identifiant de la séance du 24. Variantes :
    - (a) la séance du 24 est faite (une séance réalisée la cite par `seancePlanifieeId`) → même `seanceLieeId` ;
    - (b) une séance légère du 25, sans marqueur, porte le même nom que celle du 24 → `seanceLieeId` reste l'identifiant de la séance du 24 (le moteur ne lit pas les noms) ;
    - (c) la séance du 24 est retirée du plan et remplacée par une séance réalisée **hors plan** le 24, `marqueurs: ['maximale']` (sa vue a `horsPlan: true`) → `W-01` sur la séance du 25, **sans** `seanceLieeId` ;
    - dans tous les cas, le message est celui de B.6 et `cleAvertissement` vaut `W-01|{identifiant de la séance du 25}||||`.

**Objectif de groupe et douleur**

21. **Objectif de groupe et douleur** : séance du mardi 2026-11-24 tirée de ST-DOI-01 par `seanceDepuisType`, puis écrite à la main : version solo remplacée par `{ nom: 'Technique', durete: 'legere', etapes: [] }`, mini-bloc retiré de la version groupe. Il reste un seul objectif, OG-01 (« 3 blocs à ta limite, 4 essais max chacun », fiche de référence `puissance-bloc-limite` : contre-indications doigts, coude, épaule, genou ; marqueurs maximale, bloc_limite). Vue par `seanceVersVerif`. Douleur déclarée `{ date: '2026-11-21', zone: 'coude', niveau: 'reduction', signes: [] }`. Attendu, avec `verifierSeance` (on ne regarde ici que S-01, S-04 et S-06) :
    - `S-04` fort, portée séance, version groupe, `sujet` `'0'`, sans `etapeIndex` : « Tu as signalé une douleur (coude). L’objectif de groupe « 3 blocs à ta limite, 4 essais max chacun » la sollicite : remplace-le par un objectif qui ne fait pas mal, ou retire-le. »
    - `S-06` fort, même cible : « Tu as une douleur en cours. Pendant 1 à 2 semaines, retire l’objectif de groupe « 3 blocs à ta limite, 4 essais max chacun » : pas d’arqué, de pan, de trous ni d’effort maximal. Garde de la grimpe facile qui ne fait pas mal. »
    - Pas de `S-01`. `verifierJour` du 24 rend les mêmes `S-04` et `S-06`, tous deux de forme `'arret'`.

    Variantes :
    - (a) douleur au dos → `S-06` seul (la fiche ne contre-indique pas le dos) ;
    - (b) douleur au coude déclarée le 2026-11-05 (19 jours) → `S-04` seul (S-06 s'arrête à 14 jours ; S-04 dure tant que la douleur est ouverte) ;
    - (c) douleur résolue le 2026-11-23 → ni S-04 ni S-06 ;
    - (d) un second objectif sans fiche de référence (« Flasher 3 violets ») → aucune alerte de `sujet` `'1'` ; le même objectif OG-01 en second rang → ses deux alertes ont le `sujet` `'1'` ;
    - (e) l'objectif garde son libellé mais sa fiche de référence est `fiche-inventee` (marqueurs vides) → rien, et pas de S-01 ;
    - (f) ST-DOI-02 entière (sans retouche), même douleur au coude → les S-04 et S-06 des étapes (solo et mini-bloc) gardent leur message et leur clé, **plus** les deux alertes de l'objectif OG-01 (`sujet` `'0'`) ; `cleAvertissement` de l'alerte de l'objectif : `S-04|{id}|groupe||||0`, distincte de celles des étapes.
22. **Philosophie linéaire** (PHI-03, H15, H16) : un plan dont `philosophie` vaut `'lineaire'`, phase 1 d'accent `doigts`, semaine `charge` du lundi 2026-11-23. Attendu, avec `verifierSemaine` :
    - (a) une seule séance, mardi 24, `doigts-bloc-reglettes` et `antagonistes-legers`, solo `dure` → aucun `W-13` (en accent tournant : `W-13` sur les quatre autres qualités) ni `W-21` ;
    - (b) une seule séance légère de technique → `W-21` information, message « Cette semaine n’a pas de séance dure : garde un bloc limite pour ne pas perdre ton niveau. », et `W-13` sur la force des doigts seule (l'accent de la phase) ;
    - (c) la même semaine sans séance, ou de type `decharge`, ou sans `philosophie` → pas de `W-21`.

## Écarts relevés avec le code (07/12)

Aucun écart de comportement entre ce document et `src/regles/`. Deux commentaires du code sont en retard sur lui :
- `src/regles/index.ts`, ligne 63 : le commentaire de `verifierSeance` dit « S-01 à S-26 » ; la fonction applique S-01 à S-27.
- `src/regles/verifJour.ts`, ligne 2 : « au moment de l'ouvrir dans Aujourd'hui » ; les contrôles du jour s'appliquent aussi à une séance lancée depuis le Plan (B.8).
