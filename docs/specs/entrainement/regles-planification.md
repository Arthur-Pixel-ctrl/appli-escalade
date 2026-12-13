# A. Règles de planification

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Ce document dit comment un plan se construit, à la main, par le générateur (`src/regles/generateur.ts`) ou par l'assistant. Il ne décrit ni écran ni stockage : les données utilisées sont nommées dans `docs/architecture-v2.md` § 3.7. Comment le générateur pioche dans la banque : `docs/specs/niveaux-de-detail.md` § 2.3 à 2.5. Les vérifications automatiques : `moteur-verification.md`.

## Conventions

**Sources**, citées entre crochets à la fin de chaque règle :

| Code | Document | Poids |
|---|---|---|
| `[SYN]` | `docs/theorie-entrainement.md` (synthèse théorique) | Source principale |
| `[VER n]` | `docs/verifications.md`, point n | Prime sur la synthèse |
| `[AUD x]` | Audit de la bibliothèque, constat x (archivé : `docs/archives/audit-bibliotheque.md`) | Prime sur la synthèse |
| `[PLAN]` | `docs/plan-v2.md` | Décision d'Arthur |
| `[MOD]` | Modèle de données, `docs/architecture-v2.md` section 3 | Modèle en vigueur |
| `[CDC]` | Choix de conception de l'expert entraînement | Valeur prudente, réglable, à afficher comme « proposition de l'app » |
| `[ARTHUR]` | Choix assumé d'Arthur, tiré de sa philosophie d'entraînement (H11, H12, H14) | Conviction, pas une preuve : l'app la présente comme une proposition, modifiable |

Toute valeur chiffrée vient d'une de ces sources ou d'une décision d'Arthur (B…, F2). Une valeur marquée `[CDC]` n'a aucune source externe : l'app la présente comme une proposition et la rend réglable.

**Vocabulaire**
- *Qualités* (cinq) : `doigts`, `traction_gainage`, `puissance`, `resistance`, `endurance`.
- *Volets* (quatre) : technique et tactique ; mental ; antagonistes, mobilité, prévention ; récupération et charge.
- *Phase* = mésocycle de 4 semaines (dans le code, `PhaseCycle`). *Cycle* = 3 phases = 12 semaines. À l'écran on dit toujours « phase » (« Phase 1 ») : « bloc » désigne seulement un bloc d'escalade, ou une partie de séance (bloc nerveux, bloc capacité).
- *Séance maximale* : une séance dont au moins une étape porte le marqueur `maximale` (suspensions max, bloc limite, pan Güllich, bloc sans pieds, intervalles de force, tractions lestées, blocages, tests maximaux).
- *Séance dure* / *légère* : étiquette `durete` de la version de séance [MOD].
- *Étape nerveuse* : étape dont le protocole porte `maximale`, `poutre_intensive`, `bloc_limite` ou `pan_gullich`.
- *Étape congestionnante* : étape de qualité `resistance`, ou de qualité `endurance` d'au moins 20 minutes.

---

## A.1 Structure du cycle

| # | Règle | Source |
|---|---|---|
| A1-1 | Un cycle dure 12 semaines et commence un lundi. Il contient 3 phases de 4 semaines. Le générateur décale au lundi suivant un début tombant un autre jour, et le dit. | [PLAN], [SYN] (mésocycle de 4 semaines, cycle de 12 semaines, 3 à 4 cycles par an) |
| A1-2 | Dans chaque phase : semaines 1 à 3 de charge, semaine 4 allégée. | [PLAN], [SYN] (Lattice : 3 de charge, 1 de décharge) |
| A1-3 | La semaine allégée est réglable (réduction de 40 à 60 %, 50 % par défaut) et désactivable. Quand elle est désactivée, la semaine 4 est une semaine de charge et aucun avertissement « semaine allégée oubliée » n'est émis. | [SYN] (Lattice : 40 à 60 % ; décharge inutile en rééducation, en entretien ou pour un débutant complet), [MOD] (`dechargeReductionPct` 50, plage 40 à 60) |
| A1-4 | Une semaine de transition est conseillée entre deux cycles : grimpe libre, pas de séance maximale, pas de test. | [SYN] (« une semaine de transition entre cycles ») ; contenu de la semaine : [CDC] |
| A1-5 | Philosophie du cycle (H15) : en **accent tournant**, chaque phase met en avant **une** qualité (son « accent ») et les quatre autres sont entretenues chaque semaine de charge (voir A.3) ; en **linéaire**, chaque phase travaille une seule qualité et seul le filet minimal est gardé (A.1 bis, H16). | [PLAN], [SYN] (non linéaire à accent tournant ; Rucci : un objectif mis en avant, les autres entretenus) |
| A1-6 | Deux priorités au plus en même temps : l'accent de la phase et, éventuellement, un volet mis en avant (technique, mental). Une phase peut aussi avoir la **technique** pour accent : c'est souvent ce qui limite autour du 7A ; c'est l'accent proposé pour la phase 1 (H12, A.2). | [SYN] (Bechtel : deux priorités non concurrentes au plus) ; accent technique : décisions B13 et H12 |
| A1-7 | Un même protocole d'accent est gardé toute la phase (pas de changement de méthode au milieu d'une phase). | [SYN] (López : changer trop tôt coûte ; tendon plus lent que le muscle, maintien d'un même protocole plusieurs semaines) |

### Mode « objectif daté »

Le générateur ne construit pas ce mode : l'affûtage se règle à la main, en passant une semaine en « affûtage » depuis son menu, et le moteur le rappelle (P-05). Les règles ci-dessous valent pour un plan fait à la main et pour l'assistant.

| # | Règle | Source |
|---|---|---|
| A1-8 | Le cycle est calé à rebours : sa dernière semaine est celle de l'objectif. | [CDC] |
| A1-9 | Affûtage : les 2 dernières semaines avant l'objectif (réglable de 1 à 3), volume réduit de 40 à 60 % (50 % par défaut), intensité et nombre de séances maintenus. Les semaines d'affûtage remplacent la fin de la phase 3 : elle compte alors 2 semaines de charge et 2 d'affûtage, sans semaine allégée. | Durée et réduction : [SYN] (Bosquet : environ 2 semaines, volume −41 à 60 %, intensité et fréquence maintenues) ; [MOD] (`semainesAffutage` 2, `reductionVolumePct` 40 à 60). Remplacement de la semaine allégée : [CDC] |
| A1-10 | Pendant l'affûtage : une séance de doigts par semaine, à environ 80 % de l'effort maximal, pas deux séances de doigts juste avant l'objectif ; aucun protocole nouveau. | [SYN] (Lattice avant un voyage ; Lattice : aucun exercice nouveau en décharge) |
| A1-11 | La puissance passe en accent dans les 2 à 6 semaines qui précèdent l'affûtage ; pour un objectif en voie, le travail lactique (résistance) occupe les 3 à 8 dernières semaines, après la puissance. | [SYN] (Lattice : puissance 2 à 6 semaines avant l'objectif ; consensus minimal : lactique 3 à 8 semaines avant ; Bechtel : phase lactique après la puissance, juste avant la performance) |
| A1-12 | Moins de 12 semaines disponibles : 8 à 11 semaines → 2 phases (la première de 4 semaines avec semaine allégée, la seconde raccourcie et terminée par l'affûtage) ; moins de 8 semaines → une seule phase d'accent spécifique puis l'affûtage, sans protocole nouveau. | [CDC] (dérivé de A1-9 et A1-10) |

## A.1 bis Philosophie du cycle : linéaire ou accent tournant

Décisions H15, H16 et H17 du 08/12. **Prévu** : rien n'est codé, tâche PHI-03 (`backlog-v2.md`). La philosophie en blocs est remise à plus tard (PHI-04).

| # | Règle | Source |
|---|---|---|
| A1b-1 | Un cycle a une philosophie : `lineaire` ou `accent_tournant` (`Cycle.philosophie`). Absente (cycles existants) : `accent_tournant`. Elle se choisit à la création du cycle (O-13), avant les accents, et se change dans les réglages du cycle. | [ARTHUR] (H15) |
| A1b-2 | Présélection : `lineaire` pour le premier cycle (aucun cycle validé avant), `accent_tournant` ensuite, avec sa ligne « pourquoi ». Jamais imposée. | [ARTHUR] (H15) ; [SYN] (Rucci : linéaire pour débuter, conjugué pour les intermédiaires) |
| A1b-3 | **Linéaire** : chaque phase travaille une seule qualité ; les séances de la semaine servent l'accent de la phase, et la structure (3 phases de 4 semaines, semaine allégée, A1-1 à A1-4) ne change pas. | [ARTHUR] (H15) ; [SYN] (Rucci : un seul objectif par cycle de 3 à 4 semaines) |
| A1b-4 | **Filet minimal du linéaire**, chaque semaine de charge : technique 10 à 20 min en début de chaque séance (A3-11) ; au moins une séance dure (bloc limite ; traction et gainage avant un an de pratique) ; antagonistes (A3-10). Les autres qualités ne sont pas entretenues : A.3.2 ne s'applique pas. | [ARTHUR] (H16) ; séance dure gardée : H12 ; défaut du linéaire long (niveau en bloc qui baisse) : retours d'utilisateurs, [Mountain Project] |
| A1b-5 | Ordre linéaire des accents : voir le tableau ci-dessous. Toutes les règles de sécurité (A3-1 à A3-13, A.8) valent pour les deux philosophies. | [ARTHUR] ; ordre base → force → puissance → résistance : [SYN] (Anderson, Bechtel) |
| A1b-6 | Objectif daté : il suit l'ordre linéaire (tableau A.2, ligne « Objectif daté ») avec le filet minimal, puis l'affûtage (A1-9). Ce n'est pas une troisième philosophie. | [ARTHUR] (H15) |

**Ordre linéaire des accents (premier cycle et suivants)** :

| Profil | Phase 1 | Phase 2 | Phase 3 | Source |
|---|---|---|---|---|
| Bloc | `technique` (avec base de volume facile) | `doigts` si la poutre est choisie, sinon `traction_gainage` | `puissance` | [ARTHUR] (H11, H12, H15) ; base, force, puissance : [SYN] (Anderson) |
| Voie | `technique` (avec continuité) | `doigts` si la poutre est choisie, sinon `traction_gainage` | `resistance` longue | [ARTHUR] (H11, H12, H15) ; [SYN] (Bechtel : lactique en dernier) |
| Moins d'un an de pratique | `technique` | `traction_gainage` | `endurance` | [ARTHUR] (H12) ; [AUD M-8] |

Technique et volume aérobie se réunissent dans une même séance (A3-9) : la phase 1 linéaire est la base de volume classique, où la technique se pratique (Anderson).

**Vérifications en linéaire** : W-13 (qualité non entretenue) et W-14 (accent) ne portent que sur l'accent de la phase et le filet ; une semaine de charge sans séance dure donne une information (« Cette semaine n’a pas de séance dure : garde un bloc limite pour ne pas perdre ton niveau. »), à numéroter dans `moteur-verification.md` par PHI-03.

---

## A.2 Ordre des accents selon le profil

Règle générale : force en premier, puissance ensuite, résistance en dernier, l'endurance de base avant tout travail congestionnant. [SYN] (Lattice : force en période de base ; Bechtel : capacités lentes, puissances rapides, lactique juste avant la performance ; consensus : base aérobie facile avant le travail congestionnant, jamais de sacrifice de la force).

### Tableau de départ (premier cycle)

Ce tableau vaut pour l'**accent tournant** ; en linéaire, voir A.1 bis (H15).

Décisions H11 et H12 du 08/12 : la phase 1 a la **technique** pour accent, et l'accent `doigts` (poutre) n'est proposé que si la poutre est choisie (`Profil.poutreChoisie`). C'est un choix d'Arthur (principe « l'habileté d'abord ») qui s'écarte de la règle générale « force en premier » des sources : il est marqué [ARTHUR]. **Prévu** : le code suit encore l'ancien tableau (replié sous les deux paragraphes qui suivent) jusqu'à la tâche PHI-02.

| Profil | Phase 1 | Phase 2 | Phase 3 | Source |
|---|---|---|---|---|
| **Bloc, cas général** (ex. bloqueur 7A visant 7B–7C) | `technique` | `puissance` | `resistance` (résistance courte : blocs triplés, à la minute, blocs longs) | [ARTHUR] (H12) ; puissance avant résistance : [SYN] |
| **Bloc, poutre choisie** | `technique` | `doigts` | `puissance` (résistance courte entretenue) | [ARTHUR] (H11, H12) ; doigts avant puissance : [SYN] |
| **Bloc, traction sous le repère, doigts au repère** | `technique` | `traction_gainage` | `puissance` | [ARTHUR] (H12) ; repère : [VER 3] ; ordre : [CDC] |
| **Voie, cas général** (7a visant 7b–7c) | `technique` | `endurance` (continuité, puissance aérobie) | `resistance` (résistance longue) | [ARTHUR] (H12) ; endurance avant résistance : [SYN] (Bechtel) |
| **Voie, poutre choisie** | `technique` | `doigts` | `resistance` longue (endurance entretenue : 2 séances sur 3, A.3.2) | [ARTHUR] (H11, H12), [CDC] |
| **Objectif daté** (bloc ou voie) | `technique` | `puissance` (bloc) ou `endurance` (voie) ; `doigts` à la place si la poutre est choisie | `resistance` courte ou longue, puis affûtage (A1-9) | [ARTHUR] (H12) ; [SYN] (Lattice : puissance 2 à 6 semaines avant ; lactique 3 à 8 semaines avant) |
| **Poutre choisie, expérience « aucune »** | comme ci-dessus ; la phase `doigts` n'utilise que les protocoles non maximaux (échelles 3-6-9, plan le plus simple, suspensions légères pieds au sol) | | | [SYN] (séquence prudente : 4 à 8 semaines au poids du corps avant le lest), [AUD B-3] |
| **Moins d'un an de pratique** | `technique` | `traction_gainage` | `endurance` (bloc limite dès qu'un an de pratique est atteint) | [ARTHUR] (H12) ; poutre après un an sans blessure : [SYN] (coachs Lattice) ; bloc limite à partir d'un an : [AUD M-8] |

**Une phase `technique` garde du dur (H12)** : chaque semaine de charge contient au moins une séance dure (bloc limite ; traction et gainage avant un an de pratique), et le travail technique se fait sur un terrain exigeant, pas seulement en volume facile. La grille technique (A.5) se remplit au début et à la fin de la phase, pour que le progrès se voie. La séance technique dure est ST-TEC-04 en bloc, ST-TEC-03 en voie (`seances-types.md`, PHI-01).

**Poutre non choisie (H11)** : aucune séance de poutre n'est générée et l'accent `doigts` n'est pas proposé (il reste choisissable). Les doigts restent **entretenus** chaque semaine de charge par du bloc dur à réglettes (A.3.2) : ST-DOI-06 (ou sa variante « entretien »), ou ST-PUI-02 « avec réglettes d’entretien » (`seances-types.md`, PHI-01). La poutre se choisit dans le profil, et à la création du cycle (O-13).

<details><summary>Ancien tableau (suivi par le code jusqu'à PHI-02)</summary>


| Profil | Phase 1 | Phase 2 | Phase 3 | Source |
|---|---|---|---|---|
| **Bloc, cas général** (ex. bloqueur 7A visant 7B–7C) | `doigts` | `puissance` | `resistance` (résistance courte : blocs triplés, à la minute, blocs longs) | [SYN] (« lecture bloc 7A vers 7B–7C : accents alternés doigts, puissance, résistance courte ; continuité à dose d'entretien ») |
| **Bloc, traction sous le repère, doigts au repère** | `traction_gainage` | `puissance` | `resistance` | Repère : [VER 3] (charge totale sur 2 répétitions ; rendements décroissants vers 165 % hommes, 135 % femmes). Doigts et traction pèsent du même ordre entre V4 et V8 : [SYN]. Ordre : [CDC] |
| **Voie, cas général** (7a visant 7b–7c) | `doigts` | `endurance` (continuité, puissance aérobie) | `resistance` (résistance longue) | [SYN] (« continuité et résistance longue montent en priorité sans abandonner la force » ; « un mésocycle sur trois met l'accent sur la résistance et la continuité » ; « le bloc limite reste hebdomadaire »). Placement endurance avant résistance : [SYN] (base aérobie avant congestion ; Bechtel). Ordre exact : [CDC] |
| **Objectif daté, bloc** | `doigts` | `puissance` | `resistance` courte, puis affûtage (A1-9) | [SYN] (Lattice : puissance 2 à 6 semaines avant ; Bosquet) |
| **Objectif daté, voie** | `doigts` | `endurance` | `resistance` longue, puis affûtage | [SYN] (lactique 3 à 8 semaines avant l'objectif, après la puissance) |
| **Expérience de poutre « aucune »** | `doigts`, avec les seuls protocoles non maximaux (échelles 3-6-9, plan le plus simple, suspensions légères pieds au sol) | comme le cas général | comme le cas général | [SYN] (séquence prudente : 4 à 8 semaines au poids du corps avant le lest), [AUD B-3] |
| **Moins d'un an de pratique** | `traction_gainage` | `endurance` | `puissance` (bloc limite dès qu'un an de pratique est atteint) | Poutre après un an sans blessure : [SYN] (coachs Lattice) ; bloc limite à partir d'un an : [AUD M-8]. Ordre : [CDC] |


</details>

**Notes**
- Les repères de force sont des moyennes de population, pas des seuils : écarts-types de 14 à 19 points [VER 3]. L'app les affiche comme « repère », jamais comme objectif à atteindre.
- Repères doigts disponibles : en voie, suspension maximale 7 s sur 20 mm, charge totale de 124 % (7a), 134 % (7b+), 138 % (7c) du poids du corps ; en bloc, seulement des tranches larges (lest moyen de 24,2 kg pour V5–V7, 38,4 kg pour V8–V11) [SYN]. Sans test, le profil est traité comme « sous le repère ».
- Repère traction : charge totale (corps + lest) sur 2 répétitions, en % du poids du corps : environ 145 % pour les hommes V7–V8, repère de rendements décroissants 165 % (hommes) et 135 % (femmes) [VER 3]. Le sexe n'est pas dans le profil : le repère n'est pas affiché par défaut ; chacun choisit dans son profil aucun repère (par défaut), le repère hommes ou le repère femmes (`Profil.repereTraction`, décision B14).

### Cycles suivants : règle de décision

Appliquée à la fin de chaque cycle, sur les tests de fin de phase (A.5) et la pyramide [SYN] (« règle de décision ») :

| Situation | Accent proposé pour la phase 1 du cycle suivant | Source |
|---|---|---|
| Test de doigts sous le repère de la cotation actuelle | `doigts` si la poutre est choisie ; sinon une information propose de la choisir (H11) | [SYN] |
| Tests de doigts et de traction au repère, mais cotation et taux de réussite qui stagnent sur le cycle | Garder l'ordre physique et mettre en avant le volet technique et tactique (A1-6) : 20 à 30 min d'exercices techniques par séance, une ou deux habiletés par mois | [SYN] (règle de décision ; Bridgewater : 20 à 30 min, une à deux habiletés par mois) |
| Test de traction sous le repère, doigts au repère | `traction_gainage` | [VER 3], [CDC] |
| Un test repère a baissé sur 2 semaines avec de la fatigue | Pas de nouveau cycle tout de suite : une semaine allégée de plus | [SYN] (« décharge si un test repère baisse sur 2 semaines avec fatigue ») ; Bechtel : 1 à 2 semaines de coupure si les chiffres baissent de façon répétée |
| Sinon | Même ordre que le cycle précédent | [CDC] |

Deux phases consécutives sur la même qualité de force ou de puissance (8 semaines) sont déconseillées : la BMC plafonne ces phases à 3 à 5 semaines [SYN]. Pour la résistance et l'endurance, deux phases de suite restent acceptables (BMC : 8 à 10 semaines) mais le travail lactique ne dépasse pas 8 semaines d'affilée [SYN].

---

## A.3 Semaines types

### A.3.1 Principes communs

| # | Règle | Source |
|---|---|---|
| A3-1 | Au moins 48 h entre deux séances maximales ; jamais deux jours de suite. En planification, la règle se lit en jours calendaires : deux séances maximales sont séparées d'au moins un jour sans séance maximale (mardi puis jeudi : oui ; mardi puis mercredi : non). | [SYN], [MOD] (`heuresEntreSeancesMax` 48). Lecture en jours : [CDC] |
| A3-2 | Au plus 2 séances de poutre intensive et 2 séances de bloc limite par semaine. | [SYN], [PLAN] |
| A3-3 | Au plus 3 séances avec poutre par semaine, tous types confondus. | [AUD I-8] |
| A3-4 | Au plus 4 jours de grimpe ou de poutre par semaine ; au moins 3 jours sans sollicitation des doigts. | [VER 9] (Hörst) |
| A3-5 | Chaque séance dure suit un jour de repos quand c'est possible ; une séance modérée d'un autre type peut suivre une séance dure dans les 24 h. | [SYN] (Lattice ; Bechtel) |
| A3-6 | Une séance manquée n'est pas rattrapée en fin de semaine. | [SYN] (Lattice), [MOD] |
| A3-7 | Ordre dans la séance : échauffement → technique (geste nouveau, à frais) → bloc nerveux (doigts, bloc limite, pan) → bloc capacité (résistance, continuité) → antagonistes et gainage → retour au calme et mobilité. | [SYN] (gabarit de séance ; Lattice : poutre, bloc de force, antagonistes ; Bechtel : habiletés, force, filières) |
| A3-8 | Gabarit de durée : échauffement général 10 min ; échauffement spécifique 15 à 20 min ; bloc nerveux 30 à 60 min ; bloc capacité 0 à 30 min ; antagonistes et gainage 10 à 15 min ; retour au calme 5 à 10 min. | [SYN] (gabarit de séance) |
| A3-9 | À ne pas réunir dans une même séance : force maximale et résistance congestionnante ; poutre maximale après un gros volume. Compatibles : doigts, bloc limite et antagonistes ; technique et volume aérobie. | [SYN] |
| A3-10 | Antagonistes : 2 séances courtes par semaine, après les jours de grimpe (jamais un jour de repos). | [VER 5] |
| A3-11 | Technique : 10 à 20 min d'exercice technique en début de séance, à chaque séance. | [SYN] (Bechtel, Hampton, Gresham) |
| A3-12 | Mobilité : viser environ 10 min par zone et par semaine (au-delà, pas de gain notable). | [SYN] (Ingram et al., 2024) |
| A3-13 | Résistance en voie : au plus 1 séance par semaine avec un profil « bloc », 2 avec un profil « voie ». Le générateur respecte ce plafond en choisissant les séances ; le moteur le vérifie (W-20). | Décision F2, point 13 ; [VER 4] (Lattice : 2 au plus) |

Le générateur respecte aussi, séance par séance, le plafond par semaine de chaque fiche (`maxParSemaine`) ; il ne place une séance que si elle tient dans ces plafonds, sinon il essaie la suivante de la liste, puis une séance de secours du même rôle, et à défaut laisse le jour en repos en le disant.

### A.3.2 Dose d'entretien des qualités hors accent

Une qualité est « entretenue » dans une semaine de charge si au moins une étape d'une séance de la semaine a cette qualité. Dose minimale :

| Qualité | Entretien minimal par semaine de charge | Source |
|---|---|---|
| `doigts` | 1 exposition : poutre courte si la poutre est choisie ; sinon bloc dur à réglettes, jamais de poutre (H11) | [SYN] (Lattice, entretien : une séance de doigts intense par semaine) |
| `traction_gainage` | 1 étape de traction ou de gainage | [CDC] |
| `puissance` | 1 séance de bloc limite (ou planche, intervalles de force) | [SYN] (« le bloc limite reste hebdomadaire ») |
| `resistance` | Bloqueur : 1 bloc de résistance ou d'endurance | [SYN] (Lattice : au moins une séance d'endurance par semaine pour un bloqueur) |
| `endurance` | 10 à 20 min de continuité facile en fin d'une séance | [SYN] (dose à 3 séances) |
| Grimpeur de voie | Au moins 2 séances sur 3 contiennent de l'endurance ou de la résistance | [SYN] (Lattice) |

### A.3.3 Rôles de séance

Pour lire les semaines types, chaque séance a un rôle [CDC, d'après les semaines types de la synthèse] :

| Rôle | Contenu | Dureté |
|---|---|---|
| **N** (nerveuse) | Bloc nerveux de l'accent ou d'entretien : poutre, bloc limite, pan, tractions lestées | dure, maximale |
| **C** (capacité) | Résistance ou endurance selon l'accent, précédée d'un bloc limite court ou d'une poutre d'entretien si l'accent est la résistance | dure, non maximale sauf bloc limite court |
| **L** (légère) | Technique, volume facile en 1 à 3 essais, continuité, mobilité | légère |
| **H** (hors grimpe) | Mobilité, gainage au sol ; aucune sollicitation des doigts (les antagonistes restent après les séances de grimpe, A3-10) | légère |

Les séances types que le générateur place pour chaque accent (technique comprise) et chaque nombre de séances sont dans `niveaux-de-detail.md` § 2.4 ; les tableaux ci-dessous en donnent le contenu.

### A.3.4 Trois séances par semaine (référence)

Jours conseillés : mardi, jeudi, samedi. [SYN] (semaine type à 3 séances, reprise telle quelle pour les accents doigts, puissance et résistance ; colonnes traction et endurance : [CDC] par analogie).

| Séance | Accent `doigts` | Accent `traction_gainage` | Accent `puissance` | Accent `resistance` | Accent `endurance` |
|---|---|---|---|---|---|
| **S1** mardi, N | Poutre maximale, bloc limite, antagonistes | Bloc limite, tractions (lestées si prérequis), antagonistes | Pan ou planche à la limite, mouvements dynamiques, poutre courte d'entretien | Bloc limite court, poutre d'entretien | Bloc limite, poutre d'entretien, antagonistes |
| **S2** jeudi, N ou C | Bloc limite ou intervalles de force, tirage et gainage | Intervalles de force ou bloc sans pieds, blocages, gainage | Bloc limite, force de tirage | C : 4 × 4, blocs triplés, circuits | C : 1 min / 1 min ou ARC, technique |
| **S3** samedi, L ou C | Volume technique (blocs en 1 à 3 essais) ou voies, continuité 10 à 20 min, mobilité | Volume technique, continuité, mobilité | Volume technique ou voies, continuité | Voies ou circuits longs, antagonistes | Voies ou volume de blocs, continuité longue, mobilité |

Lecture voie : la dernière séance de la semaine devient une séance de voies [SYN] (le générateur le fait quand le profil est « voie » et compte une salle de voie).

### A.3.5 Quatre séances par semaine

[SYN] (semaine type à 4 séances) :

| Jour | Rôle | Contenu |
|---|---|---|
| Lundi | N | Doigts, bloc limite selon l'accent, antagonistes |
| Mardi | L | Technique, volume facile ou continuité en voie, mobilité |
| Mercredi | — | Repos |
| Jeudi | N | Pan ou planche : puissance ou force appliquée, tirage et gainage |
| Vendredi | — | Repos |
| Samedi | C | Selon l'accent : résistance, ou séance de voies, falaise, projet |
| Dimanche | — | Repos |

Avec 4 séances, la quatrième sert l'endurance : continuité ou volume de voies en début de cycle, résistance longue 3 à 4 semaines avant un objectif en voie [SYN].

### A.3.6 Deux séances par semaine

[CDC], construit sur A3-1 à A3-11 : deux séances dures séparées d'au moins deux jours (mardi, samedi). L'entretien de toutes les qualités se fait par des étapes courtes.

| Séance | Accent nerveux (`doigts`, `traction_gainage`, `puissance`) | Accent capacité (`resistance`, `endurance`) |
|---|---|---|
| **S1** mardi, N | Accent (poutre ou tractions ou bloc limite), poutre ou bloc limite d'entretien, antagonistes | Bloc limite, poutre d'entretien, tractions, antagonistes |
| **S2** samedi, C | Technique 10 min, bloc limite ou intervalles de force, résistance courte (à la minute) ou continuité 10 à 20 min, antagonistes | Technique 10 min, accent capacité (blocs triplés, 4 × 4, 1 min / 1 min, voies), mobilité |

Avec deux séances, l'avertissement « qualité non entretenue » (W-14) est plus fréquent : c'est attendu, il reste une information.

### A.3.7 Cinq séances par semaine

[CDC], construit sur A3-4 (Hörst : 4 jours de grimpe ou de poutre au plus) : la cinquième séance est **hors grimpe** (décision B16).

| Jour | Rôle | Contenu |
|---|---|---|
| Lundi | N | Comme à 4 séances |
| Mardi | L | Technique, continuité, mobilité |
| Mercredi | — | Repos |
| Jeudi | N | Comme à 4 séances |
| Vendredi | H | Mobilité (grand écart, séance séparée), gainage au sol. Pas d'antagonistes ce jour-là : ils se font après les jours de grimpe [VER 5] |
| Samedi | C | Selon l'accent |
| Dimanche | — | Repos |

Le générateur propose de 2 à 5 séances par semaine, aux jours conseillés ci-dessus quand le profil les laisse libres ; sinon il prend les premiers jours disponibles, et s'il y a moins de jours que de séances, il fait moins de séances et le dit.

### A.3.8 Nombre de séances dures par semaine

| Séances par semaine | Séances dures au plus | Source |
|---|---|---|
| 2 | 2 | [CDC] |
| 3 | 3 | [SYN] (Lattice : chaque séance dure suit un jour de repos ; en accent résistance, S3 est elle aussi exigeante) |
| 4 | 3 | [SYN] (lundi, jeudi, samedi selon l'accent ; mardi léger) |
| 5 | 3 | [CDC] (5e séance hors grimpe) |
| 6 et plus | 3 | [CDC] |

Ce plafond s'ajoute à la règle des 48 h, qui ne vise que les séances maximales.

---

## A.4 Semaine allégée et affûtage

### Semaine allégée (semaine 4 de chaque phase)

| # | Règle | Source |
|---|---|---|
| A4-1 | La charge prévue de la semaine (Σ effort prévu × minutes) vise `(1 − réduction) ×` la moyenne des trois semaines de charge de la phase. Réduction par défaut 50 %, plage 40 à 60 %. | [SYN], [MOD] |
| A4-2 | On continue de grimper : même nombre de séances par défaut ; la réduction passe d'abord par le nombre de séries et la durée. | « Sans arrêter de grimper, moins de séances ou de séries » : [SYN]. Priorité aux séries : [CDC] |
| A4-3 | Concrètement, sur chaque étape : séries divisées par deux (arrondi au-dessus, au moins 1) ; durée des étapes en minutes multipliée par `(1 − réduction)` ; protocoles inchangés. Les étapes d'échauffement gardent leur durée (échauffement complet avant un effort maximal, décision F2, point 6) : la semaine allégée reste donc un peu au-dessus de la cible, et W-10 le signale en information. Fonction commune au générateur et aux écrans : `allegerSeance` (`src/regles/allegement.ts`). | [CDC] (application chiffrée de A4-1) |
| A4-4 | Quelques efforts intenses conservés : les séances maximales de la semaine de charge restent, à volume réduit ; effort prévu et dureté inchangés. La semaine allégée n'a jamais plus de séances maximales que la dernière semaine de charge de la phase. | [SYN] (Lattice : « quelques efforts intenses conservés »), [CDC] |
| A4-5 | Bloc : niveau flash plutôt que projet. La note « Semaine allégée : niveau flash plutôt que projet. » s'affiche sur les étapes de bloc limite ; en groupe, le nombre de blocs des objectifs est divisé par deux (arrondi au-dessus), avec la même note. | [SYN] (Lattice) ; mise en œuvre : [CDC] |
| A4-6 | Aucun protocole nouveau : seuls des protocoles déjà présents dans les semaines de charge de la phase. | [SYN] (Lattice) |
| A4-7 | Les modules d'objectifs spécifiques sont suspendus, sauf mobilité et prévention. | [CDC] |
| A4-8 | Les tests de fin de phase se placent en fin de semaine allégée (A.5). | [SYN] (« par mésocycle, en fin de décharge ») |

**Exemple chiffré** (A4-1 à A4-3, réduction 50 %) : semaines de charge à 1 500, 1 600 et 1 700 unités → moyenne 1 600 → cible de la semaine allégée 800. Une séance « Suspensions max + bloc limite » en semaine de charge : 4 séries de suspensions, bloc limite de 40 min, effort prévu 8. En semaine allégée : 2 séries, bloc limite de 20 min en flash, effort prévu inchangé.

### Affûtage (mode objectif daté)

| # | Règle | Source |
|---|---|---|
| A4-9 | Volume réduit de 40 à 60 % (50 % par défaut) ; intensité et nombre de séances maintenus. | [SYN] (Bosquet) |
| A4-10 | Concrètement : mêmes séances que la dernière semaine de charge, séries et minutes réduites comme en A4-3 (même fonction `allegerSeance`, sans la note de flash), effort prévu inchangé. | [CDC] |
| A4-11 | Une séance de doigts par semaine, à environ 80 % de l'effort maximal ; pas de séance de poutre intensive dans les 3 derniers jours avant l'objectif. | 80 % et « pas d'empilement juste avant » : [SYN] (Lattice). « 3 jours » : [CDC] |
| A4-12 | Aucun protocole nouveau, aucun test. | [SYN] (Lattice), [CDC] |

---

## A.5 Tests et progression d'une phase à l'autre

### Bilan de départ (H14)

Chaque cycle s'ouvre par un **bilan de départ** : une série de tests faite avant le cycle, pour comparer le début et la fin [ARTHUR] (H14). Il est **hors plan** : aucune séance de test n'est placée dans le cycle, et la règle F2 (un test n'est jamais dans une séance générée) reste vraie.

- **Rappel, sans blocage** : à la création du cycle (O-13), une annotation dit que l'app proposera le bilan sur Aujourd'hui (le cycle n'existe pas encore quand la fenêtre est ouverte). Sur Aujourd'hui : avant le début du cycle, la fiche « Fais ton bilan de départ » porte l'action principale « Faire mon bilan » ; pendant la semaine 1, une information avec le même bouton, sous la séance du jour. Même chose pour le bilan de fin, de la dernière semaine à 28 jours après la fin. « Plus tard » masque le rappel pour la journée. Le cycle démarre de toute façon [CDC].
- **Reprise du bilan de fin** : pour chaque test, un résultat enregistré dans les **28 jours** avant le début du cycle compte comme résultat de départ ; l'app ne propose que les tests qui manquent. Si rien ne manque : « Ton bilan de fin de cycle du {date} sert de départ. » Aucun résultat n'est recopié : le départ se calcule à partir des dates [ARTHUR] (règle « fin d'un cycle = début du suivant »), 28 jours : [CDC].
- **Repos avant la première séance** : si le bilan contient un test maximal (suspension maximale, traction lestée, powerslap), l'app conseille 48 h avant la première séance dure. « Terminer mon bilan » mène aux trois questions (effort, peau, douleur) et enregistre une séance renseignée hors plan, dure, avec les marqueurs des tests faits (H5) : la règle des 48 h et les quotas la voient [CDC, conséquence de A3-1].
- **Comparer** : à la fin du cycle, le bilan de fin montre chaque test « départ → fin » en texte, avec le sens du progrès ; les courbes restent en phase 6.

**La batterie, dans l'ordre de passage** (environ 1 h 30 tout compris ; elle peut se faire en deux jours, tests 1 à 3 puis 4 à 7). Un test sans ses prérequis n'est pas proposé ; « Je n'ai pas fait ce test » est toujours possible.

| # | Test | Pour qui | Fiche | Source |
|---|---|---|---|---|
| 0 | Échauffement en grimpant, puis mobilité : montée de pied, écart debout | Tous | existantes | [SYN], décision F2 |
| 1 | Suspension maximale 7 s sur 20 mm | Poutre choisie (H11) et prérequis de A.5 | existante | [SYN] (Lattice) |
| 2 | 2 blocs repères | Tous | `test-blocs-reperes` (à créer) | [SYN] |
| 3 | Powerslap : hauteur touchée d'une main après une traction explosive | Au moins 5 tractions strictes | `test-powerslap` (à créer) | [SYN] (Draper et al., 2011 ; Langer et al., 2023) |
| 4 | Traction lestée sur 2 répétitions si ses prérequis sont remplis, sinon tractions strictes au maximum | Tous | existantes | [VER 3], [SYN] |
| 5 | Suspension au poids du corps sur 30 mm, jusqu'à l'échec | Au moins 1 an de pratique, adulte ; pas besoin de choisir la poutre : une réglette fixe suffit | `test-suspension-poids-du-corps-30mm` (à créer) | [SYN] (batterie IRCRA ; Langer et al., 2023) |
| 6 | Suspension bras fléchis | Tous | existante | [SYN] (batterie IRCRA) |
| 7 | Grille technique : 10 points notés de 1 à 5, total sur 50 | Tous | `test-grille-technique` (PHI-01) | [ARTHUR] (H12) ; grille : [SYN] |

Le **bilan de fin de cycle** reprend la même batterie, dans la dernière semaine allégée, avec la même traction qu'au départ, plus les tractions cadencées. La grille technique en fait partie (PHI-01). Le test de 8 blocs en 50 minutes (somme de cotations) s'y ajoutera quand sa saisie existera (C-08).

### Tests de fin de phase (en fin de semaine allégée)

[SYN] (tableau de bord : par mésocycle, retest court ; par cycle, batterie complète). Un test maximal compte comme une **séance maximale** pour la règle des 48 h et pour les quotas [CDC, conséquence de A3-1].

Les tests sont des fiches de la banque marquées « test » (`src/donnees/bibliotheque/tests.ts`). Un test n'est **jamais placé dans une séance générée** : il ne se choisit qu'à la main (décision F2, point 1). Les tests de fin de cycle servent à suivre la courbe de progression, sans changer le programme suivant (décision F2).

| Test | Quand | Prérequis | Protocole de test | Source |
|---|---|---|---|---|
| Suspension maximale 7 s, deux bras, 20 mm, semi-arqué ou main ouverte (jamais en arqué complet), charge totale en % du poids du corps | Fin de chaque phase | Ceux des suspensions max lestées : 2 ans de pratique, poutre régulière, 15 s sur 25 mm, adulte | Échauffement, puis 4 à 8 essais ; paliers de 7 s avec 2 min de repos, 5 kg au plus par palier ; sans échec au 8e essai, refaire le test un autre jour en partant plus haut | [SYN] (Lattice ; Crimpd), prérequis : [CDC] alignés sur `doigts-suspensions-max-lestees` ; conditions strictes : décision F2 |
| Traction lestée sur 2 répétitions, charge totale en % du poids du corps | Fin de chaque phase | 10 tractions strictes, 2 ans, adulte | 3 min entre essais ; départ au dernier résultat moins 10 % (au premier test, lest de 10 % du poids du corps) ; paliers de 5 kg, puis 2,5 kg près du maximum ; 8 essais au plus ; sans échec, refaire un autre jour en partant plus haut | [VER 3] ; conditions strictes : décision F2 |
| Tractions strictes au maximum | Fin de chaque phase (sert aussi au profil) | Aucun | — | [SYN] (tests sans capteur) |
| 1 à 2 blocs repères | Fin de chaque phase | Aucun | Mêmes blocs retentés | [SYN] |
| Suspension bras fléchis à deux bras ; tractions cadencées à 15 par minute | Fin de cycle, pour la courbe | Aucun | — | [SYN] (batterie IRCRA) |
| Test d'endurance de terrain : 8 blocs différents en 50 min, sans aller à l'échec (somme des cotations des 8 plus durs) | Fin de cycle, pour la courbe | Aucun | — | [SYN], décision F2 |
| Pyramide de croix et taux de réussite par cotation | Fin de cycle (calculés, pas testés) | — | — | [SYN] |
| Grille technique (10 items notés de 1 à 5) | Toutes les 4 à 6 semaines | — | — | [SYN] |
| Mobilité au mètre ruban : montée de pied, écart debout ; épaules mains dans le dos en contrôle facultatif | Tous les 2 à 3 mois | — | — | [SYN], décision F2 |

Les blocs repères, la pyramide et la grille technique n'ont pas de fiche de test ; la grille technique en aura une (H12, tâche C-08). Le test de suspension maximale n'est proposé que si la poutre est choisie (H11). Sans les prérequis du test maximal de doigts, l'app propose seulement les tests sans prérequis et la question du test de 15 s sur 25 mm (qui sert de porte d'entrée) [CDC]. Entre deux tests, l'estimation de Bechtel peut servir une fois par mois : (secondes tenues × charge totale × 0,0333) + charge totale, à partir d'une tenue de 5 à 10 s [SYN].

Courbes de progression : Prévu, phase 6.

### Règles de progression

| # | Règle | Source |
|---|---|---|
| A5-1 | Charge de poutre : marge constatée supérieure à la cible deux séances de suite → proposer +1,25 à 2,5 kg ; marge inférieure → proposer −2 à 5 kg ou une réglette plus grande. | [SYN], [MOD] (`ajustementCharge`) ; palier de 1,25 kg : [SYN] (Mundry, seule règle testée) |
| A5-2 | Changement de protocole quand la charge ne monte plus sur 2 à 3 séances, ou à la fin de la phase ; jamais au milieu de la phase sans raison (douleur, stagnation). | [SYN] |
| A5-3 | Passage de l'expérience de poutre de « aucune » à « occasionnelle » : proposé (jamais imposé) après un cycle complet de 8 semaines d'échelles 3-6-9 ; de « occasionnelle » à « régulière » : au choix de l'utilisateur. | « Aucune → occasionnelle » : [AUD, couverture]. « Occasionnelle → régulière » : [CDC] |
| A5-4 | Séquence prudente sur poutre : 4 à 8 semaines au poids du corps (réglette minimale de Hörst ou échelles), puis 4 semaines de suspensions lestées de 10 s avec 3 s de marge sur 18 à 20 mm, puis réglette minimale ou intermittent à 80 % si l'objectif est la voie. | [SYN] |
| A5-5 | Technique : zéro faute sur deux séances de suite → durcir (angle, taille des prises, cotation) ; une même habileté pendant une dizaine de séances avant d'en changer ; une à deux habiletés par mois. | [SYN] (Bechtel, Bridgewater) |
| A5-6 | Charge hebdomadaire : une hausse de plus de 10 % d'une semaine de charge à la suivante est signalée. C'est un repère prudent, pas un seuil validé. | [SYN] (document régional FFME) |
| A5-7 | Aucun ratio charge aiguë / charge chronique, aucune « zone » de charge. La monotonie s'affiche sans seuil. | [SYN] (Impellizzeri ; Haddad : pas de seuil chiffré) |
| A5-8 | Objectifs spécifiques : test repère du module en fin de phase ; le module est reconduit à la phase suivante ou remplacé, au choix de l'utilisateur. | [MOD] (`testRepereId`), [CDC] |

---

## A.6 Séance de groupe : même intention que la version solo

Une séance planifiée a deux versions prêtes, solo et groupe (sauf les séances à la maison, sans version groupe : décision B19) ; le mode se choisit le jour même [MOD]. Règles pour que la version groupe garde l'intention :

| # | Règle | Source |
|---|---|---|
| A6-1 | Même qualité dominante, même dureté. | [CDC] |
| A6-2 | Mêmes marqueurs à quota (`maximale`, `poutre_intensive`, `bloc_limite`, `pan_gullich`, `poutre`). Les marqueurs de la version groupe se déduisent de ses objectifs et de son mini-bloc, ils ne se saisissent pas. | [CDC] ; « rien de calculable n'est stocké » : CLAUDE.md |
| A6-3 | 1 à 3 objectifs globaux. | [MOD], [PLAN] |
| A6-4 | Chaque objectif borne le volume : nombre de blocs **et** nombre d'essais maximum par bloc, ou nombre de passages. Exemple : OG-01 « 3 blocs à ta limite, 4 essais max chacun » (3 blocs × 4 essais, décision B20). | [CDC] |
| A6-5 | Chaque objectif reprend la difficulté et le repos de la fiche solo correspondante, exprimés en écart de cotation et en minutes. Bloc limite : 1 à 2 cotations au-dessus du niveau après travail, 4 min de repos conseillé (3 à 5). Intervalles de force : 1 à 2 cotations sous le maximum, 3 min. Blocs triplés : niveau flash, 1 min entre passages, 3 min entre séries. | [SYN] (fiches et minuteurs : 4 min entre essais de bloc limite, plage 3 à 5) |
| A6-6 | Le repos pris pendant l'essai des autres compte, mais le chrono de repos conseillé reste affiché pour les objectifs maximaux. | [AUD, couverture groupe] |
| A6-7 | Ce qui ne se fait pas à plusieurs (poutre, tractions lestées, chronos individuels) va dans un mini-bloc solo de 10 à 15 min, avant la grimpe pour la poutre (doigts frais), après pour les antagonistes. | [MOD] (`miniBloc` 10 à 15 min, `moment`), placement : [SYN] (travail intense à frais) |
| A6-8 | Les objectifs de groupe se prêtent aux formats à plusieurs, sans élimination : tour de rôle sur un même bloc, observateur qui compte les fautes de pied, bloc imposé par un partenaire. | [AUD, couverture groupe], [SYN] (comptage des contacts de pied, Kettle) ; sans élimination : décision F2 |
| A6-9 | En semaine allégée, chaque objectif garde sa nature (et donc ses marqueurs, pour rester aligné sur la version solo) mais son nombre de blocs et sa cible sont divisés par deux (arrondi au-dessus), avec la note « Semaine allégée : niveau flash plutôt que projet. ». L'objectif OG-11 (« Flasher 3 blocs de ton niveau, 2 essais max ») reste disponible pour qui veut alléger davantage à la main. | [SYN] (Lattice : flash plutôt que projet), division : [CDC] |

Correspondances entre fiches solo et objectifs de groupe : voir `seances-types.md`.

---

## A.7 Objectifs spécifiques

Le générateur ne place pas de module d'objectif spécifique : on les choisit ensuite pour chaque phase (fenêtre « Objectifs de la phase », O-09) ; l'assistant pourra les placer (Prévu, phase 5).

| # | Règle | Source |
|---|---|---|
| A7-1 | 0 à 2 objectifs spécifiques par phase. | [PLAN], [MOD] (`objectifsPersoIds` 0 à 2) |
| A7-2 | Un objectif = un module de 10 à 15 min, 1 à 2 fois par semaine. | [PLAN], [MOD] |
| A7-3 | Proposables seulement si les prérequis sont remplis et si aucune contre-indication ne figure dans les douleurs déclarées ; sinon proposer l'objectif de prévention de remplacement (en général OS-03, prévention des épaules). | [MOD] (`objectifsProposables`) |
| A7-4 | Deux objectifs de la même phase ne portent pas le même marqueur à quota. | [MOD] |
| A7-5 | Placement : module de force (doigts, traction) en début de séance dure, juste après l'échauffement, et jamais un jour léger ; module de mobilité ou de prévention en fin de séance ou un jour léger ; module mental selon son terrain. | Travail intense à frais : [SYN]. Jour léger interdit aux modules de force : conséquence de A3-1 [CDC] |
| A7-6 | Le module compte dans la charge (minutes × effort prévu) et ses marqueurs comptent dans les quotas de la semaine. | [MOD] |
| A7-7 | Suspendus en semaine allégée et en affûtage, sauf mobilité et prévention. | [CDC] |
| A7-8 | Un objectif dont la fiche est hors génération (une valeur clé reste à vérifier) n'est jamais proposé automatiquement : il se choisit à la main seulement, avec son avertissement. | Décision F2 ; `src/donnees/objectifsSpecifiques.ts` |

### Le catalogue des objectifs (`src/donnees/objectifsSpecifiques.ts`)

| Objectif | Fiche du module | Placement | Contraintes | État |
|---|---|---|---|---|
| OS-01 Bidoigts | `doigts-abrahangs` (10 min ; 20 tenues, dont 8 en bidoigts) | Jour léger, au moins 6 h après ou avant toute autre séance | Charges faibles seulement : les bidoigts exposent les lombricaux [SYN] ; jamais de bidoigt lesté | Disponible |
| OS-02 Traction à un bras | `traction-prises-decalees` (15 min, 10 tractions strictes) | Séance dure, après la grimpe | Hörst : 2 à 3 jours par semaine, décalage augmenté dès 5 répétitions propres [SYN] | Disponible ; test repère : tractions propres au maximum |
| OS-03 Prévention des épaules | `antagonistes-legers` (10 min) | Après une séance de grimpe | [VER 5] | Disponible ; objectif de remplacement des autres |
| OS-04 Prévention des coudes | `antagonistes-legers` (extenseurs du poignet) | Après une séance de grimpe | Aucun protocole propre au coude dans les sources | Partiel |
| OS-05 Peur de la chute en voie | `mental-ecole-de-vol` (20 min ; voie, tête, assureur formé) | Séance en voie | Formation à l'assurage dynamique et à la chute en tête exigée [SYN]. 20 min dépasse le format : S-24 le signale en information | Disponible |
| OS-06 Souplesse de hanches | `mobilite-hanches-module` (12 min) | Fin de séance ou jour léger | 8 à 12 semaines avant un progrès mesurable [SYN] | Disponible ; test repère : écart debout |
| OS-07 Arqués | `doigts-arque-doux-mur` (faible charge, au mur, prises faciles) | — | Hörst proscrit l'arqué complet sur poutre ; force sur A2 multipliée par environ 31,5 ; flexion de l'articulation moyenne sous 80 à 90° [SYN] | À la main seulement, jamais automatique (décision F2) |
| OS-08 Front lever | `traction-front-lever-tenues` | — | Gainage au sol : travail de soutien, pas un levier principal [SYN] | À la main seulement (fiche d'essai, pas encore validée par Arthur) |
| OS-09 Planche de gymnastique (préparation) | `gainage-planche-gym-preparation` (appui incliné) | — | La planche complète n'est pas visée (décision F2) | À la main seulement (fiche d'essai, pas encore validée par Arthur) |
| OS-10 Peur de la chute en bloc | `mental-chute-bloc-progressive` (15 min ; 50, 80 puis 100 cm au plus, avec un partenaire) | — | Apprendre d'abord à se réceptionner | À la main seulement (hauteurs pas encore validées par Arthur) |

Les messages des objectifs à la main sont dans le catalogue (`avertissementALaMain`) et s'affichent tels quels.

---

## A.8 Règles de sécurité transversales (rappel)

Le moteur (`moteur-verification.md`) les applique toutes. Principe : **avertir, jamais bloquer** [PLAN], [MOD].

- Signaux d'arrêt immédiat et consultation : claquement dans un doigt, douleur aiguë soudaine à la base d'un doigt, gonflement ou ecchymose, tendon qui fait saillie, impossibilité de fléchir ou d'étendre complètement, genou qui gonfle ou se bloque, épaule instable, engourdissements [SYN].
- Signaux de réduction de charge : douleur au-dessus de 2 sur 10 pendant l'effort ou plus de 10 min après, raideur articulaire inhabituelle le lendemain, douleur du coude à la préhension [SYN].
- Conduite en réduction : supprimer arqué, pan Güllich, trous et efforts maximaux pendant 1 à 2 semaines, garder de la grimpe facile indolore, consulter sans amélioration nette en 14 jours [SYN].
- Signaux de séance de force : fin du bloc de force si deux essais de suite sont nettement moins bons que le meilleur [SYN].
- L'app n'attribue jamais de grade de lésion [SYN].
- Sommeil : moyenne de 3 nuits sous 7 h → transformer la séance maximale en séance technique ou de volume [SYN].
- Questionnaire du matin : deux items dans le rouge ou une douleur signalée → séance allégée [SYN].
- Les douleurs déclarées et datées sont la seule source des règles de douleur (décision G2) ; le générateur écarte les fiches contre-indiquées pour les zones douloureuses du jour.
- Le générateur rend tous les avertissements du moteur sur le plan proposé, sans en masquer aucun ; le plan reste un brouillon tant qu'on ne l'enregistre pas.

---

## Écarts relevés avec le code (07/12)

Prévu, décisions du 08/12 : le tableau de départ (A.2), l'entretien des doigts sans poutre (A.3.2) et la règle des cycles suivants appliquent H11 et H12 ; le code suit encore l'ancien tableau jusqu'aux tâches PHI-01 et PHI-02 (`docs/backlog-v2.md`). Sinon, aucun écart sans décision qui l’explique. À noter : l’objectif OS-05 utilise la fiche `mental-ecole-de-vol` (20 min) ; la version courte de 15 min (`mental-chute-module-voie`) existe mais reste hors génération en attendant la validation d’Arthur.
