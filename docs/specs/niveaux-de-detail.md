# Niveaux de détail et banque d'exercices

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Il applique les décisions **F3** (banque d'exercices), **F4** (trois niveaux, même structure), **F5** (un niveau par cycle, modifiable séance par séance), **F6** (niveau proposé selon les accents, jamais imposé), **F7** (séance dure sans exercice connu) et **H1** (tout se fait sur tous les appareils). Navigation et mise en page : `docs/specs/design/organisation-par-usage.md`.

## 0. En bref

- **Dans le plan, une séance se lit toujours de la même façon (H21)** : qualité, dureté, durée, nombre d'exercices, profil d'intensité, puis ses parties et leurs exercices (`docs/specs/design/refonte-semaine.md`). Le niveau dit comment elle est guidée quand on la fait.
- **Le niveau est un choix de guidage, pas un autre modèle.** Même cycle, mêmes phases, mêmes séances (date, qualité, dureté, effort, durée). Le niveau dit seulement comment la version solo se montre et s'édite : une ligne, 3 ou 4 parties, ou toutes les étapes.
- **Rien n'est effacé quand on change de niveau** (R-9). Les étapes restent enregistrées même quand la séance s'affiche « simple ». On monte ou on descend de niveau sans rien perdre.
- **Le générateur et les séances types remplissent toujours tout** (étapes complètes et recommandation). Seules les séances écrites à la main en simple ou en grandes lignes n'ont pas d'étapes.
- **Pas de niveau imposé** (F6). À la création d'un cycle, la question du niveau vient après les accents des phases ; l'app présélectionne un niveau qui dépend d'eux (`niveauPropose`, § 1.7), avec une ligne qui dit pourquoi.
- **Partout** (H1) : le niveau se choisit et se change à toutes les largeurs (en-tête du cycle, fiche de la séance) ; une séance se lance partout, à son niveau.
- **Le moteur vérifie toujours le contenu le plus fin qui existe.** Un seul contrôle dépend du niveau affiché : S-15 (repos réglé dans le chrono). Aucun avertissement de semaine ou de plan ne disparaît. Une séance dure sans aucun exercice connu compte comme une séance dure ordinaire, pas comme un effort maximal ; S-26 propose de choisir son exercice principal (F7). Un exercice principal des grandes lignes absent des étapes est vérifié comme un exercice de la séance, sans place dans l'ordre ; S-27 le signale (§ 3.4).
- **La banque** = la bibliothèque (protocoles et exercices personnels) triée par une seule fonction, commune au générateur, aux listes de choix et à l'assistant (phase 5).

---

## 1. Modèle de données

### 1.1 Où vit le niveau

```ts
// src/donnees/modele.ts
export type NiveauDetail = 'simple' | 'grandes_lignes' | 'detaille'
/** Du moins détaillé au plus détaillé : sert à comparer deux niveaux. */
export const NIVEAUX_DETAIL: NiveauDetail[] = ['simple', 'grandes_lignes', 'detaille']

interface Cycle            { /* … */ niveauDetail?: NiveauDetail }  // niveau par défaut du cycle ; absent = 'detaille'
interface SeancePlanifiee  { /* … */ niveauDetail?: NiveauDetail }  // remplace celui du cycle pour cette séance ; absent = celui du cycle
```

- Le niveau du cycle se choisit à la création (fenêtre O-13), où l'app en propose un selon les accents des phases, sans l'imposer (§ 1.7). Il se change dans l'en-tête de la vue Cycle (O-03).
- Le niveau d'une séance se change sur sa page (« Pendant la séance : … », « Changer ») et dans sa fiche, à toutes les largeurs, par deux choix : « Pas à pas, avec le chrono » (`detaille`) et « En bref, par parties » (`grandes_lignes`) ; « Comme le cycle » et Simple ne se proposent plus sur une séance (H21). Une séance enregistrée en `simple` se lit « en bref ».
- Les deux champs sont **facultatifs** : un cycle ou une séance enregistré sans eux (et une sauvegarde par fichier) se lit « détaillé ».

### 1.2 Contenu d'une séance à chaque niveau

Deux champs facultatifs s'ajoutent à la version solo. La version groupe n'a pas de niveau : ses objectifs bornés (blocs, essais max) sont déjà une description en grandes lignes.

```ts
/** Une partie d'une séance en grandes lignes : « Échauffement · 20 min ». */
export interface PartieSeance {
  titre: string                 // « Bloc limite sur réglettes » (60 caractères au plus à la saisie)
  dureeMin: number              // 5 à 180
  principal?: { source: 'bibliotheque' | 'perso'; refId: string } // exercice principal : ses marqueurs, prérequis et contre-indications comptent
  consigne?: string             // une phrase, 120 caractères au plus
}

interface VersionSolo extends SeanceGuidee {
  // … nom, etapes, durete, effortPrevu
  recommandation?: string       // une ligne, 120 caractères au plus (niveau simple) ; absente = calculée
  parties?: PartieSeance[]      // 1 à 5, écrites à la main ; absentes = calculées depuis les étapes
}
```

| Niveau | Ce que la séance montre | D'où ça vient |
|---|---|---|
| **Simple** | Type, dureté et durée (« Doigts · dure · 1 h 30 »), et la recommandation | `recommandation` si elle existe ; sinon une phrase calculée (`recommandationParDefaut`) |
| **Grandes lignes** | 3 ou 4 parties : titre, durée, exercice principal, consigne | `parties` si elles existent ; sinon calculées depuis les étapes (`partiesDepuisEtapes`) |
| **Détaillé** | Chaque étape avec chrono, séries, repos, consignes | `etapes` |

- **Une séance simple écrite à la main** enregistre `recommandation` et une seule partie (`{ titre: 'Séance', dureeMin, principal? }`) qui porte la durée et l'exercice principal. Choisir un exercice avant de donner une durée crée cette partie avec 30 min. Pas d'autre champ.
- **Une séance en grandes lignes écrite à la main** enregistre 1 à 5 `parties` (une partie ajoutée s'appelle « Partie {n} », 15 min), et `recommandation` si l'utilisateur en écrit une.
- **Une séance tirée d'une séance type ou du générateur** enregistre ses `etapes` complètes (recopiées) et sa `recommandation` (recopiée du catalogue ou de sa variante, § 2.5). Ses parties ne sont pas enregistrées : elles se calculent.

**Pourquoi la recommandation est recopiée** : comme les étapes (`docs/architecture-v2.md` § 3.2), c'est un instantané figé, qu'un écran de séance ou une future montre lit sans relire le catalogue. Les parties, elles, se calculent depuis les étapes : les enregistrer créerait deux vérités qui divergent dès qu'on retouche une étape (R-8).

### 1.3 Valeurs calculées, jamais stockées (R-8)

Fonctions pures : `src/donnees/niveaux.ts` (niveaux, durée) et `src/regles/resumes.ts` (parties, recommandation).

| Valeur | Calcul |
|---|---|
| Niveau choisi | `seance.niveauDetail ?? cycle.niveauDetail ?? 'detaille'` |
| Niveau disponible | `etapes` non vides → détaillé ; sinon `parties` non vides → grandes lignes ; sinon simple |
| **Niveau affiché** | Le plus petit des deux. Exemple : choisi « détaillé » mais sans étapes → la séance s'affiche en grandes lignes (ou simple) ; la fiche de séance le signale (§ 1.5). |
| Parties affichées | `parties` si présentes, sinon `partiesDepuisEtapes` (§ 1.4) |
| Recommandation affichée | `recommandation` si présente et non vide, sinon `recommandationParDefaut` : avec des étapes, les titres des étapes de la famille « Effort principal » (« Suspensions max, réglette minimale (López), Bloc limite »), ou de toutes les étapes si aucune n'en est ; avec des parties écrites, les titres des deux premières reliés par « puis » ; sans rien : « Séance {qualité}, {dureté} : grimpe à ton idée. » Toujours une ligne : au-delà de 120 caractères, le texte est coupé par « … ». |
| Durée de la version solo | Étapes présentes → somme des étapes ; sinon somme des parties ; sinon 0 (une séance vide reste possible). En grandes lignes avec des parties écrites, l'écran affiche la somme des parties. |
| Marqueurs de la version solo | Union des fiches citées **partout** : `etapes[].origine.refId` ∪ `parties[].principal.refId` (plus les objectifs de groupe) |

### 1.4 Parties calculées depuis les étapes

`partiesDepuisEtapes(etapes, qualiteSeance, fiches)` (`src/regles/resumes.ts`) range chaque étape dans une famille, puis fusionne les étapes **consécutives** de même famille (ordre du gabarit A3-7) :

| Ordre | Famille (titre affiché) | Étapes |
|---|---|---|
| 1 | Échauffement | fiche de qualité `echauffement` |
| 2 | Effort principal | fiche nerveuse (marqueurs `maximale`, `poutre_intensive`, `bloc_limite`, `pan_gullich`) ou de la qualité dominante de la séance |
| 3 | Technique | qualité `technique` ou `mental` (si ce n'est pas la qualité dominante) |
| 4 | Antagonistes | qualité `antagonistes` |
| 5 | Retour au calme | qualité `mobilite` |
| 6 | Complément | le reste |

Chaque partie : titre de la famille, durée = somme des étapes, exercice principal = l'étape la plus longue, consigne = titres des étapes de la partie, séparés par des virgules (une ligne de 120 caractères au plus). Une étape sans origine ou dont la fiche est inconnue va en « Complément ». Jamais plus de 5 parties : une séance retouchée qui mélange les familles garde ses 4 premières parties et regroupe le reste en « Complément ».

Exemples : ST-DOI-02 → Échauffement 43 min · Effort principal 47 min (suspensions max, bloc limite) · Antagonistes 20 min. ST-END-01 → Échauffement 10 · Technique 20 · Effort principal 20 (continuité longue) · Retour au calme 20. Test : chacune des 26 séances types et de leurs variantes donne 2 à 5 parties.

### 1.5 Changer de niveau

| Changement | Ce qui se passe | Ce qui est écrit |
|---|---|---|
| Détaillé → simple ou grandes lignes | Les étapes restent, cachées ; la fiche le dit (« {n} étapes enregistrées, cachées à ce niveau. ») avec « Voir les étapes », qui ouvre les étapes sans changer de niveau (« Revenir au résumé » pour revenir). La recommandation et les parties affichées sont calculées tant qu'on ne les retouche pas. | `niveauDetail` seulement |
| Simple ou grandes lignes → détaillé, **avec** étapes | Les étapes réapparaissent telles quelles. | `niveauDetail` seulement |
| Simple ou grandes lignes → détaillé, **sans** étapes | La fiche dit « Cette séance n’a pas encore d’étapes. » et propose « Remplir depuis la séance type » (si sa séance type est connue) ou « Ajouter un exercice ». Tant qu'elle n'a pas d'étapes, elle s'affiche à son niveau disponible, et la fiche le dit : « Pendant la séance, elle s’affiche en {niveau} tant qu’elle n’a pas d’étapes. » Recommandation et parties restent. | `niveauDetail`, puis les étapes ajoutées |
| Retoucher la recommandation ou les parties calculées | « Modifier le texte » : la valeur calculée devient une valeur écrite. « Revenir au texte proposé » efface la recommandation écrite (elle redevient calculée). | `recommandation` ou `parties` |
| Grandes lignes écrites et étapes | Les deux coexistent : chaque niveau montre son contenu. L'éditeur des grandes lignes propose « Recalculer les grandes lignes » (confirmation « Recalculer les grandes lignes ? » · « Tes grandes lignes écrites seront remplacées par celles calculées depuis les étapes. » · « Recalculer »), qui efface `parties`. Le moteur vérifie les étapes, et un exercice principal des parties absent des étapes est vérifié lui aussi, sans place dans l'ordre ; S-27 le signale (§ 3.4). | `parties` effacé si demandé |
| Niveau du cycle | Toutes les séances sans niveau propre suivent. Confirmation « Passer le cycle en {niveau} ? » : « Les séances suivront ce niveau. Rien n’est effacé. {n} séances gardent leur propre niveau. » ({n} = séances dont le niveau propre diffère du nouveau ; dernière phrase absente s'il n'y en a pas), « Rester », « Changer le niveau », et le lien « Les passer aussi en {niveau} » (efface le `niveauDetail` des séances qui en ont un). | `Cycle.niveauDetail` (et des `SeancePlanifiee.niveauDetail` effacés si demandé) |

Une séance déjà faite n'est pas touchée : la séance réalisée est un autre document.

### 1.6 Compatibilité

- **Base locale** : les niveaux n'ont demandé ni nouvelle version de Dexie ni index (les champs sont dans les documents).
- **Synchronisation** : champs facultatifs, `versionFormat` reste 1 (aucun champ ne change de sens). Changer un niveau modifie la séance (`modifieLe`) : la règle « dernière modification gagne » s'applique comme pour un déplacement.
- **Sauvegarde** : l'export emporte les champs ; un fichier ancien se relit en « détaillé ».
- **Versions de l'app** : toute version qui lit le plan sait afficher les trois niveaux (D-22, D-27).

### 1.7 Niveau proposé à la création d'un cycle (F6)

**Décision d'Arthur (F6)** : pas de niveau imposé. L'app pose la question à la création du cycle, et sa proposition dépend de l'objectif. Arthur garde le choix, et peut changer le niveau séance par séance (F5).

**Ce que « l'objectif » veut dire à ce moment.** Dans la fenêtre O-13, le seul objectif enregistré est **l'accent de chaque phase** (`PhaseCycle.accent: AccentPhase | null`), présélectionné par `accentsDeDepart` et modifiable. Les autres « objectifs » n'entrent pas dans la règle :
- `Cycle.objectif` (libellé et date, facultatif, texte libre) se saisit plus tard, dans les réglages du cycle (vue Cycle) ;
- les objectifs spécifiques (`ObjectifSpecifique`, 0 à 2 par phase) se choisissent ensuite, dans O-09 ;
- l'objectif du profil est un texte libre : une règle ne le lit pas.

**La règle** (`src/donnees/niveaux.ts`, fonction pure) :

```ts
/** Accents dont le cœur est un effort court et intense, réglé au chrono (« accent nerveux », regles-planification A.3.6). */
export const ACCENTS_NERVEUX: AccentPhase[] = ['doigts', 'traction_gainage', 'puissance']

/** Niveau présélectionné à la création d'un cycle, et la phrase qui dit pourquoi. Jamais 'simple'. */
export function niveauPropose(accents: (AccentPhase | null)[]): { niveau: NiveauDetail; pourquoi: string }
```

| Ordre | Condition (la première vraie l'emporte) | Niveau | `pourquoi` (mot pour mot) |
|---|---|---|---|
| 1 | Un accent choisi est dans `ACCENTS_NERVEUX` | `detaille` | « Une de tes phases travaille les doigts, la traction ou la puissance : en Détaillé, le chrono règle les temps d’effort et les repos. » |
| 2 | Liste vide, ou un accent vaut `null` | `detaille` | « Les accents de tes phases ne sont pas tous choisis : l’app propose le niveau le plus guidé. » |
| 3 | Sinon : tous les accents sont choisis, parmi `resistance`, `endurance`, `technique` | `grandes_lignes` | « Tes phases visent l’endurance, la résistance ou la technique : les grandes parties suffisent. Tu peux passer une séance de poutre en Détaillé. » |

`simple` n'est jamais présélectionné, mais il est toujours proposé : les trois choix restent affichés.

**En une phrase pour Arthur** : l'app propose Détaillé dès qu'une phase travaille les doigts, la traction ou la puissance, Grandes lignes quand toutes tes phases visent l'endurance, la résistance ou la technique ; Simple n'est jamais présélectionné, mais tu peux toujours le choisir.

**Pourquoi** [CDC] :
- *Accent nerveux → Détaillé.* Ces phases reposent sur des efforts courts et maximaux dont la sécurité tient aux temps d'effort et aux repos de 3 à 5 min [SYN, A.8] : en détaillé, le chrono les règle et le moteur vérifie ces repos (S-15) ; en grandes lignes, seuls des rappels les donnent (§ 4.2).
- *Endurance, résistance, technique → Grandes lignes.* L'effort y est sous-maximal et sa borne tient en une consigne (« 1 min entre deux passages », § 2.5). Le générateur remplit quand même toutes les étapes et le moteur les vérifie : aucune règle de récupération ni de quota ne se perd. La séance de poutre d'entretien (ST-DOI-02, variante `entretien`) peut passer en Détaillé à elle seule : la ligne le rappelle.
- *Un accent manque → Détaillé* : on ne sait pas encore ce que la phase contiendra ; valeur par défaut prudente.
- *Les trois accents comptent* : le niveau vaut pour tout le cycle, et une phase de doigts en phase 3 a besoin du même chrono qu'en phase 1.
- *Simple jamais présélectionné* : c'est le niveau le moins guidé ; il reste un choix délibéré.

**Conséquence à connaître** : la phase 1 a la technique pour accent (H11, H12, PHI-02) ; un bloqueur (phase 2 puissance ou doigts) restera en Détaillé, un grimpeur de voie sans poutre (technique, endurance, résistance) passera en Grandes lignes.

**Comment la question est posée** (O-13, § 4.1) :
- La question du niveau vient **après** les accents, juste avant les actions.
- Le niveau proposé est présélectionné, et sa ligne `pourquoi` s'affiche sous le choix. **Aucun niveau n'est écrit sans avoir été affiché** : `Cycle.niveauDetail` reçoit toujours le niveau visible au moment de « Proposer un plan » ou de « Commencer vide ».
- Tant que l'utilisateur n'a pas touché au niveau, la présélection et sa ligne suivent les accents. Dès qu'il choisit, son choix reste. Si les accents changent ensuite et que la proposition diffère de son choix, la ligne devient « Ton choix. Pour ces accents, l’app propose {Niveau}. »
- Plus tard, changer un accent dans le Plan ne change pas le niveau et ne déclenche aucune proposition : le niveau se change dans l'en-tête du cycle (§ 1.5) ou séance par séance.

**Assistant** (prévu, phase 5) : il ne choisit jamais le niveau. Pour un brouillon de cycle, la réponse affiche en tête « Niveau du cycle » avec la même présélection et la même ligne (§ 5).

---

## 2. Banque d'exercices

### 2.1 Une seule fonction de tri

`trierFiches(fiches, profil, zones)` (`src/regles/banque.ts`) range chaque fiche (protocole ou exercice personnel) en **disponible** ou **indisponible avec sa raison**, dans cet ordre (la première raison trouvée l'emporte) :

| Raison | Condition | Raison affichée (`phraseRaison`) | Source |
|---|---|---|---|
| `a_verifier` | `exclureDeLaGeneration` défini | « À la main seulement : {raison de la fiche} » | [AUD I-2, I-9, I-10], recherche B21 (F2) |
| `test` | `estTest` vrai : un test ne va jamais dans une séance générée, seule la fonction de test le propose | « À la main seulement : test de fin de phase, proposé par « faire mes tests ». » | F2, point 1 |
| `prerequis` | `manquesPrerequis` non vide ; une donnée non renseignée compte comme non remplie | « Prérequis manquants : {liste}. » | S-03 |
| `douleur` | contre-indication dans les zones douloureuses du jour (douleurs déclarées ouvertes) | « Déconseillé : douleur déclarée ({zones}). » | S-04 |
| `contexte` | grimpe en tête exigée et non remplie (S-07), ou terrain hors des lieux du profil (§ 2.2) | « Demande de savoir grimper et tomber en tête : à faire après une formation. » ou « Ne se fait pas là où tu t’entraînes (lieux de ton profil). » | S-07, [AUD I-13] |

Utilisée par :
- le générateur (§ 2.3) ;
- le menu « Ajouter une séance type » de la vue Semaine : « Proposées pour toi » d'abord, puis « À la main seulement » (« Une fiche manque ou ne convient pas encore. L’app te le dit, elle ne bloque rien. »), chacune avec sa raison et « Tu peux l’ajouter quand même. » ;
- la liste de choix d'un exercice dans la fiche de séance (exercice principal, « Ajouter un exercice ») : ceux qui conviennent d'abord, puis « À la main seulement ou déconseillés : tu peux quand même les choisir », chacun avec sa raison ;
- l'assistant (prévu, phase 5 : `fichesDisponibles` et `fichesIndisponibles`, raison `test` comprise).

`seancesTypesDisponibles(disponibles)` garde une séance type seulement si toutes ses fiches sont disponibles : solo, mini-bloc et fiches de référence de ses objectifs de groupe (un objectif « en voie » ne va pas à qui n'a pas de voie). Une variante n'est gardée que si ses propres fiches le sont aussi et que sa séance de base est gardée.

Une fiche indisponible reste visible et ajoutable à la main : on avertit sans bloquer. Dans la bibliothèque, `a_verifier` et `test` portent l'étiquette « À la main seulement ».

### 2.2 Le contexte : lieux, groupe, corde

Champ du profil : `Profil.lieux: LieuEntrainement[]`, avec `LieuEntrainement = 'salle_bloc' | 'salle_voie' | 'maison'`. Écran « Où tu t’entraînes » : « Salle de bloc », « Salle avec des voies (corde et assureur) », « À la maison (poutre ou barre) ». Vide = pas renseigné → on suppose **salle de bloc seulement** (prudence : pas de corde, rien à la maison).

| Terrain de la fiche (`contexte.terrain`) | Disponible si les lieux contiennent |
|---|---|
| absent, `bloc`, `pan` | `salle_bloc` ou `salle_voie` |
| `voie` (et `partenaire`) | `salle_voie` |
| `poutre`, `barre` | une salle ou `maison` |
| `sol` | toujours |

- **Groupe** : pas un filtre. Le générateur prépare la version groupe chaque fois que la séance type en a une (le mode se choisit le jour même) ; `groupe: null` pour les séances sans version groupe (B19).
- **Corde** : terrain `voie` + `salle_voie` ; la grimpe en tête reste contrôlée par S-07.

### 2.3 Ce que le générateur reçoit

`genererCycle(entrees)` (`src/regles/generateur.ts`), fonction pure : elle rend des documents (`cycle`, `phases`, `seances`), tous les avertissements du moteur et la liste des `manques` ; l'écran les écrit.

| Entrée | D'où | Défaut |
|---|---|---|
| Profil (lieux, prérequis, discipline, ancienneté, poutre) | profil enregistré | — |
| Douleurs | douleurs déclarées | — |
| Début, nom | fenêtre O-13 | lundi suivant, « Cycle de {mois} » |
| Séances par semaine | O-13 (2 à 5) | `profil.seancesParSemaine` |
| Jours | `profil.joursDisponibles` (vide : tous les jours libres) | jours conseillés (§ 2.4) |
| Accents des 3 phases | O-13, proposés par `accentsDeDepart(profil)` | tableau A.2 |
| Niveau de détail | O-13 : le niveau affiché | présélection `niveauPropose(accents)` (§ 1.7) |
| Semaine allégée et réduction | `Reglages.reglesSecurite` | active, 50 % |

Ce que le générateur n'a pas pu faire devient une phrase de `manques`, affichée en information : « Le cycle commence un lundi : début décalé au {date}. » ; « Le plan propose de 2 à 5 séances par semaine : {n} retenues. » ; « Tu as {n} jours disponibles pour {N} séances : le plan en compte {n}. » ; « Pas de séance possible le {jour} avec ton profil ou tes douleurs : repos. »

Hors du générateur (choix de simplicité) : le mode « objectif daté » (l'affûtage se règle à la main, P-05 le rappelle) et les modules d'objectifs spécifiques (choisis ensuite dans O-09 ; l'assistant pourra les placer, phase 5).

### 2.4 Comment il choisit

1. **Accents** (`accentsDeDepart`, A.2) : moins d'un an de pratique → technique, traction_gainage, endurance ; voie → technique, endurance, résistance (technique, doigts, résistance si la poutre est choisie) ; bloc → technique, puissance, résistance (technique, doigts, puissance si la poutre est choisie).
2. **Jours** : si les jours disponibles contiennent les jours conseillés, on les prend ; sinon les `n` premiers jours disponibles de la semaine. Moins de jours que de séances : le plan en compte autant que de jours, et le dit. Jours conseillés : 2 → mardi, samedi ; 3 → mardi, jeudi, samedi ; 4 → lundi, mardi, jeudi, samedi ; 5 → lundi, mardi, jeudi, vendredi, samedi (A.3.4 à A.3.7).
3. **Une séance par jour**, prise dans le tableau ci-dessous : pour chaque case, **la première séance type disponible** (§ 2.1) qui respecte les plafonds de la semaine avec les séances déjà choisies : le `maxParSemaine` de chaque fiche, et 1 séance de résistance en voie par semaine en profil bloc (2 en profil voie ; F2). Sinon la liste de secours du rôle de la case ; sinon aucune séance ce jour-là, et le générateur le dit.
4. **Semaines 1 à 3** : mêmes séances (A1-7, un même protocole toute la phase). **Semaine 4** : allégée par `allegerSeance` si la semaine allégée est active (A4-3, A4-5, A6-9) : séries divisées par deux, minutes × (1 − réduction), blocs et cibles des objectifs de groupe divisés par deux, note « Semaine allégée : niveau flash plutôt que projet. » sur les étapes de bloc limite ; dureté et effort prévu inchangés. Les étapes d'échauffement gardent leur durée (F2, point 6 : échauffement complet avant un effort maximal) ; la semaine allégée reste donc un peu au-dessus de la cible, et W-10 le dit en information.
5. **Vérification** : `verifierPlan` sur le résultat ; les avertissements sont rendus avec le plan, jamais cachés. Le cycle est créé en **brouillon** : ses séances n'apparaissent pas dans Aujourd'hui avant « Valider le cycle ».

**Tableau des choix** (`src/donnees/semainesTypes.ts`). Source : C.3 de `seances-types.md` pour 3 et 4 séances [SYN] ; 2 séances, 5 séances et les accents traction, endurance, technique : [CDC] construits sur A.3.6, A.3.7 et C.3. « a | b » = a, sinon b. « (v) » = variante. Le rôle d'une case (N, C, L, H) est celui de sa première séance type.

| Accent | 2 séances : mar N · sam N/C | 3 séances : mar N · jeu N/C · sam L/C | 4 séances : lun N · mar L · jeu N/C · sam C |
|---|---|---|---|
| doigts | DOI-02 \| DOI-01 · PUI-04 \| END-02 | DOI-02 \| DOI-01 · TRA-02 \| TRA-01 · END-02 | DOI-02 \| DOI-01 · TEC-01 · PUI-02 \| PUI-01 · END-02 |
| traction_gainage | TRA-02 \| TRA-01 · PUI-04 \| END-02 | TRA-02 \| TRA-01 · TRA-03 \| TRA-01 · END-02 | TRA-02 \| TRA-01 · TEC-01 · TRA-03 \| TRA-01 · END-02 |
| puissance | PUI-02 (poutre_entretien) \| PUI-02 \| PUI-01 · TRA-02 \| TRA-01 | PUI-02 (poutre_entretien) \| PUI-02 \| PUI-01 · TRA-02 \| TRA-01 · END-02 | PUI-03 \| PUI-01 · END-01 · PUI-02 (poutre_entretien) \| PUI-02 \| TRA-02 · RES-01 |
| resistance | DOI-02 (entretien) \| DOI-01 \| PUI-01 · RES-01 | DOI-02 (entretien) \| DOI-01 \| PUI-01 · RES-01 · RES-03 \| RES-02 | DOI-02 (entretien) \| DOI-01 · TEC-01 · RES-02 · RES-01 |
| endurance | DOI-02 (entretien) \| DOI-01 \| PUI-01 · END-02 | DOI-02 (entretien) \| DOI-01 \| PUI-01 · END-02 · END-01 | DOI-02 (entretien) \| DOI-01 · END-01 · TRA-01 · END-02 |
| technique | DOI-02 (entretien) \| DOI-01 · TEC-01 | DOI-02 (entretien) \| DOI-01 · TEC-01 · END-01 | DOI-02 (entretien) \| DOI-01 · TEC-01 · TRA-01 · END-01 |

(Les identifiants sont abrégés : DOI-02 = ST-DOI-02.)

**Linéaire (PHI-03, H15, H16)** : avec `philosophie: 'lineaire'`, le générateur prend `SEMAINES_LINEAIRES` à la place du tableau ci-dessus : chaque phase ne sert que son accent, sans séance d'entretien des autres qualités (A.3.2 ne s'applique pas), et le filet de H16 est tenu par le choix des séances. Mêmes règles pour la poutre non choisie, les 5 séances, la voie, les secours et les plafonds. La technique du filet (`technique-un-seul-contact`, 10 min) est glissée juste après l'échauffement de toute séance de grimpe qui n'a pas déjà une étape de technique.

| Accent | 2 séances | 3 séances | 4 séances |
|---|---|---|---|
| doigts | DOI-02 \| DOI-01 · DOI-04 \| DOI-03 \| END-02 | DOI-02 \| DOI-01 · DOI-04 \| DOI-03 \| END-02 · TEC-01 | DOI-02 \| DOI-01 · TEC-01 · DOI-04 \| DOI-03 \| END-02 · END-02 |
| traction_gainage | TRA-02 \| TRA-01 · TRA-03 \| TRA-01 | TRA-02 \| TRA-01 · TRA-03 \| TRA-01 · END-02 | TRA-02 \| TRA-01 · TEC-01 · TRA-03 \| TRA-01 · END-02 |
| puissance | PUI-02 \| PUI-01 · PUI-03 \| PUI-04 \| PUI-01 | PUI-02 \| PUI-01 · PUI-03 \| PUI-04 \| PUI-01 · TEC-01 | PUI-03 \| PUI-01 · TEC-01 · PUI-02 \| PUI-04 · END-02 |
| resistance | RES-01 \| RES-02 · RES-02 \| RES-03 \| END-02 | RES-01 \| RES-02 · RES-03 \| RES-02 · END-02 | RES-01 \| RES-02 · TEC-01 · RES-02 \| RES-03 · END-02 |
| endurance | séance dure du filet · END-02 \| END-01 | séance dure du filet · END-02 · END-04 \| END-01 | séance dure du filet · END-01 · END-02 · END-04 \| END-05 |
| technique | séance dure du filet · END-02 | séance dure du filet · END-02 · TEC-01 | séance dure du filet · TEC-01 · END-02 · END-01 |

« Séance dure du filet » = ST-TEC-04 en bloc, ST-TEC-03 en voie (la même case que la phase technique du tableau ci-dessus). Avant un an de pratique, les phases technique et endurance prennent ST-TRA-01 pour séance dure, et des séances légères (TEC-01, END-02, END-01, TEC-02) pour le reste. Chaque semaine de charge compte au moins deux étapes d'antagonistes quand le nombre de séances le permet (W-16).


**H11 et H12 (PHI-01, PHI-02)** : si la poutre n'est pas choisie, chaque case DOI-01 ou DOI-02 (entretien comprise) est remplacée par ST-DOI-06 (bloc dur à réglettes, variante `entretien` comprise), et la poutre d'entretien de ST-PUI-02 par `reglettes_entretien` ; la ligne `technique` garde une séance dure chaque semaine de charge (ST-TEC-04 en bloc, ST-TEC-03 en voie, traction et gainage avant un an de pratique).
- **5 séances** : les 4 séances de la colonne « 4 séances », plus le vendredi ST-HOR-01 (hors grimpe, A.3.7).
- **Grimpeur de voie** avec `salle_voie` : la dernière séance de la semaine devient ST-END-03 si elle est disponible (« lecture voie », C.3).
- **Variante `lestee`** de ST-DOI-02 à la place de la version de base quand elle est disponible (poutre régulière), sauf si la case demande `entretien`.
- **Secours par rôle** : N → ST-TRA-01, ST-END-02 ; C → ST-RES-01, ST-END-02, ST-END-01 ; L → ST-END-01, ST-END-05 ; H → ST-HOR-01.

Contrôle (tests du générateur) : avec le profil de référence du moteur (B.11), chaque accent et chaque nombre de séances donne un plan **sans avertissement fort** ; aucune séance générée ne contient de fiche `a_verifier`, `test`, contre-indiquée ou hors lieux ; aucun `maxParSemaine` dépassé ; générer au niveau simple et au niveau détaillé donne exactement les mêmes étapes.

### 2.5 Comment chaque niveau se remplit depuis une séance type

| Niveau | Rempli par | Exemple (ST-DOI-02, version de base) |
|---|---|---|
| Simple | `recommandation` du catalogue (tableau ci-dessous), recopiée ; type, dureté, durée calculés | « Doigts · dure · 1 h 50 », puis « Suspensions max sur réglette minimale, puis bloc à ta limite : 4 essais max par bloc. » |
| Grandes lignes | parties calculées depuis les étapes recopiées (§ 1.4) | Échauffement 43 min · Effort principal 47 min · Antagonistes 20 min |
| Détaillé | étapes recopiées (`seanceDepuisType`) | les 5 étapes avec chrono |

**Recommandations du catalogue** (champ `recommandation` de `SeanceType`, obligatoire, 120 caractères au plus ; toute séance type ajoutée a la sienne). Elles reprennent les bornes de sécurité des fiches (essais max, repos, écart de 6 h) [fiches de la bibliothèque] ; la formulation est un choix de conception [CDC].

| Séance | Recommandation |
|---|---|
| ST-DOI-01 | Échelles 3-6-9 sur la poutre, puis bloc à ta limite : 4 essais max par bloc. |
| ST-DOI-02 | Suspensions max sur réglette minimale, puis bloc à ta limite : 4 essais max par bloc. |
| ST-DOI-03 | Réglette minimale sur la poutre (méthode Hörst), puis blocs raides sans lâcher les pieds. |
| ST-DOI-04 | Suspensions 7 s / 3 s sur la poutre, puis 1 min de grimpe, 1 min de repos, 10 fois. |
| ST-DOI-05 | Suspensions légères pieds au sol, puis étirements. 6 h d’écart avec toute autre séance. |
| ST-DOI-06 | Bloc dur à réglettes, en semi-arqué : 4 essais max par bloc, 3 à 4 min de repos. |
| ST-TRA-01 | Blocs sans lâcher les pieds, puis tractions 4 × 5 et tractions négatives. |
| ST-TRA-02 | Bloc à ta limite, 4 essais max par bloc, puis tractions lestées 4 × 3. |
| ST-TRA-03 | Blocs sans lâcher les pieds, puis tractions à prises décalées. |
| ST-PUI-01 | Bloc à ta limite, 4 essais max par bloc, puis tractions explosives 3 × 3. |
| ST-PUI-02 | Bloc limite sur planche d’escalade : 4 essais max par bloc, 4 min de repos. |
| ST-PUI-03 | Pan Güllich d’initiation en début de séance, puis bloc à ta limite : 4 essais max par bloc. |
| ST-PUI-04 | Intervalles de force : 6 blocs connus, 3 passages chacun, 3 min de repos. |
| ST-PUI-05 | Bloc sans pieds en début de séance, 4 séries de 3, puis blocs sans lâcher les pieds. |
| ST-RES-01 | Blocs triplés à ton niveau flash : 6 séries, 1 min entre deux passages. |
| ST-RES-02 | Bloc à la minute, 8 départs, puis 4 × 4 de blocs un peu sous ton niveau. |
| ST-RES-03 | Blocs longs répétés : 3 séries de 4 passages de 30 à 50 s. |
| ST-RES-04 | Enchaînement de deux blocs, 4 passages, puis pan Güllich pieds posés. |
| ST-END-01 | Technique des pieds et grimpe au ralenti, puis 20 min de continuité facile. |
| ST-END-02 | 1 min de grimpe, 1 min de repos, 10 fois, puis 10 min de continuité facile. |
| ST-END-03 | Voies faciles en séries : 3 séries de 3 voies, 8 min de repos entre les séries. |
| ST-END-04 | Voies faciles doublées : 6 séries. Séance longue, garde de la marge. |
| ST-END-05 | Échauffement dynamique, grimpe de récupération 3 × 5 min, puis étirements. |
| ST-TEC-01 | Un seul contact par prise, puis volume de blocs 4 × 4, de plus en plus propre. |
| ST-TEC-02 | Lecture avant l’à-vue, puis faire la course sur une voie connue, 5 passages. |
| ST-TEC-03 | Échauffement complet, puis essais sur ton projet après travail. |
| ST-TEC-04 | Ton habileté du mois sur des blocs à ta limite : lis avant, 7 essais max par mouvement. |
| ST-HOR-01 | Échauffement dynamique, puis 25 min de grand écart latéral. |

**Chaque variante a sa propre recommandation**, obligatoire : une variante change le déroulé, et le niveau simple n'affiche que la recommandation.

| Variante | Recommandation |
|---|---|
| ST-DOI-02 `lestee` | Suspensions max lestées sur 18 à 20 mm, 3 s de marge, puis bloc à ta limite : 4 essais max par bloc. |
| ST-DOI-02 `entretien` | Suspensions max sur réglette minimale, puis bloc limite court (20 min) : 4 essais max par bloc. |
| ST-DOI-06 `entretien` | Bloc dur à réglettes, court (20 min), en semi-arqué : 4 essais max par bloc. |
| ST-PUI-02 `reglettes_entretien` | 15 min de bloc dur à réglettes, puis bloc limite sur planche : 4 essais max par bloc, 4 min de repos. |
| ST-PUI-02 `poutre_entretien` | Suspensions max sur réglette minimale, puis bloc limite sur planche : 4 essais max par bloc, 4 min de repos. |

ST-DOI-02 s'appelle « Suspensions max + bloc limite » (`seances-types.md`, C.2).

---

## 3. Moteur de vérification

### 3.1 Principe

Le moteur vérifie **le contenu enregistré, au niveau le plus fin qui existe**, quel que soit le niveau affiché. Un niveau plus simple cache des détails à l'écran ; il ne retire aucune règle de récupération, de quota ni de douleur. La passerelle (`seanceVersVerif`, `src/regles/passerelles.ts`) construit la vue du moteur ainsi :

| Contenu de la version solo | `etapes` de la vue | Marqueurs | Durée |
|---|---|---|---|
| Étapes présentes | les étapes réelles ; les principaux des parties écrites absents des étapes à part, dans `principauxHorsEtapes` (§ 3.4) | fiches des étapes ∪ exercices principaux des parties écrites | somme des étapes |
| Pas d'étapes, des parties | une étape résumée par partie qui a un exercice principal (`ficheId` = principal, `dureeMin` = durée de la partie) | fiches des principaux | somme des parties (`VersionVerif.dureeMin`) |
| Rien de connu (aucune fiche) | aucune | aucun : une version dure est une séance dure ordinaire (F7, § 3.3) | somme des parties |

Champs de la vue : `VersionVerif.niveau?: NiveauDetail` (niveau affiché ; absent = détaillé), `VersionVerif.etapesDetaillees?: boolean` (faux quand les étapes sont résumées ; absent = vrai) et `VersionVerif.principauxHorsEtapes?: string[]`. La version groupe garde toujours ses étapes réelles (mini-bloc) et le niveau détaillé.

### 3.2 Ce qui s'applique à chaque niveau

| Règles | Détaillé | Grandes lignes | Simple |
|---|---|---|---|
| **Semaine et plan** : 48 h (W-01), quotas (W-02 à W-05), jours de doigts (W-06), séances dures (W-08), charge et semaine allégée (W-09 à W-12), entretien des qualités (W-13), accent (W-14), poutre et ancienneté (W-15), antagonistes (W-16, W-17), modules (W-18), suspensions légères (W-19), P-01 à P-14 | oui | oui | oui |
| **Fiches citées** : fiche inconnue (S-01), à vérifier (S-02), prérequis (S-03), douleurs (S-04 à S-06), tête et partenaire (S-07, S-08), voie (S-09), bidoigts (S-18), exercice perso non qualifié (S-19) | sur les étapes et les principaux hors étapes (§ 3.4) | sur les étapes et les principaux hors étapes ; sans étapes, sur les exercices principaux des parties | sur les étapes et les principaux hors étapes ; sans étapes, sur l'exercice principal |
| Dureté et effort maximal (S-17) | oui | oui | oui |
| **Ordre du déroulé** : échauffement (S-10, S-11), effort maximal après un travail congestionnant (S-12), pan en début de séance (S-13), deux suspensions max (S-14), bloc nerveux trop long (S-16), modules (S-24, S-25) | oui | oui si la séance a des étapes ; sinon non (P-15, et rappels pendant la séance) | oui si la séance a des étapes ; sinon non (P-15, et rappels pendant la séance) |
| **Repos réglé dans le chrono** (S-15) | oui | non : le chrono réglé n'est pas lancé ; la séance en bref rappelle « Entre deux efforts maximaux : 3 à 5 min de repos. » (§ 4.2) | non : même rappel |
| Groupe (S-20 à S-23) | oui | oui | oui |
| Jour (J-01 à J-07) | oui | oui | oui |

### 3.3 Règles propres aux niveaux

Détail des conditions et des messages : `docs/specs/entrainement/moteur-verification.md` (B.2, B.5, B.7).

- **Séance dure sans contenu connu** (F7) : une version solo **dure** sans aucune fiche connue est une **séance dure ordinaire**. Elle ne porte aucun marqueur (ni `maximale` ni marqueur à quota). Règle par règle :
  - **W-01** (48 h) : muette. La règle des 48 h ne vise que les séances maximales et de poutre intensive (A3-1, A.3.8), et celle-ci n'en est pas une tant qu'aucun exercice maximal n'est choisi ;
  - **W-06** (jours de doigts) : elle compte comme un jour de doigts, sauf si sa qualité est `mobilite` ou `antagonistes` (prudence : sans exercice connu, on suppose les doigts sollicités) ;
  - **W-12** (efforts maximaux en semaine allégée), **J-02** et **J-04** (sommeil, récupération) : elle n'est pas comptée comme séance maximale ;
  - **W-13** (entretien) : elle entretient sa qualité dominante ;
  - **W-08**, **W-09**, **W-10**, **S-05**, **J-01**, **J-03**, **J-07** : elle compte comme toute séance dure (`estDure`, effort prévu 7) ;
  - **S-26** : information ci-dessous.
- **S-26 Séance dure sans exercice connu** — information, portée séance : « « {seance} » est notée dure, sans exercice de la bibliothèque : l’app la compte comme une séance dure ordinaire. Si tu y fais de la poutre ou du bloc à ta limite, choisis son exercice principal : la règle des 48 h et les quotas en tiendront compte. » [CDC]
- **P-15 Séances sans étapes** — information, portée plan, une fois (séances sans étapes détaillées ou sans contenu connu) : « {n} séances n’ont pas d’étapes détaillées : l’app vérifie la récupération, les quotas et tes douleurs, mais pas l’ordre des exercices ni les repos. L’app te rappellera ces règles pendant la séance. » Au singulier : « 1 séance n’a pas d’étapes détaillées : … » [CDC]
- **S-27 Exercice des grandes lignes absent des étapes** — information, une par exercice : texte et règle au § 3.4.

Aucun avertissement fort ne disparaît : les seuls contrôles qui ne tournent pas sans étapes (ordre, repos) sont remplacés par des rappels affichés pendant la séance (§ 4.2), et P-15 le dit dans le Plan.

### 3.4 Étapes et grandes lignes écrites ensemble

**Le cas.** Une séance peut avoir des étapes **et** des parties écrites : rien n'est effacé quand on change de niveau (R-9), et le § 1.5 le permet (grandes lignes écrites puis étapes ajoutées, ou « Modifier le texte » sur des parties calculées). L'exercice principal d'une partie peut alors manquer dans les étapes. La séance montre les parties en grandes lignes, les étapes en détaillé : selon le niveau affiché, Arthur fait l'un ou l'autre. Exemple (cas 19 de B.11) : étapes « Échauffement complet, Tractions 4 × 5 », partie « Effort principal » sur « Suspensions max lestées (López) », le lendemain d'une séance maximale : il faut S-03 (poutre régulière exigée), W-01 (48 h), et S-04 si les doigts font mal.

**La règle.** Un exercice principal absent des étapes (« principal hors étapes ») est un exercice **de la séance**, **sans place dans l'ordre**.
- **Il compte** partout où l'app se demande ce que la séance demande au corps et au profil : ses marqueurs (W-01 à W-04, W-12, W-20, S-17, S-21, J-02, J-04, P-08), les vérifications de fiche (S-01 à S-09 sauf S-05, S-18, S-19), les jours de doigts (W-06) et le plafond de sa fiche (W-05).
- **Il ne compte pas** là où l'app lit l'ordre, les repos ou les minutes : S-10 à S-16, S-24, S-25, la durée et la charge (somme des étapes, § 1.3). Les règles d'entretien et de contenu de la semaine (W-11, W-13, W-16, W-17, W-19) restent sur les étapes.
- **S-27** (information, une par exercice) le dit : « « {nom} » est dans les grandes lignes de « {seance} », pas dans ses étapes. L’app vérifie ses prérequis, tes douleurs et la récupération, mais pas sa place dans la séance. Mets-les d’accord : ajoute cet exercice aux étapes, ou recalcule les grandes lignes. » [CDC]
- Même règle à tous les niveaux affichés : changer de niveau ne fait apparaître ni disparaître aucun avertissement.
- Rien n'est stocké (R-8) : la passerelle calcule `principauxHorsEtapes` à chaque vérification. Rien n'est effacé (R-9).

**En une phrase pour Arthur** : si tes grandes lignes citent un exercice absent de tes étapes, l'app le vérifie quand même (prérequis, douleurs, 48 h, quotas), sans juger sa place dans la séance, et te propose de mettre les deux d'accord.

**Pourquoi** [CDC] :
- *Prudence.* En grandes lignes, Arthur fait ce principal : ses contre-indications et ses prérequis doivent être vus avant la séance, et un effort maximal doit compter dans les 48 h. S'il suit les étapes, le compter ajoute au pire un avertissement.
- *Le contenu le plus fin d'abord.* L'ordre reste celui des étapes : ajouter le principal à la fin des étapes fausserait S-10 à S-13 ; résumer les étapes couperait les contrôles d'ordre d'une séance qui a un vrai déroulé.
- *Prévu et fait comptent pareil.* Les marqueurs de la séance prévue sont ceux que la séance réalisée recopie (`marqueursVersionPlanifiee`) : la règle des 48 h voit la même chose avant et après.
- *Pas de vérification selon le niveau affiché* : les avertissements changeraient avec le niveau, ce que le § 3.1 exclut.
- *Pas de blocage à l'édition* : on avertit sans bloquer ; choisir un principal absent des étapes reste permis.
- *Entretien et contenu de la semaine sur les étapes* (W-11, W-13, W-16, W-17, W-19) : ce sont des informations, pas des règles de sécurité ; compter le principal pourrait en masquer une alors que la version détaillée ne le contient pas.

**Écran** : S-27 s'affiche en tête de la fiche de séance, avec « Recalculer les grandes lignes » (confirmation du § 1.5, puis `parties` effacé) et « Voir les étapes ».

**Exercice principal inconnu** : quand la fiche d'un exercice principal n'existe pas (exercice personnel supprimé, identifiant inventé), S-01 a son propre message : « Cet exercice n’existe pas dans ta bibliothèque ({ficheId}). Choisis un autre exercice principal pour la partie qui le cite. » (`moteur-verification.md` B.5). Il vaut pour un principal hors étapes (portée séance) comme pour une étape résumée d'une séance sans étapes (portée étape). L'écran affiche le message tel quel.

---

## 4. Écrans

Tout se fait à toutes les largeurs (H1) ; la largeur ne décide que de la mise en page (`docs/specs/design/organisation-par-usage.md` § 7).

### 4.1 Préparer : le niveau dans le Plan

- **O-13 Nouveau cycle** (fenêtre ; plein écran sous 600 px), ouverte depuis « Avec l’entraîneur » ou « Sur mesure » (U-04). Dans cet ordre : nom ; date de début (un lundi) ; séances par semaine (2 à 5) ; rappel des jours et des lieux du profil, avec « Modifier dans ton profil » ; accent de chaque phase (proposés d'après le profil, modifiables) ; puis **« Niveau de détail des séances »** en trois choix encre, chacun avec son libellé et sa ligne d'exemple :
  - Simple : « Jeudi · Doigts · dure · 1 h 30 : Bloc limite sur réglettes, 4 essais max. »
  - Grandes lignes : « Échauffement 30 min · Bloc limite 45 min · Antagonistes 15 min. »
  - Détaillé : « Chaque étape avec son chrono, ses séries et ses repos. »
  - présélection `niveauPropose(accents)` et, sous le choix, sa ligne `pourquoi` (§ 1.7), liée au groupe de choix pour un lecteur d'écran ; la présélection suit les accents tant que l'utilisateur n'a pas choisi lui-même ;
  - aide : « Tu pourras changer le niveau du cycle ou d’une séance à tout moment. Rien n’est effacé. »
  - actions : « Proposer un plan » (générateur) et « Commencer vide » ; l'action principale dépend du chemin choisi dans U-04 (« Proposer un plan » avec l'entraîneur, « Commencer vide » sur mesure), l'autre en second, « Annuler » en discret. Les deux écrivent le niveau affiché, jamais un autre.
  - Après « Proposer un plan » : la vue Cycle s'ouvre sur le cycle brouillon, avec le bandeau « Plan proposé : {n} séances. {f} avertissements forts, {i} informations, à voir semaine par semaine. » et une ligne d'information par manque du générateur (§ 2.3).
- **O-03 Vue Cycle** : « Niveau : {niveau} » en choix encre (« Simple », « Grandes lignes », « Détaillé ») dans l'en-tête ; sous 1 024 px, le niveau se lit dans la mention des dates (« … · Niveau : Grandes lignes ») et se change dans le repli « Réglages du cycle ». Changer ouvre la confirmation du § 1.5.
- **O-05 Fiche de séance** (en place dans la vue Semaine ; éditeur en page sous 1 024 px, choix dans le repli « Pendant la séance : {guidage} ») : choix « Pendant la séance » : « Pas à pas, avec le chrono », « En bref, par parties » (H21). L'éditeur de la version solo suit le niveau choisi :
  - *Simple* : « Recommandation » (une ligne, compteur « {n} sur 120 ») ; « Durée » (5 à 180 min, de 5 en 5) ; « Exercice principal (facultatif) » : « Choisir dans la bibliothèque » (liste du § 2.1, avec l'étiquette « Prérequis » et les contre-indications), puis « Changer » ou « Retirer l’exercice ». Avec plusieurs parties écrites : « Durée : {durée} ({n} parties). Pour les retoucher, choisis « Grandes lignes ». » ;
  - *Grandes lignes* : 1 à 5 parties (« Titre », « Durée », exercice principal facultatif, « Consigne »), « Ajouter une partie », « Monter », « Descendre », « Retirer » ; sans partie : « Aucune partie pour l’instant. Ajoute-en une : une séance compte 1 à 5 parties. » ;
  - *Détaillé* : l'éditeur des étapes.
  - Une séance avec des étapes affichée en simple ou en grandes lignes montre le résumé calculé (« Recommandation (proposée depuis les étapes) » ou « Grandes lignes (proposées depuis les étapes) »), avec « Modifier le texte » et « Voir les étapes ».
  - Avertissements : un avertissement qui vise une étape cachée s'affiche en tête de la fiche, précédé du nom de sa cible : « Étape « {titre} » », ou, pour une séance sans étapes (étapes résumées, § 3.1), « Partie « {titre de la partie} » », jamais « Étape « inconnue » ». Aucun ne disparaît ; sur l'onglet GROUPE, les signaux d'arrêt de la version solo restent en tête. S-26 propose « Choisir l’exercice principal » ; S-27 propose « Recalculer les grandes lignes » et « Voir les étapes » (§ 3.4).
- **Lancer** : une séance se lance à toutes les largeurs, à son niveau, depuis Aujourd'hui ou le Plan (page de séance, pied de la fiche dans la vue Semaine).

### 4.2 Faire : la séance à son niveau

Les écrans de séance gardent leur colonne de 480 px à toutes les largeurs.

- **Aujourd'hui** (carrefour U-01, ex-T-06) et **Plan** (page de séance U-03, fiche de la vue Semaine ; ex-T-07) : la fiche de la séance suit le niveau affiché : étapes numérotées (détaillé), parties avec leur durée (grandes lignes), recommandation en grand (simple). Sous 1 024 px, au-delà de 4 étapes ou parties, les autres se replient (« Voir les {n} autres parties », avec leur durée) ; la recommandation n'est jamais coupée. Sous-titre du bouton solo : « Séance guidée, chrono intégré » (détaillé) ; « Grandes lignes, chrono libre » ; « Recommandation, chrono libre » (simple). Le bouton groupe ne change pas (« {n} objectifs, {durée} »).
- **T-16 Séance en bref** (simple et grandes lignes), de haut en bas :
  - **« Stop, ça fait mal »** collé en haut, toujours visible (bouton d'arrêt brique), vers les mises en garde ; le signal d'arrêt d'une douleur déclarée reste en haut d'Aujourd'hui ;
  - « Quitter » (discret), le nom de la séance, la mention « {Qualité} · dure · 1 h 30 » (durée si elle n'est pas nulle) ;
  - le **rappel de sécurité du bloc** (fiche de la bibliothèque, mot pour mot) en tête d'une séance de bloc limite (F2, point 11), comme en T-08 et T-09 ;
  - **chrono libre** : temps écoulé en gros chiffres, « Démarrer », « Pause », « Reprendre » ;
  - simple : la recommandation ; grandes lignes : les parties, chacune avec sa durée, son exercice principal, sa consigne, « Fait » et « Passé » (un second toucher annule), et « Voir la fiche » qui déplie la fiche de l'exercice principal en lecture ;
  - **« À respecter »** (jamais replié) pour une séance dure ou qui contient un effort maximal : « Échauffe-toi 20 à 30 min, de plus en plus dur, avant tout effort maximal. » ; « Entre deux efforts maximaux : 3 à 5 min de repos. » ; « Arrête l’effort maximal quand deux essais de suite sont nettement moins bons que le meilleur. » [SYN, A.8] ;
  - repos : durée de 1 à 5 min (3 par défaut), « Lancer un repos » (« Repos en cours ({temps}), arrêter ») ;
  - action principale « Terminer la séance » → trois questions → débrief.
  - **Séance réalisée** : `mode: 'solo'` ; `etapes` = une entrée par partie (`titre`, `statut`, `refId` = exercice principal) ; en simple, une seule entrée (le nom de la séance, l'exercice principal s'il n'y a qu'une partie écrite), « faite » à « Terminer la séance » ; après « Stop, ça fait mal », les statuts restent tels quels. `marqueurs` = ceux de la version planifiée, calculés au lancement (`marqueursVersionPlanifiee`). `dureeMin` = le temps du chrono libre, ou, s'il n'a jamais été démarré, le temps depuis l'ouverture de l'écran (même règle qu'en détaillé : un oubli de « Démarrer » n'enregistre pas 0 min). La durée n'est pas modifiable dans les trois questions.
  - Si l'app se ferme, la séance en bref se reprend là où elle en était (H10, `docs/specs/design/organisation-par-usage.md` § 9.1).
- **T-08 Séance solo** (détaillé) : la séance guidée, chrono réglé étape par étape.
- « Déplacer » et « Sauter cette séance » marchent à tous les niveaux.

---

## 5. Assistant IA

Prévu, phase 5 (contexte E-13, du brouillon au plan C-07, panneau D-23). Le format des réponses et sa validation (F-9, F-10) et le prompt sont déjà écrits (`src/assistant/`). Détail : `docs/specs/entrainement/assistant-ia.md`.

- **Niveau d'un nouveau cycle** : l'assistant ne le choisit pas. Pour « Brouillon de cycle », le contexte envoie `'detaille'` (les accents ne sont pas encore connus, et une séance type ou détaillée s'affiche ensuite à tout niveau sans rien perdre). La réponse de type `cycle` affiche en tête « Niveau du cycle » : trois choix encre (mêmes lignes d'exemple que O-13), présélection `niveauPropose` sur les accents des phases du brouillon, et sa ligne `pourquoi` ; le cycle est créé à ce niveau quand l'utilisateur garde son premier élément.
- **Autres demandes** (phase, semaine, ajustement) : le niveau du cycle en cours, affiché, modifiable seulement dans l'en-tête du cycle. Une séance qui en remplace une autre se compose au niveau **choisi** de la séance remplacée.
- **Contexte** (D.3) : `niveauDetail` du cycle en cours (`'detaille'` pour un brouillon de cycle) ; chaque séance type envoyée porte sa `recommandation` ; `fichesDisponibles` et `fichesIndisponibles` viennent de `trierFiches` (§ 2.1), raison `test` comprise ; `profil.lieux`. L'assistant ne pioche **que** dans cette banque envoyée (F-6, A-02).
- **Réponse** (D.4) : une `SeanceBrouillon` peut être (1) une séance type, valable à tous les niveaux (préférée) ; (2) une séance composée étape par étape (détaillé) ; (3) une séance résumée `{ niveau: 'simple' | 'grandes_lignes', recommandation, parties: [{ titre, dureeMin, ficheId?, consigne? }] }`, avec 1 partie en simple et 2 à 5 en grandes lignes (F-9). Chaque `ficheId` vient de la banque envoyée. `niveau` répète le niveau envoyé : un autre niveau, ou une séance résumée quand le niveau envoyé est détaillé, est refusé (F-10, A-01).
- **Expansion et vérification** : une séance résumée devient une version solo sans étapes (§ 1.2) ; le moteur la vérifie comme au § 3 (origine `assistant`, S-02 en fort).
- **Prompt** (D.6) : préférer les séances types à tout niveau ; en simple, une ligne qui garde les bornes de sécurité et la fiche principale ; jamais de fiche hors de la liste ; « Tu ne choisis jamais le niveau de détail » ; répondre au niveau envoyé.

## 6. Montre

Documenté dans `docs/format-seance.md` (§ 4.1, § 4.2, « Niveaux de détail ») : `niveauDetail` facultatif sur le cycle et la séance ; `recommandation` et `parties` facultatifs sur la version solo. Consignes pour une app native : si `etapes` n'est pas vide, elle peut toujours exécuter les étapes, quel que soit le niveau ; si `etapes` est vide, afficher la recommandation et les parties avec un chrono libre, ou ne pas proposer la séance si elle ne sait pas le faire (prudence). Les parties calculées ne sont pas dans le document : sans la bibliothèque, la montre montre les étapes. Le chrono et la séance réalisée ne changent pas.

## 7. Tâches

Détail des tâches faites dans `docs/archives/backlog-v2-historique.md` ; celles prévues dans `docs/backlog-v2.md`.

| Tâche | Contenu | État |
|---|---|---|
| **N-01** | Types (`NiveauDetail`, `PartieSeance`, champs facultatifs), fonctions de niveau, `niveauPropose` ; `docs/format-seance.md` | faite |
| **G-01** | Banque : `trierFiches`, lieux, `seancesTypesDisponibles` | faite |
| **G-02** | Tableau des choix du générateur, jours conseillés, accents de départ | faite |
| **G-03** | Générateur de cycle et allègement de la semaine 4 | faite |
| **E-18** | Principal des grandes lignes absent des étapes : vérifié comme exercice de la séance, S-27 (§ 3.4) | faite |
| **D-25** | Fenêtre « Nouveau cycle » : accents, niveau proposé, « Proposer un plan » | faite |
| **D-26** | Fiche de séance aux trois niveaux | faite |
| **D-27** | Séance en bref (T-16) | faite |
| E-10, D-20, E-01, C-01, D-22 | Recommandations du catalogue ; lieux du profil ; champs de la vue du moteur ; passerelle et résumés ; séance à son niveau dans Aujourd'hui et le Plan | faites |
| E-11, E-14 | Validation des réponses de l'assistant (F-9, F-10) ; prompt | faites |
| E-13, C-07, D-23 | Assistant : contexte, du brouillon au plan, panneau (niveau d'un brouillon de cycle) | Prévu, phase 5 |

## 8. Décisions d'Arthur appliquées

- **F6** (question « quel niveau par défaut à la création d'un cycle ? ») : pas de niveau imposé ; la proposition dépend des accents (§ 1.7, § 4.1) ; l'assistant ne choisit pas le niveau (§ 5).
- **F7** (question « une séance dure sans exercice de la bibliothèque compte-t-elle comme un effort maximal ? ») : non, elle compte comme une séance dure ordinaire (§ 3.1, § 3.3) ; S-26 est une information.

## 9. Écarts relevés avec le code (07/12)

- **§ 2.3, nom par défaut du cycle** : la spécification donne « Cycle de {mois} » ; le code n'en propose aucun. Le champ part vide (`src/ecrans/plan/NouveauCycle.tsx`, ligne 37), avec l'exemple « Cycle d’hiver » en indication (ligne 110), et un nom vide est refusé par « Donne un nom à ton cycle. » (ligne 82).
- **§ 2.1, apostrophe** : `src/regles/banque.ts`, ligne 97, écrit « tu t'entraînes » avec une apostrophe droite ; `CLAUDE.md` demande l'apostrophe typographique (« tu t’entraînes ») dans les textes affichés.
