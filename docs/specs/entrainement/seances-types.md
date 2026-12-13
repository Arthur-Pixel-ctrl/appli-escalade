# C. Séances types

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Catalogue de séances prêtes à glisser dans un plan (`src/donnees/seancesTypes.ts`, objectifs de groupe dans `src/donnees/objectifsGroupe.ts`). Chaque séance a une version solo (déroulé ordonné de fiches de la bibliothèque) et, en général, une version groupe (1 à 3 objectifs de groupe, plus un mini-bloc solo de 10 à 15 min si besoin). Le générateur de plan, le menu « Ajouter une séance type » et l'assistant y piochent (banque d'exercices, F3).

**Règles du catalogue**
- Seules des fiches existantes de `src/donnees/bibliotheque/` et proposables par le générateur sont citées, aucune fiche `exclureDeLaGeneration` ni fiche de test (contrôlé par `seancesTypes.test.ts`).
- Durées : celles des fiches (`dureeMin`), sauf réglage indiqué entre parenthèses. Le total est indicatif et déduit, jamais stocké.
- Marqueurs, prérequis et contre-indications de la séance : **déduits** des fiches (union ; pour les prérequis, le plus exigeant de chaque champ), jamais saisis. Ils sont donnés ici pour relecture.
- Chaque séance respecte les vérifications S du moteur : échauffement avant l'effort nerveux, effort nerveux avant le travail congestionnant, pan en début de séance, bloc nerveux de 60 min au plus, solo et groupe de même intensité.
- Rôles : N (nerveuse), C (capacité), L (légère), H (hors grimpe) — voir `regles-planification.md`, A.3.3.
- Sources : celles des fiches. Les assemblages sont des choix de conception [CDC] construits sur le gabarit de séance de la synthèse [SYN] (échauffement, technique, bloc nerveux, capacité, antagonistes, retour au calme).
- Chaque séance a une **recommandation** d'une ligne (120 caractères au plus), affichée telle quelle au niveau Simple ; textes dans `docs/specs/niveaux-de-detail.md` § 2.5. Toute séance dont le solo porte `bloc_limite` dit « essais max ».

**Variantes**
- Une variante donne le déroulé solo complet de remplacement et, si besoin, le mini-bloc de groupe de remplacement.
- **Toute variante a sa propre recommandation** (champ obligatoire), différente de celle de la séance : une variante change toujours le déroulé, et la recommandation de la séance ne peut pas le dire.
- **Toute variante a un nom lisible** (`libelle`, obligatoire, sans « _ »). Le menu « Ajouter une séance type » affiche « nom de la séance · nom de la variante » (par exemple « Suspensions max + bloc limite · lestée »), jamais l'identifiant.
- **Le nom de la séance ne suit pas la variante** : un seul nom par séance type, vrai pour toutes ses variantes ; les étapes et la recommandation disent quel protocole est prévu.
- Une séance planifiée garde le nom et la recommandation recopiés à sa création (champs modifiables) : un changement du catalogue ne les reprend jamais automatiquement, pour ne pas écraser un texte retouché par l'utilisateur.

**Convention pour la version groupe** : l'échauffement se fait en commun, en grimpant (20 à 30 min, du plus facile au plus dur ; texte affiché « Échauffement en commun : 20 à 30 min de grimpe de plus en plus dure »), avant le mini-bloc et les objectifs. Il n'est pas compté dans le mini-bloc ni stocké. Le mini-bloc `avant` se fait après cet échauffement, doigts frais ; le mini-bloc `après` à la fin.

---

## C.1 Objectifs de groupe

Chaque objectif reprend la difficulté, le volume et le repos d'une fiche (`ficheReference`) [CDC, d'après les fiches citées]. Les champs sont ceux de `ObjectifGroupe` (`cible`, `compte`, `ficheReference`, `blocs`, `essaisMaxParBloc`, `ecartCotation`, `reposConseilleS`, `accents`) ; la passerelle C-01 les convertit en version groupe enregistrée. `ecartCotation` est donné par rapport au niveau maximal, seulement quand la fiche s'exprime ainsi [MOD]. Les 21 objectifs sont proposés dans la fiche de la séance (3 au plus par séance).

| Code | Libellé affiché | Fiche de référence | `cible` / `compte` | Volume et borne | `ecartCotation` | Repos conseillé | `accents` | `marqueurs` |
|---|---|---|---|---|---|---|---|---|
| **OG-01** | 3 blocs à ta limite, 4 essais max chacun | `puissance-bloc-limite` | 3 / `blocs_notes` | 3 blocs × 4 essais ≈ 12 essais, l'équivalent des 40 min de la fiche à 4 min de repos | [+1, +2] | 240 s | doigts, traction_gainage, puissance | maximale, bloc_limite |
| **OG-02** | 6 blocs connus, 3 passages chacun | `puissance-intervalles-force` | 6 / `blocs_notes` | 6 × 3 passages | [−2, −1] | 180 s | puissance, traction_gainage | maximale |
| **OG-03** | Flasher 3 blocs juste sous ton niveau | `groupe-flash-defi` | 3 / `flashs` | 3 blocs, 1 essai compté chacun | — | 120 s | — (volet technique) | — |
| **OG-04** | 6 blocs triplés à ton niveau flash | `resistance-boulder-triples` | 6 / `blocs_notes` | 6 blocs × 3 passages, 1 min entre passages | — (niveau flash, terrain raide) | 180 s entre blocs | resistance | — |
| **OG-05** | 4 séries de 4 blocs enchaînés | `resistance-4x4-blocs` | 4 / `blocs_notes` (une série = un bloc noté) | 4 séries | — (un peu sous ton niveau à vue) | 240 s | resistance | — |
| **OG-06** | Traversée à deux : 1 min chacun, 10 fois | `endurance-1-on-1-off` | 10 / `blocs_notes` | 10 passages d'une minute ; le repos est le passage de l'autre | — (2 cotations sous ton niveau à vue) | 60 s | endurance | — |
| **OG-07** | 15 min de blocs faciles enchaînés en relais | `endurance-continuite-fin-de-seance` | 1 / `blocs_notes` | 10 à 20 min | — (facile, congestion à peine perceptible) | — | endurance | — |
| **OG-08** | Pieds silencieux : l'autre compte les bruits | `groupe-contacts-a-deux` | 4 / `blocs_notes` | 4 blocs faciles ; on refait si un pied claque | [−3, −2] | 120 s | — (volet technique) | — |
| **OG-09** | 4 blocs moyens, 4 fois chacun, de plus en plus propre | `technique-volume-blocs` | 4 / `blocs_notes` | 4 × 4 | — (difficulté moyenne) | 120 s, 300 s entre blocs | — (volet technique) | — |
| **OG-10** | 5 blocs connus sans lâcher les pieds | `gainage-blocs-pieds-colles` | 5 / `blocs_notes` | 5 blocs | — (blocs connus, raides) | 120 s | traction_gainage | — |
| **OG-11** | Flasher 3 blocs de ton niveau, 2 essais max | — (option manuelle pour alléger davantage une semaine allégée, A6-9) | 3 / `flashs` | 3 × 2 essais | — (niveau flash) | 240 s | puissance, doigts | — |
| **OG-12** | 4 blocs jamais faits, 3 essais chacun | — (« Trois essais », Climb Strong, synthèse ; trou T-05) | 4 / `blocs_notes` | 4 × 3 essais | — (niveau à vue +1 ou +2) | 180 s | — (volet technique) | — |
| **OG-13** | 3 blocs sur la planche, 4 essais max chacun | `puissance-planche` | 3 / `blocs_notes` | 3 tranches de 15 min, 4 essais au plus par tranche (15 min à 4 min de repos) | — | 240 s après un essai dur, 90 s après une chute rapide | puissance, doigts | maximale, bloc_limite |
| **OG-14** | Un bloc facile sans les pieds, 4 séries de 3 | `puissance-bloc-sans-pieds` | 4 / `blocs_notes` | 4 × 3 passages | [−6, −5] | 180 s | puissance, traction_gainage | maximale |
| **OG-15** | Bloc à la minute : 8 départs | `resistance-a-la-minute` | 8 / `blocs_notes` | 8 départs, chacun son chrono | — | reste de la minute | resistance | — |
| **OG-16** | Blocs longs : 3 séries de 4 passages | `resistance-capacite-anaerobie` | 3 / `blocs_notes` | 3 × 4 passages de 30 à 50 s ; tomber sur un quart au plus | — | 120 s ; 600 s entre séries | resistance | — |
| **OG-17** | Deux blocs enchaînés, 4 passages en relais | `resistance-enchainement-deux-blocs` | 4 / `blocs_notes` | 4 passages de 60 à 90 s | — (niveau à vue ou juste en dessous) | 300 s | resistance | — |
| **OG-18** | Voies faciles : 3 séries de 3 voies | `endurance-4x4-voies` | 3 / `blocs_notes` | 3 × 3 voies | — (5 cotations sous ton niveau flash) | 480 s | endurance | — |
| **OG-19** | 4 blocs déjà réussis, parmi tes plus durs : 3 essais max | `groupe-trois-essais-tour-de-role` | 4 / `blocs_notes` | 4 blocs × 3 essais = 12 essais durs au plus, comme OG-01 ; au moins 3 min entre deux de ses essais | [−1, 0] | 180 s | puissance, doigts | maximale, bloc_limite |
| **OG-20** | Ajout de mouvement : 3 manches | `groupe-ajout-de-mouvement` | 3 / `blocs_notes` (une manche = un bloc noté) | 3 manches | [−3, −2] | 120 s | — (volet technique) | — |
| **OG-21** | Beta miroir : 4 blocs | `groupe-beta-miroir` | 4 / `blocs_notes` | 4 blocs, 3 passages au plus chacun | — (niveau flash) | 120 s | — (volet technique) | — |

**Champs `blocs` et `essaisMaxParBloc`** : `blocs` vaut `cible` pour tous les objectifs. `essaisMaxParBloc` est la borne de sécurité affichée pendant la séance ; S-22 l'exige, avec `blocs`, pour tout objectif à marqueur maximal. Valeurs : OG-01 → 4 ; OG-02 → 3 ; OG-03 → 1 ; OG-11 → 2 ; OG-12 → 3 ; OG-13 → 4 ; OG-14 → 3 (une série notée comme un bloc) ; OG-19 → 3. Les autres n'en ont pas.

Les marqueurs ne sont pas saisis : ils viennent de la fiche de référence (A6-2). OG-11 et OG-12 n'ont pas de fiche de référence : marqueurs vides. Les fiches `groupe-*` (OG-03, OG-08, OG-19 à OG-21) sont des jeux à plusieurs, sans élimination.

**Exemple de séance de groupe** (`src/donnees/seanceGroupeExemple.ts`) : l'objectif dur est « 3 blocs durs à réglettes, 4 essais max chacun » (OG-01, B20). Un objectif « blocs durs » ne dépasse pas 12 essais durs, l'intention de la fiche solo de bloc limite.

---

## C.2 Catalogue

28 séances, 5 variantes (dont ST-DOI-06, ST-TEC-04 et deux variantes sans poutre, ajoutées par PHI-01 le 13/12 pour H11 et H12). Pas de version groupe pour ST-DOI-05, ST-TEC-03 et ST-HOR-01.

### Doigts

**ST-DOI-01 · Doigts découverte + bloc limite** — qualité `doigts`, rôle N, dure. Pour une expérience de poutre « aucune ».

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `doigts-echelles-3-6-9` | 7 |
| 3 | `puissance-bloc-limite` | 40 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **92** |

Marqueurs : poutre, maximale, bloc_limite. Prérequis : 1 an. Contre-indications : doigts, poignet, coude, épaule, genou.
Groupe : mini-bloc `avant` [`doigts-echelles-3-6-9`] (7 min) ; objectifs OG-01.

**ST-DOI-02 · Suspensions max + bloc limite** — `doigts`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `echauffement-doigts-poutre` | 8 |
| 3 | `doigts-reglette-minimale-lopez` | 7 |
| 4 | `puissance-bloc-limite` | 40 |
| 5 | `antagonistes-lattice` | 20 |
| | **Total** | **110** |

Marqueurs : poutre, maximale, poutre_intensive, bloc_limite. Prérequis : 2 ans, poutre occasionnelle, 15 s sur 25 mm, adulte. Contre-indications : doigts, poignet, coude, épaule, genou.
Variante `lestee`, nom lisible « lestée » (poutre régulière) : `doigts-suspensions-max-lestees` à la place de l'étape 3 ; en groupe, même remplacement dans le mini-bloc. Prérequis : poutre régulière. Recommandation : « Suspensions max lestées sur 18 à 20 mm, 3 s de marge, puis bloc à ta limite : 4 essais max par bloc. » La réglette et la marge de 3 s viennent de la fiche López : la marge est la borne de sécurité d'une suspension lestée.
Variante `entretien`, nom lisible « entretien » (semaine d'accent résistance ou endurance) : étape 4 réglée à 20 min (`reglages.dureeMin: 20`, « bloc limite court » [SYN]) → total 90 ; solo seulement. Recommandation : « Suspensions max sur réglette minimale, puis bloc limite court (20 min) : 4 essais max par bloc. »
Groupe : mini-bloc `avant` [`echauffement-doigts-poutre`, `doigts-reglette-minimale-lopez`] (15 min) ; objectifs OG-01.

**ST-DOI-03 · Réglette minimale (Hörst) + gainage** — `doigts`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `echauffement-doigts-poutre` | 8 |
| 3 | `doigts-reglette-minimale-horst` | 31 |
| 4 | `gainage-blocs-pieds-colles` | 15 |
| 5 | `antagonistes-legers` | 10 |
| | **Total** | **99** |

Marqueurs : poutre, maximale, poutre_intensive, arque. Prérequis : 2 ans, poutre occasionnelle, 15 s sur 25 mm. Contre-indications : doigts, poignet, coude, épaule.
Groupe : le protocole de Hörst (31 min) ne tient pas dans un mini-bloc : mini-bloc `avant` [`echauffement-doigts-poutre`, `doigts-reglette-minimale-lopez`] (15 min, même intention : suspension maximale sur réglette minimale) ; objectifs OG-10. Le prérequis `adulte` s'ajoute en groupe (fiche López).

**ST-DOI-04 · Doigts en force-endurance + 1 min / 1 min** — `doigts`, C, dure. Utile en voie après une phase de force [SYN].

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `echauffement-doigts-poutre` | 8 |
| 3 | `doigts-repeaters-7-3` | 9 |
| 4 | `technique-un-seul-contact` | 10 |
| 5 | `endurance-1-on-1-off` | 19 |
| 6 | `antagonistes-legers` | 10 |
| | **Total** | **91** |

Marqueurs : poutre, poutre_intensive. Prérequis : 1 an, poutre occasionnelle. Contre-indications : doigts, poignet, coude, épaule.
Groupe : mini-bloc `avant` [`echauffement-doigts-poutre`, `doigts-repeaters-7-3`] (17 min, au-delà des 15 min du modèle : à accepter ou à raccourcir) ; objectifs OG-06.

**ST-DOI-05 · Doigts légers à la maison** — `doigts`, L, légère. Jour léger ; au moins 6 h avant ou après toute autre séance.

| # | Fiche | min |
|---|---|---|
| 1 | `doigts-abrahangs` | 10 |
| 2 | `mobilite-etirements-du-soir` | 20 |
| | **Total** | **30** |

Marqueurs : poutre, bidoigts. Prérequis : aucun. Contre-indications : doigts.
Groupe : sans objet (séance à la maison, B19).

**ST-DOI-06 · Doigts sans poutre : bloc dur à réglettes** — `doigts`, N, dure. La séance de doigts quand la poutre n'est pas choisie (H11) : elle remplace ST-DOI-01 et ST-DOI-02 dans le générateur, et entretient les doigts chaque semaine de charge (A.3.2).

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `doigts-bloc-reglettes` (nouvelle) | 40 |
| 3 | `antagonistes-legers` | 10 |
| | **Total** | **85** |

Marqueurs : maximale, bloc_limite. Prérequis : 1 an. Contre-indications : doigts, poignet, coude, épaule. Recommandation : « Bloc dur à réglettes, en semi-arqué : 4 essais max par bloc, 3 à 4 min de repos. »
Variante `entretien`, nom lisible « entretien » (semaine d'accent qui n'est pas `doigts`, à la place de la variante « entretien » de ST-DOI-02) : étape 2 réglée à 20 min (`reglages.dureeMin: 20`) → total 65 ; solo seulement. Recommandation : « Bloc dur à réglettes, court (20 min), en semi-arqué : 4 essais max par bloc. »
Groupe : objectifs OG-01 (la consigne de la fiche dit de choisir des blocs à réglettes).

**Nouvelle fiche `doigts-bloc-reglettes` · « Bloc dur à réglettes »** — qualité `doigts`, forme `essais`, repos 210 s, 40 min, preuve « Avis de coach ».
- Consigne : « Des blocs durs, proches de ta limite, choisis pour leurs réglettes. Tiens-les en semi-arqué, sans forcer l’arqué complet. 4 essais par bloc au plus, 3 à 4 min de repos entre deux essais. Arrête dès que tes doigts ou ta précision baissent : deux essais de suite nettement moins bons que le meilleur. »
- Source : Eric Hörst, bloc limite (`https://trainingforclimbing.com/limit-bouldering-for-building-max-climbing-strength-and-power/`) ; dose d'entretien de Lattice, une séance de doigts intense par semaine (synthèse, `docs/theorie-entrainement.md`, A.3.2).
- Prérequis : 1 an de pratique. Contre-indications : doigts, poignet, coude, épaule. Marqueurs : maximale, bloc_limite (elle compte dans les 2 séances de bloc limite par semaine, S-02, et dans la règle des 48 h). `maxParSemaine: 2`. Progression : « Jamais deux jours de suite. »
- `aVerifier` : « Pas de protocole publié pour entretenir les doigts sans poutre : la fiche reprend le bloc limite de Hörst et la dose d’entretien de Lattice. Le semi-arqué est une précaution, comme les réglettes « sans arquer complètement » du pan Güllich chez Stien et al., 2021. »

### Traction et gainage

**ST-TRA-01 · Tractions de base et gainage** — `traction_gainage`, N, dure. Tout profil.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-tout-en-drapeau` | 10 |
| 3 | `gainage-blocs-pieds-colles` | 15 |
| 4 | `traction-simple-4x5` | 15 |
| 5 | `traction-negatives` | 15 |
| 6 | `antagonistes-legers` | 10 |
| | **Total** | **100** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : poignet, coude, épaule. Tractions après la grimpe [SYN] (Lattice, Bechtel).
Groupe : objectifs OG-10 ; mini-bloc `après` [`traction-simple-4x5`] (15 min).

**ST-TRA-02 · Bloc limite + tractions lestées** — `traction_gainage`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-bloc-limite` | 40 |
| 3 | `traction-lestee-force-lattice` | 18 |
| 4 | `antagonistes-lattice` | 20 |
| | **Total** | **113** |

Marqueurs : maximale, bloc_limite. Prérequis : 2 ans, 10 tractions strictes, adulte. Contre-indications : doigts, poignet, coude, épaule, genou. Bloc nerveux : 58 min.
Groupe : objectifs OG-01 ; mini-bloc `après` [`traction-lestee-force-lattice`] (18 min).

**ST-TRA-03 · Vers la traction à un bras** — `traction_gainage`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-formes-de-hanches` | 15 |
| 3 | `gainage-blocs-pieds-colles` | 15 |
| 4 | `traction-prises-decalees` | 15 |
| 5 | `antagonistes-legers` | 10 |
| | **Total** | **90** |

Marqueurs : aucun. Prérequis : 10 tractions strictes. Contre-indications : poignet, coude, épaule.
Groupe : objectifs OG-10 ; mini-bloc `après` [`traction-prises-decalees`] (15 min).

### Puissance

**ST-PUI-01 · Bloc limite + tractions explosives** — `puissance`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-bloc-limite` | 40 |
| 3 | `puissance-tractions-explosives` | 12 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **97** |

Marqueurs : maximale, bloc_limite. Prérequis : 1 an. Contre-indications : doigts, poignet, coude, épaule, genou.
Groupe : objectifs OG-01 ; mini-bloc `après` [`puissance-tractions-explosives`] (12 min).

**ST-PUI-02 · Planche** — `puissance`, N, dure. L'échauffement complet couvre les 15 à 20 min de mur classique demandés avant la planche [SYN].

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-planche` | 45 |
| 3 | `antagonistes-lattice` | 20 |
| | **Total** | **100** |

Marqueurs : maximale, bloc_limite. Prérequis : 2 ans, 6B en bloc. Contre-indications : doigts, poignet, coude, épaule, genou.
Variante `reglettes_entretien`, nom lisible « avec réglettes d’entretien » (poutre non choisie, H11 ; à la place de « avec poutre d’entretien ») : `doigts-bloc-reglettes` réglé à 15 min inséré avant l'étape 2, et `puissance-planche` réglé à 35 min → 105 min, bloc nerveux 50 min. Prérequis : ceux de la séance. Recommandation : « 15 min de bloc dur à réglettes, puis bloc limite sur planche : 4 essais max par bloc, 4 min de repos. » En groupe : objectifs OG-01 puis OG-13, sans mini-bloc.
Variante `poutre_entretien`, nom lisible « avec poutre d’entretien » (semaine 1 d'une phase puissance [SYN], poutre choisie seulement) : `echauffement-doigts-poutre` et `doigts-reglette-minimale-lopez` insérés avant l'étape 2 → 115 min, bloc nerveux 52 min, prérequis de ST-DOI-02 en plus. En groupe, la variante ajoute le mini-bloc `avant` [`echauffement-doigts-poutre`, `doigts-reglette-minimale-lopez`] (15 min). Recommandation : « Suspensions max sur réglette minimale, puis bloc limite sur planche : 4 essais max par bloc, 4 min de repos. » (celle de la séance ne parle pas de la poutre).
Groupe : objectifs OG-13.

**ST-PUI-03 · Pan Güllich (initiation) + bloc limite** — `puissance`, N, dure. Adultes expérimentés seulement.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-pan-gullich-initiation` | 15 |
| 3 | `puissance-bloc-limite` | 40 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **100** |

Marqueurs : maximale, pan_gullich, bloc_limite. Prérequis : 2 ans, poutre régulière, adulte. Contre-indications : doigts, poignet, coude, épaule, genou. Bloc nerveux : 55 min.
Groupe : mini-bloc `avant` [`puissance-pan-gullich-initiation`] (15 min) ; objectifs OG-01.

**ST-PUI-04 · Intervalles de force** — `puissance`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-intervalles-force` | 60 |
| 3 | `antagonistes-legers` | 10 |
| | **Total** | **105** |

Marqueurs : maximale. Prérequis : 1 an. Contre-indications : doigts, poignet, coude, épaule. Bloc nerveux : 60 min (à la limite du repère).
Groupe : objectifs OG-02.

**ST-PUI-05 · Bloc sans pieds + gainage** — `puissance`, N, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `puissance-bloc-sans-pieds` | 40 |
| 3 | `gainage-blocs-pieds-colles` | 15 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **100** |

Marqueurs : maximale. Prérequis : 2 ans, 15 tractions strictes. Contre-indications : doigts, poignet, coude, épaule.
Groupe : objectifs OG-14, OG-10.

### Résistance

**ST-RES-01 · Blocs triplés** — `resistance`, C, dure. Format du bloqueur [SYN].

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-un-seul-contact` | 10 |
| 3 | `resistance-boulder-triples` | 41 |
| 4 | `antagonistes-lattice` | 20 |
| | **Total** | **106** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : doigts, poignet, coude, épaule.
Groupe : objectifs OG-04.

**ST-RES-02 · Bloc à la minute + 4 × 4** — `resistance`, C, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `resistance-a-la-minute` | 7 |
| 3 | `resistance-4x4-blocs` | 30 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **82** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : doigts, poignet, coude, épaule. 4 × 4 : environ 3 semaines puis retour à un travail moins intense (fiche).
Groupe : objectifs OG-15, OG-05.

**ST-RES-03 · Blocs longs (capacité anaérobie)** — `resistance`, C, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `resistance-capacite-anaerobie` | 46 |
| 3 | `antagonistes-legers` | 10 |
| | **Total** | **91** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : doigts, poignet, coude, épaule.
Groupe : objectifs OG-16.

**ST-RES-04 · Enchaînement de deux blocs + pan pieds posés** — `resistance`, C, dure.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `resistance-enchainement-deux-blocs` | 19 |
| 3 | `resistance-pan-pieds-poses` | 14 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **78** |

Marqueurs : pan. Prérequis : 2 ans. Contre-indications : doigts, poignet, coude, épaule. Seule séance type de résistance « longue » en salle de bloc. En voie, les fiches de résistance existent dans la bibliothèque mais aucune séance type ne les utilise encore (T-06).
Groupe : objectifs OG-17 ; mini-bloc `après` [`resistance-pan-pieds-poses`] (14 min).

### Endurance

**ST-END-01 · Continuité et technique** — `endurance`, L, légère.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-dynamique-vagy` | 10 |
| 2 | `technique-pieds-silencieux` | 10 |
| 3 | `technique-grimpe-au-ralenti` | 10 |
| 4 | `endurance-arc` | 20 |
| 5 | `mobilite-etirements-du-soir` | 20 |
| | **Total** | **70** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : aucune.
Groupe : objectifs OG-08, OG-07.

**ST-END-02 · 1 min / 1 min et continuité** — `endurance`, L, légère. Le « bloc d'endurance ciblé » du bloqueur [SYN].

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-tout-en-drapeau` | 10 |
| 3 | `endurance-1-on-1-off` | 19 |
| 4 | `endurance-continuite-fin-de-seance` | 10 |
| 5 | `antagonistes-legers` | 10 |
| | **Total** | **84** |

Marqueurs : aucun. Prérequis : aucun. Contre-indications : poignet, coude, épaule (antagonistes).
Groupe : objectifs OG-06, OG-07.

**ST-END-03 · Voies faciles en séries** — `endurance`, C, dure. Grimpeur de voie.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-lecture-a-vue` | 3 |
| 3 | `endurance-4x4-voies` | 50 |
| 4 | `mental-bilan-a-vue` | 3 |
| 5 | `antagonistes-legers` | 10 |
| | **Total** | **101** |

Marqueurs : aucun. Contexte : voie. Contre-indications : poignet, coude, épaule.
Groupe : objectifs OG-18.

**ST-END-04 · Voies doublées faciles** — `endurance`, C, dure. Quatrième séance du grimpeur de voie en début de cycle [SYN]. Séance longue.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `endurance-volume-voies` | 80 |
| 3 | `antagonistes-legers` | 10 |
| | **Total** | **125** |

Marqueurs : aucun. Contexte : voie. L'audit de la bibliothèque estime la fiche plus proche de 100 min.
Groupe : objectifs OG-18.

**ST-END-05 · Récupération active** — `endurance`, L, légère.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-dynamique-vagy` | 10 |
| 2 | `endurance-regeneration-5x3` | 21 |
| 3 | `mobilite-etirements-du-soir` | 20 |
| | **Total** | **51** |

Groupe : objectifs OG-07.

### Technique (séances légères)

Une phase peut avoir la technique pour accent (B13) : ces séances ont la qualité `technique`.

**ST-TEC-01 · Technique en bloc** — `technique`, L, légère.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-un-seul-contact` | 10 |
| 3 | `technique-volume-blocs` | 50 |
| 4 | `endurance-continuite-fin-de-seance` | 10 |
| | **Total** | **105** |

Groupe : objectifs OG-09, OG-12, OG-07.

**ST-TEC-02 · Technique en voie** — `technique`, L, légère. Contexte : voie.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-lecture-a-vue` | 3 |
| 3 | `technique-faire-la-course` | 30 |
| 4 | `mental-bilan-a-vue` | 3 |
| 5 | `mobilite-etirements-du-soir` | 20 |
| | **Total** | **91** |

Groupe : objectifs OG-18 avec la consigne de faire la course (même voie, 10 % plus vite).

**ST-TEC-03 · Projet après travail** — `technique`, C, dure. Contexte : voie. Séance de performance.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-apres-travail` | 90 |
| | **Total** | **125** |

Groupe : sans objet (le projet est individuel ; la version solo sert aussi quand on grimpe à plusieurs).

**ST-TEC-04 · Technique sur terrain exigeant** — `technique`, N, dure. Contexte : bloc. La séance technique dure de H12 : une ou deux habiletés travaillées sur des blocs proches de la limite (A5-5), parce que la pratique doit être exigeante pour faire apprendre [SYN] (Orth, Davids et Seifert, 2016). En voie, ST-TEC-03 (projet après travail) tient ce rôle.

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-general` | 35 |
| 2 | `technique-un-seul-contact` | 10 |
| 3 | `technique-bloc-limite-habilete` (nouvelle) | 40 |
| 4 | `antagonistes-legers` | 10 |
| | **Total** | **95** |

Marqueurs : maximale, bloc_limite. Prérequis : 1 an. Contre-indications : doigts, coude, épaule, genou. Recommandation : « Ton habileté du mois sur des blocs à ta limite : lis avant, 7 essais max par mouvement, un seul changement à la fois. »
Groupe : objectifs OG-12 puis OG-01.

**Nouvelle fiche `technique-bloc-limite-habilete` · « Bloc limite technique »** — qualité `technique`, forme `essais`, repos 180 s, 40 min, preuve « Avis de coach », contexte bloc.
- Consigne : « Garde l’habileté que tu travailles ce mois-ci. Sur 3 à 5 blocs proches de ta limite, lis chaque bloc avant d’essayer. Sur le mouvement clé, 7 essais au plus, en changeant un seul détail entre deux essais : un pied, la hanche, la prise, le rythme. Au moins 3 min de repos. Arrête vers 85 % de fatigue ressentie, ou dès que le geste se dégrade. »
- Source : Climb Strong, « bloc limite comme habileté », règle des 7 essais et arrêt vers 85 % (`https://www.climbstrong.com/resource-posts/fundamental-skills-precision-execution-and-balance`) ; lire avant chaque essai et travailler plusieurs blocs plutôt qu'un (Ondra), changer un paramètre de méthode (Lacrux, Völker) : synthèse, `docs/theorie-entrainement.md`.
- Prérequis : 1 an de pratique. Contre-indications : doigts, coude, épaule, genou. Marqueurs : maximale, bloc_limite. `maxParSemaine: 2`. Progression : `PROGRESSION_TECHNIQUE` (A5-5).
- `aVerifier` : « Aucun essai contrôlé ; la règle des 7 essais et l’arrêt vers 85 % sont des avis de coach. »

**Nouvelle fiche de test `test-grille-technique` · « Test : grille technique »** (H12, A.5 ; reprise par C-08) — qualité `technique`, forme `liste`, 10 min, preuve « Synthèse », `estTest`, `exclureDeLaGeneration: RAISON_TEST`, aucun prérequis ni contre-indication, aucun marqueur.
- Consigne : « Après une séance où tu as grimpé près de ta limite, note chaque point de 1 (souvent raté) à 5 (automatique), puis fais le total sur 50. Si tu peux, fais-toi noter aussi par un partenaire ou filme-toi. »
- Éléments (dans cet ordre) : précision des pieds ; précision des mains ; placement des hanches, carres et drapeaux ; bras tendus et relâchement ; tension en dévers ; dynamisme ; rythme ; respiration ; lecture et décision ; variété des styles et des préhensions.
- Source : synthèse de l'app (`docs/theorie-entrainement.md`, « Familles d'habiletés et défauts typiques »), construite sur Climb Strong, Gresham et Hampton.
- `aVerifier` : « Grille proposée par la synthèse, non validée. Une auto-évaluation varie d’un jour à l’autre : ne compare que le début et la fin d’une phase, notés dans les mêmes conditions. »
- Repère du bilan : `{ id: 'test-grille-technique', nom: 'Grille technique', unite: 'points', sensProgres: 'hausse', qualite: 'technique', ficheId: 'test-grille-technique' }`, en dernier dans la batterie du bilan (A.5, test 7), pour tous.

### Hors grimpe

**ST-HOR-01 · Hanches** — `mobilite` (volet), H, légère. Cinquième séance de la semaine, sans grimpe (A.3.7, B16), séance séparée [SYN].

| # | Fiche | min |
|---|---|---|
| 1 | `echauffement-dynamique-vagy` | 10 |
| 2 | `mobilite-grand-ecart-lattice` | 25 |
| | **Total** | **35** |

Contre-indications : genou. Groupe : sans objet.

### Séances à ajouter

Prévu (pas encore planifié) : une mise à jour du catalogue ajoutera les séances que permettent les fiches de la recherche B21 — échauffement court pour les séances non maximales (T-02), résistance en voie (T-06), objectifs de groupe à plusieurs — chacune avec sa recommandation.

---

## C.3 Assemblages de référence

Semaines construites avec ce catalogue, pour un bloqueur (profil de référence du moteur, B.11). Elles servent de tests au moteur et d'exemples à l'assistant.

### Trois séances (mardi, jeudi, samedi)

| Accent de la phase | Mardi | Jeudi | Samedi | Avertissements attendus |
|---|---|---|---|---|
| `doigts` | ST-DOI-02 | ST-TRA-02 | ST-END-02 | aucun |
| `doigts`, poutre « aucune » | ST-DOI-01 | ST-TRA-01 | ST-END-02 | aucun |
| `traction_gainage` | ST-TRA-02 | ST-TRA-03 | ST-END-02 | W-13 (doigts non entretenus) : ajouter la variante « avec poutre d’entretien » si voulu |
| `puissance` | ST-PUI-02 (variante « avec poutre d’entretien ») | ST-TRA-02 | ST-END-02 | aucun |
| `resistance` | ST-DOI-02 (variante « entretien ») | ST-RES-01 | ST-RES-03 | W-13 (traction et endurance non entretenues) : ajouter `endurance-continuite-fin-de-seance` en fin de ST-RES-03 si voulu |
| `endurance` | ST-DOI-02 (variante « entretien ») | ST-END-02 | ST-END-01 | W-13 (traction non entretenue) |

Lecture voie : samedi devient ST-END-03 (voies) [SYN].

### Quatre séances (lundi, mardi, jeudi, samedi)

| Accent | Lundi (N) | Mardi (L) | Jeudi (N ou C) | Samedi (C) | Avertissements attendus |
|---|---|---|---|---|---|
| `doigts` | ST-DOI-02 | ST-TEC-01 | ST-PUI-02 | ST-END-02 | W-13 (traction) |
| `puissance` | ST-PUI-03 ou ST-PUI-01 | ST-END-01 | ST-PUI-02 (variante « avec poutre d’entretien ») | ST-RES-01 | W-13 (traction) avec ST-PUI-03 |
| `resistance` | ST-DOI-02 (variante « entretien ») | ST-TEC-01 | ST-RES-02 | ST-RES-01 | W-13 (traction) |

Contrôle : dans chaque ligne, au plus 2 séances `bloc_limite`, au plus 2 `poutre_intensive`, au moins un jour sans séance maximale entre deux séances maximales, 3 séances dures au plus, 4 jours de doigts. Pour entretenir la traction, remplacer les antagonistes du samedi par `traction-simple-4x5` suivi des antagonistes, ou mettre ST-TRA-02 le jeudi.

### Semaine allégée (réduction 50 %)

Mêmes séances que la semaine 3 de la phase, avec : séries divisées par deux, minutes des étapes multipliées par 0,5, note « niveau flash plutôt que projet » sur les étapes de bloc limite, nombre de blocs des objectifs de groupe divisé par deux (A.4, A6-9). Pas plus de séances maximales qu'en semaine 3.

---

## C.4 Trous de la bibliothèque

La recherche sourcée B21 (recherche, vérification à la source, audit ; décision F2) a comblé tout ou partie de T-01, T-02, T-03, T-04, T-06, T-08, T-09, T-10 et T-13. Une fiche que la recherche n'a pas pu fixer avec assez de sûreté existe mais reste **hors génération** (`exclureDeLaGeneration`, avec sa raison) : jamais proposée automatiquement, choisie à la main seulement, avec avertissement. Un trou encore ouvert ne se comble que par une recherche sourcée : on n'invente pas de fiche.

| # | Manque | État | Reste à faire |
|---|---|---|---|
| **T-01** | **Tests repères** | Comblé : 9 fiches de test (`estTest`) — suspension maximale 7 s sur 20 mm, traction lestée sur 2 répétitions, tractions strictes au maximum, suspension bras fléchis, tractions cadencées à 15 par minute, endurance 8 blocs en 50 min, mobilité (montée de pied, écart debout, épaules mains dans le dos). Jamais placées dans une séance générée ; conditions strictes pour les tests maximaux ; repères Lattice affichés comme repères ; tests de fin de cycle pour la courbe seulement (F2). P-09 est active. | Courbes de progression : Prévu, phase 6 |
| **T-02** | **Échauffement court** (15 à 20 min avec grimpe) | `echauffement-court` (18 min) existe, hors génération : réservé aux séances non maximales (F2), il attend que le moteur sache l'écarter avant une séance maximale | Toutes les séances types gardent l'échauffement complet de 35 min et dépassent donc 80 min. Priorité haute |
| **T-03** | **Modules de 10 à 15 min** pour les objectifs spécifiques | Hanches : `mobilite-hanches-module` (12 min), utilisé par OS-06. Bidoigts : `doigts-bidoigts-module` (5 min, 8 tenues au départ), hors génération jusqu'à validation d'Arthur du volume et des prérequis ; OS-01 utilise `doigts-abrahangs` (10 min). Peur de la chute en voie : `mental-chute-module-voie` (15 min), hors génération jusqu'à validation du nombre de vols et de la durée ; OS-05 utilise `mental-ecole-de-vol` (20 min), que S-24 signale | Validation d'Arthur des deux fiches |
| **T-04** | **Fiches de groupe** | Comblé : 5 fiches `groupe-*` (`contexte.groupe: 'adapte'`), jeux sans élimination : trois essais chacun son tour, ajout de mouvement, beta miroir, contacts comptés à deux, défi flash. OG-03, OG-08 et OG-19 à OG-21 y renvoient | — |
| **T-05** | **Technique en bloc** : Trois essais, Prévision de méthode, Paresseux puis singe, Survol, Arrêts nets, Changements de pied, Pieds sous tension, Comptage des contacts | Partiel : Trois essais et Comptage des contacts existent à plusieurs (`groupe-trois-essais-tour-de-role`, `groupe-contacts-a-deux`) | Les autres, toutes décrites dans [SYN] ; OG-12 reste sans fiche. Priorité moyenne |
| **T-06** | **Résistance en voie** | Comblé dans la bibliothèque : `resistance-voies-repetees` (60 min), `resistance-circuits-30-mouvements` (22 min), `resistance-capacity-power` (80 min) ; marqueur `resistance_voie`, plafond W-20 (1 séance par semaine en profil bloc, 2 en profil voie) | Aucune séance type ne les utilise : Prévu, mise à jour du catalogue (C.2) |
| **T-07** | **Endurance de force** : superboulder, blocs à repos courts (Barrows), puissance anaérobie (Bechtel) | Ouvert : pas de format court et dense | [SYN], [VER 2]. Priorité basse |
| **T-08** | **Gainage hors mur, front lever, planche (gymnastique)** | `gainage-ponts-sol` (16 min, au sol) proposable. `traction-front-lever-tenues` et `gainage-planche-gym-preparation` : fiches d'essai hors génération, à la main seulement (OS-08, OS-09, avec avertissement). L'objectif « planche complète » est retiré (F2) | Validation d'Arthur des deux fiches d'essai |
| **T-09** | **Arqué à faible charge** | `doigts-arque-doux-mur` (15 min, au mur) : jamais proposé automatiquement (F2) ; OS-07 à la main seulement, après relecture de la fiche par un kiné | — |
| **T-10** | **Peur de la chute en bloc** et **rappel de sécurité du bloc** | Rappel : `technique-rappel-securite-bloc`, affiché avant les séances de bloc limite et les fiches de chute (ce n'est pas un exercice). `technique-reception-bloc` (10 min) et `mental-chute-bloc-progressive` (15 min, 50, 80 puis 100 cm au plus) hors génération jusqu'à validation des hauteurs par Arthur ; OS-10 à la main seulement | Validation d'Arthur des hauteurs |
| **T-11** | **Prévention du coude** | Ouvert : OS-04 ne travaille que les extenseurs du poignet (antagonistes) | Aucun protocole propre au coude dans les sources. Priorité basse |
| **T-12** | **Musculation générale de Bechtel** (un mouvement polyarticulaire après le bloc) et **bloc cadencé** | Ouvert | [SYN]. Priorité basse |
| **T-13** | **Fiches exclues à débloquer** | `resistance-capacity-power` est débloquée (T-06). Restent hors génération : `puissance-pan-gullich-stien` (quatre exercices de pan à relire dans Stien et al., 2021) et `doigts-intermittent-80-devise` (répétitions et réglage des 80 % à relire dans Devise et al., 2022) | Pas de pan Güllich structuré, pas d'intermittent à 80 % pour la voie (A5-4). Priorité moyenne |
| **T-14** | **Retour au calme** | Ouvert : aucune fiche ; `endurance-regeneration-5x3` en tient lieu | Priorité basse |

---

## Écarts relevés avec le code (07/12)

Aucun écart entre ce document et `src/donnees/seancesTypes.ts`, `src/donnees/objectifsGroupe.ts` et `src/donnees/objectifsSpecifiques.ts` : déroulés, durées, marqueurs, prérequis, contre-indications, variantes et objectifs ont été recalculés depuis le code. Seule nuance : le repos d'OG-13 est stocké en une valeur (`reposConseilleS: 240`, `src/donnees/objectifsGroupe.ts`, ligne 91) ; les « au moins 90 s après une chute rapide » ne sont que dans la consigne de la fiche `puissance-planche` (`src/donnees/bibliotheque/puissance.ts`, ligne 33).
