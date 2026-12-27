# Contexte de développement — Get me to 9a

État au 27/12/2026. **Point d'entrée pour toute session de développement** : ce que l'app est aujourd'hui, comment elle est construite, où elle en est, et pourquoi elle est comme ça. Les détails font foi dans les documents cités ; ce fichier ne les remplace pas, il y mène.

Les spécifications (`docs/specs/`, `docs/architecture-v2.md`) ont été réécrites à l'état actuel le 07/12 : elles décrivent l'app telle qu'elle est et ce qui est prévu, sans amendements ; la refonte autour de la frise (26/12) y est reportée. L'historique est dans Git et dans `docs/archives/`.

---

## 1. L'app aujourd'hui

**Get me to 9a** (dépôt et adresse : `appli-escalade`) est une application web installable (PWA) pour organiser et suivre ses entraînements d'escalade. Pour Arthur et ses amis, chacun avec son compte, facultatif. Les contenus sont des repères généraux, pas un avis médical.

**Tout se fait sur tous les appareils** (téléphone, iPad, ordinateur). L'app se découpe par **intention**, jamais par appareil ; la largeur de l'écran ne décide que de la mise en page.

| Intention | Ce qu'on y fait |
|---|---|
| **Faire** | Suivre sa séance : chrono, repos, étapes, blocs notés par couleur, trois questions (effort, peau, douleur), débrief |
| **Suivre** | Renseigner ses séances, pendant ou après coup ; voir sa progression |
| **Préparer** | Construire son cycle avec l'entraîneur (« Proposer un plan », ou l'entraîneur virtuel : panneau « Entraîneur », copier-coller avec son compte Claude ou clé API en option, D-23) ou sur mesure (banque d'exercices, exercices perso, phases) |

**La frise est le centre de l’app** (H25, H26) : tout le calendrier sur une ligne, une case par jour, une couleur par type de séance et par cycle. On touche un jour, une semaine, une phase ou un cycle, et sa fenêtre s’ouvre.

**Trois destinations, les mêmes partout** : **Plan** (l’app s’ouvre ici : la frise, la séance du jour, la semaine, « Renseigner une séance », Exercices, Entraîneur) · **Progression** (la même frise avec tout l’historique, la suite et la charge de chaque semaine ; on y regarde, on n’y saisit rien, H48 ; les graphiques « Tes tests » et « Tes blocs », H46 ; les séances faites, repliées, H47) · **Profil** (toi, douleurs déclarées, règles, entraîneur, compte, données). Une séance prend tout l’écran, sans barre.

**Mise en page** : sous 1 024 px, une colonne, des replis, des pages et des feuilles ; au-dessus, plusieurs colonnes, des fiches et des panneaux. Barre en bas sous 600 px, en haut au-dessus. Sur téléphone, moins d'informations à la fois, le reste replié avec ses nombres.

Référence : `docs/specs/design/organisation-par-usage.md` (navigation, largeurs, règles d'UX RU-01 à RU-18, mots de l’écran § 11.1) ; `docs/specs/design/refonte-frise.md` pour la page Plan, ses fenêtres et la séance libre.

## 2. Le modèle d'entraînement

- **Cinq qualités** (doigts ; traction et gainage ; puissance ; résistance ; endurance), une dominante par séance ; quatre volets transversaux ; nutrition en soutien.
- **Cycle de 12 semaines = 3 phases de 4 semaines** (3 de charge, 1 allégée et réglable), accent tournant ; une phase peut avoir la technique pour accent. **Décidé le 08/12, à coder** : la technique devient l'accent proposé de la phase 1, avec du dur gardé chaque semaine (H12), et la poutre n'est générée que si on la choisit, les doigts restant entretenus sans elle (H11). À l'écran on dit « phase », jamais « bloc » (réservé au bloc d'escalade). **Décidé le 08/12, à coder** : chaque cycle s'ouvre par un bilan de départ, fait avant le cycle et hors plan ; le bilan de fin d'un cycle sert de départ au suivant s'il a moins de 4 semaines (H14). **Fait le 13/12 (PHI-03)** : à la création du cycle (et dans ses réglages) on choisit sa philosophie, « Linéaire, une qualité après l'autre » (présélectionné au premier cycle ; une seule qualité par phase, sans entretien des autres, avec un filet minimal : technique à chaque séance, une séance dure, antagonistes) ou « Accent tournant » (H15, H16) ; la philosophie en blocs est remise à plus tard (H17).
- **Le plan à l'écran** : une frise, un vrai calendrier sur une ligne, une case par jour, une couleur par type de séance et par cycle (H25, `docs/specs/design/DESIGN.md` § 5).
- **Banque d'exercices** : le générateur de plan, puis l'assistant, y piochent selon les objectifs, les séances par semaine, les prérequis, les lieux et les douleurs. Chaque fiche porte un statut de preuve, ses prérequis, ses contre-indications et des valeurs par défaut prudentes. Exercices personnels possibles, avec une référence « livre, page ». À l'écran, une carte sur le modèle de la frise : un type par ligne, une durée par colonne, une case par exercice (H31).
- **Trois niveaux de détail** d'une séance : Simple (type et une recommandation), Grandes lignes (3 ou 4 parties avec l'exercice principal), Détaillé (chaque étape avec chrono, séries, repos). Le niveau se choisit à la création du cycle, proposé selon les accents, et se change séance par séance. **Depuis le 13/12 (H21)**, dans le plan une séance se lit toujours de la même façon (qualité, dureté, durée, nombre d'exercices, un petit carré par exercice, puis leurs noms : H42) ; sur la séance, le niveau devient « Pendant la séance : pas à pas, avec le chrono » ou « en bref, par parties ». Rien ne s'efface.
- **Séance libre** : seul (échauffement, puis blocs) ou en groupe ; les blocs se notent sur une carte, une ligne par couleur, une case par bloc (H32).
- **Tests** : un bilan au départ et à la fin de chaque cycle, présenté en tableau, un test par ligne, un bilan par colonne (H14, H34) ; l'app propose de le placer à la première séance du cycle (H39).
- **Composer** : on choisit ses jours de séance (H36) ; le plan est proposé par l'app ou composé séance par séance (H38) ; les exercices d'une séance se remplacent, s'ajoutent et se déplacent carré par carré, en touchant ou en glissant depuis la page Exercices ouverte à droite sur grand écran (H40 à H42).
- **Séances en groupe** : 1 à 3 objectifs globaux cohérents avec l'accent de la phase ; saisie d'un bloc en trois gestes (couleur, essais, résultat) ; mini-bloc avant ou après.
- **Objectifs spécifiques** (bidoigts, arqués, traction à un bras, front lever, hanches, peur de la chute, prévention) : deux au plus par phase, filtrés par le profil.

Références : `docs/theorie-entrainement.md`, `docs/specs/entrainement/` (règles de planification, moteur de vérification, séances types, assistant), `docs/specs/niveaux-de-detail.md`.

## 3. La sécurité

- **Avertir, jamais bloquer.** Aucun bouton n'est désactivé par un avertissement.
- Règles du moteur de vérification (S, W, J, P) : 48 h entre deux séances maximales ; 2 séances de poutre intensives et 2 de bloc limite par semaine au plus ; 3 à 5 min entre efforts maximaux ; 1 séance de résistance en voie par semaine en profil bloc.
- **Douleurs déclarées et datées** : seule source des règles de douleur (S-04 à S-06, J-03, J-05). Depuis le 26/12 (H28), les conseils du moteur, signaux d’arrêt compris, tiennent dans une ligne fermée, « À savoir », sur la page d’une séance ; aucun panneau rouge ni rappel avant de commencer.
- Pas de bouton « Stop, ça fait mal » pendant une séance ni un test (H35) : la douleur se déclare aux trois questions de fin, ou dans le Profil. Les contrôles du jour (forme, 48 h, douleurs) sont dans « À savoir » de la séance du jour.
- Les règles s'appliquent aussi à tout ce que propose l'assistant : il ne peut pas les contourner.

## 4. La technique

| Brique | Choix |
|---|---|
| Interface | React, TypeScript, Vite |
| Installation, hors ligne | PWA, mise à jour par le bandeau « Nouvelle version disponible » |
| Données sur l'appareil | IndexedDB via Dexie, base `appli-escalade` version 3, écriture unique `ecrire()`, rien de calculable n'est stocké |
| Comptes et synchronisation | Supabase, code à 6 chiffres par e-mail (Gmail dédiée), liste d'invités, « dernière modification gagne » ; sans compte, sauvegarde par fichier |
| Moteur de séance | Indépendant de l'affichage (`src/moteur/`), pour une future montre (`docs/format-seance.md`) |
| Moteur de vérification | Fonctions pures dans `src/regles/` |
| Assistant IA | Par défaut, copier-coller avec le compte Claude de chacun : l'app prépare la demande, on recolle la réponse (H23). En option, clé API Claude gardée sur l'appareil, jamais synchronisée ; Haiku par défaut, Sonnet en option, coût estimé avant chaque demande |
| Tests | Vitest (environ 1 830 tests au 26/12) ; aucun `*.test.ts` hors de `src/` |
| Publication | GitHub Actions → GitHub Pages à chaque enregistrement sur `main` |

Référence : `docs/architecture-v2.md` (section 3 pour le modèle de données). Le nom du dépôt, l'adresse, la base Dexie et le projet Supabase gardent le nom `appli-escalade` : les données des téléphones en dépendent.

## 5. Le design

Identité **« Topo »** : un carnet de salle. Fond magnésie à grain, encre presque noire, une seule couleur d'action (la résine, vert pétrole), titres gras et étroits, chiffres en chasse fixe, annotations sépia ; étiquette de voie, pastille de prise (le plan reprend les mêmes couleurs pour les types de séance et les cycles, H33), rubalise pour les rappels de sécurité et les erreurs. Fond clair ; thème sombre reporté. Variables de `src/index.css` seulement ; boutons de 48 px au moins ; un écran = une action principale ; chrono plein écran à fort contraste.

Référence : `docs/specs/design/DESIGN.md`.

## 6. Où on en est

- Phases 0 à 4 faites. **Phase 4 bis** (organisation par usage) codée et auditée ; corrections de l'audit (vague 4b.7) et reprise d'une séance interrompue (vague 4b.8) en ligne.
- **Refonte autour de la frise (26/12)** : codée, auditée et mise en ligne.
- Les mots d'un plan qui change sans sentiment d'échec (MOT-01, H13) sont en ligne depuis le 08/12.
- **À faire, dans l'ordre** : la semaine réelle d'Arthur sur le téléphone seul (H9) ; la poutre au choix, la technique en phase 1 et la philosophie du cycle (PHI-01 à PHI-03, faites) ; puis la fin de la **phase 5** (l'entraîneur virtuel, D-23, est en ligne ; reste l'import d'un plan et la mise à jour des outils de développement ; audit de fin de phase).
- Ensuite : phase 6 (reste la comparaison des phases ; les graphiques sont faits, H46), phase 7 (mobilité et nutrition), phase 8 (Apple Watch, en option, décision séparée).
- Reportés : la recette de la phase 2 et la mise en place réelle de Supabase (Arthur la lancera quand il voudra).

Ce qui reste à faire, tâche par tâche : `docs/backlog-v2.md`. Tâches faites : tableau « État » du `README.md`, `docs/archives/backlog-v2-historique.md` et `docs/archives/historique-taches.md`. Feuille de route : `docs/plan-v2.md`. Décisions : `docs/decisions-phase-1.md`.

## 7. Comment on travaille

- Arthur décide et teste ; il est peu technique et lit le code pour progresser.
- La conversation de pilotage (le gérant, Opus) distribue, relit chaque livraison contre sa spécification, fusionne et met en ligne.
- Conception, spécifications et découpage : Opus, effort extra-élevé. Code, tâches mécaniques et tests : Sonnet. Audit d'un travail terminé : Fable, sinon Opus effort élevé.
- Une tâche par copie de travail Git ; en parallèle seulement sur des fichiers distincts ; chaque phase finit par un audit et un essai réel d'Arthur.

Consignes détaillées : `CLAUDE.md`.

---

## 8. Pourquoi l'app est comme ça

L'historique n'est gardé que pour expliquer les choix. Les documents d'origine sont dans `docs/archives/` et dans l'historique Git.

- **Une app web installable plutôt qu'une app native** : une seule base de code, pas de store, installation en un geste, et le téléphone est ce qu'on a en main à la salle. Contrepartie : pas de vibration sur iPhone, et une Apple Watch demandera une app native ; c'est pourquoi le moteur de séance est séparé de l'affichage depuis le début.
- **La théorie avant le modèle** : on a d'abord réuni une synthèse sourcée de l'entraînement, puis seulement construit le modèle et les écrans. Chaque protocole de la banque a été vérifié à la source et audité ; une recherche ciblée (B21) a comblé les trous avant de construire le plan.
- **Avertir sans bloquer** : le grimpeur reste décideur ; les preuves scientifiques sont trop minces pour imposer des seuils, mais assez claires pour prévenir. En cas de doute, l'app avertit : un avertissement de trop est possible, jamais un de moins.
- **Des comptes, mais facultatifs** : l'app est d'abord née sans compte, tout sur l'appareil. Les tests avec des grimpeurs ont montré qu'ils voulaient retrouver leur plan sur plusieurs appareils, d'où les comptes Supabase ; l'usage sans compte reste possible. Code à 6 chiffres plutôt qu'un lien, parce que sur iPhone le lien s'ouvre dans Safari, qui ne partage pas sa mémoire avec l'app installée.
- **Une banque d'exercices et trois niveaux de détail** : les grimpeurs veulent construire leur programme eux-mêmes ; la même structure (cycle, phases, séances) sert à tous les niveaux de détail, seul l'affichage change.

- **« Phase » et pas « bloc »** : pour ne pas confondre la période de 4 semaines avec un bloc d'escalade.
- **Les douleurs datées** : sans date, une douleur ne peut déclencher ni le conseil « consulte au-delà de 3 semaines » (J-05) ni le signal d'arrêt S-06, et deux sources pour la même information prêtaient à confusion.
- **Tout sur tous les appareils (pivot du 30/11)** : le plan v2 avait séparé l'ordinateur (organiser) et le téléphone (faire). Arthur a décidé de tout permettre partout et de découper l'app par ce qu'on veut faire maintenant, avec une seule navigation ; le téléphone reste lisible parce qu'il montre moins à la fois et replie le secondaire.
- **Une seule page autour de la frise (26/12)** : Aujourd’hui, Cycle, Phase et Semaine montraient quatre fois le même plan, et une seule douleur déclarée remplissait l’écran de panneaux rouges. La frise montre tout d’un coup d’œil ; le détail s’ouvre au toucher.
- **Une séance renseignée après coup compte** : sinon une séance faite sans l'app échapperait aux quotas et à la règle des 48 h.
- **Reprendre une séance interrompue avant la semaine réelle** : si le téléphone ferme l'app (veille, appel, autre app), la séance est perdue et la seule parade est de la saisir après coup ; Arthur préfère ne pas commencer la semaine avec ce risque.

- **Une DA « Topo » à fond clair** : la première version était sombre à accent unique ; elle a été remplacée par une identité propre, inspirée de Sisyf (plan et suivi d'une course de trail) sans rien en reprendre, tirée de l'escalade, et lisible en salle.
- **Les livres cités, jamais recopiés** : Arthur a les versions papier de trois livres de référence ; leur contenu est protégé. L'assistant ne leur prête jamais une affirmation non vérifiée.
- **La philosophie d'entraînement d'Arthur (08/12)** : l'app optimise la régularité, pas la performance ni l'obéissance au plan. D'où trois décisions : la poutre se choisit (H11), la technique d'abord (H12), et une séance non faite n'est jamais un échec (H13). La philosophie vit dans le second cerveau d'Arthur (note « Philosophie d'entraînement »).
- **Sonnet au lieu de Haiku pour le mécanique** : à trois reprises, un agent Haiku a créé un rappel automatique malgré une interdiction écrite.
