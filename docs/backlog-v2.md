# Backlog v2 — Get me to 9a

État au 26/12/2026 (refonte autour de la frise faite, `docs/specs/design/refonte-frise.md`) : les phases 0 à 4 bis sont codées (tâches faites : tableau « État » du `README.md`, `docs/archives/backlog-v2-historique.md`, `docs/archives/historique-taches.md`). Ce fichier ne garde que **ce qui reste à faire** : la semaine réelle qui clôt la phase 4 bis, puis les phases 5 et 6, puis ce qui est prévu au-delà. Les spécifications citées (`docs/specs/`, `docs/architecture-v2.md`) sont à l'état actuel et font foi.

**Comment lire et distribuer**
1. Les tâches sont rangées par phase, puis par **vague** : les tâches d'une même vague touchent des fichiers distincts et peuvent tourner en parallèle (3 au plus). Une vague ne démarre que quand la précédente est finie et poussée.
2. Donner à chaque développeur : `CLAUDE.md` (lu automatiquement), les **règles communes** ci-dessous et le texte complet de sa tâche. Chaque texte est à l'état actuel : il n'y a plus d'amendements à part.
3. Les décisions d'Arthur (`docs/decisions-phase-1.md`) sont citées par leur code entre parenthèses (B5, F6, H1…).
4. Le modèle de données qui fait foi est `docs/architecture-v2.md` § 3.
5. Points où Arthur agit : repérés par **[ARTHUR]**, et rassemblés à la fin.

## Vue d'ensemble

| Phase | Tâches qui restent | Fin de phase quand… |
|---|---|---|
| 4 bis. Organisation par usage | la semaine réelle (H9) ; MOT-01 (H13) fait le 08/12 | Une semaine réelle se prépare et se suit sur le téléphone seul |
| 5. Assistant IA | Vague 5.1 faite (C-06, E-12) ; copier-coller (H23 : CC-01, CC-02) ; PHI-01 à PHI-03 et E-13 faits ; puis E-15, C-07, M-3 et D-23 ; M-11 à part | Un plan se crée avec l'entraîneur virtuel puis se retouche à la main, à toutes les largeurs |
| 6. Bilans | 2 tâches en 2 vagues (C-08, D-24) | Les tests de fin de phase s'affichent en courbes |
| 7. Mobilité et nutrition | Pas encore découpée | Les deux modules sont utilisables |
| 8. Apple Watch (option) | Décision séparée | — |

---

## Règles communes (à joindre à chaque tâche)

Les numéros R-2 à R-10 sont cités tels quels par les spécifications et `CLAUDE.md`. R-1 (chemins des documents) est retirée : sans objet.

- **R-2 Vocabulaire (B9).** La période de 4 semaines s'appelle **« phase »** à l'écran (« Phase 1 · doigts · semaine 2 sur 4 », « Vue Phase », « Objectifs de la phase »). Dans le code : type `PhaseCycle`, table `phases`, champ `phaseId`, fonctions `debutPhase`, `lirePhases`… (`Phase` seul est pris par le chrono, `src/chrono/sequence.ts`). « Bloc » ne désigne qu'un bloc d'escalade. Exceptions : les vues internes du moteur de vérification (`mesocycleOrdre`, `PlanVerif.mesocycles`, type de semaine `decharge`) et les clés du JSON de l'assistant (`blocs`, `type: 'bloc'`) gardent leur nom ; la conversion se fait dans les passerelles (`src/regles/passerelles.ts`) et dans C-07 uniquement.
- **R-3 Nom de l'app (A2).** L'app s'appelle **« Get me to 9a »** : titre de page, manifeste, en-tête, textes d'accueil, e-mails de code. Ne **jamais** renommer le dépôt, l'adresse `…/appli-escalade/`, la base Dexie `appli-escalade` ni le projet Supabase `appli-escalade` : les données des téléphones en dépendent.
- **R-4 Confirmations.** Toute demande de confirmation passe par `src/composants/Confirmation.tsx` ; jamais `window.confirm` ni `window.alert`.
- **R-5 Styles.** Les écrans utilisent les classes Topo de `src/index.css` (`.bouton.principal`, `.bouton-second`, `.bouton-texte`, `.champ`, `.mention`, `.donnee`, `.fiche`, `.avertissement`, `.signal-arret`…) et les composants communs (`Repli`, `Feuille`, `EnTetePage`) ; aucune couleur en dur ; une seule action en résine par écran.
- **R-6 Toutes les largeurs (H1).** Tout se fait à toutes les largeurs : une séance se lance aussi sur l'ordinateur, le plan se construit et se modifie aussi sur le téléphone, l'entraîneur virtuel est proposé partout. La largeur ne décide que de la mise en page : `docs/specs/design/organisation-par-usage.md` fait foi pour la navigation, la mise en page et la place des écrans. Chaque tâche qui touche un écran vérifie les règles d'UX RU-01 à RU-18 à 390, 768 et 1280 px (protocole du § 2.1, relevé joint au rapport de livraison) et emploie les mots du § 11.1. Aucun texte affiché ne nomme un appareil (« sur ordinateur », « depuis ton téléphone »).
- **R-7 README.** Chaque tâche ajoute sa ligne au tableau « État » du README **en dernier**, après `git pull --rebase` : en vague parallèle, c'est le seul fichier commun toléré.
- **R-8 Rien de calculable n'est stocké.** Les marqueurs d'une version de séance, sa durée, le statut d'une séance planifiée, le mode du cycle et l'origine d'un plan sont calculés (`architecture-v2.md` § 3.5). Toute écriture passe par `ecrire()`.
- **R-9 Niveaux de détail (F4, F5).** Le niveau (simple, grandes lignes, détaillé) ne change que **l'affichage** de la version solo : changer de niveau n'efface jamais d'étapes, de parties ni de recommandation. Le niveau affiché, les parties tirées des étapes et la recommandation par défaut sont calculés (`niveauAffiche`, `partiesAffichees`, `recommandationAffichee`). Le moteur vérifie le contenu le plus fin qui existe ; les signaux d'arrêt restent visibles à tous les niveaux. Le niveau se change dans la fiche de la séance et dans l'en-tête du cycle, à toutes les largeurs.
- **R-10 Styles d'une zone.** `src/index.css` garde le thème (variables) et les composants Topo communs ; une tâche ne le modifie que si son texte le prévoit. Le CSS propre à un écran ou à une zone va dans un fichier de `src/styles/` (par exemple `src/styles/progression.css`), importé par le composant principal de cette zone ; il vient après le thème (`main.tsx` importe `index.css` avant `App`) et peut le préciser. Pourquoi : des tâches d'une même vague travaillent sur des écrans différents sans fichier commun. Variables de `index.css` seulement.

**Pour le code sans écran** (moteur, assistant, catalogues) :
- Fonctions **pures** : pas d'accès à la base, pas de `new Date()` sans argument, pas de `Math.random`.
- Imports avec l'extension `.ts`, comme le reste du code (`import { x } from './base.ts'`).
- Aucune nouvelle dépendance npm.
- Tests avec Vitest, fichier `*.test.ts` à côté du fichier testé (aucun `*.test.ts` hors de `src/`).
- Ne modifier aucun fichier de `src/donnees/bibliotheque/` sans que la tâche le dise.

**Pour un écran** (identité « Topo », `docs/specs/design/DESIGN.md`) :
- **Couleurs** : uniquement `var(--…)` de `src/index.css`. Seules exceptions : la couleur d'une prise (elle vient des données de la salle) et les valeurs `theme-color` de `index.html` et `vite.config.ts`, avec un commentaire qui dit à quelle variable la valeur correspond.
- **Résine** (`--accent`) : un seul bouton principal par écran ; plus « en cours », « aujourd'hui » et l'anneau de focus. Un élément **sélectionné** (choix, filtre, onglet de vue) est en **encre pleine** (`--texte` en fond, `--fond` en texte).
- **Tailles tactiles** : tout bouton, lien ou champ fait au moins **48 px** de haut ; les actions de séance au moins **64 px**.
- **Focus** visible partout (`:focus-visible`), anneau résine de 3 px décalé de 2 px ; sur fond encre ou résine, `--focus-sur-sombre`.
- **Textes** : tutoiement, phrases courtes, pas de point d'exclamation, pas d'emoji, « … » et non « ... », apostrophes typographiques (’).
- **Polices** : titres `var(--police-titre)` jamais sous 22 px ; texte `var(--police)` ; chiffres, durées, cotations, étiquettes `var(--police-fixe)` ; manuscrit `var(--police-main)` seulement pour les annotations décoratives (`aria-hidden="true"`, jamais d'information unique).
- **Mouvement** : seulement `transform` et `opacity`, jamais `transition: all` ; rien sous `prefers-reduced-motion`.
- **Contrastes** : texte ≥ 4,5:1 (≥ 3:1 au-dessus de 24 px gras) ; bords de contrôles, traits et icônes ≥ 3:1.

**Fini quand** : `npm run build` et `npm run test` passent, les critères d'acceptation sont vérifiés, le relevé RU est joint (écran), le commit est poussé et la ligne du README ajoutée (R-7).

---

# Phase 4 bis — la semaine réelle (H9)

Tout le code de la phase 4 bis est en ligne : PIV-01 à PIV-14, les corrections de l'audit (AUD4B-01 à AUD4B-07) et la reprise d'une séance interrompue (REP-01 à REP-04). La condition de H9 est remplie : la semaine réelle peut commencer. Elle clôt la phase 4 bis (ligne « Phase 4 bis » du README à passer en « Fait » après).

#### MOT-01 · Un plan qui change sans sentiment d'échec (H13) — fait le 08/12
- **Modèle** : Sonnet · **Dépend de** : — · **À faire avant** : la semaine réelle (choix d'Arthur du 08/12).
- **Objectif** : les mots et le résumé qui faisaient d'une séance non faite un échec. Le statut `manquee` s'affiche « Pas faite » ; nouveau statut calculé `remplacee` ; Progression et le carrefour comptent les séances et la régularité, plus « faites sur prévues ».
- **Lire** : `docs/specs/design/organisation-par-usage.md` § 5.1 (bloc « Ma progression »), le tableau des textes du carrefour (ligne « Séance pas faite »), § 7.7, § 8.1 (résumé, comptes, statut « Remplacée ») et § 11.1 (Statuts) ; `docs/specs/design/parcours-et-ecrans.md` (fiche de séance de la vue Semaine) ; `docs/architecture-v2.md` § 3.5 (statut d'une séance planifiée).
- **Fichiers** : `src/donnees/plan.ts` (`statutSeance`, type `StatutSeance`, et leurs tests), `src/ecrans/plan/seances.outils.ts` (`ETIQUETTES_STATUT` et phrases de statut), `src/ecrans/accueil.outils.ts`, `src/ecrans/BlocMonPlan.tsx`, `src/ecrans/Progression.outils.ts`, `src/ecrans/plan/ActionsSeance.tsx`, `src/ecrans/plan/PageSeance.tsx`, `src/ecrans/plan/SemaineEtroite.tsx`, `src/composants/FicheSeance.tsx`, `src/ecrans/RenseignerSeance.tsx`, `src/ecrans/Debrief.tsx` selon ce que montre `grep -rn "anquée\|faites sur\|rattrap" src`.
- **Étapes**
  1. `statutSeance` : ajouter `remplacee` (après `sautee`, avant `manquee`) : jour passé et séance réalisée hors plan, non supprimée, datée du même jour ou du lendemain ; une séance hors plan ne remplace que la plus ancienne séance qui remplit la condition. Fonction pure, rien de stocké (R-8). Tests : même jour, lendemain, surlendemain (pas remplacée), deux séances prévues pour une séance hors plan, séance hors plan supprimée.
  2. `ETIQUETTES_STATUT` : « Faite », « Sautée », « Pas faite », « Remplacée », « Aujourd’hui », « À venir ». Phrases : pas faite « Rien à rattraper : la suite du plan t’attend. » ; remplacée « Remplacée par ta séance libre de {jour}. » ; nom accessible « , pas faite », « , remplacée ».
  3. Carrefour : « {Jour}, ta séance n’a pas eu lieu. Rien à rattraper : la suite du plan t’attend. » avec « Je l’ai faite : la renseigner » ; rien pour une séance remplacée.
  4. Progression et « Ma progression » du carrefour : « Cette semaine : {f} séances · charge {c} », avec ou sans plan ; dessous, si {r} ≥ 2, « {r} semaines d’affilée avec au moins une séance » (fonction pure `semainesDAffilee(realisees, aujourdhui)`, testée : semaine en cours vide qui ne casse pas la série, séance hors plan qui compte, trou d'une semaine).
  5. Actions de séance : une séance remplacée a les mêmes actions qu'une séance pas faite (§ 7.7).
  6. `grep` final : plus aucun texte affiché ne contient « Manquée », « manquée », « faites sur » ni « pas rattrapée ».
- **Critères** : tests verts ; relevé RU à 390, 768 et 1280 px du carrefour, de Progression, de la vue Semaine et de la page de séance ; RU-04 respecté (le statut reste visible, jamais replié).

**[ARTHUR] Avant le premier jour**
1. Sur le téléphone, et sur l'ordinateur s'il sert : ouvrir l'app et toucher « Nouvelle version disponible · Mettre à jour » (l'app ne s'installe pas seule). À faire **avant** de marquer une douleur résolue, de modifier le profil ou de faire un transfert par fichier : un appareil resté sur une ancienne version pourrait rouvrir une douleur reprise d'un ancien profil.
2. Faire une sauvegarde : Profil → À savoir et données → « Sauvegarder mes données ».
3. Si le vrai cycle est encore un brouillon, le valider (« Valider le cycle ») : une séance d'un brouillon ne se lance pas.
4. Si une douleur marquée résolue est revenue (« Douleur déclarée : … » sur Aujourd'hui) ou si un changement du profil a disparu : la marquer de nouveau résolue, refaire le changement.
5. Si le vrai cycle contient « Suspensions max (réglette minimale) + bloc limite » en variante lestée et date d'avant AUD4-03 : le recréer avec « Proposer un plan » s'il n'a pas commencé ; sinon renommer ces séances et, au niveau simple, remplacer leur recommandation par « Suspensions max lestées sur 18 à 20 mm, 3 s de marge, puis bloc à ta limite : 4 essais max par bloc. ». Au niveau détaillé, rien à faire.

**Contre-épreuve de la reprise d’une séance** : faite le 07/12 avant la mise en ligne (solo, groupe, « Stop », lendemain avec « Terminer et l’enregistrer » daté du jour de début, « Quitter la séance », « Précédent »). Seul le chrono d’intervalles fermé à la reprise n’a pas été vu en navigateur (la séance testée n’avait pas d’étape chrono) : à observer pendant la semaine (`organisation-par-usage.md` § 9.1).

**Trois précautions pendant la semaine**
1. **Ne pas créer de second cycle brouillon** (M-3). S'il en existe deux, le plus ancien n'est plus atteignable depuis le Plan ; le cycle en cours n'en est pas gêné.
2. **Si l'app se ferme pendant une séance**, elle la rouvre là où elle en était (moins de 3 h), ou le carrefour propose « Séance pas terminée » (au-delà). La reprise ne se fait que sur l'appareil où la séance a commencé. Noter chaque fois que ça arrive, et si quelque chose n'a pas été repris.
3. **Noter** si la page s'agrandit au toucher d'un champ, si quelque chose passe sous l'encoche ou sous la barre d'accueil de l'iPhone (RU-11, RU-13 : jamais vus sur un vrai iPhone), et si le Plan ou le carrefour met du temps à se mettre à jour après un changement (`organisation-par-usage.md` § 14).

**[ARTHUR] Sept jours sur le téléphone seul**, sans ouvrir l'ordinateur :
- **Préparer** au téléphone : créer ou ajuster le cycle (« Proposer un plan » si besoin) ; modifier au moins une séance (nom ou dureté, un exercice ajouté par « Ajouter un exercice », un exercice remplacé) ; déplacer une séance ; en sauter une, puis annuler le saut ; ajouter une séance par « Ajouter une séance » dans la vue Semaine et dans la vue Phase (elle tombe aujourd'hui ou après).
- **Faire** chaque jour depuis Aujourd'hui : la séance du jour en un toucher, à son niveau (au moins une séance simple ou en grandes lignes, une détaillée, une en groupe avec mini-bloc si le plan en a, jouée en entier) ; une séance à la salle en mode avion, puis le retour du réseau ; une douleur déclarée aux trois questions de fin ; le rappel de sécurité du bloc au début d'une séance de bloc limite, à chaque niveau ; au moins une séance lancée depuis le Plan, un jour où la forme du jour a été remplie (« Avant de commencer » la rappelle).
- **Suivre** : une séance faite sans l'app, renseignée le soir ou le lendemain (U-02) : « Faite » partout, comptée une fois ; le résumé de la semaine dans Progression ; la forme du jour un matin, et un jour de repos (la ligne est là) ; une douleur déclarée puis marquée résolue (une vraie, ou une déclarée pour l'essai) ; avec cette douleur ouverte, ouvrir la vue Cycle (signaux d'arrêt regroupés, la vue reste lisible) ; une douleur en réduction puis une séance avec un effort maximal : S-06 en signal d'arrêt sur Aujourd'hui.
- **Noter** chaque fois qu'un écran est trop chargé, qu'il faut chercher un bouton, qu'une information manque ou qu'un écran est lent après un changement (H2) : ces notes sont la matière de la suite.
- **En fin de semaine**, une soirée sur l'ordinateur : tout ce qui a été fait au téléphone est là (avec un compte) ; une séance lancée depuis Aujourd'hui sur l'ordinateur, puis « Quitter ».

---

# Phase 5 — Assistant IA (l'entraîneur virtuel)

Spécifications : `docs/specs/entrainement/assistant-ia.md` (D.1 à D.10), `docs/architecture-v2.md` § 5, `docs/specs/design/parcours-et-ecrans.md` (P4, O-10), `docs/specs/design/organisation-par-usage.md` § 12 et § 13, `docs/specs/niveaux-de-detail.md` § 5. Déjà en ligne : le format des échanges et la vérification des réponses (E-11, `src/assistant/format.ts`, `validerReponse.ts`), le prompt système (E-14, `src/assistant/promptSysteme.ts`), la saisie de la clé et le choix du modèle (Profil, section « Entraîneur virtuel »).

**Depuis H23 (13/12)**, l'entraîneur passe par défaut par le **copier-coller** avec le compte Claude de chacun (`assistant-ia.md` D.11) ; la clé API devient une option (guide `docs/cle-api.md`, pour qui veut l'appel direct).

**Au cadrage de la phase 5** (Opus, avant les vagues qui créent des brouillons) :
- spécifier les deux tâches à part ci-dessous, **M-3** et **M-11** ;
- spécifier **l'import d'un plan en fichier** (`organisation-par-usage.md` § 12 : format accepté, exercice inconnu de la banque, niveau de détail) et le découper en tâches ;
- aligner les textes de O-10 sur le mot « l’entraîneur » (`parcours-et-ecrans.md` O-10, `organisation-par-usage.md` § 1.5) ;
- spécifier et découper **PHI-01** et **PHI-02** ci-dessous (H11, H12), puis **PHI-03** (H15, H16), à faire avant les vagues de l'assistant, qui reprend ces règles ;
- spécifier l'écran de **TEST-02** (bilan de départ, H14) ; TEST-01 peut partir tout de suite ;
- trancher les écarts de `assistant-ia.md` D.10 (validateur plus souple ou plus strict que la spécification) et l'écart 5 de `architecture-v2.md` § 13 (conseils à la saisie de la clé, peut-être avec C-06).

## Tâches à part de la phase 5

#### PHI-01 · Séances types qui manquent pour H11 et H12 (recherche puis fiches) — spécifiée le 13/12
- **Spécification** (Opus, 13/12) : `seances-types.md` C.2 : ST-DOI-06 (doigts sans poutre, bloc dur à réglettes, et sa variante « entretien »), variante « avec réglettes d’entretien » de ST-PUI-02, ST-TEC-04 (technique sur terrain exigeant ; ST-TEC-03 en voie), et trois nouvelles fiches : `doigts-bloc-reglettes`, `technique-bloc-limite-habilete`, `test-grille-technique` ; `regles-planification.md` A.2 et A.5 (grille technique dans le bilan, test 7).
- **Code** : Sonnet · **Fichiers** : `src/donnees/bibliotheque/doigts.ts`, `technique.ts`, `tests.ts` et leurs tests ; `src/donnees/seancesTypes.ts`, `seancesTypes.test.ts` ; recommandations dans `docs/specs/niveaux-de-detail.md` § 2.5 si les recommandations y sont listées ; repère `test-grille-technique` dans le catalogue du bilan (`src/ecrans/Bilan.outils.ts`) et son test. Le générateur n'est **pas** modifié (PHI-02).
- **Critères** : `seancesTypes.test.ts` passe (seules des fiches existantes et proposables, aucune fiche de test) ; les nouvelles fiches ont source, `aVerifier`, marqueurs et prérequis de la spécification ; la grille est proposée en dernier dans le bilan, pour tous ; les tests du générateur restent inchangés.

#### PHI-02 · Poutre choisie et technique en phase 1 dans le générateur, le profil et l'assistant — fait le 13/12
- **Modèle** : Sonnet, après la spécification de PHI-01 · **Dépend de** : PHI-01.
- **Objectif** : appliquer H11 et H12. `Profil.poutreChoisie?: boolean` (absent = oui si `experiencePoutre` vaut `reguliere`, sinon non ; `architecture-v2.md` § 3) ; la question dans le Profil et dans la fenêtre « Nouveau cycle » (O-13), avec une phrase qui dit pourquoi ; `accentsDeDepart` suit le nouveau tableau de `regles-planification.md` A.2 ; le tableau des choix du générateur (`niveaux-de-detail.md` § 2.4) remplace les séances de poutre par la séance de PHI-01 si la poutre n'est pas choisie, et la ligne `technique` garde une séance dure chaque semaine de charge ; la règle des cycles suivants et le test de suspension maximale suivent H11 ; l'« ordre conseillé » du prompt système (`assistant-ia.md`) et le contexte envoyé (`poutreChoisie`).
- **Critères** : tests du générateur (B.11) : chaque profil, avec et sans poutre, donne un plan sans avertissement fort ; aucune fiche de poutre générée sans poutre choisie ; W-13 ne signale pas les doigts quand la poutre n'est pas choisie ; une phase technique a au moins une séance dure par semaine de charge ; relevé RU du Profil et de O-13.


#### TEST-01 · Trois fiches de test pour le bilan de départ (H14) — fait le 09/12
- **Modèle** : Sonnet · **Dépend de** : — · **Fichiers** : `src/donnees/bibliotheque/tests.ts`, `bibliotheque.test.ts`.
- **Objectif** : créer les trois fiches qui manquent à la batterie de `regles-planification.md` A.5 « Bilan de départ », au format des fiches existantes (`estTest: true`, `exclureDeLaGeneration: RAISON_TEST`, source, `aVerifier`, valeurs prudentes). Mettre à jour le commentaire d'en-tête : les tests servent aussi au bilan de départ (H14).
  1. `test-suspension-poids-du-corps-30mm` : qualité `doigts` ; une suspension à deux bras au poids du corps sur une réglette fixe de 30 mm, prise au choix mais jamais en arqué complet, jusqu'à ce que les doigts glissent ; note les secondes. Prérequis : 1 an de pratique, adulte ; contexte : `poutre` ou réglette en salle, sans exiger la poutre choisie ; contre-indications doigts, poignet, coude, épaule ; aucun marqueur `maximale` (effort sous-maximal long). Source : batterie IRCRA, Langer et al., 2023 (`docs/theorie-entrainement.md`, « Tester et situer sa force »). `aVerifier` : grande variabilité d'une fois sur l'autre (11 à 32 %), garder la même réglette et la même prise ; aucun repère par niveau.
  2. `test-powerslap` : qualité `puissance` ; suspendu bras tendus à une barre, prise à largeur d'épaules, une traction explosive, lâcher une main et toucher le plus haut possible un mètre ruban fixé au mur ; note la hauteur en cm au-dessus de la barre ; 3 essais par main, 2 min de repos, meilleur essai. Prérequis : 5 tractions strictes ; contre-indications épaule, coude, doigts ; marqueur `maximale`. Source : Draper et al., 2011 ; Langer et al., 2023. `aVerifier` : le test d'origine se fait sur une planche graduée, la version barre et mètre ruban est une adaptation ; aucun repère par niveau.
  3. `test-blocs-reperes` : qualité `puissance` ; deux blocs proches de ta limite qui resteront en place jusqu'à la fin du cycle (de préférence sur une planche d'entraînement, sinon un bloc de la salle noté par sa couleur et son secteur) ; 4 essais par bloc au plus, 3 min de repos ; note pour chacun « enchaîné » ou le nombre de mouvements réussis d'affilée. Prérequis : aucun ; preuve : synthèse (`docs/theorie-entrainement.md`, tableau de bord). `aVerifier` : un bloc démonté ne se compare pas, l'app le dit au bilan de fin.
- **Critères** : `bibliotheque.test.ts` : les 3 fiches existent, portent `estTest` et l'exclusion, ont une source ; aucune n'est générée (tests du générateur inchangés).

#### TEST-02 · Bilan de départ : rappel, saisie et reprise du bilan de fin (H14) — fait le 09/12
- **Modèle** : spécification d'écran par Opus (O-13, Aujourd'hui, écran « Bilan »), code par Sonnet · **Dépend de** : TEST-01 ; avance une partie de C-08 (le type `TestRepere` et le catalogue), que C-08 complète en phase 6.
- **Objectif** : appliquer `regles-planification.md` A.5 « Bilan de départ ». Catalogue `src/donnees/testsReperes.ts` (`TestRepere` de C-08) limité d'abord aux tests de la batterie ; fonction pure `testsDuBilan(profil, resultats, debutCycle)` qui rend, dans l'ordre de passage, les tests proposés (prérequis, poutre choisie) et ceux déjà couverts par un résultat de moins de 28 jours ; écran « Bilan » (une étape par test : consigne de la fiche, chrono si besoin, champ de résultat, « Je n'ai pas fait ce test »), chaque résultat enregistré en `ResultatTest` par `ecrire()` ; à la fin, une séance renseignée hors plan (H5) ; rappel dans O-13 et sur Aujourd'hui ; au bilan de fin, chaque test « départ → fin » en texte.
- **Critères** : tests de `testsDuBilan` (sans poutre : pas de suspension maximale ; bilan de fin de 20 jours : rien à refaire ; de 35 jours : tout à refaire ; test manquant seul proposé) ; aucun bouton désactivé, « Plus tard » toujours possible ; relevé RU à 390, 768 et 1280 px.

#### PHI-03 · Choisir la philosophie du cycle : linéaire ou accent tournant — fait le 13/12
- **Modèle** : Sonnet · **Dépend de** : PHI-02 (même générateur, même fenêtre O-13).
- **Objectif** : appliquer H15 et H16. `Cycle.philosophie?: 'lineaire' | 'accent_tournant'` (absent = `accent_tournant` ; `architecture-v2.md` § 3) ; le choix dans O-13 avant les accents, avec présélection et ligne « pourquoi » (A1b-2), et dans les réglages du cycle ; `accentsDeDepart` prend la philosophie et suit le tableau linéaire de `regles-planification.md` A.1 bis ; en linéaire, le générateur ne place pas les séances d'entretien (A.3.2) et garde le filet (A1b-4) ; W-13 et W-14 suivent la philosophie, et la nouvelle information « pas de séance dure » est numérotée dans `moteur-verification.md` ; le prompt système et le contexte de l'assistant reçoivent la philosophie.
- **Critères** : tests du générateur (B.11) : chaque profil, dans les deux philosophies et avec ou sans poutre, donne un plan sans avertissement fort ; en linéaire, chaque semaine de charge a une séance dure, de la technique à chaque séance et des antagonistes, et aucun W-13 sur les qualités hors accent ; un cycle sans `philosophie` se comporte comme avant ; relevé RU de O-13.

#### PHI-04 · Philosophie en blocs (plus tard, H17)
- **Modèle** : recherche sourcée et spécification par Opus, effort extra-élevé · **Dépend de** : PHI-03.
- **Objectif** : décider si l'app propose une troisième philosophie « en blocs » (López, ATR : accumulation, transformation, réalisation) pour grimpeurs avancés : durées, qualités compatibles dans un bloc, effets résiduels, qui la voit proposée. Rien à coder avant la décision d'Arthur.

#### M-3 · « Mes cycles » : voir et ouvrir chaque cycle, supprimer un brouillon — fait le 13/12
- **Modèle** : spécification par Opus au cadrage, code par Sonnet · **Dépend de** : — · **À faire avant** : les vagues qui créent des brouillons (l'entraîneur et l'import en créeront).
- **Constat** (`docs/audits/audit-phase-4-bis.md`, M-3) : avec deux cycles brouillons A puis B, le Plan montre B ; avec un cycle en cours, la ligne « Tu prépares aussi … » alterne entre le cycle en cours et B ; **A n'est jamais atteint**, et aucun écran ne permet de supprimer ou d'abandonner un cycle. `organisation-par-usage.md` § 7.3 ne prévoit qu'un « autre cycle utile » ; le cas de trois cycles n'est pas traité (`src/ecrans/plan/Plan.outils.ts`, `cycleDuPlan`).
- **Piste de l'audit** : une liste « Mes cycles » (dans « Réglages du cycle ») avec « Ouvrir » et « Supprimer le brouillon », à décider au cadrage. La spécification dira où vit la liste à chaque largeur, ce que devient un cycle terminé, et la confirmation de suppression (R-4).
- **Spécification (13/12)** : `docs/specs/design/parcours-et-ecrans.md` O-14 et `organisation-par-usage.md` § 7.3 et § 7.4.
- **Lire** : O-14 ; § 7.3, § 7.4 ; `src/ecrans/plan/Plan.outils.ts` (`cycleDuPlan`), `src/ecrans/plan/VueCycle.tsx`, `src/ecrans/plan/NouveauCycle.tsx` (forme de la fenêtre), `src/composants/Confirmation.tsx`, `src/donnees/plan.ts`, `src/donnees/stockage.ts` (`supprimer`).
- **Fichiers** : créer `src/ecrans/plan/MesCycles.tsx`, `MesCycles.outils.ts` et son test ; ajouter `supprimerBrouillon(cycleId)` dans `src/donnees/plan.ts` ; modifier `VueCycle.tsx`, l'en-tête commun du Plan, `Plan.tsx`.
- **Étapes**
  1. `groupesDeCycles(cycles, aujourdhui, montreId)` (pure) : les quatre groupes de O-14, dans l'ordre, sans les cycles supprimés.
  2. `supprimerBrouillon(cycleId)` : refuse un cycle validé ; supprime (douce) le cycle, ses phases, ses séances planifiées et ses objectifs ; ne touche aucune séance réalisée.
  3. La fenêtre O-14, ses deux entrées, « Ouvrir » qui choisit le cycle, la confirmation.
- **Critères** : avec trois cycles (A et B brouillons, un en cours), A s'ouvre depuis « Mes cycles » ; supprimer B retire ses séances du Plan et laisse les séances réalisées ; un cycle validé n'a jamais « Supprimer » ; relevé RU-01 à RU-18 à 390, 768 et 1280 px.

#### M-11 · Mise à jour des outils de développement
- **Modèle** : Sonnet · **Dépend de** : — · **Fichiers** : `package.json`, `package-lock.json`.
- **Constat** (`docs/audits/audit-phase-4-bis.md`, M-11) : `npm audit` signale 1 vulnérabilité critique (`cross-spawn`, sous Windows seulement) et 5 modérées (`glob`, `minimatch`, `terser`, `workbox-build`, `vite-plugin-pwa`), toutes dans les outils ; `npm audit --omit=dev` : 0. Rien n'arrive sur le téléphone.
- **Étapes** : `npm audit fix` **sans** `--force` ; puis `npm run build`, `npm run test`, et sur la version construite (`npx vite preview`) : le service worker s'installe, le bandeau « Nouvelle version disponible » apparaît après une nouvelle construction, l'app s'ouvre hors ligne. Si une mise à jour demande `--force` (changement de version majeure de Vite, Workbox ou du plugin PWA), s'arrêter et le signaler au gérant.
- **Pourquoi à part** : `npm audit fix` touche Vite, Workbox et le plugin PWA, donc le service worker ; on le vérifie seul.

## Vague 5.1

#### C-06 · Appel de l'assistant : clé, modèle, coût estimé — fait le 13/12
- **Modèle** : Sonnet · **Dépend de** : D-20 (faite) · Décisions B5, B6 ; H1.
- **Objectif** : l'appel à l'API Claude depuis le navigateur avec la clé de l'utilisateur, la vérification de la clé, le coût estimé avant chaque demande, la protection de la page.
- **Lire** : `docs/architecture-v2.md` § 5.1, § 5.2, § 5.4, § 8 ; `docs/specs/design/organisation-par-usage.md` § 13 ; `src/donnees/stockage.ts` (`lireAppareil`, `ecrireAppareil`) ; `src/ecrans/Reglages.outils.ts` (clé, `MODELE_HAIKU`, `MODELE_SONNET`, `modeleDepuis`) ; `src/ecrans/ProfilSections.tsx` (section « Entraîneur virtuel »).
- **Fichiers** : créer `src/assistant/appel.ts`, `appel.test.ts`, `src/assistant/cout.ts`, `cout.test.ts`, `docs/cle-api.md` ; modifier `src/ecrans/ProfilSections.tsx`, `src/ecrans/Reglages.outils.ts` si besoin, `index.html`.
- **Étapes**
  1. `cout.ts` : les deux modèles (Haiku par défaut, Sonnet en option ; reprendre les identifiants de `Reglages.outils.ts`, sans les dupliquer) avec leurs prix par million de jetons (§ 5.4, commentaire « vérifié le 17/11/2026, à revérifier ») ; `estimerCout(texteEnvoye: string, modele): { probable: number; auPlus: number }` : jetons envoyés ≈ caractères / 3,5, jetons rendus = 8 000 au plus, `auPlus` = deux appels (une relance) ; `formaterCout(n)` → « moins de 0,01 $ », « ≈ 0,01 $ ».
  2. `appel.ts` : `appelerAssistant({ cle, modele, systeme, message, signal })` par `fetch` (§ 5.1), sans `output_config`, `max_tokens: 16000`, renvoie le texte du premier bloc `text` ; erreurs traduites : 401 « Ta clé a été refusée. Vérifie-la dans les réglages. », 429 et crédit épuisé « Ta clé n’a plus de crédit ou a atteint sa limite… », 5xx et réseau « Le service ne répond pas, ton plan n’a pas été modifié. », refus CORS d'organisation. La clé n'apparaît jamais dans un message, une erreur ou la console (test).
  3. Profil, section « Entraîneur virtuel » : « Vérifier la clé » (un appel minimal à Haiku) → `appareil.cleApiEtat` = `{ etat: 'verifiee' | 'refusee', le }` ; affichage « Vérifiée le 17 nov. » / « Refusée ».
  4. `index.html` : `<meta http-equiv="Content-Security-Policy">` qui n'autorise les connexions (`connect-src`) que vers l'app, l'adresse Supabase du projet (`https://*.supabase.co`) et `https://api.anthropic.com` ; vérifier que l'app, la synchronisation et les polices marchent encore.
  5. `docs/cle-api.md` : guide pas à pas pour un ami peu technique : créer un compte sur la Console Claude, une clé dédiée à l'app avec une date d'expiration (30 jours) et une limite de dépense, « la coller dans Profil → Entraîneur virtuel, sur chaque appareil où tu prépares ton plan », la retirer au moindre doute ; ce que coûte une demande.
- **Critères** : test de `fetch` simulé (en-têtes exacts, modèle choisi, aucune clé dans les erreurs) ; coût affiché cohérent avec le § 5.4 ; la clé reste sur l'appareil où elle est saisie, jamais synchronisée ni exportée ; l'entraîneur est proposé à toutes les largeurs, désactivé hors ligne avec la raison ; relevé RU de la section du Profil à 390, 768 et 1280 px.

## Copier-coller (H23)

Les deux tâches touchent des fichiers distincts et peuvent tourner en parallèle.

#### CC-01 · Préparer la demande et relire la réponse collée
- **Modèle** : Sonnet · **Dépend de** : E-11, E-14 (faites) · Décision H23.
- **Objectif** : les fonctions sans écran du copier-coller (`assistant-ia.md` D.11).
- **Lire** : `docs/specs/entrainement/assistant-ia.md` (D.3, D.4, D.5, D.6, D.11) ; `docs/architecture-v2.md` § 3 (`appareil`) ; `src/assistant/promptSysteme.ts`, `src/assistant/validerReponse.ts` (`IdsAutorises`, tolérance du bloc de code) ; `src/assistant/format.ts` ; `src/donnees/stockage.ts` (`lireAppareil`, `ecrireAppareil`, `effacerAppareil`).
- **Fichiers** : créer `src/assistant/copierColler.ts`, `copierColler.test.ts`, `src/assistant/demandeEnAttente.ts`, `demandeEnAttente.test.ts`.
- **Étapes**
  1. `assemblerDemande({ systeme, contexte, demande }): string` : le texte unique de D.11, étape 2, dans cet ordre (en-tête, `<consignes>`, `<contexte>` en JSON indenté, `<demande>`, consigne de format du mode). `CONSIGNE_FORMAT_COPIER_COLLER` exportée (elle suit aussi le message de correction).
  2. `extraireReponse(texteColle: string): string | null` : le contenu du premier bloc de code (avec ou sans `json`) s'il y en a un, sinon du premier `{` au dernier `}` ; `null` si rien. Ne parse pas : `validerReponse` s'en charge.
  3. `messageDeCorrection(messageRelance: string): string` : le `messageRelance` d'E-15 suivi de la consigne de format.
  4. `demandeEnAttente.ts` : type `DemandeEnAttente { id; creeLe; typeDemande; texteDemande; ids: IdsAutorises; tentative: 1 | 2; premiereReponse?: string }` ; `lireDemandeEnAttente`, `enregistrerDemandeEnAttente`, `passerATentative2(premiereReponse)`, `effacerDemandeEnAttente`, sur la clé `demandeEnAttente` de la table `appareil` (jamais synchronisée ni exportée : vérifier dans `TABLES_SYNCHRONISEES` et l'export que `appareil` n'y est pas).
- **Critères** : la demande assemblée contient le prompt système, le contexte et la demande, dans l'ordre ; `extraireReponse` retrouve l'objet entouré d'un bloc de code, d'une phrase avant ou après, ou nu, et rend `null` pour un texte sans accolade ; la demande en attente survit à une relecture et s'efface.

#### CC-02 · Choisir comment joindre l'entraîneur, dans le Profil
- **Modèle** : Sonnet · **Dépend de** : C-06 (faite) · Décision H23.
- **Objectif** : `Reglages.assistantMode?: 'copier_coller' | 'cle'` (absent = `copier_coller` ; `architecture-v2.md` § 3) et son choix dans la section « Entraîneur virtuel » du Profil.
- **Lire** : `docs/specs/entrainement/assistant-ia.md` D.11 ; `docs/specs/design/parcours-et-ecrans.md` O-10 ; `docs/specs/design/organisation-par-usage.md` § 11.1, § 13 ; `src/ecrans/ProfilSections.tsx`, `src/ecrans/Reglages.outils.ts`, `src/donnees/modele.ts`.
- **Fichiers** : modifier `src/donnees/modele.ts`, `src/ecrans/Reglages.outils.ts` (`modeDepuis`, `enregistrerMode`, sans toucher au reste du document `reglages`), `Reglages.outils.test.ts`, `src/ecrans/ProfilSections.tsx`.
- **Étapes** : en tête de la section, « Comment joindre l’entraîneur » en deux choix encre : « Copier-coller avec ton compte Claude » (présélectionné, ligne : « Rien à payer en plus : tu colles la demande dans Claude, puis sa réponse ici. ») et « Avec une clé API » (ligne : « Plus direct, mais chaque demande est payée avec ta clé. ») ; la clé, sa vérification, ses conseils et le choix du modèle ne s'affichent qu'avec « Avec une clé API » ; le résumé du repli dit le mode (« Copier-coller » ou « Clé enregistrée » / « Pas de clé »). Retirer la phrase « L’entraîneur virtuel arrive dans une prochaine version » si elle est encore là, ou la garder telle quelle tant que D-23 n'est pas en ligne (au choix du gérant à la relecture).
- **Critères** : sans réglage, le mode est le copier-coller ; changer de mode ne touche ni la clé ni les règles ; relevé RU du Profil à 390, 768 et 1280 px.

## Vague 5.2

#### E-12 · Développer un brouillon de l'assistant en plan vérifiable — fait le 13/12 (`appliquerAjustement` prend aussi `fiches` ; une opération sur une cible absente lève une erreur, à attraper par E-15)
- **Modèle** : Sonnet · **Dépend de** : E-01, E-10, E-11, G-03 (faites).
- **Objectif** : transformer un brouillon validé en `PlanVerif` complet (ou appliquer un ajustement à un plan existant), pour le passer au moteur. La sortie reste un `PlanVerif` (vue du moteur, semaines `decharge`) ; la conversion en documents enregistrés (`allegee`, `PhaseCycle`, étapes recopiées) est faite par C-07.
- **Lire** : `docs/specs/entrainement/regles-planification.md` (A.1, A.4, A.6) ; `docs/specs/entrainement/assistant-ia.md` (D.4, D.5, D.9) ; `src/regles/types.ts`, `src/regles/reglesParDefaut.ts`, `src/regles/allegement.ts` ; `src/donnees/seancesTypes.ts`, `src/donnees/objectifsGroupe.ts` ; `src/assistant/format.ts`.
- **Fichiers** : créer `src/assistant/developperBrouillon.ts`, `developperBrouillon.test.ts`.
- **Étapes**
  1. `developperCycle(b: BrouillonCycle, fiches): PlanVerif` avec `origine: 'assistant'` ; `developperBloc` et `developperSemaine` sur le même principe.
  2. Dates : la semaine `k` du bloc `n` commence à `debut + 7 × ((n − 1) × 4 + (k − 1))` jours ; jour de séance = lundi + index du jour (`lundi` 0 … `dimanche` 6).
  3. Séance type (`seanceTypeId`) : copier le déroulé solo (ou la variante), la version groupe (objectifs via `OBJECTIFS_GROUPE`, marqueurs via `marqueursObjectif`), qualité, dureté. Ids de séance : `${debut}-b${n}-s${k}-${jour}`. Séance résumée (F-9) : une `VersionVerif` avec une étape résumée par partie qui a un `ficheId`, `etapesDetaillees: false`, `dureeMin` = somme des parties, `niveau` de la séance.
  4. Semaines `decharge` et `affutage` : **appeler** `allegerSeance` (`src/regles/allegement.ts`), sans réécrire l'allègement ; elle applique A4-3, A4-5, A4-7, A4-10 et A6-9 (séries divisées par deux, minutes réduites, note « Semaine allégée : niveau flash plutôt que projet. » en `decharge`, blocs des objectifs de groupe divisés par deux, modules d'objectifs spécifiques suspendus sauf mobilité et prévention). Séance résumée en semaine allégée : la durée de chaque partie × (1 − réduction). Aucun autre changement : mêmes séances, mêmes fiches, même dureté.
  5. Modules d'objectifs spécifiques : l'assistant les place lui-même comme étapes avec `moduleObjectifId` (champ facultatif de `EtapeBrouillon`, D.4) ; le code ne les invente pas.
  6. `appliquerAjustement(plan: PlanVerif, a: BrouillonAjustement): PlanVerif` : appliquer les opérations dans l'ordre, sur une copie (ne jamais muter l'entrée). `alleger_seance` applique `allegerSeance` à une seule séance.
- **Critères** : l'exemple 1 de D.9 donne 12 semaines, 36 séances, semaines 4, 8 et 12 de type `decharge` ; l'entrée n'est jamais modifiée.
- **Tests**
  - Exemple 1 : première séance le `2026-11-24` (mardi), dernière le `2027-02-13` (samedi de la semaine 12).
  - Semaine 4, séance ST-DOI-02 : `puissance-bloc-limite` à 20 min (40 × 0,5).
  - Semaine 4 : l'objectif OG-01 de ST-DOI-02 garde ses marqueurs, `blocs` passe de 3 à 2 et porte la note « niveau flash ».
  - Semaine 4 : autant de séances maximales qu'en semaine 3 (2 dans le bloc 1).
  - Exemple 2 appliqué à un plan contenant `s-1126` : la séance `s-1126` a le déroulé de ST-END-01 et garde sa date.
  - `deplacer_seance` vers `2026-11-27` : nouvelle date, mêmes étapes.
- **Pièges** : le `jour` d'une séance de remplacement est ignoré, la date d'origine est conservée ; une durée réduite passe par `reglages.dureeMin`, jamais par la fiche.

#### E-13 · Contexte envoyé à l'assistant — fait le 13/12
- **Modèle** : Sonnet · **Dépend de** : E-03, E-10, E-11, C-01, C-02, G-01, C-04 (faites).
- **Objectif** : construire le `ContexteAssistant` (D.3) à partir du profil, du plan, du journal et de la banque, avec le filtrage des fiches.
- **Lire** : `docs/specs/entrainement/assistant-ia.md` (D.3, D.4 règle F-10) ; `docs/specs/niveaux-de-detail.md` (§ 2.1, § 5) ; `src/assistant/format.ts`, `src/assistant/validerReponse.ts` (`IdsAutorises`) ; `src/regles/types.ts`, `src/regles/banque.ts`, `src/regles/passerelles.ts`, `src/regles/base.ts`, `src/regles/verifSeanceProfil.ts` ; `src/donnees/douleurs.ts`, `src/donnees/niveaux.ts`, `src/donnees/seancesTypes.ts`, `src/donnees/objectifsGroupe.ts`, `src/donnees/objectifsSpecifiques.ts`, `src/donnees/bibliotheque/index.ts`.
- **Fichiers** : créer `src/assistant/contexte.ts`, `contexte.test.ts`.
- **Étapes**
  1. **Ne pas réécrire le tri** : les fiches disponibles et indisponibles viennent de `trierFiches`, les séances types (et leurs variantes) de `seancesTypesDisponibles` (`src/regles/banque.ts`).
  2. Profil : `profilVersVerif` ; `joursDisponibles` vient de `Profil.joursDisponibles` ; `pointsFaibles` (un texte du profil) est découpé aux virgules et retours à la ligne ; `profil.lieux` ; `objectifsPerso` = catalogue des objectifs spécifiques filtré par `manquesPrerequis` et les zones douloureuses. Exercices personnels : `ficheDepuisExercicePerso`.
  3. Douleurs : elles arrivent à l'assistant seulement par `douleursOuvertes` = `douleursOuvertes(douleurs, aujourdhui)`, avec `depuisJours` = `joursEntre(d.date, aujourdhui)`. Le filtre des fiches et des objectifs par zone = `zonesDouloureuses` (douleurs déclarées seulement). Il n'y a pas de `douleursEnCours` dans le profil ni dans le contexte.
  4. `construireContexte(entrees): ContexteAssistant` : entrées nommées (profil, plan en cours, séances réalisées des 4 dernières semaines, tests, formes, douleurs, exercices perso, demande, aujourd'hui, règles). Résumés : 4 dernières semaines, 6 dernières séances, dernier résultat de chaque test, 14 prochains jours. Avec `recommandation` de chaque séance type et la raison `test` des fiches de test.
  5. Niveaux (F6, F-10) : `niveauDetail` = niveau du cycle en cours ; pour une demande « Brouillon de cycle », toujours `'detaille'` (le niveau du nouveau cycle se choisit après la réponse, D-23). `planEnCours.seancesAVenir[].niveau` = niveau **choisi** (`niveauChoisi(seance, cycle)`), pas le niveau affiché : une séance qui en remplace une autre se compose à ce niveau. Les mêmes valeurs remplissent `niveauDetail` et `niveauxSeancesAVenir` de `IdsAutorises` (E-11).
  6. Ne jamais inclure le poids du corps ni le prénom.
- **Critères** : le contexte ne contient aucune clé `poidsCorpsKg`, `prenom` ni `douleursEnCours` (test sur `JSON.stringify`) ; `fichesDisponibles` + `fichesIndisponibles` = toutes les fiches, sans doublon.
- **Tests**
  - Profil de référence (E-02) : `puissance-pan-gullich-stien` indisponible `a_verifier` ; `doigts-suspensions-max-lestees` indisponible `prerequis` ; `doigts-reglette-minimale-lopez` disponible.
  - Douleur déclarée aux `doigts` : `puissance-bloc-limite` indisponible `douleur` ; ST-DOI-02 absente des séances types ; ST-END-01 présente.
  - Profil `experiencePoutre: 'aucune'` : ST-DOI-01 présente, ST-DOI-02 absente.
  - ST-DOI-02 avec un profil poutre `occasionnelle` : variantes `['entretien']` seulement (`lestee` exige `reguliere`).
  - Demande « Brouillon de cycle » avec un cycle en cours en simple → `niveauDetail: 'detaille'`.
  - Séance choisie `detaille`, sans étapes, avec des parties → `niveau: 'detaille'`.
  - Une douleur déclarée au coude, ouverte → `douleursOuvertes` d'une entrée, et aucune clé `douleursEnCours`.
- **Piège** : la raison `a_verifier` passe avant `prerequis` : une fiche exclue le reste même si le profil remplit tout (c'est `trierFiches` qui le garantit ; le test reste).

## Vague 5.3

#### E-15 · Traitement d'une réponse de l'assistant — fait le 13/12 (`traiterReponse` prend en 6e paramètre facultatif la philosophie du contexte ; `relancer` porte un `repli` pour `choisirMeilleure`)
- **Modèle** : Sonnet · **Dépend de** : E-09, E-11 (faites), E-12.
- **Objectif** : enchaîner vérification, développement, moteur et décision de relance, sans appel réseau (l'appel est C-06).
- **Lire** : `docs/specs/entrainement/assistant-ia.md` (D.5, D.9) ; `docs/specs/entrainement/moteur-verification.md` (B.4, B.9) ; `src/assistant/validerReponse.ts`, `src/assistant/developperBrouillon.ts`, `src/regles/index.ts`.
- **Fichiers** : créer `src/assistant/traiterReponse.ts`, `traiterReponse.test.ts`.
- **Étapes**
  1. `traiterReponse(texte, ids, ctxVerif, planEnCours, tentative: 1 | 2): Traitement` avec `Traitement = { etat: 'afficher'; reponse; plan?: PlanVerif; avertissements: Avertissement[]; informations: string[] } | { etat: 'relancer'; messageRelance: string } | { etat: 'echec'; message: string }`. `ids` (`IdsAutorises`) porte `niveauDetail` et `niveauxSeancesAVenir`, tirés du contexte envoyé (E-13).
  2. Règles de D.5, étape 7 : à la tentative 1, `relancer` si la réponse est invalide (A-01, A-02, A-04) ou si le moteur rend au moins un avertissement `fort` ; à la tentative 2, `afficher` (avec avertissements) si la réponse est valide, sinon `echec` avec le message de A-01.
  3. `messageRelance` : « Ta réponse précédente pose ces problèmes. Corrige-les et renvoie un seul objet JSON. » puis une ligne par erreur ou avertissement fort (`code : message`). Il doit se suffire à lui-même : en copier-coller (H23), il est collé tel quel dans la même conversation Claude, suivi de la consigne de format (`messageDeCorrection`, CC-01).
  4. `choisirMeilleure(t1, t2)` : garde celle qui a le moins d'avertissements `fort`, la seconde en cas d'égalité.
  5. Réponse `interdit` (A-07) : `afficher` directement la réponse de remplacement, sans relance.
- **Critères** : jamais plus d'une relance ; aucune exception ne sort de `traiterReponse`.
- **Tests**
  - Exemple 1 de D.9 valide et conforme → `afficher`, aucun `fort`.
  - Exemple 1 modifié avec ST-TRA-02 le mercredi du bloc 1 (deux maximales de suite), tentative 1 → `relancer`, message contenant « W-01 ».
  - Même chose, tentative 2 → `afficher` avec l'avertissement W-01.
  - Texte non JSON, tentative 2 → `echec`.
  - Texte contenant « perte de poids » → `afficher` le refus standard.
- **Piège** : le moteur reçoit `origine: 'assistant'` : S-02 passe en `fort`.

#### C-07 · Du brouillon au plan : élément par élément — fait le 13/12 (`appliquerElement(element, planActuel, env, niveauCycle?, philosophie?)` : `env` porte les fiches, l’horodatage et la trace de la demande ; les ids des documents viennent du plan développé)
- **Modèle** : Sonnet · **Dépend de** : E-12, C-01, F2-12, N-01 (E-15 en parallèle : C-07 ne l'appelle pas).
- **Objectif** : découper une réponse de l'assistant en éléments que l'utilisateur garde, modifie ou rejette un par un (O-10), et appliquer un élément gardé au plan enregistré, de façon annulable.
- **Lire** : `docs/specs/entrainement/assistant-ia.md` (D.4, D.5, D.9) ; `docs/specs/design/parcours-et-ecrans.md` (P4, O-10) ; `docs/specs/niveaux-de-detail.md` (§ 1.1, § 1.7, § 5) ; `src/assistant/format.ts`, `src/assistant/developperBrouillon.ts` ; `src/regles/passerelles.ts` ; `src/donnees/plan.ts`, `src/donnees/niveaux.ts`.
- **Fichiers** : créer `src/assistant/elements.ts`, `elements.test.ts`, `src/assistant/appliquer.ts`, `appliquer.test.ts`.
- **Étapes**
  1. `decouperEnElements(reponse, planVerif)` : `cycle` → un élément par phase (3) ; `bloc` (brouillon de phase) → un élément par semaine (4) ; `semaine` → un élément par séance ; `ajustement` → un élément par opération. Chaque élément : `id`, `type` (`ajouter`, `retirer`, `deplacer`, `remplacer`, `regler`, `phase`, `semaine`), phrase de résumé en français (« Déplacer « Puissance au pan » de vendredi à samedi »), `raison`, numéros de sources, cible (`seanceId`, `lundi` ou ordre de phase), statut `en_attente`.
  2. `accentsDuBrouillon(reponse): AccentPhase[]` : les accents des `blocs`, dans l'ordre (pour `niveauPropose`, N-01).
  3. `appliquerElement(element, planActuel, niveauCycle?: NiveauDetail)` → `{ aEcrire: documents; avant: documents }` : documents v2 (R-2) : nouveau cycle en `etat: 'brouillon'` avec `TraceAssistant` (sources en texte ; un livre par son titre seul) et `niveauDetail = niveauCycle` (le niveau choisi à l'écran, présélectionné par `niveauPropose(accentsDuBrouillon(reponse))`) ; `PhaseCycle` (type `decharge` → `allegee`) ; une séance type devient une séance avec ses étapes complètes et sa `recommandation` (`seanceDepuisType`) ; une séance résumée devient une `VersionSolo` avec `etapes: []`, `recommandation` et `parties` (`ficheId` → `principal`, source `bibliotheque` ou `perso` selon la liste d'origine) ; les étapes d'une séance par étapes sont recopiées par les passerelles. `avant` garde les versions précédentes pour `annulerElement`.
  4. Niveau des séances (F5, F6, F-10) : C-07 n'écrit **jamais** un `niveauDetail` de séance tiré de la réponse. Une séance nouvelle (cycle, phase, semaine) n'a pas de `niveauDetail` : elle suit le cycle. Un `remplacer_seance` garde le `niveauDetail` de la séance visée (choix de l'utilisateur), quel que soit le contenu de `par`. Seul `niveauCycle`, choisi à l'écran, écrit un niveau.
  5. Rien n'est écrit par ces fonctions : l'écran (D-23) écrit `aEcrire` par les fonctions de `src/donnees/plan.ts` après « Garder ».
- **Tests**
  - Exemple 1 de D.9 → 3 éléments ; garder la phase 1 crée un cycle brouillon, une phase et 12 séances ; annuler restaure.
  - Exemple 2 → 3 éléments `remplacer`, dates d'origine conservées.
  - Brouillon endurance, résistance, technique → `niveauPropose(accentsDuBrouillon(r)).niveau === 'grandes_lignes'` ; garder la phase 1 avec `niveauCycle: 'simple'` → cycle créé en simple.
  - Une séance résumée gardée garde sa fiche principale dans `marqueursVersionPlanifiee`.
  - `remplacer_seance` par une séance type sur une séance en `detaille` dans un cycle `simple` → la séance reste en `detaille`.
  - Une séance résumée gardée dans une semaine d'un cycle `grandes_lignes` → aucun `niveauDetail`.

## Vague 5.4

#### D-23 · Panneau de l'assistant (« Entraîneur virtuel ») — fait le 13/12
- **Modèle** : Sonnet · **Dépend de** : D-16, D-18, D-20, E-14 (faites), E-13, E-15, C-06, C-07, CC-01, CC-02, M-3.
- **Objectif** : l'écran O-10, à toutes les largeurs, dans les deux modes (H23, `assistant-ia.md` D.11).
- **Lire** : `docs/specs/design/parcours-et-ecrans.md` (P4, O-10, O-13) ; `docs/specs/design/organisation-par-usage.md` (§ 1.5, § 2.1, § 7.1, § 7.3, § 7.12, § 11.1, § 13) ; `docs/specs/entrainement/assistant-ia.md` (D.4 sources, D.5, D.7, D.8) ; `docs/architecture-v2.md` § 5 ; `docs/specs/design/DESIGN.md`.
- **Fichiers** : créer `src/ecrans/plan/Assistant.tsx`, `src/composants/ElementProposition.tsx` ; modifier `src/ecrans/plan/VueSemaine.tsx` (surlignage de la case visée), `src/ecrans/plan/Plan.tsx`, `src/ecrans/plan/CommentPreparer.tsx` ; CSS dans un fichier de `src/styles/` (R-10).
- **Chaîne** : `construireContexte` (E-13) → en copier-coller, `assemblerDemande` et la demande en attente, puis `extraireReponse` sur le texte collé (CC-01) ; avec une clé, `appelerAssistant` (C-06) → `traiterReponse` (E-15, au plus une relance ; en copier-coller, `messageDeCorrection`) → `decouperEnElements` puis `appliquerElement` / `annulerElement` (C-07). Aucun document n'est écrit sans « Garder ».
- **Étapes**
  1. **Entrées** : « Avec l’entraîneur » dans le Plan (U-04) et bouton second « Entraîneur » dans l'en-tête commun du Plan ; jamais dans la barre. À l'écran, « Entraîneur virtuel ».
  2. **Forme** : large, panneau de 404 px à droite, le plan visible et modifiable à côté ; sous 1 024 px, page plein écran, et le survol qui surligne la case visée devient un bouton « Voir dans le plan » par élément (il ferme la page et ouvre la semaine sur la séance, contour résine). Fermeture : croix ou Échap.
  3. **En-tête** : titre, croix ; avec une clé, mention « CLÉ ENREGISTRÉE ICI » (jamais repliée ; aucun texte ne nomme un appareil, R-6).
  4. **Conversation** : messages ; étiquette sépia « BROUILLON » et compteur « 2 sur 3 traités » ; éléments avec **Garder** (encre plein), **Modifier**, **Rejeter**, leur statut et « Annuler » ; « Garder tout ce qui reste » en bouton discret ; avertissements du moteur dans l'élément (rubalise, texte des règles), l'élément restant gardable.
  5. **Sources** (D.4) : numérotées ; `fiche` ouvre la fiche (O-07) ; `methode` : auteur et idée ; `synthese` : « Synthèse du projet : … » ; `livre` : **titre seul, sous « Lecture conseillée »**, jamais rattaché à une phrase du brouillon (C).
  6. **Saisie** : champ « Demande un ajustement… », « Envoyer » (second) ; trois demandes toutes faites en boutons seconds : « Brouillon de cycle », « Brouillon de cette phase », « Ajuster cette semaine » (R-2).
  6 bis. **Copier-coller** (mode par défaut) : « Copier la demande », les trois étapes et la zone de collage de O-10, « Ouvrir Claude », « Abandonner cette demande », « Copier la correction » ; la demande en attente est relue à l'ouverture du panneau ; la phrase sur ce que contient la demande la première fois (D.11). Presse-papiers refusé : le texte dans une zone sélectionnée.
  7. **Coût avant chaque demande (B6)**, avec une clé seulement, jamais replié : sous le champ, « Coût estimé : ≈ 0,01 $ avec Haiku (au plus 0,02 $ s’il faut une relance) » (`estimerCout`, C-06), mis à jour quand la demande change ; le modèle utilisé est nommé.
  8. **Niveau (F6)** : sous le champ, « Niveau : celui du cycle (grandes lignes) », non modifiable ici (le niveau se change dans l'en-tête du cycle). Pour « Brouillon de cycle », aucun niveau n'est demandé avant l'envoi (le contexte part en `'detaille'`, E-13) : la réponse de type cycle affiche en tête, au-dessus des éléments, « Niveau du cycle » en trois choix encre (mêmes lignes d'exemple que O-13), présélection `niveauPropose(accentsDuBrouillon(reponse))` et sa ligne « pourquoi » ; garder le premier élément crée le cycle à ce niveau (`niveauCycle`, C-07). L'assistant ne choisit jamais le niveau.
  9. **États** de O-10 : pas de clé, en mode clé (renvoi vers la section « Entraîneur virtuel » du Profil et « Utiliser le copier-coller »), demande en attente, réflexion avec « Arrêter », clé refusée, limite ou crédit atteint, réponse illisible avec « Réessayer », hors ligne en mode clé seulement (champ désactivé avec la raison), proposition sur un plan qui a changé (« Ne s’applique plus »).
  10. Un cycle créé par l'entraîneur reste `brouillon` jusqu'à « Valider le cycle » (`organisation-par-usage.md` § 7.12).
- **Critères** : une proposition de 3 éléments se trie élément par élément, chaque choix est annulable ; une proposition qui viole une règle affiche la rubalise dans l'élément et dans le plan une fois gardée ; en copier-coller, une demande copiée puis sa réponse recollée donnent le brouillon, même après une fermeture de l'app ; en mode clé sans clé, l'état vide renvoie au Profil ; hors ligne en mode clé, le champ est désactivé avec la raison ; aucune action en résine dans le panneau ; règles d'UX RU-01 à RU-18 vérifiées à 390, 768 et 1280 px.

## Fin de phase 5

**[ARTHUR] Sur un vrai téléphone** : l'entraîneur s'ouvre en page plein écran ; une demande copiée, collée dans l'app Claude, puis sa réponse recollée donne un brouillon à trier ; un brouillon gardé élément par élément au téléphone se retrouve sur l'ordinateur, et inversement ; « Voir dans le plan » ouvre la bonne séance. **Sur l'ordinateur** : un brouillon de cycle par copier-coller, trois éléments gardés ou rejetés un par un, puis retouchés à la main. Avec une clé (option) : le coût s'affiche avant l'envoi.

**Audit** (Fable, sinon Opus effort élevé) : (1) clé API : jamais synchronisée, exportée, écrite dans la console ou un message d'erreur ; connexions limitées par la politique de sécurité du contenu à l'app, Supabase et `api.anthropic.com` ; (2) contrôles A-01 à A-07, une seule relance, refus des demandes de perte de poids, aucun niveau de détail choisi par l'assistant (F-10) ; (3) sources : aucun livre cité comme source d'une règle ou d'un chiffre, auteurs de la liste fermée seulement, aucun chiffre d'alimentation hors des repères d'assiette sourcés ; (4) les règles de sécurité s'appliquent au brouillon comme au plan fait à la main (S-02 en fort pour l'assistant), à tous les niveaux de détail, et l'assistant ne pioche que dans la banque envoyée ; (5) estimation du coût comparée avec la facture réelle de quelques demandes.

---

# Phase 6 — Bilans

## Vague 6.1

#### C-08 · Catalogue des tests repères
- **Modèle** : Sonnet · **Dépend de** : la recherche B21 (trou T-01, faite : 9 fiches de test dans `src/donnees/bibliotheque/tests.ts`), C-01, E-02 (faites).
- **Objectif** : les tests de fin de phase et de fin de cycle (A.5) sous forme de catalogue, pour saisir des résultats, nourrir les règles P-09 et J-06 et tracer les courbes.
- **Lire** : `docs/specs/entrainement/regles-planification.md` A.5 ; `docs/specs/entrainement/seances-types.md` C.4 (T-01) ; `docs/specs/entrainement/moteur-verification.md` B.7 (P-09), B.8 (J-06) ; `docs/architecture-v2.md` § 3.2 (`ResultatTest`) ; `src/donnees/bibliotheque/tests.ts` ; `src/regles/types.ts` (`ResultatTestVerif`), `src/regles/adaptateur.ts`, `src/regles/passerelles.ts`.
- **Fichiers** : créer `src/donnees/testsReperes.ts`, `testsReperes.test.ts` ; modifier `src/regles/passerelles.ts` (`contexteVerif` : `resultatsTests` avec `testNom` et `sensProgres` du catalogue).
- **État du code (07/12)** : l'adaptateur porte déjà `estTest` (`src/regles/adaptateur.ts`) ; `contexteVerif` passe `resultatsTests: []`.
- **Étapes** : type `TestRepere { id; nom; unite; sensProgres: 'hausse' | 'baisse'; qualite; quand: 'fin_de_phase' | 'fin_de_cycle'; ficheId?: string }` ; saisir les tests de A.5 dont la fiche existe, et la grille technique dès que PHI-01 l'a créée (H12 : le progrès technique doit se voir) ; aucun test inventé (les blocs repères et la pyramide n'ont pas de fiche) ; le test de suspension maximale n'est proposé que si la poutre est choisie (H11).
- **Critères** : P-09 et J-06 reçoivent les résultats enregistrés ; chaque test a sa source dans sa fiche.

## Vague 6.2

#### D-24 · Bilans dans Progression
- **Fait en partie le 27/12 (H46)** : l'étape 2 (« Qualités ») est remplacée par « Tes tests » et « Tes blocs », sur la page elle-même, sans vues. Restent l'étape 3 (comparaison des phases) et l'étape 4 (repère de traction).
- **Modèle** : Sonnet · **Dépend de** : C-08.
- **Objectif** : les écrans O-11 et T-13, dans l'espace **Progression**, à toutes les largeurs.
- **Lire** : `docs/specs/design/parcours-et-ecrans.md` (O-11, T-13, P6) ; `docs/specs/design/organisation-par-usage.md` (§ 2.1, § 4.4, § 8.1, § 11.1, § 13) ; `docs/architecture-v2.md` § 3.2 (`ResultatTest`, `Profil.repereTraction`) et § 3.4 (`resultatsTests`) ; `docs/specs/design/DESIGN.md`.
- **Fichiers** : modifier `src/ecrans/Progression.tsx` ; créer des fichiers voisins (par exemple `src/ecrans/progression/Qualites.tsx`, `Phases.tsx`), `src/composants/PetitGraphique.tsx` (SVG fait main, sans bibliothèque) et le formulaire « Saisir un test repère » ; CSS dans `src/styles/progression.css` (R-10).
- **Étapes**
  1. Vues « Séances · Qualités · Phases », dans cet ordre partout (choix encre, état dans l'adresse) ; « Séances » par défaut, c'est l'écran actuel du § 8.1, avec son action principale « Renseigner une séance ».
  2. **Qualités** : un petit graphique par qualité, même échelle de temps ; une seule couleur (encre), la dernière valeur en résine, séparations de phase en pointillé `--filet-fort` ; résumé texte et tableau accessible par graphique. Large : 5 graphiques côte à côte ; sous 1 024 px, un à la fois (choix de la qualité). Action principale : « Saisir un test repère » (catalogue C-08 ; enregistrement d'un `ResultatTest` par `ecrire()`, table `resultatsTests`).
  3. **Phases** : tableau comparatif des phases, une phase par colonne en large, en lignes sous 1 024 px ; « tests de fin de phase ».
  4. Repère de traction (B14) : tracé seulement si `Profil.repereTraction` n'est pas `'aucun'`, en pointillé, légendé « repère : moyenne de population, pas un objectif ».
  5. États vides de O-11.
- **Critères** : aucun graphique multicolore ; chaque graphique a un résumé lisible par un lecteur d'écran ; contrastes des traits ≥ 3:1 sur `--surface` ; règles d'UX RU-01 à RU-18 vérifiées à 390, 768 et 1280 px.

## Fin de phase 6

**[ARTHUR] Sur un vrai téléphone** : saisir les tests de fin de phase en semaine 4 ; la liste des séances groupée par semaine ; les courbes et la comparaison des phases, un graphique à la fois. **Sur l'ordinateur** : les courbes des cinq qualités côte à côte, la comparaison de deux phases.

**Audit** (Fable, sinon Opus effort élevé) : protocoles de test sourcés et vérifiés (recherche B21) ; courbes exactes (recalcul à la main de deux points) ; repère de traction absent par défaut ; résumés lisibles par un lecteur d'écran.

---

# Au-delà de la phase 6

- **Phase 7 — Mobilité et nutrition** : routines guidées ; repères d'alimentation simples (`docs/plan-v2.md` § 6). Pas encore spécifiée ni découpée.
- **Phase 8 — Apple Watch (option, décision séparée)** : app native, chrono et passage d'étape au poignet. Le moteur de séance est déjà indépendant de l'affichage et le format de séance est documenté (`docs/format-seance.md`, `docs/architecture-v2.md` § 7).

**Prévu sans tâche découpée** (à reprendre au cadrage d'une phase) :
- **Mise à jour du catalogue des séances types** (`seances-types.md` C.4) : aucune séance type n'utilise encore les fiches de résistance en voie (T-06) ; l'échauffement court (T-02, priorité haute) attend que le moteur sache l'écarter avant une séance maximale.
- **Trous encore ouverts de la bibliothèque** (`seances-types.md` C.4 : T-05, T-07, T-11, T-12, T-13, T-14) : ils ne se comblent que par une recherche sourcée.
- **Écarts relevés avec le code (07/12)** : chaque spécification réécrite les liste à la fin (`organisation-par-usage.md` § 18, `parcours-et-ecrans.md` § 8, `DESIGN.md` § 13, `niveaux-de-detail.md` § 9, `architecture-v2.md` § 13, `assistant-ia.md` D.10, et les sections « Écarts relevés avec le code » de `moteur-verification.md` et `regles-planification.md`) : à trancher, puis à corriger dans le code ou dans la spécification.

---

# Suites de la refonte autour de la frise (26/12)

Relevé par l'audit, sans gravité, à prendre quand on touche ces écrans :
- Deux cycles validés aux mêmes dates : le dernier modifié devient le cycle en cours, sans le dire. À dire dans la confirmation de « Valider le cycle ».
- « Quitter la séance » et « Abandonner » sont en rouge plein : réserver ce style aux suppressions définitives, ou l'écrire dans `DESIGN.md`.
- Page d'une séance : six gros boutons empilés sous 600 px ; mettre « Sauter », « Modifier » et « Copier » sur une rangée.
- Le conseil J-06 (test de forme) ne sort jamais : `contexteVerif` ne lui donne aucun résultat de test.
- Vérifier la synchronisation entre deux vrais appareils pendant une modification du plan.
- `parcours-et-ecrans.md` décrit encore le contenu des anciens écrans T-06, T-07 et O-02 à O-05 : à réécrire ou à archiver.

---

# Points où Arthur agit

| Quand | Action | Guide |
|---|---|---|
| Avant la semaine réelle | Mettre à jour l'app sur le téléphone (et l'ordinateur), sauvegarder, valider le cycle s'il est encore en brouillon ; points 4 et 5 si besoin | Phase 4 bis, « Avant le premier jour » |
| Pendant la semaine réelle | Sept jours sur le téléphone seul, en notant ce qui est trop chargé ; les trois précautions | Phase 4 bis, « Sept jours sur le téléphone seul » |
| Si on veut l'appel direct (option, H23) | Créer sa clé API Claude (expiration, limite de dépense) | `docs/cle-api.md` |
| Quand il voudra (F1) | Mettre en place Supabase (adresse Gmail dédiée, projet, script SQL, liste d'invités, connexion par code, valeurs publiques dans GitHub et `.env.local`), première connexion, test d'isolement à deux comptes ; puis la recette de la phase 2 ; inviter les amis ; ne réinstaller l'app qu'après une synchronisation vérifiée (supprimer l'icône efface les données de l'appareil) | `docs/supabase.md`, `docs/recette-phase-2.md`, `docs/architecture-v2.md` § 9 |
| Quand il voudra | Valider les fiches gardées hors génération : module de bidoigts (volume, prérequis), module de peur de la chute en voie (nombre de vols, durée), front lever et planche de gymnastique (fiches d'essai), chute en bloc (hauteurs) | `docs/specs/entrainement/seances-types.md` C.4 (T-03, T-08, T-10) |
| Fin de phase 5 | Essai réel de l'entraîneur sur le téléphone et l'ordinateur | « Fin de phase 5 » |
| Fin de phase 6 | Faire les tests de fin de phase en semaine 4 | « Fin de phase 6 » |
| À chaque fin de phase | Lancer l'audit (Fable, sinon Opus effort élevé) et l'essai réel | Encadrés « Fin de phase » |
