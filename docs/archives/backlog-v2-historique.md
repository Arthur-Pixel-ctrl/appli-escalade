# Backlog v2 — Get me to 9a

18 novembre 2026 · Consolidation des 56 tâches de la phase 1 (F2-01 à F2-16, D-01 à D-24, E-01 à E-16), plus 8 tâches ajoutées (C-01 à C-08) pour combler les trous. Statut : à relire par le gérant.

**Comment lire et distribuer**
1. Les tâches sont rangées par phase, puis par **vague** : les tâches d'une même vague touchent des fichiers distincts et peuvent tourner en parallèle (3 au plus). Une vague ne démarre que quand la précédente est finie et poussée.
2. Donner à chaque développeur : `CLAUDE.md` (lu automatiquement), les **règles communes** de son fichier d'origine (bloc « Règles communes » de `docs/archives/taches-phase-2.md`, section 0 de `taches-design.md`, « Règles communes » de `taches-entrainement.md`), les **règles de consolidation R-1 à R-8** ci-dessous (R-1 à R-10 depuis le pivot du 30/11), le texte complet de la tâche (lien) et son **encadré d'amendements**. Les amendements priment sur le texte d'origine.
3. Les décisions de `docs/decisions-phase-1.md` sont appliquées partout ; leurs numéros (B1, B9…) sont cités entre parenthèses.
4. Le modèle de données qui fait foi est `docs/architecture-v2.md` § 3 dans sa version consolidée (ajouts marqués « consolidation 17/11 »).
5. Points où Arthur agit : repérés par **[ARTHUR]**. Tâches qui attendent la recherche sur la bibliothèque : section « Tâches bloquées par les trous de la bibliothèque ».
6. **Consolidation du 18/11** (décisions F3 à F5 : banque d'exercices, trois niveaux de détail ; conception : `docs/specs/niveaux-de-detail.md`) : 7 tâches ajoutées (N-01, G-01 à G-03, D-25 à D-27, texte complet dans la section « Tâches ajoutées le 18/11 ») et des amendements marqués « (consolidation 18/11) » dans les encadrés des tâches existantes. Le modèle consolidé de `docs/architecture-v2.md` § 3 porte aussi ces ajouts.
7. **Consolidation du 23/11** (décisions F6 et F7 d'Arthur, détail dans `docs/specs/niveaux-de-detail.md` § 1.7, § 3.3 et § 8) : aucune tâche nouvelle ; amendements marqués « (consolidation 23/11, F6) » (N-01, D-14, D-25, E-13, C-07, D-23 : niveau proposé selon les accents) ou « (consolidation 23/11, F7) » (E-02, E-04, E-05, E-06, E-08, E-09 : séance dure sans exercice connu comptée comme séance dure ordinaire).
8. **Consolidation du 23/11, deux trous signalés par les développeurs** (détail dans `docs/specs/entrainement/moteur-verification.md`, B.2, B.3, B.6, B.11) : une tâche nouvelle, **E-17** (vague 3.5 bis : vérification **W-20**, plafond de résistance en voie selon la décision F2 d'Arthur, point 13 ; champ `sujet` des avertissements, pour que le dédoublonnage ne supprime plus le second W-18, W-05, P-11, P-12 ou S-22 d'une même cible) ; amendements marqués « (consolidation 23/11, W-20) » dans E-09 et G-03.
9. **Consolidation du 24/11, séance avec étapes et grandes lignes** (point signalé par les développeurs de C-01 et E-09 ; règle dans `docs/specs/niveaux-de-detail.md` § 3.4, détail dans `docs/specs/entrainement/moteur-verification.md` B.1 à B.6 et B.11) : une tâche nouvelle, **E-18** (vague 3.8 : l'exercice principal d'une partie absent des étapes est vérifié comme un exercice de la séance, sans place dans l'ordre ; information **S-27**) ; amendement marqué « (consolidation 24/11) » dans D-26.
10. **Consolidation du 24/11, prompt de l'assistant** (deux trous signalés par le développeur de E-14 ; détail dans `docs/specs/entrainement/assistant-ia.md`, encadré « consolidation 24/11 », D.3, D.4 règle F-10, D.6, D.7) : aucune tâche nouvelle. L'assistant ne choisit jamais le niveau de détail : il répond au niveau envoyé (celui du cycle, ou celui de la séance qu'il remplace), et F-10 refuse tout autre niveau ; amendements marqués « (consolidation 24/11) » dans E-11, E-13, E-14 et C-07. Le prompt nomme la source des repères d'assiette (synthèse, vérification 7) et ne donne plus de chiffre de boisson, jamais relu à la source ; `VERSION_PROMPT` passe à `2026-11-24`.
11. **Consolidation du 25/11, audit de fin de phase 3** (`docs/audits/audit-phase-3.md` : 0 bloquant, 1 important, 12 mineurs). Les corrections sans décision de conception ont été confiées directement le 25/11 (I-1 et M-9 ; M-1, M-10 côté code et le premier point de M-12 ; M-4, M-5 et M-11) et ne sont pas décrites ici. Les autres sont décidées par le concepteur dans les spécifications, en amendements marqués « (consolidation 25/11, audit phase 3) » : `docs/specs/entrainement/moteur-verification.md` (B.1, B.2, B.3, B.5, B.6, B.7, B.11), `docs/specs/design/parcours-et-ecrans.md` (§ 4, § 5, O-02, O-03, O-05, O-07, O-08, T-08), `docs/specs/design/taches-design.md` (D-12, D-16), `docs/specs/niveaux-de-detail.md` (§ 3.4, § 4.1). Cinq tâches nouvelles, **AUD3-01 à AUD3-05** (vague 3.12, texte complet dans la section « Tâches ajoutées le 25/11 ») ; amendements de **D-22** (M-10 : Aujourd'hui ne lit que le cycle validé en cours), de **D-13** (M-12 : « Bidoigts ? » séparé), et rappels sous D-18, C-03 et la vague 4.1.
12. **Consolidation du 26/11, cadrage de la phase 4** (après l'essai réel de la phase 3 ; tâches relues contre le code de `main` au commit `700e58b` et contre la livraison de D-22, branche `tache/D-22`, commit `fe7ab49`) : amendements marqués « (consolidation 26/11, cadrage phase 4) » dans **C-03, C-05, D-27 et C-04** (signatures réelles, fichiers exacts, tests, textes), et dans `moteur-verification.md` (B.4, B.8 : S-06 entre dans `verifierJour` ; `verifierJourSansSeance` pour qu'un signal d'arrêt reste visible un jour sans séance), `parcours-et-ecrans.md` (T-06, T-07, T-09, T-11, T-14, T-16), `niveaux-de-detail.md` (§ 4.2) et `architecture-v2.md` (§ 3.2 : `SeanceRealisee.mode`, `DouleurDeclaree.signes`). Une tâche nouvelle, **D-28** (vague 4.3 : le mini-bloc d'une version groupe, que D-22 ne joue pas). Ordre : C-03, C-05 et D-27 en parallèle (vague 4.2, listes de fichiers corrigées, sans fichier commun) ; C-04 et D-28 en parallèle (vague 4.3). C-04 ne touche plus `App.tsx`. Une question pour Arthur, sous C-04.
13. **Consolidation du 26/11, décision G2** (Arthur : la question du profil « Une douleur en ce moment ? », des zones sans date, est remplacée par les douleurs déclarées et datées de C-04 ; une seule source pour les règles). Deux tâches nouvelles, vague 4.3, l'une après l'autre après C-04 et en parallèle de D-28 : **G2-01** (Sonnet : la question ne reste qu'au premier lancement, où chaque zone cochée devient une douleur déclarée du jour ; le profil, sur téléphone et sur ordinateur, ne montre plus que les douleurs déclarées ; les zones déjà notées sont reprises une seule fois en douleurs déclarées, datées du jour de création du profil, à la lecture du profil) et **G2-02** (Haiku : le moteur n'a plus qu'une entrée pour les douleurs). Amendements marqués « (consolidation 26/11, décision G2) » dans C-04 (place de la section « Douleurs déclarées », sommaire de l'ordinateur) et E-13, et dans `moteur-verification.md` (encadré, B.1, B.2, B.11), `architecture-v2.md` (§ 3.2, § 3.4, § 3.5, § 4.4 nouveau), `parcours-et-ecrans.md` (T-05, T-06, T-14, O-12, § 5) et `assistant-ia.md` (D.3). La question pour Arthur sous C-04 est tranchée.
14. **Consolidation du 30/11, audit de fin de phase 4** (`docs/audits/audit-phase-4.md` : 0 bloquant, 1 important, 3 mineurs ; prêt pour la semaine réelle, avec réserves). Décisions dans les amendements « (consolidation 30/11, audit phase 4) » de `docs/architecture-v2.md` (§ 4.4 : horodatage de la reprise des douleurs, I-1), `docs/specs/entrainement/moteur-verification.md` (encadré, B.1, B.3, B.5, B.11 cas 21 : S-04 et S-06 sur les objectifs de groupe, M-2), `docs/specs/design/parcours-et-ecrans.md` (encadré, O-05 : statut de la séance dans la vue Semaine, M-1 ; menu des variantes, M-3), `docs/specs/entrainement/seances-types.md` (encadré, C.2 : ST-DOI-02 et ses variantes, ST-PUI-02, M-3) et `docs/specs/niveaux-de-detail.md` (§ 2.5). Quatre tâches nouvelles, Sonnet, **vague 4.4** (texte complet dans la section « Tâches ajoutées le 30/11 ») : **AUD4-01** (I-1), **AUD4-02** (M-2), **AUD4-03** (M-3, catalogue), **AUD4-04** (M-1, et le menu de M-3). Amendements sous G2-01 et C-05 ; « Fin de phase 4 » et « Points où Arthur agit » complétés.
15. **Pivot du 30/11 « par usage »** (décisions **H1 à H3** d'Arthur : tout faire sur tous les appareils, séparation par intention — Faire, Suivre, Préparer —, accueil carrefour ; lisibilité sur téléphone ; ordre de travail. Cadrage : `docs/specs/design/organisation-par-usage.md`, qui fait foi pour la navigation, la mise en page selon la largeur et les règles d'UX RU-01 à RU-18). Règle **R-6** remplacée (« Toutes les largeurs »), fin de **R-9** caduque, règle **R-10** nouvelle (CSS par zone). Une phase nouvelle, **4 bis — Organisation par usage**, avant la phase 5 : 14 tâches **PIV-01 à PIV-14**, toutes pour Sonnet, en 6 vagues (texte complet dans la section « Tâches ajoutées le 01/12, pivot »), puis « Fin de phase 4 bis » (audit, puis la semaine réelle d'Arthur sur le téléphone seul, qui remplace celle de la fin de phase 4). Amendements marqués « (pivot 30/11, H1) » ici (F2-14, fin de phase 2, D-12, D-19, D-25, AUD4-04, fin de phase 4, C-06, D-23, fin de phase 5, D-24, fin de phase 6) et dans `docs/architecture-v2.md`, `docs/plan-v2.md`, `docs/specs/design/parcours-et-ecrans.md`, `docs/specs/design/DESIGN.md`, `docs/specs/niveaux-de-detail.md`, `docs/specs/entrainement/moteur-verification.md` (texte de P-15), `docs/specs/entrainement/assistant-ia.md` et `docs/recette-phase-2.md` ; dans `docs/decisions-phase-1.md`, B7, B11, B12 et F5 sont marquées « (remplacée par H1, 30/11) ».
16. **Consolidation du 02/12, audit de fin de phase 4 bis** (`docs/audits/audit-phase-4-bis.md` : 0 bloquant, 4 importants, 11 mineurs ; prêt pour la semaine réelle sur le téléphone seul, avec réserves). Décisions dans les amendements « (consolidation 02/12, audit phase 4 bis) » de `docs/specs/design/organisation-par-usage.md` (encadré ; RU-03 : un en-tête compte pour un bloc, un formulaire sort de la limite, M-1 ; RU-04 : signaux d'arrêt regroupés dans une vue d'ensemble de plusieurs semaines, en entier là où l'on agit, I-1 ; RU-09 et § 4.4 : retour du système sur les saisies et les fenêtres, entrées d'historique orphelines, I-4 et M-6 ; § 4.3 ; § 5.1 : ordre du carrefour, arrêts des seules séances à venir, M-5 et M-7 ; § 7.4 ; § 7.5 et § 7.6 : « Ajouter une séance » à partir d'aujourd'hui, un bouton par jour libre dans la vue Phase étroite, I-2 et M-2 ; § 7.7 : feuille « Avant de commencer » et séance d'un cycle en brouillon, I-3 et M-4 ; § 7.12 ; § 9 : « Stop, ça fait mal » à 64 px, M-10 ; § 16), de `docs/specs/entrainement/moteur-verification.md` (encadré et B.8 : une séance lancée depuis le Plan est vérifiée comme faite aujourd'hui), de `docs/specs/design/parcours-et-ecrans.md` (O-03) et de `docs/specs/design/DESIGN.md` (bouton Arrêt). Sept tâches nouvelles, Sonnet, **vague 4b.7** (décision sur chaque constat, ordre et fichiers dans la vague ; texte complet dans la section « Tâches ajoutées le 02/12, audit de fin de phase 4 bis ») : **AUD4B-01** (I-1, M-9, M-1, et I-4 pour les fenêtres de la vue Cycle), **AUD4B-02** (I-2 dans la vue Semaine, M-4), **AUD4B-03** (I-2 dans la vue Phase, M-2), **AUD4B-04** (I-3), **AUD4B-05** (M-7, M-5), **AUD4B-06** (I-4, M-6), **AUD4B-07** (M-8, M-10) ; aucun fichier commun, trois au plus à la fois. Reportés : M-3 et M-11 (cadrage de la phase 5), la reprise d'une séance interrompue (hors périmètre de l'audit ; après la semaine réelle). « Fin de phase 4 bis » (audit fait, parades qui restent pour la semaine réelle, contre-épreuves), l'en-tête de la phase 5 et « Points où Arthur agit » complétés ; trois questions pour Arthur sous la vague 4b.7.

## Règles de consolidation (à joindre à chaque tâche)

- **R-1 Chemins.** Les documents du design sont dans `docs/specs/design/` (et non `docs/design/`) ; ceux de l'entraînement dans `docs/specs/entrainement/`. L'ancien renvoi `architecture.md` a été supprimé : lire `docs/architecture-v2.md`.
- **R-2 Vocabulaire (B9).** La période de 4 semaines s'appelle **« Phase »** à l'écran (« Phase 1 · doigts · semaine 2 sur 4 », « Vue phase », « Objectifs de la phase »). Dans le code : type `PhaseCycle`, table `phases`, champ `phaseId`, fonctions `debutPhase`, `lirePhases`… (`Phase` seul est déjà pris par le chrono, `src/chrono/sequence.ts`). « Bloc » ne désigne plus qu'un bloc d'escalade. Exception : les vues internes du moteur de vérification (`mesocycleOrdre`, `PlanVerif.mesocycles`, type de semaine `decharge`) et les clés du JSON de l'assistant (`blocs`) gardent leur nom ; la conversion se fait dans C-01 et C-07 uniquement.
- **R-3 Nom de l'app.** L'app s'appelle **« Get me to 9a »** (décision du propriétaire, 18/11) : titre de page, manifeste, en-tête ordinateur, textes d'accueil, e-mails de code. Ne **jamais** renommer le dépôt, l'adresse `…/appli-escalade/`, la base Dexie `appli-escalade`, ni le projet Supabase `appli-escalade` : les données des téléphones en dépendent.
- **R-4 Confirmations.** Dès que D-04 est livrée, toute demande de confirmation passe par `src/composants/Confirmation.tsx` ; jamais `window.confirm` ni `window.alert`.
- **R-5 Styles.** Dès que D-02 est livrée, les écrans nouveaux utilisent les classes Topo existantes de `src/index.css` (`.bouton.principal`, `.bouton-second`, `.bouton-texte`, `.champ`, `.mention`, `.donnee`, `.fiche`, `.avertissement`, `.signal-arret`…) ; aucune couleur en dur, une seule action en résine par écran.
- **R-6 Toutes les largeurs (pivot 30/11, H1 ; remplace « R-6 Ordinateur »).** Tout se fait à toutes les largeurs : une séance se lance aussi sur l'ordinateur, le plan se construit et se modifie aussi sur le téléphone, l'entraîneur virtuel (phase 5) est proposé partout. La largeur ne décide que de la mise en page : `docs/specs/design/organisation-par-usage.md` fait foi pour la navigation, la mise en page et la place des écrans. Chaque tâche qui touche un écran vérifie les règles d'UX RU-01 à RU-18 à 390, 768 et 1280 px (protocole de son § 2.1, relevé joint au rapport de livraison) et emploie les mots de son § 11.1. Aucun texte affiché ne dit qu'une chose se fait « sur ordinateur » ou « depuis ton téléphone » ; aucun commentaire ne cite l'ancienne R-6. Ancien texte, pour mémoire : « Aucune séance ne se lance sur ordinateur (B12) : pas de bouton « Faire la séance ici », texte « Les séances se lancent depuis ton téléphone ». L'assistant n'existe que sur ordinateur (B7). Sur téléphone, seuls les petits ajustements sont permis : déplacer ou sauter une séance (B11). »
- **R-7 README.** Chaque tâche ajoute sa ligne au tableau « État » du README **en dernier**, après `git pull --rebase` : en vague parallèle, c'est le seul fichier commun toléré.
- **R-8 Rien de calculable n'est stocké.** Les marqueurs d'une version de séance, sa durée, le statut d'une séance planifiée, le mode du cycle et l'origine d'un plan sont calculés (architecture § 3.5).
- **R-9 Niveaux de détail (consolidation 18/11).** Le niveau (simple, grandes lignes, détaillé) ne change que **l'affichage** de la version solo : changer de niveau n'efface jamais d'étapes, de parties ni de recommandation. Le niveau affiché, les parties tirées des étapes et la recommandation par défaut sont calculés (`niveauAffiche`, N-01 ; `partiesAffichees`, `recommandationAffichee`, C-01). Le moteur vérifie le contenu le plus fin qui existe ; « Stop, ça fait mal » et les signaux d'arrêt restent visibles à tous les niveaux. ~~Le niveau se change sur ordinateur seulement.~~ (pivot 30/11, H1) Le niveau se change dans la fiche de la séance et dans l'en-tête du cycle, à toutes les largeurs.
- **R-10 Styles d'une zone (pivot 30/11).** `src/index.css` garde le thème (variables) et les composants Topo, dont les composants communs de PIV-01 ; pendant la phase 4 bis, seules PIV-01, PIV-04 et PIV-14 le modifient. Le CSS propre à un écran ou à une zone va dans un fichier de `src/styles/` (par exemple `src/styles/accueil.css`), importé par le composant principal de cette zone ; il vient après le thème (`main.tsx` importe `index.css` avant `App`, PIV-01) et peut le préciser. Pourquoi : des tâches d'une même vague travaillent sur des écrans différents sans fichier commun. Règles inchangées : variables de `index.css` seulement, aucune couleur en dur.

## Vue d'ensemble

| Phase | Tâches | Vagues | Fin de phase quand… (plan v2) |
|---|---|---|---|
| 2. Fondations | 26 | 12 | L'app actuelle tourne sur la nouvelle base, sur téléphone et ordinateur |
| 3. Plateforme ordinateur | 36 | 14 | Un plan complet se construit à la main ou avec le générateur sur ordinateur, au niveau de détail choisi |
| 4. Téléphone sur le plan | 12 | 4 | Une semaine réelle se suit de bout en bout, à chaque niveau de détail ((pivot 30/11, H3) la semaine réelle passe en fin de phase 4 bis) |
| 4 bis. Organisation par usage (pivot 30/11) | 21 (14 + 7 le 02/12 : AUD4B-01 à AUD4B-07) | 7 (6 + la vague 4b.7) | Tout se fait à toutes les largeurs (règles RU-01 à RU-18 vérifiées) ; une semaine réelle se prépare et se suit sur le téléphone seul |
| 5. Assistant IA | 8 | 4 | Un plan se crée avec l'assistant puis se retouche à la main, à toutes les largeurs (pivot 30/11) |
| 6. Bilans | 2 | 2 | Les tests de fin de phase s'affichent en courbes |
| **Total** | **84** | **36** | (D-10 est fusionnée dans F2-14 ; les phases 7 et 8 n'ont pas encore de tâches ; 7 tâches ajoutées le 18/11, 1 le 23/11 : E-17, 1 le 24/11 : E-18, 5 le 25/11 : AUD3-01 à AUD3-05, vague 3.12, 1 le 26/11 : D-28, vague 4.3, 2 le 26/11, décision G2 : G2-01 et G2-02, vague 4.3, 4 le 30/11 : AUD4-01 à AUD4-04, vague 4.4 ; les corrections d'audit confiées directement le 25/11 ne sont pas comptées ; (pivot 30/11) plus 14 tâches en 6 vagues pour la phase 4 bis, PIV-01 à PIV-14 : 98 tâches, 42 vagues ; (consolidation 02/12, audit phase 4 bis) plus 7 tâches en une vague, 4b.7, AUD4B-01 à AUD4B-07 : **105 tâches, 43 vagues**) |

**Avant la phase 3** : recherche sourcée sur les trous de la bibliothèque (B21), vérification et audit, comme pour les 60 protocoles. Voir la dernière section.

---

# Phase 2 — Fondations

Ordre : chaque vague contient au plus une tâche qui touche `src/index.css` (toutes les tâches D en touchent) ; les tâches de données et de compte se glissent à côté. `package.json` est touché par D-01, F2-06, D-03, F2-04, jamais dans la même vague.

**[ARTHUR] entre la vague 2.1 et la vague 2.7** (environ 1 h 15) : créer l'adresse Gmail dédiée, le compte et le projet Supabase, coller le script SQL et sa vérification, s'inscrire en premier sur la liste d'invités, régler la connexion par code et l'envoi par Gmail, copier les deux valeurs publiques dans GitHub et dans `.env.local`. Guide pas à pas : [`docs/supabase.md`](supabase.md) (écrit par F2-03 ; en attendant, `docs/architecture-v2.md` § 9). La vague 2.7 (F2-07) a besoin du projet pour l'essai réel.

## Vague 2.1

#### F2-01 · Moteur de séance indépendant de l'affichage
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [taches-phase-2.md, F2-01](archives/taches-phase-2.md#f2-01--moteur-de-séance-indépendant-de-laffichage)
- **Fichiers** : créer `src/moteur/types.ts`, `seanceSolo.ts`, `seanceGroupe.ts`, `horloge.ts`, `moteur.test.ts`, `independance.test.ts` ; modifier `src/donnees/seanceExemple.ts`, `src/donnees/seanceGroupeExemple.ts`, `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx`, `src/chrono/useChrono.ts`, `src/donnees/base.ts` (un import), `src/App.tsx` (imports).

> **Amendements de consolidation**
> 1. `src/moteur/types.ts` : recopier la version consolidée de `docs/architecture-v2.md` § 3.2 (bloc « Fichier `src/moteur/types.ts` ») au lieu du contenu de l'étape 1 : elle ajoute `ReglagesEtape` (`series`, `reposS`, `dureeMin`) pour `origine.reglages`, les champs facultatifs `objectifSpecifiqueId` et `note` d'`EtapeSeance`, et les champs facultatifs de `ObjectifGroupe` (`modeleId`, `ficheReference`, `blocs`, `essaisMaxParBloc`, `ecartCotation`, `reposConseilleS`, `accents`). Importer `Qualite` en `import type` depuis la bibliothèque (autorisé par `independance.test.ts`).
> 2. `src/donnees/seanceGroupeExemple.ts` (B20) : le premier objectif devient `{ libelle: '3 blocs durs à réglettes, 4 essais max chacun', cible: 3, couleurConseillee: 'Rouge', compte: 'blocs_notes', modeleId: 'OG-01', ficheReference: 'puissance-bloc-limite', blocs: 3, essaisMaxParBloc: 4 }`. C'est le seul texte qui change à l'écran ; l'iPhone affichera « 3 blocs » au lieu de « 5 blocs ».
> 3. Vague parallèle avec D-01 et F2-03 : aucun fichier commun.

#### F2-03 · Base serveur Supabase : script SQL et guide
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [taches-phase-2.md, F2-03](archives/taches-phase-2.md#f2-03--base-serveur-supabase--script-sql-et-guide)
- **Fichiers** : créer `supabase/migrations/0001_documents.sql`, `supabase/verification.sql`, `docs/supabase.md`.

> **Amendements de consolidation**
> 1. **Liste d'invités (B2)** : le script reprend aussi le bloc « liste d'invités » ajouté à `docs/architecture-v2.md` § 3.3 (table `public.invites` protégée, fonction `verifier_invitation`, déclencheur `before insert on auth.users`). Le critère « SQL identique à l'architecture » vaut pour ce § 3.3 consolidé.
> 2. `supabase/verification.sql` : ajouter « 5. La liste d'invités est protégée : doit renvoyer « true » » (`select relrowsecurity from pg_class where relname = 'invites';`) et « 6. Un visiteur ne peut pas la lire : doit échouer avec « permission denied » » (`begin; set local role anon; select * from public.invites; rollback;`).
> 3. `docs/supabase.md` suit le § 9 consolidé : **étape 0** « Créer l'adresse Gmail dédiée » (A3) ; **étape 3 bis** « T'inscrire sur la liste d'invités » (`insert into public.invites (email) values ('ton.adresse@exemple.fr');`, en minuscules) ; étape 5 = Gmail dédiée seulement (le nom de domaine devient une note « plus tard ») ; nom d'expéditeur et modèle d'e-mail au nom **« Get me to 9a »** (R-3) ; organisation Supabase « Get me to 9a », projet toujours `appli-escalade`. Ajouter une section permanente « Inviter un ami » (une ligne SQL, et « l'ami reçoit ensuite son code en s'inscrivant depuis l'app ») et une section « Ce que tu peux voir » (B4 : l'administrateur voit techniquement toutes les lignes ; engagement à ne pas les consulter).
> 4. Le message exact renvoyé à l'app pour une adresse non invitée n'est pas vérifié : le guide demande, à l'étape 9, d'essayer aussi une adresse non invitée et de noter le message affiché.

#### D-01 · Polices et jetons de couleur
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [taches-design.md, D-01](specs/design/taches-design.md#d-01--polices-et-jetons-de-couleur)
- **Fichiers** : `package.json`, `package-lock.json`, `src/main.tsx`, `src/index.css` (`:root`, `body`, `h1, h2`, `.chiffres`), `index.html`, `vite.config.ts`.

> **Amendements de consolidation**
> 1. R-1 : lire `docs/specs/design/DESIGN.md` §2 et §3.
> 2. **Nom de l'app (R-3)** : `index.html` → `<title>Get me to 9a</title>`, ajouter `<meta name="apple-mobile-web-app-title" content="Get me to 9a" />` (nom sous l'icône sur iPhone) ; `vite.config.ts`, manifeste → `name: 'Get me to 9a'`, `short_name: 'Get me to 9a'` (12 caractères : tient sous l'icône), `description: "Get me to 9a : ton carnet d'entraînement d'escalade. Séances guidées, chrono, plan."` ; même description dans la balise `<meta name="description">`. Ne rien renommer d'autre (R-3).
> 3. Ajouter au compte rendu, pour Arthur : une app déjà installée garde son ancien nom sous l'icône ; pour voir le nouveau, il faut la réinstaller, **mais supprimer l'icône d'un iPhone efface les données de l'app**. Ne la réinstaller qu'après une synchronisation réussie (fin de phase 2) ou une sauvegarde par fichier.
> 4. Vague parallèle avec F2-01 et F2-03.

## Vague 2.2

#### F2-02 · Modèle de données v2 : types et documentation
- **Modèle** : Sonnet · **Dépend de** : F2-01 · **Texte** : [taches-phase-2.md, F2-02](archives/taches-phase-2.md#f2-02--modèle-de-données-v2--types-et-documentation)
- **Fichiers** : créer `src/donnees/modele.ts`, `src/donnees/exemplesV2.ts`, `src/donnees/modele.test.ts` ; modifier `src/donnees/profil.ts`, `src/donnees/base.ts`, `src/donnees/debrief.test.ts`, `docs/archives/modele-donnees.md`.

> **Amendements de consolidation**
> 1. Recopier les types de la **version consolidée** de `docs/architecture-v2.md` § 3.2 (lire les commentaires « consolidation 17/11 »). Principaux écarts avec le texte d'origine : `Mesocycle` devient `PhaseCycle` (et `mesocycleId` → `phaseId`) ; `AccentPhase = QualitePhysique | 'technique'` (B13) et `accent: AccentPhase | null` ; `SemainePlan.type` : `'charge' | 'allegee' | 'affutage' | 'transition'` ; `Cycle.nbSemaines: number` et `Cycle.avertissementsGardes: string[]` ; `VersionSolo` et `VersionGroupe` perdent `marqueurs` (calculés, R-8) et gagnent `effortPrevu?` (et `dureeMin?` annoncée pour le groupe) ; `SeancePlanifiee` perd `avertissementsVus` et gagne `seanceTypeId?`, `variante?`, `sauteeLe?` ; `ExercicePerso.marqueurs: Marqueur[] | null` plus `prerequis?`, `contexte?`, `reposEntreEffortsS?` ; `Reglages.reglesSecurite: Record<string, number | boolean>` ; trois documents de suivi `FormeDuJour`, `DouleurDeclaree`, `ResultatTest` (tables créées dès maintenant, remplies en phases 4 et 6).
> 2. `src/donnees/profil.ts` : en plus des quatre prérequis, ajouter `export type JourSemaine = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche'`, les champs `joursDisponibles: JourSemaine[]` (vide = pas renseigné) et `repereTraction: 'aucun' | 'hommes' | 'femmes'` (B14, `'aucun'` par défaut), la zone `'autre'` dans `ZoneDouleur` et `{ valeur: 'autre', nom: 'Autre' }` à la fin de `ZONES`. `PROFIL_VIDE` : `joursDisponibles: []`, `repereTraction: 'aucun'`. `completerProfil` les complète aussi. Seul changement visible accepté : un choix « Autre » dans les douleurs du profil. Les écrans de saisie des jours et du repère viendront avec D-20.
> 3. `exemplesV2.ts` : `EXEMPLE_PHASES` (au lieu de `EXEMPLE_MESOCYCLES`), semaine 4 de type `'allegee'` avec `reductionPct: 50` ; `EXEMPLE_CYCLE` avec `nbSemaines: 12` et `avertissementsGardes: []` ; `EXEMPLE_SEANCE_PLANIFIEE` sans `marqueurs` ni `avertissementsVus`, avec `phaseId`.
> 4. `modele.test.ts`, test supplémentaire : `completerProfil({})` donne `joursDisponibles: []` et `repereTraction: 'aucun'`.
> 5. `docs/archives/modele-donnees.md` § 8 : mentionner aussi le renommage « phase » (R-2) et les trois tables de suivi.

#### F2-06 · Client Supabase et configuration
- **Modèle** : Haiku · **Dépend de** : F2-03 · **Texte** : [taches-phase-2.md, F2-06](archives/taches-phase-2.md#f2-06--client-supabase-et-configuration)
- **Fichiers** : `package.json`, `package-lock.json`, `.github/workflows/mise-en-ligne.yml`, `README.md` (section « Lancer l'app sur son ordinateur »), créer `src/compte/client.ts`, `src/compte/client.test.ts`, `src/env.d.ts`, `.env.exemple`.

> **Amendements de consolidation** : aucun.

#### D-02 · Composants de base en CSS
- **Modèle** : Sonnet · **Dépend de** : D-01 · **Texte** : [taches-design.md, D-02](specs/design/taches-design.md#d-02--composants-de-base-en-css)
- **Fichiers** : `src/index.css` (sauf la section chrono).

> **Amendements de consolidation**
> 1. R-1 : lire `docs/specs/design/DESIGN.md` §4 et §5 et `docs/archives/maquettes/demo-aujourdhui.html`.

## Vague 2.3

#### F2-13 · Format de séance documenté (préparation de la montre)
- **Modèle** : Sonnet · **Dépend de** : F2-01, F2-02 · **Texte** : [taches-phase-2.md, F2-13](archives/taches-phase-2.md#f2-13--format-de-séance-documenté-préparation-de-la-montre)
- **Fichiers** : créer `docs/format-seance.md`, `docs/format-seance/seance-planifiee.json`, `docs/format-seance/seance-realisee.json`, `docs/format-seance/chrono-vecteurs.json`, `src/moteur/format.test.ts`.

> **Amendements de consolidation**
> 1. Documenter les champs consolidés (R-2, R-8) : `phaseId`, `ReglagesEtape`, `objectifSpecifiqueId`, `note`, bornes facultatives de `ObjectifGroupe`, `effortPrevu`, `dureeMin` annoncée du groupe, `seanceTypeId`, `variante`, `sauteeLe`. Écrire noir sur blanc que les **marqueurs** d'une version ne sont pas dans le document (ils se calculent depuis la bibliothèque) et que la montre n'en a pas besoin pour exécuter la séance.
> 2. Une séance « sautée » (`sauteeLe`) ne doit pas être proposée par la montre.

#### F2-15 · Garder le projet Supabase éveillé
- **Modèle** : Haiku · **Dépend de** : F2-06 (et F2-03) · **Texte** : [taches-phase-2.md, F2-15](archives/taches-phase-2.md#f2-15--garder-le-projet-supabase-éveillé)
- **Fichiers** : créer `.github/workflows/reveil-supabase.yml` ; modifier `docs/supabase.md` (une section).

> **Amendements de consolidation** : aucun (le travail ne fait rien tant qu'Arthur n'a pas ajouté les variables).

#### D-03 · Icônes, pastille de prise, avertissement (composants React)
- **Modèle** : Sonnet · **Dépend de** : D-02 · **Texte** : [taches-design.md, D-03](specs/design/taches-design.md#d-03--icônes-pastille-de-prise-avertissement-composants-react)
- **Fichiers** : `package.json`, `package-lock.json`, créer `src/composants/Icone.tsx`, `PastillePrise.tsx`, `Avertissement.tsx` ; `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : lire `docs/specs/design/DESIGN.md` §5 et §6.
> 2. `Avertissement` accepte un troisième niveau `'information'` (ligne simple avec l'icône « i » encre, `role="status"`, sans rubalise), prévu par `parcours-et-ecrans.md` §4 et nécessaire aux avertissements de niveau « information » du moteur (phase 3). Ajouter l'icône `information` (Phosphor `Info`) à `NomIcone`, et dans `src/index.css` la classe `.information` (pas de fond ni de bande, icône `--texte`, texte `--texte-2` 15 px, padding 8 px 0).

## Vague 2.4

#### F2-04 · Base locale version 3 et écriture unique
- **Modèle** : Sonnet · **Dépend de** : F2-02 · **Texte** : [taches-phase-2.md, F2-04](archives/taches-phase-2.md#f2-04--base-locale-version-3-et-écriture-unique)
- **Fichiers** : créer `src/donnees/stockage.ts`, `stockage.test.ts`, `migration.test.ts` ; modifier `src/donnees/base.ts`, `package.json`, `package-lock.json`.

> **Amendements de consolidation**
> 1. Tables déclarées dans la classe (types de `modele.ts`, enveloppés dans `Local<>`) : `phases: Table<Local<PhaseCycle>, string>` (au lieu de `mesocycles`), `formes: Table<Local<FormeDuJour>, string>`, `douleurs: Table<Local<DouleurDeclaree>, string>`, `resultatsTests: Table<Local<ResultatTest>, string>`, en plus de celles du texte d'origine. Index de la version 3 : ceux du § 3.4 **consolidé** — table `phases` (et non `mesocycles`), index `phaseId` sur `seancesPlanifiees` et `objectifsSpecifiques`, et trois tables de plus : `formes: 'id, date, aEnvoyer'`, `douleurs: 'id, date, aEnvoyer'`, `resultatsTests: 'id, date, testId, aEnvoyer'`.
> 2. `TABLES_SYNCHRONISEES` (11 tables, dans cet ordre) : `seancesRealisees`, `reglages`, `cycles`, `phases`, `seancesPlanifiees`, `objectifsSpecifiques`, `exercicesPerso`, `salles`, `formes`, `douleurs`, `resultatsTests`.
> 3. Migration du profil : écrire `{ ...completerProfil(ancien), id: 'profil', modifieLe, creeLe, versionFormat: 1, aEnvoyer: 1 }` (importer `completerProfil` de `profil.ts`) : il reçoit d'un coup les prérequis à `null`, `joursDisponibles: []` et `repereTraction: 'aucun'`.
> 4. `migration.test.ts` : vérifier aussi que les tables `phases` et `formes` existent et sont vides.
> 5. La clé `appareil` documentée gagne `cleApiEtat` (phase 5) : rien à coder ici.

#### D-04 · Fenêtre de confirmation et erreurs en ligne
- **Modèle** : Sonnet · **Dépend de** : D-02 · **Texte** : [taches-design.md, D-04](specs/design/taches-design.md#d-04--fenêtre-de-confirmation-et-erreurs-en-ligne)
- **Fichiers** : créer `src/composants/Confirmation.tsx` ; modifier `src/App.tsx`, `src/ecrans/Questions.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : lire `docs/specs/design/DESIGN.md` §5 (« Fenêtre de confirmation »).
> 2. Après cette tâche, R-4 s'applique à toutes les suivantes (F2-07, F2-09, F2-11 utilisent ce composant).

## Vague 2.5

#### F2-05 · Profil : les quatre prérequis
- **Modèle** : Sonnet · **Dépend de** : F2-04 · **Texte** : [taches-phase-2.md, F2-05](archives/taches-phase-2.md#f2-05--profil--les-quatre-prérequis)
- **Fichiers** : `src/ecrans/ProfilFormulaire.tsx`, `src/donnees/profil.ts`, créer `src/donnees/profil.test.ts`.

> **Amendements de consolidation**
> 1. Ne pas ajouter de question pour `joursDisponibles` ni `repereTraction` (ils viennent avec D-20, sur ordinateur).
> 2. Classes : celles de `src/index.css` déjà reprises par D-02 (R-5). D-09 reprendra la mise en forme du formulaire entier.

#### F2-08 · Moteur de synchronisation
- **Modèle** : Sonnet · **Dépend de** : F2-04, F2-06 · **Texte** : [taches-phase-2.md, F2-08](archives/taches-phase-2.md#f2-08--moteur-de-synchronisation)
- **Fichiers** : créer `src/synchro/fusion.ts`, `synchro.ts`, `serveurSupabase.ts`, `serveurMemoire.ts`, `fusion.test.ts`, `synchro.test.ts`.

> **Amendements de consolidation**
> 1. Test 7 : la table `formes` est désormais synchronisée ; utiliser un type inconnu `typeInconnu` pour vérifier qu'une ligne d'un type que l'app ne connaît pas est ignorée.
> 2. Les 11 tables de `TABLES_SYNCHRONISEES` sont poussées et tirées (aucun code propre à une table).

#### D-05 · Chrono plein écran à trois phases
- **Modèle** : Sonnet · **Dépend de** : D-02, D-03 · **Texte** : [taches-design.md, D-05](specs/design/taches-design.md#d-05--chrono-plein-écran-à-trois-phases)
- **Fichiers** : `src/ecrans/Chrono.tsx`, section « Écran de chrono » de `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : `docs/specs/design/DESIGN.md` et `docs/archives/maquettes/demo-chrono.html`.
> 2. Les « trois phases » du chrono (préparation, effort, repos) n'ont rien à voir avec les phases du plan (R-2) ; garder ce vocabulaire dans `Chrono.tsx`.

## Vague 2.6

#### F2-12 · Accès au plan et valeurs dérivées
- **Modèle** : Sonnet · **Dépend de** : F2-04 · **Texte** : [taches-phase-2.md, F2-12](archives/taches-phase-2.md#f2-12--accès-au-plan-et-valeurs-dérivées)
- **Fichiers** : créer `src/donnees/plan.ts`, `src/donnees/plan.test.ts`.

> **Amendements de consolidation**
> 1. Noms (R-2) : `debutPhase(cycle, phase)`, `debutSemaine(cycle, phase, semaine)`, `lirePlanDuCycle(cycleId): Promise<{ phases: PhaseCycle[]; seances: SeancePlanifiee[] }>`, `enregistrerPhase`. `finCycle` utilise `cycle.nbSemaines` (nombre). `supprimerCycle` supprime doucement ses phases, ses objectifs spécifiques et ses séances.
> 2. Statut (B11) : `export type StatutSeance = 'faite' | 'sautee' | 'manquee' | 'aujourdhui' | 'a_venir'`, dans cet ordre de priorité : faite si une séance réalisée non supprimée cite son id ; sinon **sautée** si `sauteeLe` est posé (l'utilisateur a choisi de la sauter) ; sinon **manquée** si la date est passée ; sinon aujourd'hui ou à venir. Tests : un cas par statut, et « faite » l'emporte sur `sauteeLe`.
> 3. **Retirer** `prerequisRemplis` (étape 3) : la comparaison des prérequis appartient aux règles de l'entraînement (`manquesPrerequis`, E-03), branchée sur le profil par C-01. Une seule fonction dans l'app.
> 4. Ajouter `cycleTermine(cycle, aujourdhui): boolean` (aujourd'hui après `finCycle`, sans `abandonneLe`) pour le tableau de bord (D-19), avec un test.

#### D-06 · Barre d'onglets et écran Aujourd'hui
- **Modèle** : Sonnet · **Dépend de** : D-03 · **Texte** : [taches-design.md, D-06](specs/design/taches-design.md#d-06--barre-donglets-et-écran-aujourdhui)
- **Fichiers** : `src/App.tsx`, `src/ecrans/Aujourdhui.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : `docs/specs/design/parcours-et-ecrans.md` T-06 et `docs/archives/maquettes/demo-aujourdhui.html`.
> 2. Mention (R-2) : « Phase 1 · doigts · semaine 2 sur 4 » (et non « Bloc 1 »).
> 3. Étape 4 (B10) : retirer « Assiette du jour » **et** la ligne « Forme du jour » (pas de bouton sans action), avec le commentaire « Forme du jour : revient en phase 4, utile aux contrôles du jour (tâche C-03, décision B10). »
> 4. Les données d'exemple restent ; commentaire « remplacé par le plan réel en D-22 ».

## Vague 2.7

#### F2-07 · Connexion par code reçu par e-mail
- **Modèle** : Sonnet · **Dépend de** : F2-04, F2-06, D-04 · **[ARTHUR]** projet Supabase prêt pour l'essai réel · **Texte** : [taches-phase-2.md, F2-07](archives/taches-phase-2.md#f2-07--connexion-par-code-reçu-par-e-mail)
- **Fichiers** : créer `src/compte/session.ts`, `src/compte/session.test.ts`, `src/ecrans/Compte.tsx` ; modifier `src/ecrans/Profil.tsx`, `src/App.tsx`.

> **Amendements de consolidation**
> 1. **Textes** (B1, parcours T-02 et T-03 adaptés au code) : non connecté — aide « On t'envoie un code à 6 chiffres. Pas de mot de passe. », bouton principal « Recevoir mon code de connexion », adresse mal écrite → « Vérifie l'adresse. » sous le champ ; code envoyé — titre « Regarde ta boîte mail », l'adresse en `.donnee`, « Saisis le code reçu. Il est valable 1 h. », aide « Rien reçu ? Regarde dans les indésirables. », bouton principal « Me connecter », second « Renvoyer le code » (décompte de 60 s), texte « Changer d'adresse ». Le mot « lien » n'apparaît nulle part.
> 2. **Liste d'invités (B2)** : `messageErreur` reconnaît une adresse refusée (message contenant « Database error saving new user », « Adresse non invitée » ou « Signups not allowed ») et rend « Cette adresse n'est pas sur la liste d'invités. Demande à Arthur de l'ajouter. » Test dédié.
> 3. **Transparence (B4)** : la phrase du bas devient « Tes données sont gardées sur un serveur en Europe administré par Arthur. Il peut techniquement les voir et s'engage à ne pas les consulter. Elles ne sont ni vendues ni partagées. »
> 4. **Déconnexion** (R-4) : `Confirmation` (titre « Te déconnecter ? », texte « Tes données restent sur cet appareil. », action « Me déconnecter ») au lieu de `window.confirm`.
> 5. Styles : R-5. Vague parallèle avec D-07 (aucun fichier commun).

#### D-07 · Séance solo et séance en groupe
- **Modèle** : Sonnet · **Dépend de** : D-03, D-04, F2-01 · **Texte** : [taches-design.md, D-07](specs/design/taches-design.md#d-07--séance-solo-et-séance-en-groupe)
- **Fichiers** : `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx`, `src/ecrans/Debrief.tsx` (pastilles), `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : `docs/specs/design/parcours-et-ecrans.md` T-08, T-09 et `docs/archives/maquettes/demo-aujourdhui.html`.
> 2. Les deux écrans ont été réécrits par F2-01 : leur état vient de `src/moteur/` ; ne changer que le JSX et les classes, jamais les appels au moteur.
> 3. Séance en groupe : sous le titre de l'objectif, si `essaisMaxParBloc` est renseigné, afficher en `.mention` « 4 ESSAIS MAX PAR BLOC » (borne de sécurité, A6-4).

## Vague 2.8

#### F2-09 · Lien du compte et reprise des données
- **Modèle** : Sonnet · **Dépend de** : F2-07, F2-08 · **Texte** : [taches-phase-2.md, F2-09](archives/taches-phase-2.md#f2-09--lien-du-compte-et-reprise-des-données)
- **Fichiers** : créer `src/synchro/reprise.ts`, `reprise.test.ts`, `src/ecrans/Reprise.tsx` ; modifier `src/ecrans/Compte.tsx`.

> **Amendements de consolidation** (cette tâche reprend les écrans T-04 de D-21 ; le design prime pour les textes, l'architecture pour la logique)
> 1. **Avant le premier envoi**, si l'appareil a au moins une séance enregistrée, `Reprise` affiche une troisième variante `premier_lien` : titre « On a trouvé tes séances » ; fiche « Sur cet appareil » : nombre de séances, dates de la première et de la dernière, profil oui ou non ; phrase « Ce que ton compte contient déjà arrivera aussi ici. Rien n'est effacé de cet appareil. » ; principal « Ajouter à mon compte » (lance `lierCompte`) ; texte « Plus tard » (on reste connecté sans lier : aucune synchronisation, la question revient à la prochaine ouverture de Compte). Sans séance locale, on lie directement.
> 2. Fin : « N séances ajoutées. Elles restent aussi sur cet appareil. » (`role="status"`) ; pendant l'envoi : « Envoi en cours… » (la jauge « 8 sur 14 » du design est abandonnée : `synchroniser` ne donne pas d'avancement). Échec : « La reprise s'est arrêtée. Rien n'est perdu : réessaie quand le réseau revient. »
> 3. Choix du profil : choix en encre (`aria-pressed`), présélection du plus récent, date de modification affichée sous chacun.
> 4. `effacerDonneesLocales` vide les 11 tables synchronisées, `etatSynchro` et `appareil`.
> 5. R-4 pour la confirmation de déconnexion avec modifications en attente.

#### D-08 · Trois questions, débrief, bilans, mises en garde
- **Modèle** : Sonnet · **Dépend de** : D-03, D-04 · **Texte** : [taches-design.md, D-08](specs/design/taches-design.md#d-08--trois-questions-débrief-bilans-mises-en-garde)
- **Fichiers** : `src/ecrans/Questions.tsx`, `src/ecrans/Debrief.tsx`, `src/ecrans/Historique.tsx`, `src/ecrans/MisesEnGarde.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : `docs/specs/design/parcours-et-ecrans.md` T-11 à T-15.
> 2. La précision de zone après « Oui » à la douleur (T-11) n'est **pas** dans cette tâche : elle vient avec C-04 (phase 4).

## Vague 2.9

#### F2-10 · Synchronisation automatique et indicateur
- **Modèle** : Sonnet · **Dépend de** : F2-09 · **Texte** : [taches-phase-2.md, F2-10](archives/taches-phase-2.md#f2-10--synchronisation-automatique-et-indicateur)
- **Fichiers** : créer `src/synchro/automatique.ts`, `automatique.test.ts` ; modifier `src/App.tsx`, `src/ecrans/Compte.tsx`, `src/ecrans/Historique.tsx`.

> **Amendements de consolidation**
> 1. Exporter aussi, dans `automatique.ts` : `export function etatSynchroCourt(e: { enLigne: boolean; enCours: boolean; enAttente: number }): string` (pure, testée) qui rend la mention d'en-tête du design, dans cet ordre de priorité : « HORS LIGNE », « ENVOI EN COURS… », « 1 CHANGEMENT EN ATTENTE » / « N CHANGEMENTS EN ATTENTE », « À JOUR » ; et `export function synchroEnCours(): boolean`, vrai pendant qu'un lancement de `demarrerSynchroAutomatique` tourne (variable du module ; `synchro.ts` n'est pas modifié). Elle sera affichée dans l'en-tête par D-21 et F2-14.
> 2. `Historique.tsx` a été restylé par D-08 à la vague précédente : n'ajouter que l'abonnement.

#### D-09 · Profil, bienvenue, erreur, chargement, icône de l'app
- **Modèle** : Haiku · **Dépend de** : D-02, F2-05 · **Texte** : [taches-design.md, D-09](specs/design/taches-design.md#d-09--profil-bienvenue-erreur-chargement-icône-de-lapp)
- **Fichiers** : `src/ecrans/ProfilFormulaire.tsx`, `src/ecrans/Profil.tsx`, `src/ecrans/Bienvenue.tsx`, `src/ecrans/Erreur.tsx`, `src/ecrans/EnConstruction.tsx`, `public/favicon.svg`, `src/index.css`.

> **Amendements de consolidation**
> 1. Le formulaire contient désormais la section des prérequis (F2-05) : la reprendre aussi (choix en encre, compteur Topo).
> 2. **Icône de l'app « Get me to 9a » (R-3)** : garder la prise résine sur fond magnésie de l'étape 4, et ajouter sous le trou de vis, en blanc papier `#FBFAF7` (commentaire : `--surface`), le texte « 9a » (élément `<text>` avec `font-family="'Arial Narrow', Arial, sans-serif"` et `font-weight="800"` : la police de l'app n'est pas chargée dans l'icône, une police du système suffit), lisible à 48 px. Le `<title>` du SVG : « Get me to 9a ». Vérifier l'icône à 48 px et à 180 px.
> 3. **Bienvenue** : surtitre « Get me to 9a » (au lieu de « Bienvenue ») ; le texte ne change pas de sens. L'écran complet T-01 (connexion depuis l'accueil) vient avec D-21.
> 4. `Profil.tsx` a été modifié par F2-07 (ligne Compte) : la garder. La phrase « Tes données restent sur cet appareil… » sera reprise par F2-11 et D-21.

## Vague 2.10

#### F2-11 · Export complet, import v2, suppression du compte
- **Modèle** : Sonnet · **Dépend de** : F2-10 · **Texte** : [taches-phase-2.md, F2-11](archives/taches-phase-2.md#f2-11--export-complet-import-v2-suppression-du-compte)
- **Fichiers** : `src/donnees/base.ts`, `src/ecrans/Compte.tsx`, `src/ecrans/Profil.tsx` (texte d'aide), créer `src/donnees/sauvegarde.test.ts`.

> **Amendements de consolidation**
> 1. L'export couvre les **11** tables de `TABLES_SYNCHRONISEES` (test : « les onze tables »).
> 2. Confirmation de suppression : champ « Tape supprimer pour confirmer » ; accepter `supprimer` sans tenir compte de la casse ni des espaces autour (le design écrit en minuscules, l'architecture en capitales). Bouton « Supprimer définitivement » en `.bouton.arret`.
> 3. Vague parallèle avec F2-14 : ne pas toucher `App.tsx` ni `index.css`, ne pas changer les props de `Profil`.

#### F2-14 · Mise en page bureau : squelette et navigation (fusionnée avec D-10)
- **Modèle** : Sonnet · **Dépend de** : F2-05, F2-10, D-06, D-09 · **Textes** : [taches-phase-2.md, F2-14](archives/taches-phase-2.md#f2-14--mise-en-page-bureau--squelette-et-navigation) et [taches-design.md, D-10](specs/design/taches-design.md#d-10--coquille--bureau---1024-px)
- **Fichiers** : créer `src/miseEnPage/useEcranLarge.ts`, `MiseEnPageTelephone.tsx`, `MiseEnPageBureau.tsx`, `miseEnPage.test.ts`, `src/composants/BarreBureau.tsx` ; modifier `src/App.tsx`, `src/index.css` (section ajoutée à la fin).

> **Amendements de consolidation** (contradiction tranchée : la technique de F2-14, l'interface de D-10)
> 1. **Seuil 1024 px** (design) : `LARGEUR_BUREAU_PX = 1024`, `matchMedia('(min-width: 1024px)')` ; tests `estEcranLarge(1023)` faux, `(1024)` vrai. Un iPad en paysage a la mise en page bureau.
> 2. **Barre du haut**, pas de menu latéral (D-10, étape 2) : `BarreBureau.tsx`, 64 px, fond `--fond`, filet bas 2 px `--texte` ; marque **« Get me to 9a »** (`--police-titre` 900, 26 px, `Icone nom="prise"`) ; liens `RUBRIQUES_BUREAU = ['Tableau de bord', 'Plan', 'Bibliothèque', 'Bilans', 'Profil'] as const` (48 px, `aria-current="page"`, souligné résine 3 px) ; à droite la mention `etatSynchroCourt` (F2-10) ou « PAS DE COMPTE », et le bouton « Assistant » (`.bouton-second`, désactivé, `title="Arrive en phase 5"`). « Mes exercices » n'est pas une rubrique : ce sera un filtre de la Bibliothèque (D-11).
> 3. **Contenus** : Tableau de bord (rubrique par défaut) → `EnConstruction` « Tableau de bord » : « Ton plan de la semaine s'affichera ici. Les séances se lancent depuis ton téléphone. » (R-6, **pas** l'écran Aujourd'hui, qui a des boutons de séance) ; Plan → « Ici tu construiras ton cycle de 12 semaines, en 3 phases de 4 semaines. » ; Bibliothèque → « Les 60 protocoles et tes exercices, filtrables. » ; Bilans → `Historique` ; Profil → `Profil` (mêmes props que sur téléphone). (pivot 30/11, H1) Caduc : R-6 est remplacée ; le tableau de bord est fusionné dans le carrefour U-01 (PIV-07) et la mise en page bureau disparaît (PIV-04).
> 4. Conteneur de 1 280 px au plus, marges 32 px ; écrans de séance, questions, mises en garde, débrief, compte : colonne centrée de 480 px (comme aujourd'hui). Lien d'évitement « Aller au contenu » en premier élément focalisable.
> 5. CSS : section `/* Mise en page bureau (F2-14 + D-10) */` à la fin de `src/index.css`, variables Topo uniquement.
> 6. Critères : ceux de F2-14 (téléphone identique à 390 px, bascule sans rechargement) et de D-10 (à 1 366 × 860, barre du haut et pas de barre du bas ; redimensionner ne perd pas l'écran courant).

## Vague 2.11

#### D-21 · Compte, bienvenue et états réseau (réduite)
- **Modèle** : Sonnet · **Dépend de** : F2-11, F2-14 · **Texte d'origine** : [taches-design.md, D-21](specs/design/taches-design.md#d-21--connexion-par-lien-e-mail-et-reprise-des-données)
- **Fichiers** : `src/ecrans/Bienvenue.tsx`, `src/ecrans/Profil.tsx`, `src/ecrans/Aujourdhui.tsx` (bandeau), `src/miseEnPage/MiseEnPageTelephone.tsx`, `src/App.tsx` (passage de Bienvenue à Compte), `src/index.css`.

> **Amendements de consolidation** (contradiction tranchée : connexion par **code** dès la phase 2, B1 ; les écrans Compte et Reprise existent déjà, écrits par F2-07 et F2-09 avec les textes du design ; D-21 ne crée ni `Connexion.tsx` ni `LienEnvoye.tsx`)
> 1. **T-01 Bienvenue** : titre « Ton carnet d'entraînement », surtitre « Get me to 9a », phrases du parcours T-01 ; action principale « Recevoir mon code de connexion » : `App.tsx` affiche l'écran `Compte` existant même sans profil, son « Retour » ramène à l'accueil ; si la reprise (F2-09) a ramené un profil du compte, F2-09 recharge l'app, qui démarre alors normalement ; sinon l'accueil propose le formulaire de profil ; texte « Continuer sans compte » (B3 : l'app reste locale et passe au formulaire de profil actuel). Hors ligne : bouton principal désactivé avec « La connexion demande du réseau. Tu peux commencer sans compte et te connecter plus tard. » Masquer l'option de connexion si `comptesDisponibles` est faux.
> 2. **P2, bandeau** dans Aujourd'hui, si pas de compte et `comptesDisponibles` : « Crée ton compte pour retrouver ton plan sur ordinateur », un toucher ouvre Compte ; bouton « × » (48 px) qui le masque pour la session.
> 3. **T-14, section Compte du profil** sans compte : « Tu n'as pas de compte. Ton plan d'ordinateur ne peut pas arriver ici. » avec « Recevoir mon code de connexion » ; la phrase sur les données (« Tes données restent sur cet appareil… ») suit F2-11.
> 4. **États communs** : bandeau `.bandeau.hors-ligne` en haut des onglets quand `navigator.onLine` est faux (« Hors ligne. Tout est gardé sur cet appareil, l'envoi se fera au retour du réseau. ») ; mention `etatSynchroCourt` (F2-10) en haut d'Aujourd'hui, à côté de la date.
> 5. Critères : un téléphone neuf peut se connecter dès l'accueil ; « Continuer sans compte » donne l'app actuelle ; aucun texte ne parle de lien.

## Vague 2.12

#### F2-16 · Recette de fin de phase et README
- **Modèle** : Haiku · **Dépend de** : toutes les autres tâches de la phase 2 · **Texte** : [taches-phase-2.md, F2-16](archives/taches-phase-2.md#f2-16--recette-de-fin-de-phase-et-readme)
- **Fichiers** : créer `docs/recette-phase-2.md` ; modifier `README.md`.

> **Amendements de consolidation**
> 1. Contrôles automatiques en plus : `grep -rn "window.confirm\|window.alert" src` → rien ; `grep -rn "Mesocycle\|mesocycle" src` → rien ; `grep -rn "Appli escalade" src index.html vite.config.ts` → rien ; `grep -rn "'appli-escalade'" src/donnees/base.ts` → la base garde son nom.
> 2. Liste d'Arthur, en plus : une adresse non invitée est refusée avec le message de F2-07 ; l'app installée s'appelle « Get me to 9a » (après réinstallation **seulement une fois la synchronisation vérifiée**, voir D-01) ; la mention « Phase 1 » dans Aujourd'hui ; le chrono à trois fonds ; « Quitter » ouvre la fenêtre de confirmation ; sur ordinateur, aucun bouton ne lance une séance ; la bascule de mise en page se fait à 1 024 px.
> 3. README : titre « # Get me to 9a », suivi de « (dépôt et adresse : `appli-escalade`) » ; lignes F2 et D de la phase 2 présentes dans le tableau « État ».

## Fin de phase 2

**Sur un vrai téléphone (Arthur)** : la recette `docs/recette-phase-2.md` en entier. L'essentiel : après la mise à jour, toutes les anciennes séances et le profil sont là ; une séance solo et une séance en groupe complètes, chrono compris ; connexion par code, reprise de l'historique, mode avion puis retour du réseau ; le même historique sur l'ordinateur ; le test d'isolement à deux comptes ; une adresse non invitée refusée.

**Audit Fable** : (1) données — migration Dexie sans perte (rejouer `migration.test.ts` sur une copie réelle de sauvegarde), aucune écriture hors `ecrire()`, règle « dernière modification gagne », jamais deux comptes mélangés ; (2) sécurité — RLS et liste d'invités relues ligne à ligne, aucune clé secrète dans le dépôt ni dans `dist/`, clé API jamais exportée ni synchronisée ; (3) code — moteur pur (`independance.test.ts`), accessibilité (48 px, focus, contrastes) ; (4) cohérence avec ce backlog — nom de l'app, vocabulaire « phase », R-6. (pivot 30/11, H1 : l'ancienne R-6 est remplacée ; voir « Fin de phase 4 bis ».)

---

# Phase 3 — Plateforme ordinateur

Les tâches E sont des fonctions pures dans des fichiers nouveaux (`src/regles/`, `src/donnees/`) : elles accompagnent les tâches du design, qui passent une à la fois sur `src/index.css`. Au début de la phase, l'architecte et le concepteur relisent les tâches C (texte complet plus bas) et les amendements des tâches D (plan v2, § 7).

**[ARTHUR] avant la vague 3.1** : relire et valider la recherche sur les trous de la bibliothèque (B21, dernière section) ; elle conditionne C-02. (consolidation 18/11) Les deux questions de `docs/specs/niveaux-de-detail.md` § 8 ont reçu leur réponse le 18/11 (F6 : niveau proposé selon l'objectif ; F7 : séance dure sans exercice comptée comme séance dure ordinaire) ; reportées le 23/11.

(consolidation 18/11) Le générateur et les écrans de niveau s'ajoutent aux vagues existantes ; la vague 3.0 (N-01 seule) ouvre la phase, parce que `src/donnees/modele.ts` doit porter les niveaux avant D-14.

## Vague 3.0 (consolidation 18/11)

#### N-01 · Niveaux de détail : types et fonctions de base
- **Modèle** : Sonnet · **Dépend de** : F2-02 · **Texte** : [plus bas](#n-01-texte-complet)
- **Fichiers** : modifier `src/donnees/modele.ts`, `docs/format-seance.md` (§ 4.1, 4.2), `docs/archives/modele-donnees.md` (§ 8) ; créer `src/donnees/niveaux.ts`, `src/donnees/niveaux.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (décisions F4, F5).
> 1. (consolidation 23/11, F6) Pas de constante de niveau par défaut : `niveaux.ts` exporte `ACCENTS_NERVEUX` et la fonction `niveauPropose(accents)` de `niveaux-de-detail.md` § 1.7 (étape 2 et tests du texte complet, mis à jour).

## Vague 3.1

#### E-01 · Types et réglages du moteur de vérification
- **Modèle** : Haiku · **Dépend de** : — · **Texte** : [taches-entrainement.md, E-01](specs/entrainement/taches-entrainement.md#e-01--types-et-réglages-du-moteur-de-vérification)
- **Fichiers** : créer `src/regles/types.ts`, `src/regles/reglesParDefaut.ts`, `src/regles/reglesParDefaut.test.ts`.

> **Amendements de consolidation**
> 1. Étape 2 : `ZoneDouleur` s'importe de `src/donnees/profil.ts` (elle contient `'autre'` depuis F2-02) au lieu d'être redéfinie.
> 2. `PlanVerif.mesocycles[].accent` : `Qualite | null` (une phase dont l'accent n'est pas encore choisi ; B13 permet aussi `'technique'`). Les vérifications qui lisent l'accent (W-14, P-03, P-04, P-07) ignorent `null`.
> 3. `EFFORT_PREVU_PAR_DEFAUT` : commentaire « décidé par Arthur le 17/11 (B17) » au lieu de « à confirmer ».
> 4. Les noms internes du moteur (`mesocycleOrdre`, `decharge`) restent (R-2).
> 5. (consolidation 18/11) Ajouts de `moteur-verification.md` B.1 : `ProfilVerif.lieux: ('salle_bloc' | 'salle_voie' | 'maison')[]` ; `VersionVerif.niveau?: 'simple' | 'grandes_lignes' | 'detaille'` (absent = détaillé) et `VersionVerif.etapesDetaillees?: boolean` (absent = vrai) ; commentaire de `VersionVerif.dureeMin` : « groupe : durée annoncée ; solo : seulement sans étapes réelles ».

#### C-02 · Catalogue des objectifs spécifiques
- **Modèle** : Sonnet · **Dépend de** : F2-02, recherche sur la bibliothèque (B21) · **Texte** : [texte complet plus bas](#c-02-texte-complet)
- **Fichiers** : créer `src/donnees/objectifsSpecifiques.ts`, `src/donnees/objectifsSpecifiques.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (personne ne créait la liste des objectifs proposables, dont ont besoin O-09, P-12 et l'assistant).

#### D-20 · Profil et réglages sur ordinateur, clé de l'assistant
- **Modèle** : Sonnet · **Dépend de** : F2-14, F2-05, D-09 · **Texte** : [taches-design.md, D-20](specs/design/taches-design.md#d-20--profil-et-réglages-sur-ordinateur-clé-de-lassistant)
- **Fichiers** : créer `src/ecrans/bureau/Reglages.tsx` ; modifier `src/ecrans/ProfilFormulaire.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx` (rubrique Profil), `src/index.css`.

> **Amendements de consolidation**
> 1. R-1 : `docs/specs/design/parcours-et-ecrans.md` O-12. Brancher l'écran dans `MiseEnPageBureau.tsx` (rubrique Profil), pas dans `App.tsx`.
> 2. Section « Toi » : ajouter **Jours disponibles** (7 choix multiples, `Profil.joursDisponibles`). Section « Prérequis » : date affichée = date de modification du profil (pas de date par prérequis). Ajouter le **repère de traction** (B14) : « Repère de traction dans tes bilans » : « Aucun » (par défaut) / « Repère hommes (165 % du poids du corps) » / « Repère femmes (135 %) », aide « Facultatif. C'est une moyenne de population, pas un objectif. » (`Profil.repereTraction`).
> 3. Section **Règles** (nouvelle, courte) : « Semaine allégée en fin de phase » (oui par défaut) et sa réduction 40, 50 ou 60 % (50 par défaut), écrites dans `Reglages.reglesSecurite` (`dechargeActive`, `dechargeReductionPct`) ; aide « Valeurs prudentes par défaut. »
> 4. Section **Assistant** (B5, B7) : clé enregistrée par `ecrireAppareil('cleApiClaude', …)` (F2-04), case « Mémoriser la clé sur cet ordinateur » (`memoriserCle`, cochée par défaut ; décochée, la clé reste en mémoire le temps de l'onglet), « Retirer la clé » avec `Confirmation` ; choix du modèle : « Haiku (par défaut, le moins cher) » / « Sonnet (plus soigné, environ 15 fois plus cher) » → `Reglages.assistantModele` (`claude-haiku-5-5` ou `claude-sonnet-5-5`). Le bouton « Vérifier la clé » et les états vérifiée / refusée viennent avec C-06 (phase 5). Aide : « L'assistant ne fonctionne que sur ordinateur. »
> 5. Section Compte : un bouton qui ouvre l'écran Compte existant (F2-07 à F2-11) ; la suppression du compte y est déjà (taper « supprimer »).
> 6. (consolidation 18/11, F3) **Lieux d'entraînement** : dans `src/donnees/profil.ts` (après la tâche qui y ajoute les zones « hanche » et « cheville » : la reprendre, ne rien défaire), `export type LieuEntrainement = 'salle_bloc' | 'salle_voie' | 'maison'`, champ `lieux: LieuEntrainement[]` dans `Profil`, `PROFIL_VIDE.lieux = []`, `completerProfil` le complète (un profil ancien reçoit `[]`). Section « Toi » : « Où tu t'entraînes » (O-12, texte consolidé 18/11). Test dans `profil.test.ts` : `completerProfil({}).lieux` vaut `[]`. Fichiers en plus : `src/donnees/profil.ts`, `src/donnees/profil.test.ts`.

## Vague 3.2

#### E-02 · Fonctions de base et adaptateur de la bibliothèque
- **Modèle** : Sonnet · **Dépend de** : E-01 · **Texte** : [taches-entrainement.md, E-02](specs/entrainement/taches-entrainement.md#e-02--fonctions-de-base-et-adaptateur-de-la-bibliothèque)
- **Fichiers** : créer `src/regles/base.ts`, `adaptateur.ts`, `exemples.ts`, `base.test.ts`, `adaptateur.test.ts`.

> **Amendements de consolidation**
> 1. (consolidation 18/11) B.2 consolidé : `sansContenuConnu(v)` ; prudence dans `seanceSolliciteDoigts` (sauf qualité `mobilite` ou `antagonistes`) ; `dureeVersion(v) = v.dureeMin ?? Σ` pour les deux versions. Tests : qualité `mobilite` sans fiche → ne sollicite pas les doigts ; solo avec `dureeMin: 90` et sans étapes → 90. `exemples.ts` : `PROFIL_DE_REFERENCE.lieux = ['salle_bloc']`.
> 2. (consolidation 23/11, F7) La prudence du 18/11 dans `marqueursVersion` est retirée : aucun marqueur n'est ajouté à une version `sansContenuConnu`, même dure ; c'est une séance dure ordinaire (B.2, tableau « Séance dure sans exercice connu »). La prudence de `seanceSolliciteDoigts` reste. Tests : solo dure `etapes: []` → `marqueursVersion` vide, `estDure` vrai, `estMaximale` faux ; solo légère `etapes: []` → vide ; qualité `traction_gainage` sans fiche → sollicite les doigts.

#### E-10 · Catalogue des séances types et des objectifs de groupe
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [taches-entrainement.md, E-10](specs/entrainement/taches-entrainement.md#e-10--catalogue-des-séances-types-et-des-objectifs-de-groupe-données)
- **Fichiers** : créer `src/donnees/objectifsGroupe.ts`, `src/donnees/seancesTypes.ts`, `src/donnees/seancesTypes.test.ts`.

> **Amendements de consolidation**
> 1. OG-01 « 3 blocs à ta limite, 4 essais max chacun » est confirmé (B20).
> 2. Les champs de `ObjectifGroupeType` reprennent les noms de `ObjectifGroupe` (F2-01) : `ficheReference`, `blocs`, `essaisMaxParBloc`, `ecartCotation`, `reposConseilleS`, `accents`. La conversion vers une version groupe enregistrée se fera dans C-01.
> 3. La recherche (B21) ajoutera ensuite des séances (échauffement court, résistance en voie, objectifs de groupe à plusieurs) : une tâche de mise à jour du catalogue suivra, hors de ce backlog.
> 4. (consolidation 18/11, F4) `SeanceType.recommandation: string` et, dans une variante, `recommandation?: string` : textes **mot pour mot** du tableau de `docs/specs/niveaux-de-detail.md` § 2.5 (la variante `entretien` de ST-DOI-02 a la sienne). Tests : chaque recommandation est non vide et fait 120 caractères au plus ; chaque séance (ou variante) dont le solo porte `bloc_limite` contient « essais max ». La tâche de mise à jour du catalogue après B21 écrit aussi la recommandation des séances qu'elle ajoute.

#### D-14 · Plan : vue 12 semaines
- **Modèle** : Sonnet · **Dépend de** : F2-12, F2-14, C-02 · **Texte** : [taches-design.md, D-14](specs/design/taches-design.md#d-14--plan--vue-12-semaines)
- **Fichiers** : créer `src/ecrans/bureau/Plan.tsx`, `VueCycle.tsx`, `src/composants/BandeSemaines.tsx` ; modifier `src/miseEnPage/MiseEnPageBureau.tsx` (rubrique Plan), `src/index.css`.

> **Amendements de consolidation**
> 1. R-1, R-2 : colonnes « Phase 1 » à « Phase 3 », « Ouvrir la phase », « Objectifs de la phase ». Données : `lireCycles`, `lirePlanDuCycle`, `enregistrerCycle`, `enregistrerPhase` (F2-12), documents `PhaseCycle` et `ObjectifSpecifique`.
> 2. Accent (B13) : les cinq qualités **et** « technique » ; `null` tant que non choisi (« Choisis l'accent de la phase »).
> 3. Objectifs de la phase (O-09) : liste tirée de `OBJECTIFS_SPECIFIQUES` (C-02) filtrée par l'accent, plus « Écrire le mien » ; 2 au plus. Pas de filtrage par prérequis ici : l'avertissement P-12 le signalera (D-18), on avertit sans bloquer.
> 4. Semaine allégée : réduction 40, 50 ou 60 % (50 par défaut) ; chaque semaine peut aussi être passée en « affûtage » par son menu (mode objectif daté).
> 5. **Valider le cycle** (manquait : l'architecture veut un cycle `brouillon` invisible sur le téléphone tant qu'il n'est pas validé) : étiquette « BROUILLON » dans l'en-tête tant que `etat === 'brouillon'` ; bouton second « Valider le cycle » qui ouvre `Confirmation` (« Ton cycle apparaîtra sur ton téléphone. Tu pourras encore le modifier. ») puis passe `etat` à `'valide'`. Les avertissements n'empêchent jamais de valider.
> 6. En-tête : « Objectif (facultatif) » : libellé et date (`Cycle.objectif`). Nouveau cycle : `nbSemaines: 12`, `avertissementsGardes: []`, 3 phases à 4 semaines (3 charge, 1 allégée).
> 7. (consolidation 18/11, F5) **Fenêtre O-13 Nouveau cycle** (`parcours-et-ecrans.md`, consolidé 18/11), dans un fichier créé ici, `src/ecrans/bureau/NouveauCycle.tsx`, bâti sur la fenêtre de `Confirmation` (D-04) et les classes Topo existantes : nom, début (un lundi), séances par semaine, puis **niveau de détail** en dernier (trois choix encre avec leur ligne d'exemple), action principale « Créer le cycle ». (consolidation 23/11, F6) Présélection : `niveauPropose([])` de N-01 (la fenêtre n'a pas encore d'accents : Détaillé), et sa ligne `pourquoi` sous le choix (`aria-describedby`, `aria-live="polite"`) ; jamais de constante. `Cycle.niveauDetail` est **toujours** écrit à la création, avec le niveau affiché. Les accents et « Proposer un plan » viendront avec D-25.
> 8. (consolidation 18/11) En-tête de la vue 12 semaines : « Niveau : … » (choix encre) ; changer ouvre `Confirmation` (« Les séances suivront ce niveau. Rien n'est effacé. {n} séances gardent leur propre niveau. », action « Changer le niveau », lien « Les passer aussi en {niveau} » qui efface leur `niveauDetail`). Dépend aussi de N-01. Fichiers en plus : `src/ecrans/bureau/NouveauCycle.tsx`.

## Vague 3.3

> 9. (livraison 23/11, validé par le gérant) La fenêtre O-13 livrée demande déjà l'accent des trois phases (« Pas encore choisi » par défaut) avant le niveau, pour suivre F6 sans attendre D-25 ; `niveauPropose(accents)` y est appelé avec ces accents. La fenêtre de changement de niveau est un `<dialog>` propre à `VueCycle.tsx` (lien « Les passer aussi en … »). Le début du cycle n'est plus modifiable dès qu'une séance planifiée existe.

#### E-03 · Vérifications de séance : profil, douleurs, contexte (S-01 à S-09)
- **Modèle** : Sonnet · **Dépend de** : E-02 · **Texte** : [taches-entrainement.md, E-03](specs/entrainement/taches-entrainement.md#e-03--vérifications-de-séance--profil-douleurs-contexte-s-01-à-s-09)
- **Fichiers** : créer `src/regles/verifSeanceProfil.ts`, `src/regles/verifSeanceProfil.test.ts`.

> **Amendements de consolidation**
> 1. `manquesPrerequis` est **la seule** fonction de comparaison des prérequis de l'app (celle de F2-12 a été retirée) : la bibliothèque (D-11), la fiche (D-12), l'assistant (E-13) l'appellent par C-01.

#### E-04 · Vérifications de séance : déroulé, groupe, modules (S-10 à S-25)
- **Modèle** : Sonnet · **Dépend de** : E-02 · **Texte** : [taches-entrainement.md, E-04](specs/entrainement/taches-entrainement.md#e-04--vérifications-de-séance--déroulé-groupe-modules-s-10-à-s-25)
- **Fichiers** : créer `src/regles/verifSeanceDeroule.ts`, `src/regles/verifSeanceDeroule.test.ts`.

> **Amendements de consolidation**
> 1. (consolidation 18/11, F4) Application selon le contenu (B.5 consolidé) : S-10 à S-14, S-16, S-24, S-25 sont muettes si `etapesDetaillees === false` ; S-15 seulement si `niveau` est absent ou `'detaille'`. Ajouter **S-26** (information, solo seulement : `sansContenuConnu` et dure). Tests : cas 15 et 16 de B.11 ; S-26 sur une version solo dure `etapes: []`, muette si légère.
> 2. (consolidation 23/11, F7) Message de S-26 : texte du 23/11 de B.5, mot pour mot (« … l'app la compte comme une séance dure ordinaire. Si tu y fais de la poutre ou du bloc à ta limite, choisis son exercice principal : la règle des 48 h et les quotas en tiendront compte. »). Test en plus : le message ne contient pas « maximal ».

#### D-15 · Plan : vue phase (titre d'origine « vue bloc »)
- **Modèle** : Sonnet · **Dépend de** : D-14 · **Texte** : [taches-design.md, D-15](specs/design/taches-design.md#d-15--plan--vue-bloc)
- **Fichiers** : créer `src/ecrans/bureau/VuePhase.tsx` (et non `VueBloc.tsx`) ; modifier `src/ecrans/bureau/Plan.tsx` (sélecteur de vue), `src/index.css`.

> **Amendements de consolidation**
> 1. R-2 : fichier, titres et sélecteur « 12 semaines / Phase / Semaine ».
> 2. « Recopier la semaine 1 sur les semaines 2 et 3 » : **copie identique** (nouveaux identifiants, dates décalées). Il n'existe pas de fonction de progression : l'écran le dit (« Copie identique. Fais progresser les réglages à la main, voir la progression de chaque fiche. »). La semaine allégée n'est pas préparée automatiquement : l'avertissement W-10 le signalera.
> 3. « Ajouter une séance » crée une `SeancePlanifiee` vide : nom « Nouvelle séance », `qualite: 'technique'` (modifiable en D-16), solo `durete: 'legere'` sans étape, `groupe: null`.

## Vague 3.4

#### E-05 · Vérifications de semaine : espacement et quotas (W-01 à W-08)
- **Modèle** : Sonnet · **Dépend de** : E-02 · **Texte** : [taches-entrainement.md, E-05](specs/entrainement/taches-entrainement.md#e-05--vérifications-de-semaine--espacement-et-quotas-w-01-à-w-08)
- **Fichiers** : créer `src/regles/verifSemaineQuotas.ts`, `src/regles/verifSemaineQuotas.test.ts`.

> **Amendements de consolidation**
> 1. (consolidation 23/11, F7) Une séance dure sans exercice connu est une séance dure ordinaire : W-01 ne la vise pas (la règle des 48 h ne porte que sur les séances maximales et de poutre intensive), W-08 la compte, W-06 la compte comme jour de doigts sauf qualité `mobilite` ou `antagonistes`. Test : lundi une séance maximale, mardi une séance dure `etapes: []` de qualité `traction_gainage` → pas de W-01 sur mardi ; elle compte dans W-08 et dans W-06.

#### E-06 · Vérifications de semaine : charge et contenu (W-09 à W-19)
- **Modèle** : Sonnet · **Dépend de** : E-02 · **Texte** : [taches-entrainement.md, E-06](specs/entrainement/taches-entrainement.md#e-06--vérifications-de-semaine--charge-et-contenu-w-09-à-w-19)
- **Fichiers** : créer `src/regles/verifSemaineContenu.ts`, `src/regles/verifSemaineContenu.test.ts`.

> **Amendements de consolidation**
> 1. Messages de W-14 : « Cette phase met en avant… », « l'accent de cette phase » (texte corrigé dans `moteur-verification.md`, R-2). W-14 ignore une phase dont l'accent est `null`.
> 2. (consolidation 18/11) W-13 : une séance dont la version solo est `sansContenuConnu` entretient sa qualité dominante. Test : cas 14 de B.11 (pas de W-13).
> 3. (consolidation 23/11, F7) W-12 : une séance dure sans exercice connu n'est pas une séance maximale. Test : semaine allégée avec une séance dure `etapes: []`, dernière semaine de charge du bloc sans séance maximale → pas de W-12. W-09 et W-10 la comptent comme toute séance dure (effort prévu 7 × somme des parties).

#### C-01 · Passerelles entre le modèle v2, la bibliothèque et le moteur
- **Modèle** : Sonnet · **Dépend de** : E-02, E-03, F2-12, C-02, N-01 · **Texte** : [texte complet plus bas](#c-01-texte-complet)
- **Fichiers** : créer `src/regles/passerelles.ts`, `src/regles/passerelles.test.ts`, (consolidation 18/11) `src/regles/resumes.ts`, `src/regles/resumes.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (l'« adaptateur stockage → vue » annoncé par l'entraînement, que personne ne créait).
> 1. (consolidation 18/11, F4) Étapes 11 à 14 ajoutées au texte complet (niveaux de détail).

## Vague 3.5

> (livraison 24/11, validé par le gérant) Signatures réelles, à utiliser par les tâches suivantes (D-16, D-18, E-09, G-01…) : `seanceDepuisType(st, variante, base)` où `base` contient aussi `maintenant` (dates sans horloge) ; `planVersVerif({ …, fiches })` reçoit les fiches ; `contexteVerif(…, reglages?)` accepte des réglages facultatifs. Au-delà de 5 parties, la fin est regroupée en « Complément ». Point à traiter dans E-09 : si une séance a à la fois des étapes et des parties, l'exercice principal d'une partie absent des étapes compte dans les marqueurs planifiés mais pas dans les vérifications de séance ; `verifierSeance` (agrégation de S-01 à S-26) reste à écrire dans E-09.

> (consolidation 24/11) Point tranché par le concepteur (`docs/specs/niveaux-de-detail.md` § 3.4) et confié à **E-18** (vague 3.8). Précision sur le constat : `marqueursVersionPlanifiee` ne sert qu'à la séance réalisée ; la vue de la séance prévue ignorait ce principal partout, W-01 et quotas compris.

#### E-07 · Vérifications du plan (P-01 à P-14)
- **Modèle** : Sonnet · **Dépend de** : E-02, E-03 · **Texte** : [taches-entrainement.md, E-07](specs/entrainement/taches-entrainement.md#e-07--vérifications-du-plan-p-01-à-p-14)
- **Fichiers** : créer `src/regles/verifPlan.ts`, `src/regles/verifPlan.test.ts`.

> **Amendements de consolidation**
> 1. Messages de P-03, P-09, P-10, P-11 au vocabulaire « phase » (texte corrigé dans `moteur-verification.md`, R-2). P-03, P-04, P-07 ignorent un accent `null`.
> 2. P-09 reste inactive tant qu'aucune fiche n'a `estTest` (trou T-01, tâche C-08).
> 3. (consolidation 18/11) Ajouter **P-15** (information, une fois par plan). Tests : un plan dont une séance a `etapesDetaillees: false` → P-15 avec `{n}` = 1 ; plan de séances détaillées → rien.

#### E-08 · Vérifications du jour (J-01 à J-07)
- **Modèle** : Haiku · **Dépend de** : E-02 · **Texte** : [taches-entrainement.md, E-08](specs/entrainement/taches-entrainement.md#e-08--vérifications-du-jour-j-01-à-j-07)
- **Fichiers** : créer `src/regles/verifJour.ts`, `src/regles/verifJour.test.ts`.

> **Amendements de consolidation** : branchée sur l'écran par C-03, phase 4.
> 1. (consolidation 23/11, F7) J-02 et J-04 ne visent pas une séance du jour dure sans exercice connu (séance dure ordinaire) ; J-01, J-03 et J-07 s'y appliquent, comme à toute séance dure. Tests : séance maximale réalisée il y a 20 h, séance du jour dure `etapes: []` → pas de J-04 ; même séance avec deux voyants au rouge → J-01.

#### D-11 · Bibliothèque filtrable
- **Modèle** : Sonnet · **Dépend de** : F2-14, C-01 · **Texte** : [taches-design.md, D-11](specs/design/taches-design.md#d-11--bibliothèque-filtrable)
- **Fichiers** : créer `src/ecrans/bureau/Bibliotheque.tsx`, `src/composants/FicheProtocole.tsx`, `src/donnees/bibliotheque/filtres.ts`, `filtres.test.ts` ; modifier `src/miseEnPage/MiseEnPageBureau.tsx` (rubrique Bibliothèque, au lieu de `App.tsx`), `src/index.css`.

> **Amendements de consolidation**
> 1. La fonction « [entraînement] prérequis » est `etatPrerequis(fiche, profil, douleurs, aujourdhui)` de C-01 (manques en clair = phrases de `manquesPrerequis`, E-03 ; contre-indication active via `zonesDouloureuses`).
> 2. Exercices personnels : lus par `lireExercicesPerso` (F2-12) et convertis par `ficheDepuisExercicePerso` (C-01) ; filtre « origine : bibliothèque / mes exercices » (remplace la rubrique « Mes exercices » de l'architecture). Étiquette « HORS ASSISTANT » si `exclureDeLaGeneration`.
> 3. « Créer un exercice » reste désactivé avec sa raison jusqu'à D-13.
> 4. (consolidation 18/11, F3) L'étiquette « HORS ASSISTANT » devient **« À LA MAIN SEULEMENT »** (fiche `exclureDeLaGeneration`, ou `estTest` quand le champ existera) : ni le générateur ni l'assistant ne la proposent ; elle reste ajoutable à la main, avec sa raison.

## Vague 3.5 bis (consolidation 23/11)

E-17 seule : elle reprend des fichiers de E-04 à E-07 et de C-01 (toutes livrées), donc elle passe après elles, et E-09 l'attend. Elle ne partage aucun fichier avec D-11, D-12, D-15 ni G-02.

#### E-17 · Plafond de résistance en voie (W-20) et sujet des avertissements
- **Modèle** : Sonnet · **Dépend de** : E-04, E-05, E-06, E-07, C-01 (livrées) · **Texte** : [plus bas](#e-17-texte-complet)
- **Fichiers** : modifier `src/regles/types.ts`, `reglesParDefaut.ts`, `reglesParDefaut.test.ts`, `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `verifSemaineContenu.ts`, `verifSemaineContenu.test.ts`, `verifPlan.ts`, `verifPlan.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `passerelles.ts`, `passerelles.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (décision F2 d'Arthur, point 13 ; unicité de B.3).

## Vague 3.6

#### E-09 · Points d'entrée du moteur et tests d'intégration
- **Modèle** : Sonnet · **Dépend de** : E-03 à E-08, (consolidation 23/11) E-17 · **Texte** : [taches-entrainement.md, E-09](specs/entrainement/taches-entrainement.md#e-09--points-dentrée-du-moteur-et-tests-dintégration)
- **Fichiers** : créer `src/regles/index.ts`, `src/regles/integration.test.ts`.

> **Amendements de consolidation**
> 1. `index.ts` réexporte aussi les fonctions de `passerelles.ts` (C-01) : les écrans n'importent que `src/regles/index.ts`.
> 2. (consolidation 18/11) Réexporter aussi `resumes.ts` (C-01). Tests d'intégration en plus : cas 13 à 16 de B.11 ; le plan de 12 semaines du cas 1, rendu au niveau simple (étapes gardées), donne les mêmes avertissements qu'au niveau détaillé, sauf S-15 (« aucun avertissement ne disparaît »).
> 3. (consolidation 23/11, F7) Cas 14 et 15 dans leur version du 23/11 : cas 14 → `S-26` seul, sans `W-01` ; cas 15 → ni `W-01` ni `S-26`, et sa variante avec `traction-lestee-force-lattice` → `W-01` fort sur la séance du 25.
> 4. (consolidation 23/11, W-20) **Dédoublonnage** (étape 3) par `code` + `seanceId` + `version` + `etapeIndex` + `lundi` + `mesocycleOrdre` + **`sujet`** (B.3 consolidé). Un champ absent compte comme vide ; ne jamais dédoublonner sur le seul `code` + `lundi` ou sur le message. `verifierSemaine` couvre W-02 à **W-20** (W-20 est dans `verifierQuotasSemaine` depuis E-17 : rien à ajouter). Tests d'intégration en plus : cas 17 et 18 de B.11 ; cas 18 → deux `W-18` (puis deux `W-05`) **après** dédoublonnage, par `verifierSemaine` et par `verifierPlan`. Critère « Un même problème ne sort qu'une fois » : il reste vrai, deux objectifs sont deux problèmes.

#### D-12 · Fiche protocole en panneau latéral
- **Modèle** : Sonnet · **Dépend de** : D-11 · **Texte** : [taches-design.md, D-12](specs/design/taches-design.md#d-12--fiche-protocole-en-panneau-latéral)
- **Fichiers** : créer `src/composants/PanneauLateral.tsx`, `src/ecrans/bureau/FicheDetail.tsx`, `src/donnees/bibliotheque/reglages.ts`, `reglages.test.ts` ; `src/index.css`.

> **Amendements de consolidation**
> 1. Prérequis ligne par ligne avec `etatPrerequis` (C-01) ; « Pas renseigné : compte comme non rempli, par prudence. »
> 2. « Essayer le chrono » ouvre le chrono en **aperçu** : rien n'est enregistré, ce n'est pas une séance (compatible avec R-6). Pas de bouton « Commencer la séance ». (pivot 30/11, H1) L'aperçu reste un aperçu, à toutes les largeurs ; il ne remplace pas « Faire cette séance maintenant » (U-03).
> 3. Référence d'un exercice personnel : titre complet tiré de `LIVRES` (F2-02) et page ; jamais d'autre contenu du livre.

#### G-02 · Semaines types du générateur (données) — consolidation 18/11
- **Modèle** : Haiku · **Dépend de** : E-10 · **Texte** : [plus bas](#g-02-texte-complet)
- **Fichiers** : créer `src/donnees/semainesTypes.ts`, `src/donnees/semainesTypes.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (décision F3).

## Vague 3.7

#### E-16 · Chaque séance type passe le moteur
- **Modèle** : Haiku · **Dépend de** : E-09, E-10 · **Texte** : [taches-entrainement.md, E-16](specs/entrainement/taches-entrainement.md#e-16--chaque-séance-type-passe-le-moteur)
- **Fichiers** : créer `src/donnees/seancesTypes.moteur.test.ts`.

> **Amendements de consolidation**
> 1. (consolidation 18/11) Refaire la même boucle avec `niveau: 'simple'` puis `'grandes_lignes'` sur la version solo (étapes gardées) : aucun avertissement non plus. Profil « tout rempli » : `lieux: ['salle_bloc', 'salle_voie', 'maison']`.

#### D-13 · Création d'un exercice personnel
- **Modèle** : Sonnet · **Dépend de** : D-12, F2-12 · **Texte** : [taches-design.md, D-13](specs/design/taches-design.md#d-13--création-dun-exercice-personnel)
- **Fichiers** : créer `src/ecrans/bureau/ExercicePerso.tsx`, `src/donnees/exercicePerso.ts`, `src/donnees/exercicePerso.test.ts` ; modifier `src/ecrans/bureau/Bibliotheque.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. `src/donnees/exercicePerso.ts` : `marqueursDepuisReponses(r)` ; « Je ne sais pas » compte comme « oui ». Correspondances : « Effort maximal des doigts ? » → `maximale` ; « Sur poutre ? » → `poutre` (et `poutre_intensive` si l'effort est aussi maximal) ; **« Bloc à ta limite ? »** (question ajoutée, demandée par la règle S-19) → `bloc_limite` ; « Arqué, bidoigts ou trous ? » → `arque`, `bidoigts`, `trou` ; « Sans pieds au pan ? » → `pan_gullich`. Un test par question et un test « tout je ne sais pas ».
> 2. Enregistrement par `enregistrerExercicePerso` (F2-12) au format `ExercicePerso` consolidé (`marqueurs`, `contreIndications`, `contexte.terrain`, `reference` avec les clés de `LIVRES`).
> 3. (consolidation 25/11, audit de fin de phase 3, M-12) **« Bidoigts ? » devient une question à part.** « Arqué, bidoigts ou trous ? » donnait les trois marqueurs ensemble : un exercice arqué à effort maximal recevait `bidoigts` et déclenchait S-18 fort (« Les bidoigts se travaillent à faible charge seulement… ») sans être en bidoigts. Elle est remplacée par deux questions, dans cet ordre : **« Arqué ou trous ? »** → `arque`, `trou` ; **« Bidoigts ? »** → `bidoigts`. « Je ne sais pas » compte toujours comme « oui » pour chacune : sans réponse, `bidoigts` est posé et S-18 avertit (valeur prudente). Pourquoi séparer plutôt qu'enlever `bidoigts` de la question : un exercice lesté en bidoigts doit rester signalé (S-18 fort), et seule la réponse de l'utilisateur peut le dire. Ordre complet des questions : O-08 consolidé (`parcours-et-ecrans.md`). Les exercices déjà créés gardent leurs marqueurs : ce sont des réponses de l'utilisateur, pas des valeurs calculées (R-8), et l'app ne peut pas deviner lesquels étaient en bidoigts. Code : **AUD3-03** (vague 3.12).

#### G-01 · Banque d'exercices : tri commun — consolidation 18/11
- **Modèle** : Sonnet · **Dépend de** : E-03, E-09, E-10, C-01, D-20 (lieux) · **Texte** : [plus bas](#g-01-texte-complet)
- **Fichiers** : créer `src/regles/banque.ts`, `src/regles/banque.test.ts` ; modifier `src/regles/index.ts` (une ligne d'export).

> **Amendements de consolidation** : tâche nouvelle (décision F3).

## Vagues 3.8 à 3.11 (consolidation 18/11 : D-16, D-17, D-18, D-19 y restent, une par vague, avec G-03, D-25 et D-26 à côté)

(consolidation 24/11) E-18 rejoint la vague 3.8, en troisième tâche à côté de D-16 et G-03 : aucun fichier commun. Elle ne touche pas `src/regles/index.ts`, que G-01 (vague 3.7) puis G-03 modifient. Pas en vague 3.7 : celle-ci compte déjà trois tâches (E-16, D-13, G-01). Aucun écran n'écrit de parties avant D-26 (vague 3.11) : le trou ne peut pas toucher de vraies données d'ici là.

#### D-16 · Plan : vue semaine et éditeur de séance — vague 3.8
- **Modèle** : Sonnet · **Dépend de** : D-15, D-12, C-01, E-10 · **Texte** : [taches-design.md, D-16](specs/design/taches-design.md#d-16--plan--vue-semaine-et-éditeur-de-séance)
- **Fichiers** : créer `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/composants/RailBibliotheque.tsx` ; modifier `src/ecrans/bureau/Plan.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. Ajouter une étape = `etapeDepuisProtocole` ou `etapeDepuisExercicePerso` (C-01) : l'étape est recopiée complète (architecture § 3.2).
> 2. En-tête de la fiche : **dureté choisie** (défaut proposé par la règle `estDure`, modifiable ; la règle S-17 a besoin d'une dureté déclarée), **qualité dominante** choisie (défaut : celle de la première étape qui n'est pas un échauffement), **effort prévu** (défaut 7 si dure, 4 si légère, B17). La durée reste calculée.
> 3. Version groupe : **pas d'étapes d'échauffement commun stockées** ; une ligne fixe le rappelle (« Échauffement en commun : 20 à 30 min de grimpe de plus en plus dure »). Puis le mini-bloc (avant ou après) et 1 à 3 objectifs : libellé, cible, compte, couleur conseillée, `blocs`, `essaisMaxParBloc`, « Choisir un objectif type » (catalogue `OBJECTIFS_GROUPE`, E-10) ou « tiré d'un protocole » (`ficheReference`).
> 4. « Ajouter une séance type » (menu du jour) : catalogue E-10 converti par `seanceDepuisType` (C-01), qui remplit `seanceTypeId` et `variante`.
> 5. Bandeau « Ce plan a changé sur ton téléphone. » avec « Voir la nouvelle version » quand `surDonneesChangees` signale un changement d'un document affiché (règle : la dernière modification gagne).
> 6. (consolidation 18/11, F3) Dépend aussi de **G-01** : le menu « Ajouter une séance type » montre d'abord `seancesTypesDisponibles` (avec leur recommandation), puis les autres en pointillé avec leur raison, toujours ajoutables (avertir sans bloquer). L'éditeur reste celui du niveau détaillé ; les deux autres niveaux viennent avec D-26.

#### G-03 · Générateur de plan — vague 3.8 (consolidation 18/11)
- **Modèle** : Sonnet · **Dépend de** : G-01, G-02, C-01, E-09, N-01 · **Texte** : [plus bas](#g-03-texte-complet)
- **Fichiers** : créer `src/regles/generateur.ts`, `generateur.test.ts`, `src/regles/allegement.ts`, `allegement.test.ts` ; modifier `src/regles/index.ts` (une ligne d'export).

> **Amendements de consolidation** : tâche nouvelle (décision F3). En parallèle de D-16 : aucun fichier commun.
> 1. (consolidation 23/11, W-20) Dépend aussi de E-17. Comme un `maxParSemaine`, le plafond `RESISTANCE_VOIE_PAR_SEMAINE[profil.disciplinePrincipale]` se compte sur les séances déjà choisies dans la semaine (séances qui portent `resistance_voie`). Aujourd'hui aucune séance type n'en contient : rien ne change ; le test « aucun avertissement fort » couvre W-20 quand le catalogue en recevra.

#### E-18 · Exercice principal des grandes lignes absent des étapes — vague 3.8 (consolidation 24/11)
- **Modèle** : Sonnet · **Dépend de** : C-01, E-09, E-17 (livrées) · **Texte** : [plus bas](#e-18-texte-complet)
- **Fichiers** : modifier `src/regles/types.ts`, `base.ts`, `base.test.ts`, `passerelles.ts`, `passerelles.test.ts`, `verifSeanceProfil.ts`, `verifSeanceProfil.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `integration.test.ts`. Pas `index.ts`.

> **Amendements de consolidation** : tâche nouvelle (point signalé par les développeurs de C-01 et E-09). En parallèle de D-16 et G-03 : aucun fichier commun. D-26 en dépend.

#### D-17 · Plan : glisser-déposer et alternatives clavier — vague 3.9
- **Modèle** : Sonnet · **Dépend de** : D-16 · **Texte** : [taches-design.md, D-17](specs/design/taches-design.md#d-17--plan--glisser-déposer-et-alternatives-clavier)
- **Fichiers** : `VueSemaine.tsx`, `VuePhase.tsx` (et non `VueBloc.tsx`), `RailBibliotheque.tsx`, `FicheSeance.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. R-2 pour le nom du fichier. Aucune bibliothèque de glisser-déposer n'a été retenue : événements de pointeur, sans nouvelle dépendance.

#### D-25 · Nouveau cycle : accents et « Proposer un plan » — vague 3.9 (consolidation 18/11)
- **Modèle** : Sonnet · **Dépend de** : D-14, G-03 · **Texte** : [plus bas](#d-25-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/NouveauCycle.tsx`, `src/ecrans/bureau/Plan.tsx`. **Ne touche pas `src/index.css`** (vague partagée avec D-17).

> **Amendements de consolidation** : tâche nouvelle (décisions F3, F5).
> 1. (consolidation 23/11, F6) Les accents viennent **avant** le niveau, et la présélection du niveau suit les accents (`niveauPropose`, N-01) : étape 1 du texte complet, mise à jour.

> (livraison D-14, 23/11) Les listes d'accents existent déjà dans `NouveauCycle.tsx` : D-25 y branche `accentsDeDepart` comme présélection au lieu de « Pas encore choisi », sans les recréer.

> (livraison 25/11, validé par le gérant) Plus d'option « Pas encore choisi » : le générateur exige trois accents, donc « Commencer vide » les écrit aussi. Si l'écriture du plan proposé s'interrompt, le cycle est retiré (suppression douce) et la fenêtre propose de réessayer. Le lien « Modifier dans ton profil » passe par la prop `onOuvrirProfil` de `Plan`, branchée par le gérant dans `MiseEnPageBureau.tsx`.

#### D-18 · Avertissements de sécurité en direct — vague 3.10
- **Modèle** : Sonnet · **Dépend de** : D-17, E-09, C-01 · **Texte** : [taches-design.md, D-18](specs/design/taches-design.md#d-18--avertissements-de-sécurité-en-direct)
- **Fichiers** : `VueSemaine.tsx`, `FicheSeance.tsx`, `VuePhase.tsx`, `VueCycle.tsx`, `src/composants/Avertissement.tsx`.

> **Amendements de consolidation** (forme de la sortie : celle du moteur, B.3)
> 1. Calcul : `planVersVerif` + `contexteVerif` (C-01) puis `verifierPlan` (E-09) avec l'origine `'utilisateur'`, recalculé à chaque changement (mémorisé).
> 2. Affichage : `formeAffichage(a)` (C-01) donne `'information'`, `'avertissement'` ou `'arret'` pour le composant `Avertissement` (niveau « information » ajouté par D-03). Placement par `portee` et cible (`seanceId`, `etapeIndex`, `lundi`, `mesocycleOrdre`).
> 3. « Pourquoi ? » affiche le champ `source` du moteur (pas de texte d'explication séparé). **Correction en un clic seulement pour W-01** : « Décaler au lendemain » (date + 1 jour) ; les autres avertissements n'en ont pas. Critère d'acceptation adapté en conséquence.
> 4. « Je garde ce choix » ajoute `cleAvertissement(a)` (C-01) à `Cycle.avertissementsGardes` ; l'avertissement replié reste compté dans les résumés.
> 5. (livraison 25/11, validé par le gérant) Le moteur ne donne pour W-01 que la séance qui arrive trop tôt. L'écran retrouve l'autre séance par le nom cité dans le message (la dernière de ce nom avant la séance visée) : juste en pratique, mais lié au texte du message. **À reprendre** (conception, Opus) : exposer `seanceLieeId` dans l'avertissement W-01 (B.3) et s'en servir dans `avertissementsPlan.ts` ; à vérifier à l'audit de fin de phase 3. Ajouts acceptés : bouton « Revoir » pour défaire « Je garde ce choix » ; « Décaler au lendemain » absent si le lendemain sort du cycle.
> 6. (consolidation 25/11, audit de fin de phase 3, M-2) Point repris : W-01 porte `seanceLieeId` (B.3 et B.6 de `moteur-verification.md`), absent quand la séance d'avant a été faite hors plan ; `ranger` le reprend tel quel et `seanceDAvantPourW01` disparaît. `cleAvertissement` ne change pas. Code : **AUD3-01** (vague 3.12).

#### D-19 · Tableau de bord — vague 3.11
- **Modèle** : Sonnet · **Dépend de** : D-14, D-18, F2-12 · **Texte** : [taches-design.md, D-19](specs/design/taches-design.md#d-19--tableau-de-bord)
- **Fichiers** : créer `src/ecrans/bureau/TableauDeBord.tsx` ; modifier `src/miseEnPage/MiseEnPageBureau.tsx` (au lieu de `App.tsx`).

> **Amendements de consolidation**
> 1. R-6 (B12) : **pas de « Faire la séance ici »** ; la fiche « Prochaine séance » est en lecture, avec « Les séances se lancent depuis ton téléphone ».
> 2. « Derniers tests » : état vide « Les tests de fin de phase arrivent en phase 6. » ; « Demander un brouillon à l'assistant » désactivé (« Arrive en phase 5 »).
> 3. Titre « Semaine 6 sur 12 », mention « Phase 2 · puissance » (R-2) ; cycle terminé par `cycleTermine` (F2-12).
> 4. (consolidation 18/11) La fiche « Prochaine séance » suit le niveau affiché (`niveauAffiche`, N-01 ; `partiesAffichees`, `recommandationAffichee`, C-01) : étapes, parties ou recommandation. Toujours aucun bouton de lancement (R-6).
> 5. (pivot 30/11, H1) Points 1 et 4 caducs : le tableau de bord est fusionné dans l'accueil carrefour U-01 (PIV-07), qui lance la séance du jour à toutes les largeurs ; « Les séances se lancent depuis ton téléphone » disparaît. `TableauDeBord.tsx` est supprimé, ses fonctions pures restent.

> (livraison D-11, 24/11) Au rechargement de la page sur ordinateur, l'app revient au Tableau de bord ; les filtres de la bibliothèque restent dans l'adresse. Garder la rubrique ouverte au rechargement (état de rubrique dans l'adresse) : à faire ici, puisque D-19 modifie `MiseEnPageBureau.tsx`.

> (livraison 25/11, validé par le gérant) Rubrique gardée dans `#rubrique=` (le `?` appartient aux filtres de la bibliothèque, qui le réécrivent). `Plan` reçoit `semaineInitiale` pour s'ouvrir sur une semaine. « Reprendre un cycle précédent » est visible mais désactivé tant qu'aucune reprise n'existe ; les lignes « Avertissements ouverts » ne mènent pas encore au plan.

#### D-26 · Fiche de séance aux trois niveaux — vague 3.11 (consolidation 18/11)
- **Modèle** : Sonnet · **Dépend de** : D-18, N-01, C-01, G-01 · **Texte** : [plus bas](#d-26-texte-complet)
- **Fichiers** : modifier `src/composants/FicheSeance.tsx`, `src/index.css` ; créer `src/composants/EditeurResume.tsx` (simple et grandes lignes).

> **Amendements de consolidation** : tâche nouvelle (décisions F4, F5). En parallèle de D-19 : aucun fichier commun.
> 1. (consolidation 24/11) Dépend aussi de **E-18**. Étape 5 : **S-27** (un exercice des grandes lignes absent des étapes, `niveaux-de-detail.md` § 3.4) s'affiche en tête de la fiche, comme tout avertissement de portée séance, avec deux boutons texte : « Recalculer les grandes lignes » (`Confirmation`, R-4 : titre « Recalculer les grandes lignes ? », texte « Tes grandes lignes écrites seront remplacées par celles calculées depuis les étapes. », action « Recalculer » ; puis `parties` effacé) et « Voir les étapes ». L'écran ne bloque rien et ne vérifie rien lui-même : choisir un principal absent des étapes reste permis, l'avertissement vient du moteur (D-18). Test en plus : séance avec étapes et une partie dont le principal manque dans les étapes → S-27 visible dans la fiche ; « Recalculer » confirmé → S-27 disparaît, étapes et recommandation intactes.

> (livraison 25/11, validé par le gérant) Partie « Séance » créée avec 30 min si le principal est choisi avant la durée ; une séance simple à plusieurs parties montre sa durée totale en lecture seule (renvoi vers « Grandes lignes ») ; une ligne « n étapes enregistrées, cachées à ce niveau » avec « Voir les étapes ». `FicheSeance` reçoit `persos` (branché par le gérant dans `VueSemaine.tsx`).

## Vague 3.12 — corrections de l'audit de fin de phase 3 (consolidation 25/11)

Rapport : `docs/audits/audit-phase-3.md`. Décisions et textes : amendements « (consolidation 25/11, audit phase 3) » des spécifications (point 11 de l'introduction).

**Déjà lancées le 25/11, hors de ce texte** (copies de travail en cours ; leurs fichiers comptent pour l'ordre ci-dessous) :
- Sonnet, **I-1 et M-9** : `src/regles/verifJour.ts` (et son test), `src/regles/banque.ts` (et son test) ;
- Sonnet, **M-1, M-10 (code) et M-12 (premier point)** : `src/ecrans/bureau/TableauDeBord.tsx`, `src/composants/FicheSeance.tsx`, `src/ecrans/bureau/VuePhase.tsx`, `src/ecrans/bureau/VueCycle.tsx`, `src/ecrans/bureau/Plan.tsx`, et sans doute `src/ecrans/bureau/VueSemaine.tsx` (sa zone `aria-live` sert à l'annonce de « Monter » et « Descendre ») ;
- Haiku, **M-4, M-5 et M-11** : `src/regles/verifSemaineContenu.ts`, `src/regles/verifSemaineQuotas.ts` (et leurs tests), `src/assistant/format.ts`, `src/assistant/validerReponse.ts`.

**Ordre** (trois tâches au plus en même temps, règle 1 de l'introduction ; aucune ne partage de fichier avec une autre du même temps) :
1. **AUD3-02** et **AUD3-03** peuvent démarrer tout de suite : aucun fichier commun avec les tâches en cours ni entre elles. **AUD3-01** démarre quand la tâche Haiku M-4, M-5, M-11 est fusionnée (`verifSemaineQuotas.ts`). Les trois peuvent tourner ensemble.
2. **AUD3-04** et **AUD3-05**, ensemble, quand AUD3-01 et la tâche Sonnet M-1, M-10, M-12 sont fusionnées.

Aucune tâche de cette vague ne touche `src/index.css` : les écrans reprennent les classes existantes.

#### AUD3-01 · Moteur : séance liée de W-01, prérequis non renseignés de S-03, S-01 d'un exercice principal — vague 3.12
- **Modèle** : Sonnet · **Dépend de** : la tâche Haiku en cours M-4, M-5, M-11 (`verifSemaineQuotas.ts`) · **Texte** : [plus bas](#aud3-01-texte-complet)
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/index.ts` (une ligne de réexport de type), `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `passerelles.ts`, `passerelles.test.ts`, `verifSeanceProfil.ts`, `verifSeanceProfil.test.ts`, `integration.test.ts`, `src/ecrans/bureau/avertissementsPlan.ts`, `src/ecrans/bureau/avertissementsPlan.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (audit M-2, M-3 partie moteur, M-12 troisième point). En parallèle d'AUD3-02 et AUD3-03 : aucun fichier commun. AUD3-04 et AUD3-05 en dépendent.

#### AUD3-02 · Messages sans identifiant technique : S-21, P-11 et P-01 — vague 3.12
- **Modèle** : Haiku · **Dépend de** : — · **Texte** : [plus bas](#aud3-02-texte-complet)
- **Fichiers** : modifier `src/regles/reglesParDefaut.ts`, `reglesParDefaut.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `verifPlan.ts`, `verifPlan.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (audit M-6, M-7). En parallèle d'AUD3-01 et AUD3-03 : aucun fichier commun.

#### AUD3-03 · Exercice personnel : « Bidoigts ? » séparé — vague 3.12
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud3-03-texte-complet)
- **Fichiers** : modifier `src/donnees/exercicePerso.ts`, `src/donnees/exercicePerso.test.ts`, `src/ecrans/bureau/ExercicePerso.tsx`.

> **Amendements de consolidation** : tâche nouvelle (audit M-12 deuxième point ; D-13, amendement 3). En parallèle d'AUD3-01 et AUD3-02 : aucun fichier commun.

#### AUD3-04 · Profil non renseigné et S-03 regroupés — vague 3.12
- **Modèle** : Sonnet · **Dépend de** : AUD3-01 ; la tâche Sonnet en cours M-1, M-10, M-12 (`TableauDeBord.tsx`, `VueCycle.tsx`, `Plan.tsx`, `VueSemaine.tsx`) · **Texte** : [plus bas](#aud3-04-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/avertissementsPlan.ts`, `src/ecrans/bureau/avertissementsPlan.test.ts`, `src/ecrans/bureau/VueSemaine.tsx`, `src/ecrans/bureau/VueCycle.tsx`, `src/ecrans/bureau/TableauDeBord.tsx`, `src/ecrans/bureau/Plan.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`.

> **Amendements de consolidation** : tâche nouvelle (audit M-3, règle d'affichage). En parallèle d'AUD3-05 : aucun fichier commun.

#### AUD3-05 · Fiche de séance : « Réglage estimé » et messages du moteur tels quels — vague 3.12
- **Modèle** : Haiku · **Dépend de** : AUD3-01 (message de S-01) ; la tâche Sonnet en cours M-1, M-10, M-12 (`FicheSeance.tsx`) · **Texte** : [plus bas](#aud3-05-texte-complet)
- **Fichiers** : modifier `src/composants/FicheSeance.tsx`, `src/composants/EditeurResume.outils.ts`, `src/composants/EditeurResume.outils.test.ts`, `src/ecrans/bureau/FicheDetail.tsx`.

> **Amendements de consolidation** : tâche nouvelle (audit M-8, M-12 troisième point côté écran). En parallèle d'AUD3-04 : aucun fichier commun.

## Fin de phase 3

**Sur un vrai téléphone** : rien de nouveau ne doit apparaître ; vérifier qu'aucune régression n'est venue des tâches partagées (séance solo, groupe, débrief, profil), et qu'un cycle **brouillon** construit sur l'ordinateur reste invisible sur le téléphone. **Sur ordinateur** : construire à la main un cycle de 12 semaines complet (3 phases, objectifs, versions solo et groupe), provoquer un avertissement des 48 h et le corriger en un clic, valider le cycle. (consolidation 18/11) Puis créer un second cycle avec « Proposer un plan » au niveau **grandes lignes**, passer une séance en simple puis en détaillé (rien ne se perd), écrire une séance simple à la main sans exercice et voir S-26. (consolidation 23/11) Dans la fenêtre « Nouveau cycle », vérifier que le niveau proposé passe de Détaillé à Grandes lignes quand les trois accents sont endurance, résistance ou technique, avec sa ligne « pourquoi » (F6) ; placer la séance dure sans exercice le lendemain d'une séance maximale : S-26 seul, pas d'avertissement des 48 h (F7).

**Audit Fable** : (1) entraînement — les 65 vérifications du moteur contre `moteur-verification.md` (code, niveau, message, source), les 12 cas de B.11, les 26 séances types sans avertissement (E-16) ; (2) « avertir sans bloquer » — aucun bouton désactivé par un avertissement, signaux d'arrêt visibles ; (3) passerelles C-01 — un `null` du profil compte comme non rempli, conversion `allegee` ↔ `decharge`, marqueurs jamais stockés ; (4) exercices personnels — « je ne sais pas » produit les marqueurs prudents, aucun contenu de livre recopié ; (5) accessibilité du glisser-déposer (tout au clavier) ; (6) (consolidation 18/11) niveaux et banque — changer de niveau n'efface rien, aucun avertissement de semaine ou de plan ne disparaît en simple ou en grandes lignes, le générateur ne place aucune fiche à vérifier, de test, contre-indiquée ou hors lieux, aucun `maxParSemaine` dépassé ; (7) (consolidation 23/11) le niveau d'un cycle est toujours celui affiché dans O-13, présélectionné par `niveauPropose` (F6) ; une séance dure sans exercice connu n'a aucun marqueur et S-26 ne parle pas d'effort maximal (F7) ; (8) (consolidation 24/11) un exercice des grandes lignes absent des étapes donne ses prérequis, ses douleurs et la règle des 48 h, et S-27, à tous les niveaux affichés (cas 19 de B.11).

(consolidation 25/11) **Audit fait** : `docs/audits/audit-phase-3.md` (prêt pour l'essai réel d'Arthur, avec réserves). Corrections : vague 3.12 et tâches confiées directement le 25/11. Le gérant vérifie chaque livraison contre les amendements « (consolidation 25/11, audit phase 3) ». I-1 doit être fusionnée avant C-03 (phase 4).

---

# Phase 4 — Téléphone sur le plan

## Vague 4.1

> (livraison E-18, 24/11) Si l'exercice principal d'une partie a une fiche inconnue, S-01 est émis en portée séance avec le message des étapes (« supprime l'étape ») : dans la fiche, afficher plutôt « remplace l'exercice principal de cette partie », sans changer le code de l'avertissement.

> (consolidation 25/11, audit de fin de phase 3, M-12) Remplacé : le moteur écrit lui-même ce message (B.5, S-01 « exercice principal d'une partie », aussi pour une étape résumée d'une séance sans étapes) : AUD3-01. L'écran l'affiche tel quel : AUD3-05. D-22 et D-27 n'ont rien à réécrire.

#### D-22 · Aujourd'hui et Programme branchés sur le plan
- **Modèle** : Sonnet · **Dépend de** : D-06, D-07, D-14, F2-12, F2-14, C-01, E-09 · **Texte** : [taches-design.md, D-22](specs/design/taches-design.md#d-22--aujourdhui-et-programme-branchés-sur-le-plan)
- **Fichiers** : `src/ecrans/Aujourdhui.tsx`, créer `src/ecrans/Programme.tsx`, `src/miseEnPage/MiseEnPageTelephone.tsx` (onglets, au lieu de `App.tsx`), `src/App.tsx` (vues de séance), `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx`, `src/ecrans/Debrief.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. Données : `cycleEnCours`, `lireSeancesEntre`, `statutSeance` (F2-12, cinq statuts). Séance lancée depuis le plan : le brouillon de séance réalisée porte `seancePlanifieeId`, `qualite`, `salleId` et `marqueurs` = `marqueursVersionPlanifiee` (C-01) de la version exécutée. Séance libre : `mode: 'libre'`.
> 2. R-2 : « Phase 1 · doigts · semaine 2 sur 4 », « SEMAINE ALLÉGÉE ».
> 3. Séance manquée (règle A3-6, pas de rattrapage) : « Séance de lundi pas faite. Elle n'est pas rattrapée : on continue le plan. » Séance sautée : « Séance sautée. » Aucun choix « La faire aujourd'hui » (aucune règle ne le fonde).
> 4. Rubalise ambre si un avertissement de la semaine (`verifierSemaine` par C-01) cite la séance du jour. La ligne « Forme du jour » et les contrôles du jour viennent avec C-03 ; les boutons déplacer et sauter avec C-05.
> 5. Débrief : « Séance prévue : … · faite » et état d'envoi d'après `aEnvoyer` (« Enregistrée sur ce téléphone · envoyée » ou « · envoi au retour du réseau »).
> 6. (consolidation 18/11, F5) Aujourd'hui et l'aperçu de Programme montrent la séance à son **niveau affiché** (`niveauAffiche`, N-01 ; `partiesAffichees`, `recommandationAffichee`, C-01) : étapes, parties ou recommandation, avec les sous-titres de T-06 consolidé. Le choix de l'écran de séance se fait dans `App.tsx` : détaillé → `SeanceSolo` ; simple et grandes lignes → `SeanceEnBref`, qui arrive avec D-27 (jusque-là, ces séances s'ouvrent en `SeanceSolo` si elles ont des étapes ; sinon le bouton solo est masqué). Le téléphone ne change jamais le niveau.
> 7. (consolidation 25/11, audit de fin de phase 3, M-10) **Seulement le cycle validé en cours.** Aujourd'hui et Programme ne lisent que les phases et les séances du cycle rendu par `cycleEnCours(cycles, aujourdhui)` (F2-12 : `etat === 'valide'`, ni supprimé ni abandonné, qui couvre la date du jour) : jamais un cycle brouillon, jamais une séance orpheline. Orpheline = séance dont le cycle n'est pas ce cycle en cours, ou dont la phase n'est pas une phase non supprimée de ce cycle (par exemple les phases et séances restées après un « Proposer un plan » interrompu, avant la correction de M-10 ; ou des séances d'un cycle supprimé). Pourquoi : `lireSeancesEntre` (F2-12) ne regarde ni le cycle ni son état ; s'en servir ferait apparaître dans Aujourd'hui un brouillon jamais validé ou les restes d'un plan avorté, alors que l'architecture veut un brouillon invisible sur le téléphone.
>    - Ajouter à `src/donnees/plan.ts` : `lirePlanEnCours(aujourdhui: DateISO): Promise<{ cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] } | null>` = `cycleEnCours(await lireCycles(), aujourdhui)` ; `null` s'il n'y en a pas ; sinon `lirePlanDuCycle(cycle.id)`, puis seulement les séances dont `phaseId` est l'identifiant d'une des phases lues. Commentaire : « Aujourd'hui et Programme ne lisent que le cycle validé en cours (amendement 7 de D-22). »
>    - Aujourd'hui et Programme passent **uniquement** par `lirePlanEnCours`. `lireSeancesEntre` n'y sert pas : ajouter au-dessus d'elle le commentaire « Ne regarde ni le cycle ni son état : ne pas s'en servir pour afficher le plan (Aujourd'hui, Programme). » Les statuts (`statutSeance`), la rubalise de l'amendement 4 (`verifierSemaine` par C-01) et le choix de l'écran de séance se calculent sur ce même plan.
>    - Tests dans `src/donnees/plan.test.ts` : un cycle brouillon qui couvre aujourd'hui, avec une séance aujourd'hui → `null` ; un cycle validé et, le même jour, une séance d'un autre cycle resté brouillon → seule la séance du cycle validé ; une séance du cycle validé dont la phase est supprimée → absente ; le cycle validé supprimé par `supprimerCycle` → `null` ; aucun cycle → `null`.
>    - Fichiers en plus : `src/donnees/plan.ts`, `src/donnees/plan.test.ts` (C-05 y ajoute ses fonctions à la vague suivante : pas de conflit).

## Vague 4.2

> (consolidation 26/11, cadrage phase 4) **Ordre et fichiers.** C-03, C-05 et D-27 tournent en parallèle, sur `main` après la fusion de D-22 (commit `e45d167`). Les listes de fichiers ci-dessous (amendements « Fichiers ») ont été vérifiées contre le code livré par D-22 : aucun fichier commun. Chaque fichier partagé de la vague n'a qu'un propriétaire : `src/ecrans/Aujourdhui.tsx` et `src/regles/index.ts` → C-03 ; `src/donnees/plan.ts`, `src/ecrans/Programme.tsx`, `Programme.outils.ts` → C-05 ; `src/App.tsx`, `src/index.css`, `src/ecrans/Aujourdhui.outils.ts`, `src/ecrans/lancement.ts`, `SeanceSolo.tsx`, `SeanceGroupe.tsx` → D-27. Personne ne touche `MiseEnPageTelephone.tsx` ni `donneesTelephone.ts`.
>
> **Code livré par D-22, à lire avant chacune des trois** : `src/ecrans/donneesTelephone.ts` (`useDonneesTelephone(aujourdhui)` : plan en cours par `lirePlanEnCours`, séances réalisées, exercices personnels, douleurs, formes, objectifs des phases, réglages ; tout est relu après chaque écriture ; `useCompteLie()`) ; `src/ecrans/Aujourdhui.outils.ts` (`DonneesVerifJour`, `AvertissementDuJour`, `avertissementsDeLaSeance`, `vueDuJour`, `peutLancerSolo`, `formaterDuree`, `sousTitreSolo`) ; `src/ecrans/lancement.ts` (`DemandeLancement`, `Lancement`, `LienPlan`, `lancementDepuisPlan`, `brouillonSolo`, `brouillonGroupe`) ; `src/ecrans/ElementsTelephone.tsx` ; `src/ecrans/Programme.tsx`, `Programme.outils.ts` ; dans `src/donnees/plan.ts`, `lirePlanEnCours` et `lireSeancePlanifiee`. `src/ecrans/EnConstruction.tsx` n'est plus utilisé (ne pas s'en servir). Une séance libre en groupe garde `mode: 'groupe'` sans `seancePlanifieeId` (écart de D-22 accepté, architecture § 3.2) : `realiseeVersVerif` la lit comme une séance hors plan, rien à faire.

#### C-03 · Forme du jour et contrôles du jour
- **Modèle** : Sonnet · **Dépend de** : D-22, E-08, E-09, C-01 · **Texte** : [texte complet plus bas](#c-03-texte-complet)
- **Fichiers** : créer `src/donnees/formes.ts`, `formes.test.ts`, `src/ecrans/FormeDuJour.tsx` ; modifier `src/ecrans/Aujourdhui.tsx`, `src/miseEnPage/MiseEnPageTelephone.tsx`.

> **Amendements de consolidation** : tâche nouvelle (décision B10).
> 1. (consolidation 25/11, audit de fin de phase 3) Dépend aussi de la correction **I-1** de l'audit (J-02 et J-04 muettes pour une séance dont seule la version groupe est maximale, `src/regles/verifJour.ts`), confiée le 25/11 : elle doit être fusionnée avant de brancher les contrôles du jour. La séance du jour vient de `lirePlanEnCours` (D-22, amendement 7).
> 2. (consolidation 26/11, cadrage phase 4) **Décalages relevés dans le code.**
>    - I-1 est fusionnée (commit `fe51c75` ; `src/regles/verifJour.ts:27-30`, test « audit I-1 » dans `verifJour.test.ts:197`) : la dépendance de l'amendement 1 est levée.
>    - `verifierJour` (`src/regles/index.ts:103`) prend des **vues du moteur**, pas des documents : `verifierJour(seanceVersVerif(s, ctx.fiches, undefined, cycle), ctx, realisees)` où `realisees` = les séances réalisées non supprimées passées par `realiseeVersVerif` (`passerelles.ts:341`). Elle suffit pour toutes : J-04 et J-07 ne lisent que `realisee` (marqueurs de l'instantané, `finLe`, `peau`) et `date` (`verifJour.ts:74-91` et `:130-133`).
>    - `verifierJour` ne garde que S-04 et S-05 (`index.ts:104`). **S-06** (effort à risque pendant une douleur en réduction, signal d'arrêt) n'apparaissait donc jamais sur le téléphone : il entre dans `verifierJour` (B.4, consolidé 26/11).
>    - Un jour **sans séance à faire** (repos, séance faite ou sautée, pas de plan), `verifierJour` n'était jamais appelée : **J-05** (« consulte ») restait caché. Nouveau point d'entrée `verifierJourSansSeance` (B.4, consolidé 26/11).
>    - `itemsRouges` (`src/regles/base.ts:184`) n'est pas exporté par `index.ts` (les écrans n'importent que ce fichier).
>    - D-22 passe déjà à Aujourd'hui `profil` et `onMisesEnGarde` (`MiseEnPageTelephone.tsx`), et lit déjà les tables `formes` et `douleurs` (`donneesTelephone.ts:24-31`) : `MiseEnPageTelephone.tsx` n'est plus à modifier, et `lireForme` ne sert pas à Aujourd'hui.
>    - La rubalise de D-22 (`avertissementsDeLaSeance`, `Aujourdhui.outils.ts:152`) écarte les informations ; les contrôles du jour, eux, doivent les montrer (J-01, J-02, J-03, J-06, J-07 sont des informations).
>    - Le commentaire « Forme du jour : revient en phase 4… » est à `Aujourdhui.tsx:273`, dans l'état « séance » seulement ; les états « faite », « repos » et « pas de plan » n'ont pas de place prévue.
> 3. **Fichiers** (remplace la ligne ci-dessus) : créer `src/donnees/formes.ts`, `src/donnees/formes.test.ts`, `src/ecrans/FormeDuJour.tsx`, `src/ecrans/controlesDuJour.ts`, `src/ecrans/controlesDuJour.test.ts` ; modifier `src/ecrans/Aujourdhui.tsx`, `src/regles/index.ts`, `src/regles/integration.test.ts`. **Pas** `Aujourdhui.outils.ts`, `App.tsx`, `index.css` (D-27), ni `MiseEnPageTelephone.tsx`. Classes existantes : `.question`, `.choix.cinq`, `.ligne`, `.champ`, `.texte-3`.
> 4. **Données**, `src/donnees/formes.ts` : `lireForme(date: DateISO): Promise<FormeDuJour | undefined>` (`lireUn`) ; `enregistrerForme(f: Omit<FormeDuJour, 'id' | 'versionFormat' | 'creeLe' | 'modifieLe'>): Promise<void>` = `ecrire('formes', { ...f, id: f.date })` (identifiant = date : une seule forme par jour, même saisie sur deux appareils ; `ecrire` garde le `creeLe` du premier enregistrement) ; `lireFormesEntre(debut: DateISO, fin: DateISO): Promise<FormeDuJour[]>` (index `date`, bornes incluses, sans les supprimées) ; `resumeForme(nbRouges: number): string` : 0 → « Aucun voyant au rouge », 1 → « 1 voyant au rouge », n → « {n} voyants au rouge ». Aucune lecture de `src/regles/` dans ce fichier.
> 5. **Moteur**, `src/regles/index.ts` (et rien d'autre dans `src/regles/` hors du test) :
>    - réexport `export { itemsRouges } from './base.ts'` ;
>    - `verifierJour` garde `S-04`, `S-05` **et `S-06`** de `verifierSeanceProfil` ; commentaire : « J-01 à J-07, plus S-04, S-05 et S-06 sur la séance du jour (B.4, consolidation 26/11). » ;
>    - `export function verifierJourSansSeance(ctx: ContexteVerif): Avertissement[]` = `verifierJour` sur une séance neutre `{ id: 'jour-' + ctx.aujourdhui, nom: 'Jour sans séance', date: ctx.aujourdhui, qualite: 'technique', solo: { durete: 'legere', etapes: [] } }` et `realisees: []` ; commentaire : « Un jour sans séance à faire : seules J-05 et J-06 peuvent sortir. Un signal d'arrêt reste visible même un jour de repos (B.4). »
> 6. **Contrôles**, `src/ecrans/controlesDuJour.ts` (pur) : `controlesDuJour(e: EntreesContexteVerif, realisees: SeanceRealisee[], duJour?: { seance: SeancePlanifiee; cycle: Cycle }): { avertissement: Avertissement; forme: 'information' | 'avertissement' | 'arret' }[]`. `ctx = contexteVerif(e)` ; avec `duJour` → `verifierJour` comme au point 2 ; sans → `verifierJourSansSeance(ctx)` ; `forme = formeAffichage(a)` ; ordre : arrêts, puis avertissements, puis informations, l'ordre du moteur gardé dans chaque groupe (le moteur trie par code à niveau égal : J-04 passerait avant S-04). `duJour` n'est donné que quand `vueDuJour` rend `type: 'seance'` (une séance faite ou sautée n'est plus « à faire » : J-04 parlerait de la séance qu'on vient de finir).
> 7. **Écran Aujourd'hui** (`Aujourdhui.tsx`) :
>    - Une seule pile au-dessus de la fiche, sous le signal de douleur de D-22 : les contrôles du jour et la rubalise de D-22 ensemble, dans l'ordre arrêts, avertissements (un W gardé reste replié, comme aujourd'hui), informations. Jamais limitée en nombre ; un arrêt n'est jamais replié. Titre et suite par `scinderMessage`, message du moteur tel quel. Un arrêt porte la correction « Voir les mises en garde » (`onMisesEnGarde`, comme le signal de douleur) ; « Pourquoi ? » = `Source : {source}` pour un arrêt ou un avertissement, rien pour une information. Aucun « Je garde ce choix » : un contrôle du jour ne se garde pas. Aucun bouton désactivé.
>    - Les jours sans séance à faire (états « faite », « repos » et « pas de plan »), les contrôles de `verifierJourSansSeance` s'affichent sous le signal de douleur, même forme.
>    - Ligne « Forme du jour » (`button.ligne`) dans **tous** les états (J-02 a besoin de trois matins de suite, jours de repos compris) : juste avant la section « Cette semaine » (à la place du commentaire de `:273` dans l'état « séance »), et à la fin dans l'état « pas de plan ». À gauche « Forme du jour » ; à droite « À renseigner » ou `resumeForme(itemsRouges(forme))` pour la forme dont la date est aujourd'hui.
>    - Toucher la ligne ouvre `FormeDuJour` à la place du contenu de l'onglet (état local d'Aujourd'hui ; la barre d'onglets reste) ; « Plus tard » ou « Enregistrer » y revient. Après l'enregistrement, `useDonneesTelephone` relit tout (`surEcriture`) : J-01 apparaît sans autre code.
>    - Le signal de douleur de D-22 (`:114-124`) ne change pas ici (texte repris dans T-06, consolidé 26/11 ; C-04 l'étend aux douleurs déclarées).
> 8. **Écran** `src/ecrans/FormeDuJour.tsx` : props `{ date: DateISO; initiale?: FormeDuJour; onFini: () => void }`. Titre `h1` « Forme du jour » (le focus y va à l'ouverture, comme `MisesEnGarde`), mention « 30 secondes ». Cinq `fieldset.question` en `.choix.cinq` (1 à 5, sélection en encre), dans cet ordre, chacun avec son aide en `.texte-3` : « Sommeil cette nuit » (« 1 = très mauvais · 5 = très bon ») ; « Fatigue » (« 1 = épuisé · 5 = reposé ») ; « Courbatures » (« 1 = fortes · 5 = aucune ») ; « Douleur » (« 1 = forte · 5 = aucune ») ; « Peau des doigts » (« 1 = abîmée · 5 = en bon état »). Puis « Heures de sommeil (facultatif) » : `input.champ`, `inputMode="decimal"`, de 0 à 14 (virgule acceptée) ; hors bornes : « Entre 0 et 14 h. » sous le champ, focus dessus, rien n'est enregistré ; vide → pas de `heuresSommeil`. Action principale « Enregistrer » (`enregistrerForme`), désactivée tant qu'une des cinq notes manque, avec « Réponds aux cinq questions pour enregistrer. » dessous (même règle que Trois questions) ; bouton discret « Plus tard ». Pré-remplie avec la forme du jour si elle existe (la modifier la remplace). Échec d'écriture : « La forme du jour n'a pas été enregistrée. Réessaie. » dans l'écran, réponses gardées.
> 9. **Tests**
>    - `formes.test.ts` (`fake-indexeddb`) : enregistrer puis `lireForme` → mêmes valeurs, `id` = date, `aEnvoyer` 1 ; deux enregistrements le même jour → un seul document, le second gagne, `creeLe` du premier gardé ; `lireFormesEntre` bornes incluses, sans les supprimées ; `resumeForme` 0, 1 et 2.
>    - `controlesDuJour.test.ts` : forme du jour sommeil 2, fatigue 2, le reste 4, séance du jour `EXEMPLE_SEANCE_PLANIFIEE` (dure) → J-01, forme `information`, message « Deux voyants sont au rouge ce matin. Fais plutôt la version légère, ou une séance technique. » ; même forme, séance légère → pas de J-01 ; forme avec douleur 1, séance dure → J-03 ; sans séance du jour, douleur `reduction` au coude déclarée il y a 14 jours → J-05, forme `arret`, « Ta douleur (coude) dure depuis 14 jours. Consulte un médecin ou un kiné qui connaît l'escalade. » ; 13 jours → rien ; ordre : séance du jour avec une étape `puissance-bloc-limite` (marqueur `maximale`), profil `douleursEnCours: ['coude']`, forme à deux rouges, une séance réalisée de marqueurs `['maximale']` finie il y a 12 h → S-04 (`arret`), puis J-04 (`avertissement`), puis J-01 (`information`).
>    - `integration.test.ts` : séance du jour avec `puissance-bloc-limite`, douleur `reduction` au dos déclarée 3 jours avant (zone que la fiche ne contre-indique pas) → `verifierJour` rend S-06 fort, `formeAffichage` `'arret'`, sans S-04 ; même douleur au coude → S-04 et S-06 ; `verifierJourSansSeance` avec une douleur `reduction` de 14 jours → J-05 seul ; avec une forme du jour à deux rouges → rien (J-01 demande une séance dure).
> 10. **Critères** en plus : J-01 visible sur Aujourd'hui le matin où la forme a deux voyants au rouge et la séance est dure ; un jour de repos avec une douleur en réduction de 14 jours → J-05 en signal d'arrêt ; un contrôle du jour ne désactive rien ; une seule action en résine par écran (Forme du jour : « Enregistrer ») ; boutons de 48 px, focus visible ; hors ligne, tout marche.

#### C-05 · Petits ajustements du plan sur téléphone
- **Modèle** : Sonnet · **Dépend de** : D-22 · **Texte** : [texte complet plus bas](#c-05-texte-complet)
- **Fichiers** : `src/donnees/plan.ts`, `src/donnees/plan.test.ts`, `src/ecrans/Programme.tsx`.

> **Amendements de consolidation** : tâche nouvelle (décision B11).
> 1. (consolidation 26/11, cadrage phase 4) **Décalages relevés dans le code.**
>    - `deplacerSeance(id, nouvelleDate)` ne peut pas appliquer « pas avant aujourd'hui » sans la date du jour (pas d'horloge cachée, comme le moteur) ; et `plan.ts` n'a pas `lundiDe` (il est dans `src/donnees/debrief.ts:11`, sans dépendance circulaire).
>    - Une séance **manquée** de la semaine en cours aurait encore des jours libres devant elle : sans garde, « Déplacer » la ferait rattraper (contraire à A3-6, et au texte de D-22 « Elle n'est pas rattrapée »).
>    - W-01 se pose sur la séance d'**après** et cite celle d'avant par `seanceLieeId` (AUD3-01) : après un déplacement, l'avertissement qui concerne la séance déplacée peut être porté par sa voisine.
>    - `Programme.tsx` existe (D-22) : l'aperçu est le bloc `if (ouverte)` (`Programme.tsx:77-116`) ; `LancerCetteSeance` pour les statuts `aujourdhui` et `a_venir`, `PHRASES_STATUT` pour `sautee` et `manquee`.
>    - `avertissementsDeLaSeance` (`Aujourdhui.outils.ts:152`) ne regarde que la semaine du jour et `seanceId` ; D-27 modifie ce fichier dans la même vague : ne pas le toucher, écrire la variante dans `Programme.outils.ts`.
>    - Sur l'ordinateur, le tableau de bord affiche déjà « Sautée » (`TableauDeBord.outils.ts:99`) ; la vue Semaine ne marque pas une séance sautée (hors de cette tâche : signalé au gérant). (consolidation 30/11, audit de fin de phase 4, M-1) Repris : O-05 consolidé, tâche **AUD4-04** (vague 4.4).
> 2. **Fichiers** (remplace la ligne ci-dessus) : modifier `src/donnees/plan.ts`, `src/donnees/plan.test.ts`, `src/ecrans/Programme.tsx`, `src/ecrans/Programme.outils.ts`, `src/ecrans/Programme.outils.test.ts`. **Pas** `index.css`, `Aujourdhui.outils.ts`, `App.tsx`.
> 3. **Données**, `src/donnees/plan.ts`, section « Écriture ». Commentaire au-dessus : « Petits ajustements du téléphone (B11, architecture § 2.5) : le document entier est réécrit ; si l'ordinateur modifie la même séance sans réseau, la modification la plus récente gagne. »
>    - `joursPossibles(s: SeancePlanifiee, aujourdhui: DateISO): DateISO[]` (pure) : `[]` si `s.date < aujourdhui` (manquée : pas de rattrapage, A3-6) ou si `s.sauteeLe` ; sinon, dans l'ordre, les jours du lundi au dimanche de la semaine de `s.date` (`lundiDe`) qui sont `>= aujourdhui`, sauf `s.date`. Un jour qui a déjà une séance reste possible : les avertissements le diront.
>    - `deplacerSeance(id: string, nouvelleDate: DateISO, aujourdhui: DateISO): Promise<void>` : relit la séance par `lireSeancePlanifiee` ; absente → `Error('Séance introuvable.')` ; `nouvelleDate` hors de `joursPossibles(s, aujourdhui)` → `Error('Ce jour n’est pas possible : même semaine, pas avant aujourd’hui.')` et rien n'est écrit ; sinon `ecrire('seancesPlanifiees', { ...s, date: nouvelleDate })`. `semaine` et `phaseId` ne changent pas (même semaine).
>    - `sauterSeance(id: string): Promise<void>` : `sauteeLe` = l'instant présent (ISO). Absente → même erreur.
>    - `annulerSaut(id: string): Promise<void>` : réécrit la séance **sans** le champ `sauteeLe` (`const { sauteeLe: _s, ...reste } = s`).
> 4. **Écran**, aperçu de `Programme.tsx` :
>    - Statut `aujourdhui` ou `a_venir` (la séance du jour se déplace et se saute aussi : c'est le cas le plus courant) : sous `LancerCetteSeance`, deux boutons seconds côte à côte (`.deux-boutons.egaux`) : « Déplacer » (absent si `joursPossibles` est vide) et « Sauter cette séance ».
>    - « Déplacer » ouvre en place la liste des jours possibles, un bouton de 48 px par jour, « mercredi 26 » (`nomDuJour` de `bureau/avertissementsPlan.ts` et numéro du jour, comme la semaine), et un bouton discret « Annuler ». Toucher un jour déplace tout de suite (c'est réversible : on peut redéplacer).
>    - « Sauter cette séance » passe par `Confirmation` (R-4) : titre « Sauter cette séance ? », texte « Elle ne sera pas rattrapée : on continue le plan. Tu pourras annuler jusqu’à la fin de son jour. », action « Sauter la séance », rester « Garder la séance ». Pas `danger` : rien n'est effacé.
>    - Statut `sautee` et date `>= aujourdhui` : sous « Séance sautée. », bouton second « Annuler » (`aria-label` « Annuler le saut de cette séance »). Statut `manquee` : rien de plus que la phrase de D-22.
>    - Après une écriture réussie, en `role="status"` : « Séance déplacée à {jour} {n}. », « Séance sautée. » ou « Saut annulé. » ; puis, seulement si `useCompteLie()`, « Ce changement sera aussi visible sur ton ordinateur. » (sans compte, ce serait faux). L'aperçu reste ouvert (la séance reste dans la semaine affichée) ; les données se relisent seules (`useDonneesTelephone`, `surEcriture`). Échec : `Avertissement` « Le changement n’a pas été enregistré. Réessaie. », rien d'autre ne change.
> 5. **Avertissements dans l'aperçu**, `Programme.outils.ts` : `avertissementsAutourDe(d: DonneesVerifJour, seance: SeancePlanifiee): AvertissementDuJour[]` (types importés de `Aujourdhui.outils.ts`, sans modifier ce fichier) : même construction et même règle que `avertissementsDeLaSeance` (contexte, `planVersVerif`, informations écartées, avertissement gardé replié, arrêt jamais replié), mais sur `verifierSemaine(lundiDe(seance.date), …)` et pour `a.seanceId === seance.id || a.seanceLieeId === seance.id`. Affichés au-dessus des boutons de l'aperçu d'une séance `aujourdhui` ou `a_venir`, toujours (avant un déplacement aussi : on voit pourquoi avant de choisir), titre et suite par `scinderMessage`, comme sur Aujourd'hui. Rien n'est bloqué.
> 6. **Tests**
>    - `plan.test.ts` : `joursPossibles` sur la séance du mardi 17/11 (`EXEMPLE_SEANCE_PLANIFIEE`) : aujourd'hui lundi 16 → 16, 18, 19, 20, 21, 22 ; samedi 21 → 21, 22 ; mercredi 18 (séance manquée) → `[]` ; séance sautée → `[]`. `deplacerSeance` vers le jeudi 19 (aujourd'hui 16) → `date` changée, `semaine`, `phaseId` et étapes identiques, `modifieLe` plus récent, `aEnvoyer` 1 ; vers le dimanche 15 ou le lundi 23 → erreur, base inchangée ; identifiant inconnu → erreur. `sauterSeance` puis `statutSeance` → `sautee` ; `annulerSaut` → champ `sauteeLe` absent du document, statut `a_venir`.
>    - `plan.test.ts`, **conflit** (règle « dernière modification gagne », architecture § 2.5), avec `serveurMemoire` et `synchroniser` comme dans `synchro.test.ts` : séance déplacée sur le téléphone, puis une version de l'ordinateur **plus récente** (autre date) posée sur le serveur → après synchronisation, la version de l'ordinateur, entière ; une version de l'ordinateur **plus ancienne** → le déplacement reste, et il est sur le serveur.
>    - `Programme.outils.test.ts` : ST-DOI-02 mardi et ST-TRA-02 jeudi d'une même semaine (`seanceDepuisType`, toutes deux maximales) ; la séance du jeudi déplacée au mercredi (date changée en mémoire) → `avertissementsAutourDe` de la séance du mardi contient le W-01 porté par celle du mercredi (`seanceLieeId` = mardi), et celui de la séance du mercredi aussi ; avant le déplacement, ni l'un ni l'autre.
> 7. **Critères** en plus : aucun jour passé ni d'une autre semaine n'est proposé ; une séance manquée ne propose ni « Déplacer » ni « Sauter » ; la séance déplacée apparaît au bon jour dans Aujourd'hui (« Cette semaine ») et, après synchronisation, sur l'ordinateur ; une séance sautée y est « Sautée » au tableau de bord ; « Déplacer » et « Sauter » marchent à tous les niveaux de détail ; boutons de 48 px, une seule action en résine par écran (celle de `LancerCetteSeance`).

#### D-27 · Séance en bref sur téléphone (simple et grandes lignes) — consolidation 18/11
- **Modèle** : Sonnet · **Dépend de** : D-22, D-05, D-08, N-01, C-01 · **Texte** : [plus bas](#d-27-texte-complet)
- **Fichiers** : créer `src/moteur/seanceEnBref.ts`, `src/moteur/seanceEnBref.test.ts`, `src/ecrans/SeanceEnBref.tsx` ; modifier `src/App.tsx`, `src/index.css`.

> **Amendements de consolidation** : tâche nouvelle (décisions F4, F5). En parallèle de C-03 et C-05 : aucun fichier commun.
> 1. (consolidation 26/11, cadrage phase 4) **Décalages relevés dans le code.**
>    - Le masquage du bouton solo d'une séance sans étapes (amendement 6 de D-22) est **une seule fonction**, `peutLancerSolo` (`src/ecrans/Aujourdhui.outils.ts:126`), employée par Aujourd'hui (`Aujourdhui.tsx:226`) et Programme (`Programme.tsx:175`) ; et `lancementDepuisPlan` (`src/ecrans/lancement.ts:63-74`) rend `undefined` en solo sans étapes. D-27 change ces deux fichiers, pas `Aujourdhui.tsx` ni `Programme.tsx` (C-03 et C-05) : les sous-titres par niveau existent déjà (`sousTitreSolo`).
>    - `App.tsx` (`lancer`, D-22) ne connaît pas le cycle d'une séance : il faut le relire pour calculer le niveau affiché, sans toucher à `DemandeLancement` (que construisent Aujourd'hui et Programme).
>    - `src/moteur/horloge.ts` a déjà démarrage, pause, reprise et temps écoulé (`demarrerHorloge`, `mettreEnPause`, `reprendreHorloge`, `secondesEcoulees`) : l'état `{ debutMs?; enPauseDepuisMs?; pausesMs }` du texte d'origine le referait.
>    - `EtapeRealisee` est dans `src/donnees/modele.ts:141` : le moteur de séance rend la même forme sans l'importer (indépendance pour la montre, comme `seanceSolo.ts`).
>    - **Rappel de sécurité du bloc** « comme en détaillé » : rien ne l'affiche aujourd'hui, ni en détaillé ni en groupe (aucun écran ne lit la fiche `technique-rappel-securite-bloc`, `src/donnees/bibliotheque/technique.ts:208`). Décision F2 d'Arthur, point 11 : l'afficher avant chaque séance de bloc limite. D-27 le fait pour les trois écrans de séance.
>    - « Stop, ça fait mal » « au même endroit que dans le chrono » : le chrono le met dans ses actions du bas (`Chrono.tsx:138`), les écrans de séance tout en haut, collé (`.stop-seance`, `SeanceSolo.tsx:62`, `SeanceGroupe.tsx:69`, `index.css:254-255`).
>    - « Voir la fiche » : le téléphone n'a pas de lecteur de fiche (`FicheProtocole.tsx` est la carte de la grille de l'ordinateur ; « Voir la fiche » de T-08 n'a jamais été fait).
>    - `dureeMin` « modifiable dans les trois questions » (`niveaux-de-detail.md` § 4.2) : `Questions.tsx` n'a pas de champ de durée, et C-04 modifie ce fichier.
>    - Le texte « rien à résumer » de T-16 est déjà la phrase par défaut de `recommandationParDefaut` (`src/regles/resumes.ts:87`), rendue par `recommandationAffichee`.
> 2. **Fichiers** (remplace la ligne ci-dessus) : créer `src/moteur/seanceEnBref.ts`, `src/moteur/seanceEnBref.test.ts`, `src/ecrans/SeanceEnBref.tsx`, `src/composants/RappelSecuriteBloc.tsx` ; modifier `src/ecrans/lancement.ts`, `src/ecrans/lancement.test.ts`, `src/ecrans/Aujourdhui.outils.ts`, `src/ecrans/Aujourdhui.outils.test.ts`, `src/App.tsx`, `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx`, `src/index.css`. **Pas** `Aujourdhui.tsx`, `Programme.tsx`, `Questions.tsx`.
> 3. **Moteur de séance**, `src/moteur/seanceEnBref.ts` (pur ; n'importe que `./horloge.ts` et le type `StatutEtape` de `./seanceSolo.ts`) :
>    - `interface PartieEnBref { titre: string; refId?: string; statut: StatutEtape }` ; `interface EtatSeanceEnBref { ouvertLeMs: number; horloge: Horloge; parties: PartieEnBref[] }` ;
>    - `ouvrirSeanceEnBref(parties: { titre: string; refId?: string }[], maintenantMs: number)` (horloge `HORLOGE_PRETE`, statuts `a_faire`) ; `demarrerChrono(etat, ms)`, `mettreEnPauseChrono(etat, ms)`, `reprendreChrono(etat, ms)` (par les fonctions de `horloge.ts`) ; `marquerPartie(etat, i, statut: StatutEtape)` (une nouvelle valeur remplace l'ancienne : on peut se corriger) ;
>    - `tempsEcouleS(etat, ms)` = `secondesEcoulees(etat.horloge, ms)` ; `dureeMinutes(etat, ms)` : chrono jamais démarré → `minutesEcoulees({ debutMs: etat.ouvertLeMs }, ms)` (même règle que la séance guidée : sans elle, un oubli de « Démarrer » enregistrerait 0 min et fausserait la charge) ; sinon `Math.round(tempsEcouleS / 60)` ;
>    - `etapesRealisees(etat): { titre: string; statut: StatutEtape; refId?: string }[]` (forme de `EtapeRealisee`).
> 4. **Lancement**, `src/ecrans/lancement.ts` :
>    - `Lancement` gagne `| { mode: 'en_bref'; seance: SeancePlanifiee; niveau: 'simple' | 'grandes_lignes'; durete: Durete; lien: LienPlan }` ;
>    - `lancementDepuisPlan(planifiee, mode, fiches, cycle?: Pick<Cycle, 'niveauDetail'>)` : en solo, `niveauAffiche(planifiee, cycle)` ; `detaille` → le lancement solo actuel (il a des étapes par définition) ; `simple` ou `grandes_lignes` → `en_bref`, avec le même `lien` (marqueurs `marqueursVersionPlanifiee(planifiee.solo, fiches)`). Plus jamais `undefined` en solo ; le groupe ne change pas ;
>    - `brouillonEnBref(l, etapes, dureeMin, salleId?)` : `mode: 'solo'`, `nom`, `durete`, `dureeMin`, `etapes`, `objectifs: []`, `blocs: []` et les champs du lien (`seancePlanifieeId`, `qualite`, `marqueurs`, `salleId`) ;
>    - `rappelBlocPour(l: Lancement): boolean` = `l.lien?.marqueurs.includes('bloc_limite') === true` (l'instantané de la version lancée).
> 5. **Boutons** : `peutLancerSolo` (`Aujourdhui.outils.ts`) rend toujours vrai pour une séance du plan, commentaire « Depuis D-27, toute séance solo s'ouvre : SeanceSolo en détaillé, SeanceEnBref en simple et en grandes lignes. » ; le test « le bouton solo est masqué sans étapes (jusqu'à D-27) » (`Aujourdhui.outils.test.ts:86`) devient « le bouton solo existe sans étapes ; le groupe seulement avec une version groupe ».
> 6. **App** (`App.tsx`) : `lancer` relit le cycle de la séance (`(await lireCycles()).find((c) => c.id === demande.seance.cycleId)`, en cas d'échec sans cycle : niveau de la séance seule) et le passe à `lancementDepuisPlan` ; nouvelle vue `{ nom: 'seance_en_bref'; lancement; fiches; exercicesPerso }` (les exercices sont déjà lus dans `lancer`) ; `SeanceEnBref` → `onTerminer(etapes, dureeMin, douleur?)` → vue `questions` avec `brouillonEnBref(…, profil.salleHabituelleId)` et `douleurInitiale`, puis débrief, comme les autres ; « Quitter » = `quitter` (même `Confirmation`). `rappelBloc={rappelBlocPour(lancement)}` donné à `SeanceSolo`, `SeanceGroupe` et `SeanceEnBref`.
> 7. **Écran** `src/ecrans/SeanceEnBref.tsx`, props `{ seance: SeancePlanifiee; niveau: 'simple' | 'grandes_lignes'; fiches: Record<string, FicheVerif>; exercicesPerso: ExercicePerso[]; rappelBloc: boolean; onTerminer: (etapes, dureeMin: number, douleur?: boolean) => void; onQuitter: () => void }` :
>    - parties : grandes lignes → `partiesAffichees(seance.solo, seance.qualite, fiches)`, une partie par ligne (`refId` = `principal?.refId`) ; simple → une seule partie `{ titre: seance.solo.nom, refId }`, `refId` = le principal de la partie écrite s'il n'y en a qu'une ;
>    - de haut en bas : « Stop, ça fait mal » (`.bouton.arret.centre.stop-seance`, collé en haut, **comme `SeanceSolo` et `SeanceGroupe`**, toujours visible) ; « Quitter » discret et le nom en `h1` ; mention « {Qualité} · {dure | légère} · {durée} » (`nomQualite`, `formaterDuree(dureeVersionSolo(seance.solo))`, rien si 0) ; `RappelSecuriteBloc` si `rappelBloc` ; chrono libre : temps écoulé en chiffres de 72 px (`aria-live="off"`), « Démarrer » / « Pause » / « Reprendre » en bouton second (la seule résine est « Terminer la séance ») ;
>    - simple : `recommandationAffichee(…)` en `.recommandation` (classe de D-22) ; grandes lignes : chaque partie en ligne : titre, durée, nom de l'exercice principal (`fiches[refId]?.nom`), consigne ; « Fait » et « Passé » de 64 px, `aria-pressed`, libellés accessibles « {titre} fait » et « {titre} passé » ; « Voir la fiche » (si `refId`) déplie sous la partie la consigne de la fiche (`protocoleParId(refId)`, sinon l'exercice personnel de même id) et, pour une liste, ses éléments ; pas d'écran nouveau ;
>    - « À respecter » (fiche encre) si `seance.solo.durete === 'dure'` ou si les marqueurs du lien contiennent `maximale` : les trois phrases de T-16, mot pour mot ;
>    - « Lancer un repos » : `useRepos(minutes × 60)`, durée choisie en `.choix.cinq` de 1 à 5 min, 3 par défaut ;
>    - « Terminer la séance » (principal) : en simple, la partie unique passe à `faite` (la séance a été faite) ; en grandes lignes, les statuts tels quels ; puis `onTerminer(etapesRealisees(etat), dureeMinutes(etat, Date.now()))`. « Stop » ouvre `MisesEnGarde apresDouleur` par-dessus, comme `SeanceSolo` (« Terminer et enregistrer » → `onTerminer(…, true)`, statuts tels quels).
> 8. **Rappel de sécurité du bloc**, `src/composants/RappelSecuriteBloc.tsx` : sans props ; lit `protocoleParId('technique-rappel-securite-bloc')` ; `.fiche` avec son `nom` en titre et ses `elements` en `ul.liste-simple`, mot pour mot ; rien si la fiche manque. Affiché sous le titre dans `SeanceSolo` (avant les étapes), `SeanceGroupe` (avant l'objectif) et `SeanceEnBref`, par une prop facultative `rappelBloc?: boolean` (absente = rien : les séances libres n'en ont pas).
> 9. **Durée** : pas de champ de durée dans Trois questions (T-11 inchangé) ; `dureeMinutes` du point 3. `niveaux-de-detail.md` § 4.2 est consolidé en ce sens.
> 10. **Tests** : `seanceEnBref.test.ts` : ouvert à 0, démarré à 1 000 ms, pause à 61 000, reprise à 121 000, lu à 181 000 → `tempsEcouleS` 120, `dureeMinutes` 2 ; jamais démarré, lu 30 min après l'ouverture → `tempsEcouleS` 0, `dureeMinutes` 30 ; une partie marquée `faite` → `etapesRealisees` d'une entrée ; trois parties `faite`, `passee`, `a_faire` → trois entrées dans l'ordre, `refId` gardé ; `marquerPartie` sur une partie déjà faite la change. `lancement.test.ts` : séance simple écrite à la main (`niveauDetail: 'simple'`, sans étapes, une partie « Séance » de principal `traction-simple-4x5`) → `en_bref`, niveau `simple`, lien avec ses marqueurs ; la même sans `niveauDetail`, cycle sans niveau → `en_bref` `grandes_lignes` (des parties, pas d'étapes : `niveauDisponible`) ; `EXEMPLE_SEANCE_PLANIFIEE` avec un cycle `grandes_lignes` → `en_bref` `grandes_lignes` ; sans cycle → solo (détaillé) ; `brouillonEnBref` → `mode: 'solo'`, `seancePlanifieeId`, `qualite`, `marqueurs`, `salleId`, étapes données ; `rappelBlocPour` vrai pour une version qui contient `puissance-bloc-limite`, faux pour une séance libre. `independance.test.ts` passe sans retouche (il voit `seanceEnBref.ts`). Le test existant « une version qui n'existe pas ne se lance pas » change pour le solo sans étapes (seule retouche admise) : il rend désormais `en_bref`.
> 11. **Critères** en plus : une séance simple et une en grandes lignes se font de bout en bout, hors ligne, et apparaissent « faites » dans Aujourd'hui et sur l'ordinateur ; le rappel de sécurité du bloc s'affiche au début d'une séance de bloc limite, en détaillé, en bref et en groupe ; « Stop, ça fait mal » au même endroit que dans `SeanceSolo` ; boutons de séance de 64 px, une seule action en résine.

## Vague 4.3

> (consolidation 26/11, cadrage phase 4) **Ordre et fichiers.** C-04 et D-28 tournent en parallèle quand la vague 4.2 est fusionnée : aucun fichier commun (C-04 : `Aujourdhui.tsx`, `Questions.tsx`, `Profil.tsx`, `MisesEnGarde.tsx` et ses fichiers nouveaux ; D-28 : `lancement.ts`, `App.tsx`, `SeanceSolo.tsx` et leurs tests). Aucune ne touche `src/index.css`. C-04 pourrait démarrer plus tôt (elle ne dépend d'aucun code de C-03) ; elle reste en 4.3 pour garder trois tâches au plus et pour que son `Aujourdhui.tsx` parte de celui de C-03.
>
> (consolidation 26/11, décision G2) **Ordre avec G2-01 et G2-02.** C-04 et D-28 démarrent ensemble (C-04 touche en plus `src/ecrans/bureau/Reglages.tsx`, une ligne, amendement 12 : D-28 ne le touche pas). **G2-01** démarre quand C-04 est fusionnée : elle modifie `douleurs.ts`, `douleurs.test.ts`, `Profil.tsx` et `Aujourdhui.tsx` de C-04 et appelle ses fonctions. Elle n'attend pas D-28 : aucun fichier commun. **G2-02** démarre quand G2-01 est fusionnée : avant, le moteur ne verrait plus les zones encore présentes dans le profil. Elle n'attend pas D-28 non plus : aucun fichier commun. Jamais plus de deux tâches en même temps. À chaque fusion, `main` reste sûr : les zones du profil comptent dans les règles jusqu'à G2-01, qui les reprend en douleurs déclarées dans la même livraison.

#### C-04 · Douleurs déclarées
- **Modèle** : Sonnet · **Dépend de** : C-03, D-08 · **Texte** : [texte complet plus bas](#c-04-texte-complet)
- **Fichiers** : créer `src/donnees/douleurs.ts`, `douleurs.test.ts`, `src/ecrans/DeclarerDouleur.tsx` ; modifier `src/ecrans/Questions.tsx`, `src/ecrans/Profil.tsx`, `src/App.tsx`.

> **Amendements de consolidation** : tâche nouvelle (règles S-05, S-06, J-05 ; écran T-11).
> 1. (consolidation 26/11, cadrage phase 4) **Décalages relevés dans le code.**
>    - Les signes d'arrêt sont aujourd'hui une constante privée de `src/ecrans/MisesEnGarde.tsx:7-16` (`ARRET`, 8 signes, avec `REDUCTION` à `:17-22`), en mots plus simples que A.8 (`regles-planification.md:319` : « gonflement ou ecchymose », la liste dit « Gonflement ou bleu ») : « mot pour mot » ne peut pas viser les deux.
>    - Le texte enregistré dans `DouleurDeclaree.signes` ressort tel quel dans le message de S-05 (`verifSeanceProfil.ts:256-266`, signes joints par « , ») : il doit être court et lisible.
>    - `marquerResolue` n'a ni identifiant ni date dans le texte d'origine.
>    - `App.tsx` n'est pas nécessaire : la précision peut s'ouvrir dans Trois questions (état local), et `App.tsx` appartient à D-28 dans la même vague.
>    - Le signal de douleur d'Aujourd'hui (D-22, `Aujourdhui.tsx:114-124`) ne lit que `profil.douleursEnCours` : une douleur déclarée par C-04 n'y apparaîtrait pas ; et un **signe d'alerte** y recevrait le texte de réduction (« Ménage cette zone… »), trop faible.
>    - `Profil.tsx` sert aussi à l'ordinateur (`bureau/Reglages.tsx:182`) : la liste des douleurs y apparaîtra aussi (voulu : l'architecture laisse les deux appareils écrire les douleurs, § 3.1).
>    - Le profil a déjà une question « Une douleur en ce moment ? » (zones sans date, `ProfilFormulaire.tsx:108-114`) : voir la question pour Arthur ci-dessous.
>    - Plus de dépendance au **code** de C-03 : J-05 et S-06 sur Aujourd'hui viennent de C-03 (lecture de la table `douleurs` par D-22, `verifierJour` et `verifierJourSansSeance`). C-04 garde C-03 comme dépendance pour partir de son `Aujourdhui.tsx`.
> 2. **Fichiers** (remplace la ligne ci-dessus) : créer `src/donnees/douleurs.ts`, `src/donnees/douleurs.test.ts`, `src/ecrans/DeclarerDouleur.tsx` ; modifier `src/ecrans/Questions.tsx`, `src/ecrans/Profil.tsx`, `src/ecrans/MisesEnGarde.tsx`, `src/ecrans/Aujourdhui.tsx`. **Pas** `App.tsx` (D-28), ni `index.css` (cases à cocher : classe `.case` existante, `index.css:417-418`).
> 3. **Données**, `src/donnees/douleurs.ts` :
>    - `SIGNES_ARRET` et `SIGNES_REDUCTION` : les deux listes de `MisesEnGarde.tsx`, déplacées ici mot pour mot (une seule source) ; `CONDUITE_REDUCTION` = « Retire les arqués, le pan Güllich, les trous et les efforts maximaux. Garde de la grimpe facile et sans douleur. Sans nette amélioration en 14 jours, consulte. » (texte actuel de `MisesEnGarde.tsx:56`). `MisesEnGarde.tsx` les importe ; son affichage ne change pas. Les cases de C-04 sont les 8 `SIGNES_ARRET` (mêmes signes que A.8, dans les mots que l'utilisateur lit déjà ; architecture § 3.2 consolidée).
>    - `declarerDouleur(d: { date: DateISO; zone: ZoneDouleur; signes: string[] }): Promise<DouleurDeclaree>` : un signe absent de `SIGNES_ARRET` → `Error('Signe inconnu.')`, rien n'est écrit (aucun texte libre ne peut entrer) ; `niveau` = `'alerte'` s'il y a au moins un signe, sinon `'reduction'` (la seule règle, ici) ; `id` = `crypto.randomUUID()` ; écrit par `ecrire('douleurs', …)` ; rend le document.
>    - `douleursOuvertes(douleurs: DouleurDeclaree[], jour: DateISO): DouleurDeclaree[]` (pure) : non supprimées, `date <= jour`, `resolueLe` absent ou `> jour` (même définition que `zonesDouloureuses`, `regles/base.ts:174`), par date croissante ; `lireDouleursOuvertes(jour)` = la même chose sur `lireTous('douleurs')`.
>    - `marquerResolue(id: string, jour: DateISO): Promise<void>` : relit (`lireUn`), absente → erreur ; écrit `resolueLe: jour` (fermée dès ce jour, pour toutes les règles).
>    - `signalDouleur(zonesProfil: ZoneDouleur[], ouvertes: DouleurDeclaree[]): { titre: string; texte: string } | null` (pure) : une douleur ouverte de niveau `alerte` → titre « Signe d’alerte déclaré : {zones des alertes}. », texte « Pas de séance dure avant d’avoir consulté un médecin ou un kiné qui connaît l’escalade. » (la phrase de S-05) ; sinon, s'il y a des zones (profil ∪ douleurs ouvertes en réduction, sans doublon, dans l'ordre de `ZONES`) → titre « Douleur déclarée : {zones}. », texte « Ménage cette zone et arrête-toi dès que ça fait mal. » (texte de D-22) ; sinon `null`. Zones en minuscules (`ZONES[].nom`), jointes par « , ».
> 4. **Trois questions** (`Questions.tsx`) : quand « Oui » est choisi à la douleur, un bouton second « Préciser la douleur (facultatif) » apparaît sous la question. Il affiche `DeclarerDouleur` à la place des questions (état local : les trois réponses restent gardées) ; « Enregistrer la douleur » puis « Continuer », ou « Annuler », reviennent aux questions. La suite ne change pas : « Enregistrer et voir le débrief » → mises en garde (douleur) → débrief (`App.tsx` inchangé). Props de `Questions` inchangées.
> 5. **Écran** `src/ecrans/DeclarerDouleur.tsx`, props `{ date: DateISO; onFini: () => void }` : titre `h1` « Préciser la douleur » (focus à l'ouverture) ; « Où ? » : les 9 zones de `ZONES` en `.choix.trois` (une seule, obligatoire) ; « As-tu un de ces signes ? » : les 8 `SIGNES_ARRET` en `label.case` + `input type="checkbox"` ; aide « Coche seulement ce que tu as remarqué. » ; action principale « Enregistrer la douleur » (désactivée sans zone, avec « Choisis la zone pour enregistrer. » dessous) ; discret « Annuler ». Aucun champ de texte. Après l'enregistrement, en place du formulaire : au moins un signe → `Avertissement niveau="arret"` titre « Arrête la séance et consulte un médecin ou un kiné qui connaît l’escalade. » ; aucun → `Avertissement niveau="avertissement"` titre « Allège pendant 1 à 2 semaines », texte `CONDUITE_REDUCTION` ; puis principal « Continuer » (`onFini`). Aucune gravité, aucun nom de lésion.
> 6. **Profil** (`Profil.tsx`), section « Douleurs déclarées » avant « À savoir et données » : les douleurs de `lireDouleursOuvertes(jourLocal())`, une ligne chacune : « {Zone} · depuis le {12 novembre} » et un bouton second « Marquer comme résolue » → `Confirmation` (R-4) titre « Douleur résolue ? », texte « Les règles n’en tiendront plus compte à partir d’aujourd’hui. », action « Marquer comme résolue » ; sans douleur ouverte : « Aucune douleur déclarée. » ; bouton second « Déclarer une douleur » qui ouvre `DeclarerDouleur` (date du jour) à la place du profil (une douleur apparaît aussi hors séance, et sans date ni S-06 ni J-05 ne la verraient). La liste se relit après chaque action. Le niveau n'est pas affiché.
> 7. **Aujourd'hui** (`Aujourdhui.tsx`) : le signal de douleur de D-22 devient `signalDouleur(profil.douleursEnCours, douleursOuvertes(donnees.douleurs, aujourdhui))` (même forme : `Avertissement niveau="arret"`, correction « Voir les mises en garde » ; titre et texte de la fonction ; affiché dans tous les états, comme aujourd'hui). Rien d'autre ne change dans cet écran.
> 8. **Tests** (`douleurs.test.ts`, `fake-indexeddb`) : sans signe → `reduction`, avec un signe → `alerte`, `aEnvoyer` 1 ; un signe hors liste → erreur, rien d'écrit ; `douleursOuvertes` : supprimée, résolue le jour même, déclarée demain → absentes ; résolue demain → présente ; `marquerResolue` → `resolueLe` posé, les autres champs intacts, plus dans `lireDouleursOuvertes` ; `signalDouleur` : alerte au coude → titre « Signe d’alerte déclaré : coude. » et la phrase de S-05 ; profil doigts et réduction au coude → « Douleur déclarée : doigts, coude. » ; rien → `null`. Chaîne moteur (`contexteVerif` puis `verifierJour` de `regles/index.ts`) : douleur `alerte` déclarée, séance dure → S-05 fort dont le message cite le signe coché, `formeAffichage` `'arret'` ; douleur `reduction` déclarée il y a 3 jours, séance avec `puissance-bloc-limite` → S-06 fort ; même douleur marquée résolue → ni S-05 ni S-06.
> 9. **Critères** en plus : aucun champ de texte dans le parcours douleur ; les signes sont exactement ceux des mises en garde ; une douleur déclarée dans Trois questions apparaît dans le signal d'Aujourd'hui, dans Profil, et dans les avertissements du plan sur l'ordinateur (S-04, S-06) ; marquée résolue, elle disparaît partout ; boutons de 48 px, focus visible, une seule action en résine par écran.
> 10. (consolidation 26/11, décision G2) **Place de la section « Douleurs déclarées »** (remplace la place donnée au point 6) : juste après `ProfilFormulaire`, avant `sectionsEnPlus` ; `<section className="pile" id="section-douleurs" aria-labelledby="titre-douleurs">`, titre `h2.sous-titre` d'`id` `titre-douleurs`. Sur téléphone, rien ne change : elle reste juste avant « À savoir et données ». Sur ordinateur, elle vient avant « Règles », comme O-12 (consolidé). `src/ecrans/bureau/Reglages.tsx` : entrée `{ id: 'section-douleurs', nom: 'Douleurs' }` dans `SOMMAIRE`, juste après « Prérequis ». Pourquoi : la section remplace la question du profil (G2). Sans entrée de sommaire, elle serait sous « Règles » et « Assistant », loin du profil.
> 11. (consolidation 26/11, décision G2) **Ce qui reste à G2-01.** La question du profil et `profil.douleursEnCours` restent jusqu'à G2-01, qui suit C-04 : C-04 n'y touche pas (pas de reprise, formulaire inchangé). Entre les deux fusions, les deux entrées coexistent et comptent toutes les deux, comme le prévoyait le choix par défaut. `signalDouleur(zonesProfil, ouvertes)` garde ses deux paramètres (point 3) : G2-01 retire le premier. N'ajouter aucune autre lecture de `profil.douleursEnCours`.
> 12. **Fichiers en plus** : `src/ecrans/bureau/Reglages.tsx` (une ligne, point 10).
>
> **Question tranchée (cadrage phase 4)** : Arthur a répondu le 26/11 (décision G2, `docs/decisions-phase-1.md`). La question du profil « Une douleur en ce moment ? » est **remplacée** par les douleurs déclarées et datées. Mise en œuvre : G2-01 et G2-02 (vague 4.3, après C-04). La question était : le profil garde-t-il « Une douleur en ce moment ? » (zones sans date, `ProfilFormulaire.tsx:108`) à côté des douleurs déclarées et datées de C-04, sachant qu'une zone sans date ne compte jamais pour S-06 ni pour J-05 ?

#### D-28 · Mini-bloc de la séance en groupe sur téléphone — vague 4.3 (consolidation 26/11, cadrage phase 4)
- **Modèle** : Sonnet · **Dépend de** : D-22, D-27 (`lancement.ts`, `App.tsx`, `SeanceSolo.tsx`) · **Texte** : [plus bas](#d-28-texte-complet)
- **Fichiers** : modifier `src/ecrans/lancement.ts`, `src/ecrans/lancement.test.ts`, `src/App.tsx`, `src/ecrans/SeanceSolo.tsx`.

> **Amendements de consolidation** : tâche nouvelle (écart signalé à la livraison de D-22 : 11 séances types sur 26 ont un mini-bloc en version groupe, souvent de la poutre ou des tractions lestées, et le téléphone ne le montrait pas). En parallèle de C-04 : aucun fichier commun.

#### G2-01 · Douleurs : une seule source, reprise des zones du profil — vague 4.3 (consolidation 26/11, décision G2)
- **Modèle** : Sonnet · **Dépend de** : C-04, C-03 · **Texte** : [plus bas](#g2-01-texte-complet)
- **Fichiers** : créer `src/donnees/repriseDouleurs.test.ts` ; modifier `src/donnees/profil.ts`, `src/donnees/base.ts`, `src/donnees/migration.test.ts`, `src/donnees/douleurs.ts`, `src/donnees/douleurs.test.ts`, `src/ecrans/ProfilFormulaire.tsx`, `src/ecrans/Bienvenue.tsx`, `src/ecrans/Profil.tsx`, `src/ecrans/Aujourdhui.tsx`, `src/ecrans/controlesDuJour.test.ts`, `src/ecrans/bureau/VueSemaine.tsx`, `src/regles/passerelles.ts` (une ligne), `src/regles/generateur.test.ts` (un test).

> **Amendements de consolidation** : tâche nouvelle (décision G2 d'Arthur, 26/11). Démarre quand C-04 est fusionnée ; en parallèle de D-28 : aucun fichier commun.
> 1. (consolidation 30/11, audit de fin de phase 4, I-1) **Horodatage de la reprise corrigé** (architecture § 4.4, « Horodatage de la reprise »). Dans l'étape 2, « `creeLe: maintenant, modifieLe: maintenant` » de la douleur reprise et « `modifieLe: maintenant` … il doit l'emporter sur l'ancien profil du serveur » du profil réécrit sont remplacés : la douleur reprise prend `creeLe` = `modifieLe` = le `modifieLe` de l'ancien profil (`T0`, 1970 s'il est illisible) ; le profil réécrit prend `T0` + 1 ms. Pourquoi : avec « maintenant », le second appareil ouvert après la mise à jour rouvrait une douleur résolue et effaçait un changement du profil faits sur le premier, par fichier comme par synchronisation (constat I-1, preuves `resultat-p4.txt` et `resultat-deux-appareils.txt`, cas 4). Le premier test de `repriseDouleurs.test.ts` (« un `modifieLe` plus récent ») attend désormais la date exacte, et « Profil mis à jour le… » (O-12) garde l'ancienne date. Code et tests : **AUD4-01** (vague 4.4).

#### G2-02 · Moteur : une seule entrée pour les douleurs — vague 4.3 (consolidation 26/11, décision G2)
- **Modèle** : Haiku · **Dépend de** : G2-01, C-03 · **Texte** : [plus bas](#g2-02-texte-complet)
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/base.ts`, `src/regles/banque.ts`, `src/regles/passerelles.ts`, `src/regles/exemples.ts`, `src/assistant/format.ts` ; tests `src/regles/base.test.ts`, `src/regles/banque.test.ts`, `src/regles/verifSeanceProfil.test.ts`, `src/regles/verifPlan.test.ts`, `src/regles/integration.test.ts`, `src/donnees/bibliotheque/lignesFiche.test.ts`, `src/donnees/seancesTypes.moteur.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (décision G2 d'Arthur, 26/11). Démarre quand G2-01 est fusionnée ; en parallèle de D-28 si elle tourne encore : aucun fichier commun.

## Vague 4.4 — corrections de l'audit de fin de phase 4 (consolidation 30/11)

Rapport : `docs/audits/audit-phase-4.md` (0 bloquant, 1 important, 3 mineurs). Décisions et textes : amendements « (consolidation 30/11, audit phase 4) » des spécifications (point 14 de l'introduction). Les quatre tâches sont pour **Sonnet** (code et tests ; Haiku n'est plus utilisé, décision G3). Départ : `main` au commit `96fb5d4` ou après.

**Ordre et fichiers** (trois tâches au plus en même temps, règle 1 de l'introduction ; chaque fichier n'a qu'un propriétaire dans la vague, le README mis à part, R-7) :
1. **AUD4-01**, **AUD4-02** et **AUD4-03** démarrent ensemble : aucun fichier commun.
   - AUD4-01 : `src/donnees/base.ts`, `src/donnees/repriseDouleurs.test.ts`.
   - AUD4-02 : `src/regles/types.ts`, `src/regles/passerelles.ts`, `src/regles/passerelles.test.ts`, `src/regles/verifSeanceProfil.ts`, `src/regles/verifSeanceProfil.test.ts`, `src/regles/integration.test.ts`, `src/ecrans/controlesDuJour.test.ts`.
   - AUD4-03 : `src/donnees/seancesTypes.ts`, `src/donnees/seancesTypes.test.ts`.
2. **AUD4-04** démarre quand AUD4-03 est fusionnée (elle emploie `libelleSeanceType` et les recommandations des variantes). Elle peut tourner à côté d'AUD4-01 et AUD4-02 si elles ne sont pas finies : aucun fichier commun (`src/ecrans/bureau/TableauDeBord.outils.ts` et son test, `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/composants/FicheSeance.test.tsx` nouveau, `src/ecrans/bureau/Plan.tsx`).

Aucune tâche ne touche `src/index.css`, `src/regles/index.ts`, `src/synchro/` ni `src/App.tsx`. AUD4-01 passe en premier pour Arthur : c'est elle qui rend la reprise sûre (voir « Fin de phase 4 »).

#### AUD4-01 · Reprise des douleurs stable entre appareils (I-1) — vague 4.4
- **Modèle** : Sonnet · **Dépend de** : G2-01 (fusionnée) · **Texte** : [plus bas](#aud4-01-texte-complet)
- **Fichiers** : modifier `src/donnees/base.ts`, `src/donnees/repriseDouleurs.test.ts`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-1 ; architecture § 4.4 et G2-01 consolidés le 30/11). En parallèle d'AUD4-02 et AUD4-03 : aucun fichier commun.

#### AUD4-02 · Moteur : S-04 et S-06 sur les objectifs de groupe (M-2) — vague 4.4
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4-02-texte-complet)
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/passerelles.ts`, `src/regles/passerelles.test.ts`, `src/regles/verifSeanceProfil.ts`, `src/regles/verifSeanceProfil.test.ts`, `src/regles/integration.test.ts`, `src/ecrans/controlesDuJour.test.ts`. Pas `src/regles/index.ts`, aucun écran.

> **Amendements de consolidation** : tâche nouvelle (audit M-2 ; `moteur-verification.md` consolidé le 30/11). En parallèle d'AUD4-01 et AUD4-03 : aucun fichier commun.

#### AUD4-03 · Catalogue : recommandation et nom lisible de chaque variante (M-3) — vague 4.4
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4-03-texte-complet)
- **Fichiers** : modifier `src/donnees/seancesTypes.ts`, `src/donnees/seancesTypes.test.ts`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit M-3 ; `seances-types.md` C.2 et `niveaux-de-detail.md` § 2.5 consolidés le 30/11). En parallèle d'AUD4-01 et AUD4-02 : aucun fichier commun. AUD4-04 en dépend.

#### AUD4-04 · Vue Semaine : séance faite, sautée ou manquée ; menu des variantes (M-1, M-3) — vague 4.4
- **Modèle** : Sonnet · **Dépend de** : AUD4-03 · **Texte** : [plus bas](#aud4-04-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/TableauDeBord.outils.ts`, `src/ecrans/bureau/TableauDeBord.outils.test.ts`, `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/ecrans/bureau/Plan.tsx` ; créer `src/composants/FicheSeance.test.tsx`. **Pas** `src/index.css`.

> **Amendements de consolidation** : tâche nouvelle (audit M-1, et le menu de M-3 ; O-05 consolidé le 30/11 ; reprend le point signalé dans C-05, amendement 1). Démarre quand AUD4-03 est fusionnée ; en parallèle d'AUD4-01 et AUD4-02 si elles tournent encore : aucun fichier commun.

## Fin de phase 4

> (pivot 30/11, H3) **La semaine réelle passe en fin de phase 4 bis**, sur le téléphone seul, après le carrefour et la version étroite du plan. Les vérifications ci-dessous (téléphone, audit fait, « Avant la semaine réelle », vague 4.4) y sont reprises : voir « Fin de phase 4 bis ». Les étapes 1 à 3 de « Avant la semaine réelle » restent à faire dès que la vague 4.4 est en ligne.

**Sur un vrai téléphone (une semaine réelle)** : Aujourd'hui affiche la séance prévue, solo ou groupe selon le mode habituel, (consolidation 18/11) à son niveau de détail (faire au moins une séance simple et une en grandes lignes, chrono libre, « Stop, ça fait mal » visible) ; une séance à la salle en mode avion, puis le retour du réseau ; le débrief relié à la séance prévue ; la forme du jour remplie un matin et son effet (contrôle J-01) ; une séance déplacée puis une séance sautée sur le téléphone, visibles ensuite sur l'ordinateur ; une douleur déclarée puis marquée résolue.

**Audit Fable** : contrôles du jour conformes à B.8 et affichés sans bloquer ; parcours douleur (aucun diagnostic, signes d'alerte → arrêt et consultation, rien de médical en texte libre) ; ajustements du téléphone et règle « dernière modification gagne » (cas de conflit testé) ; aucune séance d'exemple restante ; fonctionnement hors ligne complet à la salle.

(consolidation 26/11, cadrage phase 4) **En plus, sur le téléphone** : une séance en groupe avec mini-bloc (ST-DOI-02 ou ST-TRA-02) jouée en entier (D-28) ; une forme du jour un jour de repos (la ligne est là) ; une douleur en réduction déclarée, puis une séance avec un effort maximal : S-06 en signal d'arrêt sur Aujourd'hui ; le rappel de sécurité du bloc au début d'une séance de bloc limite, à chaque niveau. **En plus, pour l'audit** : S-06 dans `verifierJour` et J-05 un jour sans séance (`verifierJourSansSeance`, B.4 consolidé) ; aucun texte ne dit que l'app retire des exercices (T-06 consolidé) ; une séance manquée ne propose ni « Déplacer » ni « Sauter » (A3-6) ; les signes cochés sont ceux des mises en garde, rien d'autre ne peut être enregistré.

(consolidation 26/11, décision G2) **En plus, sur le téléphone et l'ordinateur** : le profil n'a plus « Une douleur en ce moment ? » ; au premier lancement d'un appareil vide, une zone cochée apparaît dans Profil avec la date du jour ; si un ancien profil avait une zone, elle est devenue une douleur déclarée, avec la mention de reprise, une seule fois, même avec deux appareils synchronisés. **En plus, pour l'audit** : une seule source de douleurs pour les règles (`grep -rn douleursEnCours src` ne trouve que la reprise et ses tests) ; une douleur reprise n'est jamais datée après la création du profil ; une sauvegarde ancienne se recharge et ses zones sont reprises.

(consolidation 30/11) **Audit fait** : `docs/audits/audit-phase-4.md`, prêt pour la semaine réelle avec réserves. Corrections : vague 4.4 (AUD4-01 à AUD4-04). Le gérant vérifie chaque livraison contre les amendements « (consolidation 30/11, audit phase 4) ».

**Avant la semaine réelle, quand la vague 4.4 est en ligne** (Arthur) :
1. Sur le téléphone **et** sur l'ordinateur : ouvrir l'app et toucher « Nouvelle version disponible · Mettre à jour » (l'app ne s'installe pas seule, mode « prompt »). À faire **avant** de marquer une douleur résolue, de modifier le profil ou de faire un transfert par fichier. Pourquoi : si l'ancien profil avait une zone cochée, chaque appareil fait sa reprise à sa première ouverture ; avec la version corrigée, l'ordre ne compte plus, mais un appareil resté sur l'ancienne version pourrait encore rouvrir une douleur. Une fois les deux appareils ouverts, le risque n'existe plus, quelle que soit la version.
2. Si, entre-temps, une douleur marquée résolue est revenue (« Douleur déclarée : … » sur Aujourd'hui) ou si un changement du profil a disparu : la marquer de nouveau résolue dans Profil, refaire le changement, puis refaire un transfert dans les deux sens.
3. Si le vrai cycle a été créé avant AUD4-03 et contient « Suspensions max (réglette minimale) + bloc limite » en variante lestée : le recréer avec « Proposer un plan » s'il n'a pas commencé ; sinon, sur l'ordinateur, renommer ces séances et, au niveau simple, remplacer leur recommandation par « Suspensions max lestées sur 18 à 20 mm, 3 s de marge, puis bloc à ta limite : 4 essais max par bloc. ». Au niveau détaillé, rien à faire : les étapes sont déjà les bonnes.
4. Sans compte, continuer comme l'audit le conseille : le plan se modifie sur l'ordinateur, le téléphone déplace, saute et fait les séances, et un transfert suit chaque série de changements. (pivot 30/11, H1) Caduc après la phase 4 bis : tout se fait sur un seul appareil, sans transfert.

**En plus, pour la vérification de la vague 4.4** : refaire `deux-appareils.mjs` (cas 4 : la douleur reste résolue et le profil garde 7A sur les deux appareils et sur le serveur) et `groupe-douleur.mjs` (contre-épreuve : S-04 et S-06 nomment l'objectif « 3 blocs à ta limite, 4 essais max chacun » pour le coude, S-06 pour le dos) ; vue Semaine après rechargement de la sauvegarde du téléphone : « Faite » et « Sautée » sur les bonnes séances.

---

# Phase 4 bis — Organisation par usage (pivot 30/11)

Décisions **H1 à H3** d'Arthur (`docs/decisions-phase-1.md`, section H). Cadrage : `docs/specs/design/organisation-par-usage.md`, qui fait foi pour la navigation, la mise en page selon la largeur, la place des écrans, les règles d'UX **RU-01 à RU-18** et le lexique. Toutes les tâches sont pour **Sonnet** (code et tests). Départ : `main` après la fusion de la vague 4.4 et de CADRAGE-PIVOT.

**À joindre à chaque tâche** : `CLAUDE.md` ; les règles R-1 à R-10 ci-dessus (R-6 et R-10 nouvelles) ; la section 0 de `docs/specs/design/taches-design.md` ; `organisation-par-usage.md` § 2 (règles et protocole de vérification), § 11 (mots, composants, ordre, exceptions) et § 15 (organisation du code) ; le texte complet de la tâche (section « Tâches ajoutées le 01/12, pivot »). Pour toutes : avertir sans bloquer ; signaux d'arrêt jamais repliés ni cachés (RU-04) ; aucun diagnostic ; rien de calculable stocké (R-8) et **aucun champ nouveau** dans le modèle ; hors ligne complet ; jamais de rappel ni de tâche programmée (outil de programmation interdit). Le rapport de livraison joint le relevé du protocole § 2.1 à 390, 768 et 1280 px pour chaque écran touché, et la liste des actions comparées entre 390 et 1280 (RU-07).

**Transition entre les vagues** : jusqu'à PIV-06, le Plan sous 1 024 px reste l'écran Programme ; jusqu'à PIV-07, Aujourd'hui sur large reste le tableau de bord ; jusqu'à PIV-13, le Profil a deux écrans. Entre PIV-06 et PIV-09 ou PIV-10, les vues Phase et Cycle sous 1 024 px restent celles de l'ordinateur, à l'étroit : inconfort assumé, aucune perte. À chaque fusion, l'app reste utilisable au téléphone (séance du jour, déplacer, sauter, renseigner) et aucune donnée ne change de forme.

**Ordre et fichiers** (trois tâches au plus en même temps, règle 1 de l'introduction ; chaque fichier n'a qu'un propriétaire par vague, le README mis à part, R-7) :

| Vague | Tâches en parallèle | Fichiers qui pourraient se croiser, et leur propriétaire dans la vague |
|---|---|---|
| 4b.1 | PIV-01, PIV-02, PIV-03 | `index.css`, `main.tsx`, `ElementsTelephone.tsx` → PIV-01 ; `MiseEnPageTelephone.tsx`, `MiseEnPageBureau.tsx`, `Questions.tsx`, `base.ts` → PIV-03 |
| 4b.2 | PIV-04, PIV-05 | `App.tsx`, `MiseEnPage.tsx` (nouveau), `index.css`, `Aujourdhui.tsx` → PIV-04 ; `Plan.tsx`, `Plan.outils.ts`, `NouveauCycle.tsx`, `VueCycle.tsx`, `VuePhase.tsx`, `VueSemaine.tsx`, `Bibliotheque.tsx` → PIV-05. Fusionner les deux dans la même vague : sans PIV-05, la page Exercices n'a plus d'entrée sur large |
| 4b.3 | PIV-06, PIV-07, PIV-08 | `MiseEnPage.tsx`, `Plan.tsx`, `VueSemaine.tsx`, `FicheSeance.tsx`, `plan.ts` → PIV-06 ; `Aujourdhui.tsx`, `donneesTelephone.ts`, `accueil.outils.ts`, `TableauDeBord.tsx` → PIV-07 ; `App.tsx`, `Feuille.tsx`, `EnTetePage.tsx`, `PanneauLateral.tsx`, `Progression.tsx`, `RenseignerSeance.tsx` → PIV-08. PIV-06 et PIV-07 importent `ElementsTelephone.tsx` sans le modifier ; PIV-08 ne change aucune prop de `Feuille` ni d'`EnTetePage` |
| 4b.4 | PIV-09, PIV-10, PIV-11 | `Plan.tsx`, `VuePhase.tsx`, `VuePhase.outils.ts` → PIV-09 ; `VueCycle.tsx`, `Plan.outils.ts` → PIV-10 ; `Bibliotheque.tsx`, `FicheDetail.tsx`, `ExercicePerso.tsx` → PIV-11 |
| 4b.5 | PIV-12, PIV-13 | `Plan.tsx`, `FicheSeance.tsx`, `RailBibliotheque.tsx`, `PageSeance.tsx` → PIV-12 ; `MiseEnPage.tsx`, `Profil.tsx`, `ProfilFormulaire.tsx`, `Compte.tsx`, `Reglages.tsx` → PIV-13 |
| 4b.6 | PIV-14 seule | elle renomme et déplace des fichiers dans tout `src/` |

Seules PIV-01, PIV-04 et PIV-14 touchent `src/index.css` (R-10) ; les autres écrivent leur CSS dans `src/styles/`.

**Questions pour Arthur** (posées par le cadrage le 01/12). **Réponses d'Arthur le 01/12 : les trois recommandations sont retenues** (décisions H4 à H6 de `docs/decisions-phase-1.md`) :
1. **Noms des destinations** : « Aujourd'hui · Plan · Progression · Profil », et « Exercices » comme page du Plan. Recommandation : les garder (un mot chacun, « Progression » répond à « Ma progression » du carrefour, et « Suivre » resterait ambigu avec « Suivre ma séance »).
2. **Une séance renseignée après coup** (U-02) compte dans les quotas et la règle des 48 h comme si elle avait été faite en entier ; les 48 h partent de l'heure où tu la renseignes (un avertissement de trop est possible, jamais un de moins) ; hors plan, un effort de 7 ou plus en fait une séance dure. Recommandation : oui, par prudence (CLAUDE.md : valeurs par défaut prudentes).
3. **Début de la semaine réelle** : après l'audit de fin de phase 4 bis, ou dès la vague 4b.3 (carrefour, semaine en liste et page de séance au téléphone), en acceptant que les vues Phase et Cycle, l'éditeur de séance et le Profil soient encore à l'étroit ? Recommandation : après l'audit (H3) ; t'entraîner avec l'app entre-temps reste sans risque.

## Vague 4b.1

#### PIV-01 · Composants communs : repli, feuille, en-tête de page — vague 4b.1
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#piv-01-texte-complet)
- **Fichiers** : créer `src/composants/Repli.tsx`, `src/composants/Feuille.tsx`, `src/composants/EnTetePage.tsx`, `src/composants/communs.test.tsx` ; modifier `src/composants/Icone.tsx`, `src/ecrans/ElementsTelephone.tsx` (`ContenuFiche` seulement), `src/index.css`, `src/main.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 et H2 ; `organisation-par-usage.md` § 4.3, § 11.2, § 15). En parallèle de PIV-02 et PIV-03 : aucun fichier commun.

#### PIV-02 · Accueil carrefour : état du jour, arrêts de la semaine, ligne « Mon plan » (fonctions pures) — vague 4b.1
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#piv-02-texte-complet)
- **Fichiers** : créer `src/ecrans/accueil.outils.ts`, `src/ecrans/accueil.outils.test.ts`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 ; § 5.2). En parallèle de PIV-01 et PIV-03.

#### PIV-03 · Progression et « Renseigner une séance » (U-02) — vague 4b.1
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#piv-03-texte-complet)
- **Fichiers** : renommer `src/ecrans/Historique.tsx` en `src/ecrans/Progression.tsx` ; créer `src/ecrans/Progression.outils.ts` (+ test), `src/ecrans/RenseignerSeance.tsx`, `src/ecrans/RenseignerSeance.outils.ts` (+ test), `src/donnees/enregistrerSeance.test.ts`, `src/styles/progression.css` ; modifier `src/donnees/base.ts` (`enregistrerSeance`), `src/ecrans/Questions.tsx`, `src/ecrans/Debrief.tsx`, `src/miseEnPage/MiseEnPageTelephone.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 : « Suivre ») ; § 8. En parallèle de PIV-01 et PIV-02 : elle n'emploie pas encore `Repli` ni `EnTetePage` (PIV-08 y passera).

## Vague 4b.2

#### PIV-04 · Navigation : quatre espaces, une barre, à toutes les largeurs — vague 4b.2
- **Modèle** : Sonnet · **Dépend de** : PIV-01, PIV-03 · **Texte** : [plus bas](#piv-04-texte-complet)
- **Fichiers** : créer `src/miseEnPage/MiseEnPage.tsx`, `src/composants/BarreNavigation.tsx`, `src/composants/BarreNavigation.test.tsx`, `src/miseEnPage/espaceAdresse.ts` (+ test), `src/styles/navigation.css` ; modifier `src/App.tsx`, `src/miseEnPage/navigation.ts`, `src/miseEnPage/miseEnPage.test.ts`, `src/miseEnPage/useEcranLarge.ts`, `src/ecrans/Aujourdhui.tsx` (props et transition), `src/index.css` ; supprimer `src/miseEnPage/MiseEnPageTelephone.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`, `src/composants/BarreBureau.tsx`, `src/miseEnPage/rubriqueAdresse.ts` (+ test).

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 ; § 3, § 4). Remplace la mise en page de F2-14. En parallèle de PIV-05 : aucun fichier commun.

#### PIV-05 · Plan : la coquille commune (cycle montré, vue par défaut, deux chemins, page Exercices, mots) — vague 4b.2
- **Modèle** : Sonnet · **Dépend de** : PIV-01 · **Texte** : [plus bas](#piv-05-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/Plan.tsx`, `Plan.outils.ts` (+ test), `NouveauCycle.tsx`, `VueCycle.tsx`, `VuePhase.tsx`, `VueSemaine.tsx`, `Bibliotheque.tsx` ; créer `src/ecrans/plan/CommentPreparer.tsx`, `src/styles/plan.css`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 : « Préparer » ; § 7.1 à 7.3, 7.12, 7.13). En parallèle de PIV-04.

## Vague 4b.3

#### PIV-06 · La séance du plan : semaine en liste, page de séance, actions à toutes les largeurs — vague 4b.3
- **Modèle** : Sonnet · **Dépend de** : PIV-01, PIV-04, PIV-05 · **Texte** : [plus bas](#piv-06-texte-complet)
- **Fichiers** : créer `src/ecrans/plan/SemaineEtroite.tsx`, `PageSeance.tsx`, `ActionsSeance.tsx`, `ActionsSeance.test.tsx`, `AjouterSeanceType.tsx`, `semaine.outils.ts` (+ test), `src/styles/plan-semaine.css` ; modifier `src/ecrans/bureau/Plan.tsx`, `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/donnees/plan.ts` (+ test), `src/miseEnPage/MiseEnPage.tsx` ; supprimer `src/ecrans/Programme.tsx`, `Programme.outils.ts` (+ test).

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 ; § 7.6, 7.7, 7.13, 7.14). Reprend C-05 et l'aperçu de T-07 à toutes les largeurs. En parallèle de PIV-07 et PIV-08.

#### PIV-07 · Accueil carrefour (U-01) — vague 4b.3
- **Modèle** : Sonnet · **Dépend de** : PIV-01, PIV-02, PIV-03, PIV-04 · **Texte** : [plus bas](#piv-07-texte-complet)
- **Fichiers** : modifier `src/ecrans/Aujourdhui.tsx`, `src/ecrans/donneesTelephone.ts`, `src/ecrans/accueil.outils.ts` (+ test, ajouts seulement) ; créer `src/ecrans/BlocMonPlan.tsx`, `src/ecrans/BlocMaProgression.tsx`, `src/ecrans/accueil.test.tsx`, `src/styles/accueil.css` ; supprimer `src/ecrans/bureau/TableauDeBord.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 : accueil carrefour ; § 5). Fusionne T-06 et O-02 (D-19). En parallèle de PIV-06 et PIV-08.

#### PIV-08 · Retour du système — vague 4b.3
- **Modèle** : Sonnet · **Dépend de** : PIV-01, PIV-03, PIV-04 · **Texte** : [plus bas](#piv-08-texte-complet)
- **Fichiers** : créer `src/miseEnPage/retour.ts` (+ test) ; modifier `src/composants/Feuille.tsx`, `src/composants/EnTetePage.tsx`, `src/composants/PanneauLateral.tsx`, `src/App.tsx`, `src/ecrans/Progression.tsx`, `src/ecrans/RenseignerSeance.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; RU-09). En parallèle de PIV-06 et PIV-07.

## Vague 4b.4

#### PIV-09 · Vue Phase étroite — vague 4b.4
- **Modèle** : Sonnet · **Dépend de** : PIV-06 · **Texte** : [plus bas](#piv-09-texte-complet)
- **Fichiers** : créer `src/ecrans/plan/PhaseEtroite.tsx`, `src/ecrans/plan/PhaseEtroite.test.tsx`, `src/styles/plan-phase.css` ; modifier `src/ecrans/bureau/VuePhase.tsx`, `VuePhase.outils.ts` (+ test), `src/ecrans/bureau/Plan.tsx` (choix de la version seulement).

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; § 7.5). En parallèle de PIV-10 et PIV-11.

#### PIV-10 · Vue Cycle étroite — vague 4b.4
- **Modèle** : Sonnet · **Dépend de** : PIV-06 · **Texte** : [plus bas](#piv-10-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/VueCycle.tsx`, `src/ecrans/bureau/Plan.outils.ts` (+ test) ; créer `src/styles/plan-cycle.css`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; § 7.4). En parallèle de PIV-09 et PIV-11.

#### PIV-11 · Exercices, fiche et exercice perso en étroit — vague 4b.4
- **Modèle** : Sonnet · **Dépend de** : PIV-05, PIV-06 · **Texte** : [plus bas](#piv-11-texte-complet)
- **Fichiers** : modifier `src/ecrans/bureau/Bibliotheque.tsx`, `src/ecrans/bureau/FicheDetail.tsx`, `src/ecrans/bureau/ExercicePerso.tsx` ; créer `src/styles/exercices.css`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; § 7.10). En parallèle de PIV-09 et PIV-10.

## Vague 4b.5

#### PIV-12 · Éditeur de séance en page et « Ajouter un exercice » (U-05) — vague 4b.5
- **Modèle** : Sonnet · **Dépend de** : PIV-06, PIV-09 · **Texte** : [plus bas](#piv-12-texte-complet)
- **Fichiers** : créer `src/ecrans/plan/EditeurSeance.tsx`, `src/ecrans/plan/AjouterExercice.tsx`, `src/styles/plan-editeur.css` ; modifier `src/composants/FicheSeance.tsx`, `src/composants/FicheSeance.test.tsx`, `src/composants/RailBibliotheque.tsx`, `src/ecrans/plan/PageSeance.tsx`, `src/ecrans/bureau/Plan.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; § 7.8, 7.9). En parallèle de PIV-13.

#### PIV-13 · Profil unifié — vague 4b.5
- **Modèle** : Sonnet · **Dépend de** : PIV-01, PIV-04 · **Texte** : [plus bas](#piv-13-texte-complet)
- **Fichiers** : modifier `src/ecrans/Profil.tsx`, `src/ecrans/ProfilFormulaire.tsx`, `src/ecrans/bureau/Reglages.outils.ts` (commentaires), `src/ecrans/Compte.tsx` (un texte), `src/miseEnPage/MiseEnPage.tsx` ; créer `src/ecrans/ProfilSections.tsx`, `src/ecrans/Profil.outils.ts` (+ test), `src/styles/profil.css` ; supprimer `src/ecrans/bureau/Reglages.tsx`.

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11 ; § 10). Fusionne T-14 et O-12 (D-20). En parallèle de PIV-12.

## Vague 4b.6

#### PIV-14 · Textes, commentaires et noms : plus de « bureau » ni de « téléphone » — vague 4b.6
- **Modèle** : Sonnet · **Dépend de** : PIV-01 à PIV-13 · **Texte** : [plus bas](#piv-14-texte-complet)
- **Fichiers** : déplacements et renommages listés dans le texte complet ; textes et commentaires dans tout `src/` ; `src/index.css` (règles devenues inutiles).

> **Amendements de consolidation** : tâche nouvelle (pivot 30/11, H1 ; § 14). Seule dans sa vague : elle touche beaucoup de fichiers.

## Vague 4b.7 — corrections de l'audit de fin de phase 4 bis (consolidation 02/12)

Rapport : `docs/audits/audit-phase-4-bis.md` (1er décembre ; 0 bloquant, 4 importants, 11 mineurs ; preuves dans `docs/audits/preuves-phase-4-bis/`). Décisions et textes : amendements « (consolidation 02/12, audit phase 4 bis) » des spécifications (point 16 de l'introduction ; d'abord l'encadré du 02/12 de `organisation-par-usage.md`). Les sept tâches sont pour **Sonnet** (code et tests). Départ : `main` au commit `9f55651` ou après, avec ce cadrage (SPEC-AUDIT4BIS) fusionné. La semaine réelle commence quand la vague est en ligne (question 1 ci-dessous).

**Constats et décisions** (« maintenant » = avant la semaine réelle d'Arthur sur le téléphone seul) :

| Constat | Décision | Raison | Tâche |
|---|---|---|---|
| **I-1** Vue Cycle étroite : 104 signaux d'arrêt en entier avec une douleur ; une ligne sur large | Maintenant | La vue Cycle devient inutilisable au téléphone tant qu'une douleur est ouverte, et la répétition use la confiance dans les signaux. Règle tranchée : dans une vue d'ensemble, les arrêts sont regroupés (nombre en brique, repère de semaine) ; ils restent en entier dans la semaine, sur la séance, au carrefour et avant de commencer (RU-04 amendée) | AUD4B-01 |
| **I-2** « Ajouter une séance » pose la séance sur un jour passé (Semaine, Phase) | Maintenant | C'est le gros bouton de « Préparer au téléphone » : la séance naît « Manquée », ne se déplace plus et fausse le carrefour. Premier jour libre à partir d'aujourd'hui ; pas de bouton d'ajout sur un jour passé | AUD4B-02 (Semaine), AUD4B-03 (Phase) |
| **I-3** Lancer depuis le Plan saute les contrôles du jour (J-05, signal de douleur) | Maintenant | Sécurité : les contrôles du jour doivent être vus avant l'effort, quel que soit le chemin. Feuille « Avant de commencer », seulement s'il y a quelque chose à lire, jamais bloquante | AUD4B-04 |
| **I-4** Le retour du système quitte l'app sur quatre écrans ; « Nouveau cycle » perd sa saisie | Maintenant | Sur Android ou dans un navigateur, une forme du jour ou une douleur en cours se perd. Correction locale, même règle partout (§ 4.4) | AUD4B-06 ; AUD4B-01 pour les deux fenêtres de la vue Cycle |
| **M-1** RU-03 : plus de 5 blocs (vue Cycle, U-02, Nouveau cycle) | Maintenant, par la règle | La spécification se contredisait. Un en-tête de vue et l'en-tête commun du Plan forment un bloc ; un formulaire sort de la limite (champs dans l'ordre, action à la fin). Avec I-1, la vue Cycle tient en 5 blocs | RU-03 amendée ; vérifiée par AUD4B-01 |
| **M-2** Vue Phase étroite sans « + » par jour | Maintenant | Écart RU-07 non admis ; même fichier que I-2 (Phase), coût faible | AUD4B-03 |
| **M-3** Deux brouillons : le plus ancien inatteignable ; aucun écran pour supprimer un brouillon | Plus tard : tâche à part, au cadrage de la phase 5 | Fonction nouvelle (« Mes cycles » : ouvrir chaque cycle, supprimer un brouillon) qui demande une décision de conception ; elle devient nécessaire quand l'entraîneur et l'import créeront des brouillons (phase 5). Parade simple pour la semaine | — |
| **M-4** Séance d'un brouillon lançable ; « BROUILLON » absent de sa page | Maintenant | Contraire à OU § 7.12 et RU-04 : la séance s'enregistrait liée au brouillon | AUD4B-02 |
| **M-5** Bouton de la séance du jour sous la barre du bas (390, avec l'invitation) | Maintenant | « La séance du jour à un toucher » (OU § 5) ; il suffit de déplacer l'invitation et la séance manquée après la séance | AUD4B-05 |
| **M-6** Rechargement avec une feuille ouverte : deux « Précédent » sans effet | Maintenant | Même fichier que I-4 (`retour.ts`) ; la même règle (entrée orpheline sautée) évite aussi l'entrée orpheline que la correction de I-4 laisserait quand deux écrans se ferment dans le même tour | AUD4B-06 |
| **M-7** Carrefour : arrêts d'une séance déjà passée en tête | Maintenant | Trois écrans à défiler avant la séance du jour, pour une séance qui ne peut plus se faire ; filtre simple | AUD4B-05 |
| **M-8** Tests dépendants de la finesse de l'horloge | Maintenant | Un lancer raté bloque une livraison ; tests seulement | AUD4B-07 |
| **M-9** Texte de « Valider le cycle ? » | Maintenant | Une ligne, dans le fichier de I-1 | AUD4B-01 |
| **M-10** « Stop, ça fait mal » à 48 px sur les séances | Maintenant | RU-02 et `DESIGN.md` : 64 px pour une action de séance (doigts magnésiés) ; c'est le bouton de sécurité | AUD4B-07 |
| **M-11** Vulnérabilités des outils de développement | Plus tard : tâche à part, au cadrage de la phase 5 | Rien n'arrive sur le téléphone (`npm audit --omit=dev` : 0). `npm audit fix` toucherait Vite, Workbox et le plugin PWA : on ne change pas le service worker juste avant la semaine réelle | — |
| Hors périmètre : séance en cours perdue si l'app est rechargée ou fermée par le système | Plus tard : tâche à part, pas la phase 5 | Fonction nouvelle (garder l'état d'une séance en cours et la reprendre), à concevoir ; déjà le cas avant la phase 4 bis ; U-02 sert de rattrapage. La semaine dira si ça arrive (question 2) | — |

**Ordre et fichiers** (trois tâches au plus en même temps, règle 1 de l'introduction). Les sept tâches n'ont **aucun fichier commun** (le README mis à part, R-7) : n'importe lesquelles peuvent tourner ensemble. L'ordre conseillé donne la priorité à la sécurité, puis à ce qu'Arthur touchera le plus.

| Lot | Tâche | Fichiers (seul propriétaire dans la vague) |
|---|---|---|
| 1 | AUD4B-04 (I-3) | `src/ecrans/plan/AvantDeCommencer.tsx` et `AvantDeCommencer.test.tsx` (nouveaux), `src/ecrans/plan/Plan.tsx`, `src/ecrans/controlesDuJour.ts` (+ test) |
| 1 | AUD4B-02 (I-2 Semaine, M-4) | `src/ecrans/plan/semaine.outils.ts` (+ test), `SemaineEtroite.tsx`, `VueSemaine.tsx`, `ActionsSeance.tsx` (+ test), `PageSeance.tsx` |
| 1 | AUD4B-01 (I-1, M-9, M-1, I-4 en partie) | `src/ecrans/plan/VueCycle.tsx`, `VueCycle.test.tsx` (nouveau), `Plan.outils.ts` (+ test), `src/styles/plan-cycle.css` |
| 2 | AUD4B-05 (M-7, M-5) | `src/ecrans/accueil.outils.ts` (+ test), `src/ecrans/Aujourdhui.tsx`, `src/styles/accueil.css` |
| 2 | AUD4B-03 (I-2 Phase, M-2) | `src/ecrans/plan/VuePhase.outils.ts` (+ test), `PhaseEtroite.tsx` (+ test), `VuePhase.tsx`, `src/styles/plan-phase.css` |
| 2 | AUD4B-06 (I-4, M-6) | `src/miseEnPage/retour.ts` (+ test), `src/main.tsx`, `src/composants/Confirmation.tsx`, `src/ecrans/FormeDuJour.tsx`, `src/ecrans/DeclarerDouleur.tsx`, `src/ecrans/plan/NouveauCycle.tsx`, `NouveauCycle.outils.ts` (+ test) |
| au premier créneau libre | AUD4B-07 (M-8, M-10) | `src/donnees/formes.test.ts`, `src/donnees/plan.test.ts`, `src/synchro/synchro.test.ts`, `src/index.css` (et, seulement si la contre-épreuve les fait tomber, `src/donnees/stockage.test.ts`, `src/donnees/repriseDouleurs.test.ts`, `src/synchro/reprise.test.ts`) |

Aucune tâche ne touche `src/App.tsx`, `src/composants/Feuille.tsx`, `EnTetePage.tsx`, `PanneauLateral.tsx`, `src/miseEnPage/MiseEnPage.tsx`, `src/regles/`, `src/donnees/modele.ts` ni un fichier de code de `src/donnees/` ou `src/synchro/`. Seule AUD4B-07 touche `src/index.css` (R-10). **Aucun champ nouveau** : « Avant de commencer », l'état de brouillon d'une séance et les marques d'historique se calculent ou vivent dans l'historique du navigateur, rien n'est stocké (R-8).

**Contre-épreuve** (chaque tâche) : rejouer le script de preuve de l'audit nommé dans son texte. Copier `docs/audits/preuves-phase-4-bis/lib.mjs.txt` et le script dans un dossier hors du dépôt (par exemple `/home/claude/audits/aud4b-0x/`), sans le `.txt` ; dans `lib.mjs`, faire pointer `DOSSIER` vers ce dossier (avec un sous-dossier `captures/`) ; lancer `npx vite --port 5420` dans la copie de travail (5421 `vite preview` pour `hors-ligne.mjs`, 5422 avec la configuration fictive de `carrefour-comptes.mjs`), puis `node <script>.mjs` (Playwright de `/opt/npm-tools`, comme l'audit). Si un sélecteur ne correspond plus à cause de la correction (une feuille de plus, une phrase changée), l'adapter **dans la copie seulement** et le dire. Joindre la sortie au rapport de livraison, avec l'avant (le résultat de l'audit) et l'après.

**Questions pour Arthur** (consolidation 02/12) ; en attendant sa réponse, les recommandations s'appliquent :
1. **Début de la semaine réelle** : quand la vague 4b.7 est en ligne, ou tout de suite avec les sept parades du rapport d'audit ? Recommandation : quand la vague est en ligne (deux lots de trois tâches et une petite) ; les quatre constats importants touchent exactement ce que la semaine doit éprouver (préparer au téléphone, lancer depuis le Plan, la vue Cycle avec une douleur).
2. **Reprise d'une séance interrompue** (l'app fermée par le téléphone pendant une séance perd la séance) : la concevoir avant la semaine, ou après, selon ce que tu notes ? Recommandation : après ; garder l'app au premier plan et, au besoin, « Renseigner une séance » suffit pour une semaine d'essai, et la semaine dira si ça arrive vraiment.
3. **Signaux d'arrêt dans la vue Cycle** (RU-04 amendée) : on les regroupe (nombre en brique, repère sur chaque semaine, « Ouvrir la semaine ») au lieu de les répéter en entier ; ils restent en entier dans la semaine, sur la séance, au carrefour et dans « Avant de commencer ». D'accord ? Recommandation : oui ; c'était déjà la forme sur grand écran et dans la vue Phase, et le signal de ta douleur reste en tête du carrefour.

#### AUD4B-01 · Vue Cycle : signaux d'arrêt regroupés, texte de « Valider le cycle », retour dans ses fenêtres (I-1, M-9, M-1, I-4) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-01-texte-complet)
- **Fichiers** : modifier `src/ecrans/plan/VueCycle.tsx`, `src/ecrans/plan/Plan.outils.ts`, `src/ecrans/plan/Plan.outils.test.ts` ; créer `src/ecrans/plan/VueCycle.test.tsx` ; `src/styles/plan-cycle.css` si un style manque. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-1, M-1, M-9, I-4 pour les deux fenêtres de la vue Cycle ; OU RU-03, RU-04, § 7.4, § 7.12 et § 4.4 consolidés le 02/12). Lot 1, en parallèle de n'importe quelle autre : aucun fichier commun.

#### AUD4B-02 · Vue Semaine : « Ajouter une séance » à partir d'aujourd'hui ; séance d'un cycle en brouillon (I-2, M-4) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-02-texte-complet)
- **Fichiers** : modifier `src/ecrans/plan/semaine.outils.ts`, `src/ecrans/plan/semaine.outils.test.ts`, `src/ecrans/plan/SemaineEtroite.tsx`, `src/ecrans/plan/VueSemaine.tsx`, `src/ecrans/plan/ActionsSeance.tsx`, `src/ecrans/plan/ActionsSeance.test.tsx`, `src/ecrans/plan/PageSeance.tsx`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-2 pour la vue Semaine, M-4 ; OU § 7.6, § 7.7 et § 7.12 consolidés le 02/12). Lot 1.

#### AUD4B-03 · Vue Phase : « Ajouter une séance » à partir d'aujourd'hui ; un bouton par jour libre en étroit (I-2, M-2) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-03-texte-complet)
- **Fichiers** : modifier `src/ecrans/plan/VuePhase.outils.ts`, `src/ecrans/plan/VuePhase.outils.test.ts`, `src/ecrans/plan/PhaseEtroite.tsx`, `src/ecrans/plan/PhaseEtroite.test.tsx`, `src/ecrans/plan/VuePhase.tsx`, `src/styles/plan-phase.css`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-2 pour la vue Phase, M-2 ; OU § 7.5 consolidé le 02/12). Lot 2.

#### AUD4B-04 · « Avant de commencer » : les contrôles du jour quand on lance depuis le Plan (I-3) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-04-texte-complet)
- **Fichiers** : créer `src/ecrans/plan/AvantDeCommencer.tsx`, `src/ecrans/plan/AvantDeCommencer.test.tsx` ; modifier `src/ecrans/controlesDuJour.ts`, `src/ecrans/controlesDuJour.test.ts`, `src/ecrans/plan/Plan.tsx`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-3 ; OU § 7.7, § 4.3, § 9 et `moteur-verification.md` B.8 consolidés le 02/12). Lot 1, en premier : c'est la correction de sécurité.

#### AUD4B-05 · Carrefour : arrêts des seules séances à venir, séance du jour plus haut (M-7, M-5) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-05-texte-complet)
- **Fichiers** : modifier `src/ecrans/accueil.outils.ts`, `src/ecrans/accueil.outils.test.ts`, `src/ecrans/Aujourdhui.tsx` ; `src/styles/accueil.css` si un espacement manque. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit M-7, M-5 ; OU § 5.1 consolidé le 02/12). Lot 2.

#### AUD4B-06 · Retour du système : saisies, fenêtres et rechargement (I-4, M-6) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-06-texte-complet)
- **Fichiers** : modifier `src/miseEnPage/retour.ts`, `src/miseEnPage/retour.test.ts`, `src/main.tsx`, `src/composants/Confirmation.tsx`, `src/ecrans/FormeDuJour.tsx`, `src/ecrans/DeclarerDouleur.tsx`, `src/ecrans/plan/NouveauCycle.tsx`, `src/ecrans/plan/NouveauCycle.outils.ts`, `src/ecrans/plan/NouveauCycle.outils.test.ts`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit I-4, M-6 ; OU RU-09 et § 4.4 consolidés le 02/12). Lot 2.

#### AUD4B-07 · Tests à l'horloge fixée ; « Stop, ça fait mal » à 64 px (M-8, M-10) — vague 4b.7
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [plus bas](#aud4b-07-texte-complet)
- **Fichiers** : modifier `src/donnees/formes.test.ts`, `src/donnees/plan.test.ts`, `src/synchro/synchro.test.ts`, `src/index.css` ; seulement si la contre-épreuve les fait tomber : `src/donnees/stockage.test.ts`, `src/donnees/repriseDouleurs.test.ts`, `src/synchro/reprise.test.ts`. Rien d'autre.

> **Amendements de consolidation** : tâche nouvelle (audit M-8, M-10 ; OU § 9 et `DESIGN.md` consolidés le 02/12). Au premier créneau libre : aucun fichier commun avec les autres.

## Vague 4b.8 — reprendre une séance interrompue (décision H10, 07/12)

Spécification complète, tâches et contre-épreuve : `docs/specs/reprise-seance.md` (elle fait foi ; aucun amendement ailleurs). Sonnet, l'une après l'autre (REP-03 et REP-04 touchent tous deux `App.tsx`).

| Ordre | Tâche | Fichiers |
|---|---|---|
| 1 | REP-01 · Garder une séance en cours : le document et ses fonctions pures | `src/donnees/seanceEnCours.ts` (+ test) |
| 2 | REP-02 · Les écrans de séance reprennent un état | `SeanceSolo.tsx`, `SeanceGroupe.tsx`, `SeanceEnBref.tsx` |
| 3 | REP-03 · L'app garde, rouvre et efface la séance | `src/App.tsx` |
| 4 | REP-04 · La fiche « Séance pas terminée » au carrefour | `Aujourdhui.tsx`, `accueil.outils.ts` (+ test), `App.tsx` |

## Fin de phase 4 bis

**Audit** (Fable ; sans crédits d'usage, Opus effort élevé, `CLAUDE.md`) :
1. **Règles d'UX** : les 18 règles RU sur chaque écran du tableau du § 6, à 360, 390, 768, 1024 et 1280 px (protocole § 2.1 ; relevés joints) ; RU-03 compté à 390 ; RU-11 sur iPhone.
2. **Cohérence** (RU-07, § 11) : listes d'actions comparées entre 390 et 1280 pour le carrefour, les trois vues du Plan, la page de séance et la fiche, l'éditeur, les Exercices, la Progression, U-02 et le Profil ; seules les exceptions du § 11.5 diffèrent ; mots du § 11.1 partout.
3. **Sécurité** : aucun signal d'arrêt replié ni caché, à aucune largeur ; « Stop, ça fait mal », « À respecter » et le rappel du bloc à toutes les largeurs ; une séance lancée depuis l'ordinateur passe par les mêmes contrôles du jour ; aucun bouton désactivé par un avertissement.
4. **Données** : aucun champ nouveau (`architecture-v2.md` § 3) ; une séance renseignée après coup (U-02) porte les marqueurs de la version, compte une seule fois, et n'est jamais proposée deux fois ; une seule façon d'écrire le plan (§ 7.14) ; règle « dernière modification gagne » rejouée sur le cas nouveau : deux appareils qui modifient hors ligne le contenu de la même séance.
5. **Textes et noms** : `grep` de PIV-14 ; aucun texte ne renvoie à un appareil.
6. **Hors ligne** complet ; **retour du système** : aucune séance perdue.

(consolidation 02/12) **Audit fait** : `docs/audits/audit-phase-4-bis.md` (1er décembre), prêt pour la semaine réelle sur le téléphone seul, avec réserves (0 bloquant, 4 importants, 11 mineurs). Corrections : vague **4b.7** (AUD4B-01 à AUD4B-07), en ligne **avant** la semaine réelle (H6 ; question 1 de la vague 4b.7). Le gérant vérifie chaque livraison contre les amendements « (consolidation 02/12, audit phase 4 bis) » et rejoue sa contre-épreuve. Reportés, avec leur raison (vague 4b.7, « Constats et décisions ») : M-3, M-11 et la reprise d'une séance interrompue.

**Avant la semaine réelle** (Arthur) : sur le téléphone, toucher « Nouvelle version disponible · Mettre à jour » ; faire une sauvegarde (Profil → À savoir et données → « Sauvegarder mes données ») ; si les étapes 1 à 3 de « Avant la semaine réelle » de la fin de phase 4 ne sont pas faites, les faire.

(consolidation 02/12) **Quand la vague 4b.7 est en ligne**, avant le premier jour : les mêmes gestes (mettre à jour, puis sauvegarder) ; si le vrai cycle est encore un brouillon, le valider (« Valider le cycle ») avant la première séance : une séance de brouillon ne se lance plus (M-4).

(consolidation 02/12) **Parades qui restent pendant la semaine.** La vague 4b.7 lève les parades 1 à 4 du rapport d'audit et la moitié de la 5 (« ne pas lancer une séance d'un brouillon ») ; la 7 devient l'étape ci-dessus. Il reste :
1. **Ne pas créer de second cycle brouillon** (M-3, reporté). S'il en existe deux, le plus ancien n'est plus atteignable depuis le Plan ; le cycle en cours n'en est pas gêné.
2. **Pendant une séance, garder l'app au premier plan** (hors ligne compris ; éviter d'ouvrir une app lourde, appareil photo ou jeu). Si elle se ferme ou se recharge, la séance est perdue : la renseigner ensuite par Progression → « Renseigner une séance » ; elle comptera comme faite (U-02). Noter chaque fois que ça arrive (question 2 de la vague 4b.7).
3. **Noter** si la page s'agrandit au toucher d'un champ, ou si quelque chose passe sous l'encoche ou sous la barre d'accueil de l'iPhone (RU-11, RU-13 : jamais vus sur un vrai iPhone), et si le Plan ou le carrefour met du temps à se mettre à jour après un changement (OU § 14).
Si la semaine commence avant que la vague 4b.7 soit en ligne (réponse d'Arthur à la question 1), les sept parades du rapport d'audit s'appliquent telles quelles.

**Semaine réelle sur le téléphone seul** (H3 ; remplace celle de la fin de phase 4 et en reprend les vérifications) : 7 jours sans ouvrir l'ordinateur.
- **Préparer** au téléphone : créer ou ajuster le cycle (« Proposer un plan » si besoin) ; modifier au moins une séance (nom ou dureté, un exercice ajouté par « Ajouter un exercice », un exercice remplacé) ; déplacer une séance ; en sauter une, puis annuler le saut.
- **Faire** chaque jour depuis Aujourd'hui : la séance du jour en un toucher, à son niveau (au moins une séance simple ou en grandes lignes, une détaillée, une en groupe avec mini-bloc si le plan en a) ; une séance à la salle en mode avion, puis le retour du réseau ; « Stop, ça fait mal » visible ; le rappel du bloc au début d'une séance de bloc limite.
- **Suivre** : une séance faite sans l'app, renseignée le soir ou le lendemain (U-02) : « Faite » partout, comptée une fois ; le résumé de la semaine dans Progression ; la forme du jour un matin, et un jour de repos ; une douleur déclarée puis marquée résolue (une vraie, ou une déclarée pour l'essai et résolue aussitôt).
- **Noter** chaque fois qu'un écran est trop chargé, qu'il faut chercher un bouton, qu'une information manque ou qu'un écran est lent après un changement (H2) : ces notes sont la matière de la suite.
- **En fin de semaine**, une soirée sur l'ordinateur : tout ce qui a été fait au téléphone est là (avec un compte) ; une séance lancée depuis Aujourd'hui sur l'ordinateur, puis « Quitter ».
- Les points « En plus » de la fin de phase 4 (mini-bloc, S-06 en signal d'arrêt, forme du jour un jour de repos, rappel du bloc à chaque niveau) font partie de cette semaine.
- (consolidation 02/12) **En plus, grâce à la vague 4b.7** : ajouter une séance par « Ajouter une séance » dans la vue Semaine et dans la vue Phase (elle tombe aujourd'hui ou après) ; lancer au moins une séance depuis le Plan, un jour où la forme du jour a été remplie (« Avant de commencer » doit la rappeler) ; avec la douleur déclarée pour l'essai, ouvrir la vue Cycle avant de la marquer résolue (les signaux d'arrêt regroupés, la vue lisible).

(consolidation 02/12) **En plus, pour la vérification de la vague 4b.7** (le gérant, sur `main` après la dernière fusion de la vague) : les contre-épreuves des sept tâches, avec les scripts de `docs/audits/preuves-phase-4-bis/` : `securite.mjs` (vue Cycle : aucun arrêt en entier ; les autres lignes inchangées), `securite-j05.mjs` (« Avant de commencer » à 390 et 1280), `parcours-390.mjs` (nouvelle séance posée aujourd'hui ou après, aucun « pas faite » ensuite), `constats-connus.mjs` (cas 2 à 5), `carrefour-signaux.mjs`, `carrefour-comptes.mjs`, `retour-systeme.mjs` (aucun écran ouvert ne fait plus quitter l'app), `releves.mjs` (RU-03 amendée sur la vue Cycle, RU-07 sur la vue Phase), `seance-largeurs.mjs` (« Stop » de 64 px), `hors-ligne.mjs` (inchangé) ; la contre-épreuve de M-8 ; `npm run test` cinq fois de suite.

---

# Phase 5 — Assistant IA

**[ARTHUR] avant la vague 5.1** : créer sa propre clé API dans la Console Claude, dédiée à l'app, avec une date d'expiration et une limite de dépense. Guide pas à pas : `docs/cle-api.md` (écrit par C-06 ; en attendant, `docs/architecture-v2.md` § 5.2). Chaque ami fera de même pour lui.

(consolidation 02/12, audit de fin de phase 4 bis) **Au cadrage de la phase 5**, deux tâches à part à spécifier avant les vagues qui créent des brouillons : **« Mes cycles »** (M-3 : voir et ouvrir chaque cycle, supprimer un brouillon ; aujourd'hui, au-delà de deux cycles, un brouillon n'est plus atteignable et aucun ne se supprime ; l'entraîneur et l'import en créeront) et **la mise à jour des outils de développement** (M-11 : `npm audit fix` sans `--force`, puis build, service worker et hors ligne vérifiés sur la version construite). La **reprise d'une séance interrompue** (hors périmètre de l'audit) se décide avec les notes de la semaine réelle (question 2 de la vague 4b.7) : tâche à part, sans lien avec l'entraîneur.

## Vague 5.1

#### E-11 · Format et validation des réponses de l'assistant
- **Modèle** : Sonnet · **Dépend de** : — · **Texte** : [taches-entrainement.md, E-11](specs/entrainement/taches-entrainement.md#e-11--format-et-validation-des-réponses-de-lassistant)
- **Fichiers** : créer `src/assistant/format.ts`, `validerReponse.ts`, `validerReponse.test.ts`.

> **Amendements de consolidation**
> 1. D.4 consolidé : l'accent d'un brouillon de phase accepte `'technique'` (B13). Les clés JSON (`blocs`, `type: 'bloc'`) restent (R-2).
> 2. (consolidation 18/11, F4) Troisième forme de `SeanceBrouillon` (séance résumée : `niveau`, `recommandation`, `parties`) et règle **F-9** (D.4 consolidé). Tests : simple à 2 parties → A-01 ; partie avec un `ficheId` absent de la banque → A-02 ; recommandation de 121 caractères → A-01.
> 3. (consolidation 24/11, F5 et F6) Règle **F-10** (D.4 consolidé) : l'assistant ne choisit jamais le niveau. `IdsAutorises` reçoit deux champs, tirés du contexte envoyé : `niveauDetail: NiveauDetail` (`contexte.niveauDetail`) et `niveauxSeancesAVenir: Map<string, NiveauDetail>` (id → `niveau` de `planEnCours.seancesAVenir`). Niveau attendu : celui de la séance visée pour le `par` d'un `remplacer_seance`, `niveauDetail` partout ailleurs. Une séance résumée dont le `niveau` diffère du niveau attendu, ou toute séance résumée quand le niveau attendu est `detaille` → `invalide`, `A-01`, erreur « séance du jeudi : niveau simple reçu, grandes_lignes attendu » (ou « séance du jeudi : séance résumée, detaille attendu »). Séances types et séances par étapes : acceptées à tous les niveaux. Tests : contexte `grandes_lignes`, semaine avec une séance résumée `simple` → `A-01`, erreur contenant « simple » et « grandes_lignes » ; contexte `detaille` (brouillon de cycle) avec une séance résumée → `A-01` ; `remplacer_seance` sur une séance de niveau `simple` dans un cycle `grandes_lignes`, `par` résumée `simple` à 1 partie → `ok`, même `par` en `grandes_lignes` à 3 parties → `A-01` ; exemple 1 de D.9 avec `niveauDetail: 'simple'` → `ok`. Les tests de l'amendement 2 prennent comme `niveauDetail` le niveau de la séance testée. E-11 est en cours : à intégrer avant sa livraison ; si elle est déjà fusionnée, petite reprise de `validerReponse.ts` après elle, sans tâche nouvelle.
> 4. (livraison 25/11, validé par le gérant) Bornes non chiffrées par la spec, choisies prudemment : séries 1 à 20, repos 0 à 1 200 s, durée d'étape 1 à 180 min, blocs 1 à 20, essais 1 à 10, cible 1 à 50, 1 à 30 étapes, 1 à 7 séances par semaine, 1 à 4 semaines d'affûtage, textes courts 200 caractères, question 300. Seule la phrase standard de refus est exemptée de A-07 (l'exemple 3 de D.9 la contient). Une source `fiche` ou `methode` inconnue est retirée avec une information. Titres de livres comparés après normalisation de l'apostrophe et des espaces. **E-13 et E-15 doivent remplir** `niveauDetail` et `niveauxSeancesAVenir` de `IdsAutorises`.

#### E-14 · Prompt système de l'assistant
- **Modèle** : Haiku · **Dépend de** : — · **Texte** : [taches-entrainement.md, E-14](specs/entrainement/taches-entrainement.md#e-14--prompt-système-de-lassistant)
- **Fichiers** : créer `src/assistant/promptSysteme.ts`, `promptSysteme.test.ts`.

> **Amendements de consolidation**
> 1. Le bloc D.6 a été corrigé (consolidation 17/11) : « phase » pour la période de 4 semaines dans les textes affichés, phase de technique possible (B13), livres cités seulement comme lecture conseillée, jamais comme source d'une règle. Recopier la version actuelle ; ajouter au test la phrase « Ne prête jamais à un livre une règle ou un chiffre ».
> 2. (consolidation 18/11) Le bloc D.6 a un paragraphe « # Niveaux de détail » : le recopier ; ajouter au test la phrase « Préfère toujours une séance type (seanceTypeId), à tous les niveaux ».
> 3. (consolidation 24/11) Bloc D.6 corrigé et déjà recopié dans `src/assistant/promptSysteme.ts` : phrase « Tu ne choisis jamais le niveau de détail » et niveau de réponse (F5, F6, règle F-10) ; repères d'assiette rattachés à leur source (synthèse « Manger assez : l'assiette suit la dureté de la séance », vérification 7) et ajoutés aux repères sourcés ; « environ 250 mL par heure » retiré (jamais relu à la source). `VERSION_PROMPT = '2026-11-24'`. Tests ajoutés : la phrase sur le niveau ; aucun chiffre dans la partie « Alimentation et poids ».

#### C-06 · Appel de l'assistant : clé, modèle, coût estimé
- **Modèle** : Sonnet · **Dépend de** : D-20 · **Texte** : [texte complet plus bas](#c-06-texte-complet)
- **Fichiers** : créer `src/assistant/appel.ts`, `appel.test.ts`, `src/assistant/cout.ts`, `cout.test.ts`, `docs/cle-api.md` ; modifier `src/ecrans/bureau/Reglages.tsx`, `index.html`.

> **Amendements de consolidation** : tâche nouvelle (« l'appel relève de l'architecte », mais aucune tâche ne l'écrivait ; décisions B5 à B7).
> 1. (pivot 30/11, H1) B7 est caduque : l'entraîneur virtuel (l'assistant) est proposé à toutes les largeurs (`organisation-par-usage.md` § 13). La clé reste sur l'appareil où elle est saisie, jamais synchronisée ni exportée ; on la saisit sur chaque appareil où l'on prépare son plan. **Fichiers** : la section de la clé est dans `src/ecrans/ProfilSections.tsx` (PIV-13) au lieu de `src/ecrans/bureau/Reglages.tsx`, et `Reglages.outils.ts` est dans `src/ecrans/` (PIV-14). Critère « proposé seulement dans la mise en page ordinateur » remplacé par « proposé à toutes les largeurs, désactivé hors ligne avec la raison ». `docs/cle-api.md` : « la coller dans Profil → Entraîneur virtuel, sur chaque appareil où tu prépares ton plan ».

## Vague 5.2

#### E-12 · Développer un brouillon de l'assistant en plan vérifiable
- **Modèle** : Sonnet · **Dépend de** : E-01, E-10, E-11 · **Texte** : [taches-entrainement.md, E-12](specs/entrainement/taches-entrainement.md#e-12--développer-un-brouillon-de-lassistant-en-plan-vérifiable)
- **Fichiers** : créer `src/assistant/developperBrouillon.ts`, `developperBrouillon.test.ts`.

> **Amendements de consolidation**
> 1. La sortie reste un `PlanVerif` (vue du moteur, semaines `decharge`) ; la conversion en documents enregistrés (`allegee`, `PhaseCycle`, étapes recopiées) est faite par C-07.
> 2. (consolidation 18/11) Dépend aussi de G-03 : l'allègement de l'étape 4 **appelle** `allegerSeance` (`src/regles/allegement.ts`) au lieu d'être réécrit. Séance résumée : `VersionVerif` avec une étape résumée par partie qui a un `ficheId`, `etapesDetaillees: false`, `dureeMin` = somme des parties, `niveau` de la séance ; en semaine allégée, la durée de chaque partie × (1 − réduction).

#### E-13 · Contexte envoyé à l'assistant
- **Modèle** : Sonnet · **Dépend de** : E-03, E-10, E-11, C-01, C-02 · **Texte** : [taches-entrainement.md, E-13](specs/entrainement/taches-entrainement.md#e-13--contexte-envoyé-à-lassistant)
- **Fichiers** : créer `src/assistant/contexte.ts`, `contexte.test.ts`.

> **Amendements de consolidation**
> 1. Profil : `profilVersVerif` (C-01) ; `joursDisponibles` vient de `Profil.joursDisponibles` (F2-02) ; `pointsFaibles` (un texte dans le profil) est découpé aux virgules et retours à la ligne ; `objectifsPerso` = catalogue C-02 filtré par `manquesPrerequis` et les zones douloureuses.
> 2. Exercices personnels : `ficheDepuisExercicePerso` (C-01). Toujours sans prénom ni poids.
> 3. (consolidation 18/11, F3) **Ne pas réécrire le tri** : `trierFiches` et `seancesTypesDisponibles` viennent de `src/regles/banque.ts` (G-01) ; les étapes 1 et 2 du texte d'origine se réduisent à leur appel (les tests d'origine restent, ils passent par G-01). Contexte en plus (D.3 consolidé) : `niveauDetail`, `profil.lieux`, `recommandation` de chaque séance type, `niveau` de chaque séance à venir, raison `test`. Dépend aussi de G-01.
> 4. (consolidation 23/11, F6) `niveauDetail` = niveau du cycle en cours ; pour une demande « Brouillon de cycle », toujours `'detaille'` (le niveau du nouveau cycle se choisit après la réponse, D-23). Test : demande « Brouillon de cycle » avec un cycle en cours en simple → `niveauDetail: 'detaille'`.
> 5. (consolidation 24/11, F-10) `planEnCours.seancesAVenir[].niveau` = niveau **choisi** (`niveauChoisi(seance, cycle)`, N-01), et non plus le niveau affiché : une séance qui en remplace une autre se compose à ce niveau. Les mêmes valeurs remplissent `niveauDetail` et `niveauxSeancesAVenir` de `IdsAutorises` (E-11). Test : séance choisie `detaille`, sans étapes, avec des parties → `niveau: 'detaille'`.
> 6. (consolidation 26/11, décision G2) `profil.douleursEnCours` n'existe plus, ni dans le profil (G2-01), ni dans `ProfilVerif` ni dans `ContexteAssistant.profil` (G2-02, `format.ts`). Les douleurs arrivent à l'assistant seulement par `douleursOuvertes` = `douleursOuvertes(douleurs, aujourdhui)` (C-04), avec `depuisJours` = `joursEntre(d.date, aujourdhui)`. Le filtre des fiches et des objectifs par zone = `zonesDouloureuses` (douleurs déclarées seulement). Une douleur reprise d'un ancien profil est une douleur comme les autres (rien à signaler à l'assistant). Test : une douleur déclarée au coude, ouverte → `douleursOuvertes` d'une entrée, et aucune clé `douleursEnCours` dans `profil`.

## Vague 5.3

#### E-15 · Traitement d'une réponse de l'assistant
- **Modèle** : Sonnet · **Dépend de** : E-09, E-11, E-12 · **Texte** : [taches-entrainement.md, E-15](specs/entrainement/taches-entrainement.md#e-15--traitement-dune-réponse-de-lassistant)
- **Fichiers** : créer `src/assistant/traiterReponse.ts`, `traiterReponse.test.ts`.

> **Amendements de consolidation** : aucun.

#### C-07 · Du brouillon au plan : élément par élément
- **Modèle** : Sonnet · **Dépend de** : E-12, C-01, F2-12 · **Texte** : [texte complet plus bas](#c-07-texte-complet)
- **Fichiers** : créer `src/assistant/elements.ts`, `elements.test.ts`, `src/assistant/appliquer.ts`, `appliquer.test.ts`.

> **Amendements de consolidation** : tâche nouvelle (contradiction tranchée : D.5 prévoyait « accepter tout, modifier, rejeter » ; le design, qui prime pour l'interface, trie élément par élément).
> 1. (consolidation 18/11, F4) Une séance type devient une séance avec ses étapes complètes et sa `recommandation`, sans `niveauDetail` (elle suit le cycle). Une séance résumée devient une `VersionSolo` avec `etapes: []`, `recommandation` et `parties` (`ficheId` → `principal`, source `bibliotheque` ou `perso` selon la liste d'origine) ; son `niveauDetail` n'est posé que s'il diffère de celui du cycle. Test : une séance simple gardée s'affiche en simple et garde sa fiche principale dans `marqueursVersionPlanifiee`.
> 2. (consolidation 23/11, F6) Un nouveau cycle ne reçoit **pas** le niveau du contexte : `appliquerElement` prend un paramètre `niveauCycle: NiveauDetail` pour l'élément qui crée le cycle, et l'écrit dans `Cycle.niveauDetail`. C'est le niveau affiché en tête du brouillon (D-23), présélectionné par `niveauPropose` (N-01) sur les accents des phases du brouillon. Fonction en plus : `accentsDuBrouillon(reponse): AccentPhase[]` (accents des `blocs`, dans l'ordre). Dépend aussi de N-01. Tests : brouillon endurance, résistance, technique → `niveauPropose(accentsDuBrouillon(r)).niveau === 'grandes_lignes'` ; garder la phase 1 avec `niveauCycle: 'simple'` → cycle créé en simple.
> 3. (consolidation 24/11, F5 et F6) C-07 n'écrit **jamais** un `niveauDetail` de séance tiré de la réponse : avec F-10, le `niveau` d'une séance résumée ne fait que répéter le niveau envoyé. Une séance nouvelle (cycle, phase, semaine) n'a pas de `niveauDetail` : elle suit le cycle. Un `remplacer_seance` garde le `niveauDetail` de la séance visée (choix de l'utilisateur), quel que soit le contenu de `par`. Cette règle remplace « son `niveauDetail` n'est posé que s'il diffère de celui du cycle » (amendement 1). Seul `niveauCycle` (amendement 2), choisi à l'écran, écrit un niveau. Tests : `remplacer_seance` par une séance type sur une séance en `detaille` dans un cycle `simple` → la séance reste en `detaille` ; une séance résumée gardée dans une semaine d'un cycle `grandes_lignes` → aucun `niveauDetail`.

## Vague 5.4

#### D-23 · Panneau de l'assistant
- **Modèle** : Sonnet · **Dépend de** : D-16, D-18, D-20, E-13, E-14, E-15, C-06, C-07 · **Texte** : [taches-design.md, D-23](specs/design/taches-design.md#d-23--panneau-de-lassistant)
- **Fichiers** : créer `src/ecrans/bureau/Assistant.tsx`, `src/composants/ElementProposition.tsx` ; modifier `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/BarreBureau.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. Chaîne : `construireContexte` (E-13) → `appelerAssistant` (C-06) → `traiterReponse` (E-15, au plus une relance) → `decouperEnElements` puis `appliquerElement` / `annulerElement` (C-07). Aucun document n'est écrit sans « Garder ».
> 2. **Coût avant chaque demande (B6)** : sous le champ, « Coût estimé : ≈ 0,01 $ avec Haiku (au plus 0,02 $ s'il faut une relance) » (`estimerCout`, C-06), mis à jour quand la demande change ; le modèle utilisé est nommé. En-tête : « CLÉ SUR CET APPAREIL ».
> 3. Demandes toutes faites : « Brouillon de cycle », « Brouillon de cette phase », « Ajuster cette semaine » (R-2).
> 4. Sources (D.4) : `fiche` ouvre la fiche (D-12) ; `methode` : auteur et idée ; `synthese` : « Synthèse du projet : … » ; `livre` : **titre seul, sous « Lecture conseillée »**, jamais rattaché à une phrase du brouillon.
> 5. Ordinateur seulement (B7) : le bouton « Assistant » n'existe pas sur téléphone. Un cycle créé par l'assistant reste `brouillon` jusqu'à « Valider le cycle » (D-14). (pivot 30/11, H1) Première phrase caduque : voir l'amendement 7.
> 6. (consolidation 18/11) Sous le champ de demande : « Niveau : celui du cycle (grandes lignes) ». (consolidation 23/11, F6) Cette mention n'est pas modifiable dans le panneau (le niveau se change dans l'en-tête du cycle). Pour une demande « Brouillon de cycle », aucun niveau n'est demandé avant l'envoi (le contexte part en `'detaille'`, E-13) : la réponse de type cycle affiche en tête, au-dessus des éléments, « Niveau du cycle » en trois choix encre (mêmes lignes d'exemple que O-13), présélection `niveauPropose(accentsDuBrouillon(reponse))` (N-01, C-07) et sa ligne `pourquoi` ; garder le premier élément crée le cycle à ce niveau (`niveauCycle`, C-07). L'assistant ne choisit jamais le niveau.
> 7. (pivot 30/11, H1) **À toutes les largeurs** (`organisation-par-usage.md` § 13) : à l'écran, « Entraîneur virtuel » ; entrée « Avec l'entraîneur » dans le Plan (U-04, et bouton second « Entraîneur » dans l'en-tête commun du Plan), plus de bouton dans la barre. Large : panneau de 404 px à droite (inchangé). Sous 1 024 px : page plein écran ; le survol qui surligne la case visée devient un bouton « Voir dans le plan » par élément (il ferme la page et ouvre la semaine sur la séance, contour résine). Coût estimé et « CLÉ SUR CET APPAREIL » jamais repliés (RU-04). **Fichiers** : créer `src/ecrans/plan/Assistant.tsx` (au lieu de `src/ecrans/bureau/Assistant.tsx`) et `src/composants/ElementProposition.tsx` ; modifier `src/ecrans/plan/VueSemaine.tsx`, `src/ecrans/plan/Plan.tsx`, `src/ecrans/plan/CommentPreparer.tsx` et un fichier de `src/styles/` (R-10) ; plus de `BarreBureau.tsx` (supprimé par PIV-04). Règles d'UX RU-01 à RU-18 vérifiées à 390, 768 et 1280 px.

## Fin de phase 5

**Sur un vrai téléphone** : rien de l'assistant n'y apparaît ; un cycle créé avec l'assistant, retouché puis validé sur l'ordinateur, arrive dans Programme. (pivot 30/11, H1) Remplacé par : sur le téléphone, l'entraîneur s'ouvre en page plein écran, avec le coût affiché avant l'envoi ; un brouillon gardé élément par élément au téléphone se retrouve sur l'ordinateur, et inversement ; « Voir dans le plan » ouvre la bonne séance. **Sur ordinateur** : un brouillon de cycle avec Haiku, coût affiché avant l'envoi, trois éléments gardés ou rejetés un par un, puis retouchés à la main.

**Audit Fable** : (1) clé API — jamais synchronisée, exportée, écrite dans la console ou un message d'erreur, connexions limitées par la politique de sécurité du contenu à l'app, Supabase et `api.anthropic.com` ; (2) contrôles A-01 à A-07, une seule relance, refus des demandes de perte de poids, (consolidation 24/11) aucun niveau de détail choisi par l'assistant (F-10) ; (3) **sources** — aucun livre cité comme source d'une règle ou d'un chiffre, auteurs de la liste fermée seulement, (consolidation 24/11) aucun chiffre d'alimentation hors des repères d'assiette sourcés ; (4) les règles de sécurité s'appliquent au brouillon comme au plan manuel (S-02 en fort pour l'assistant), (consolidation 18/11) à tous les niveaux de détail, et l'assistant ne pioche que dans la banque envoyée (G-01) ; (5) estimation du coût à comparer avec la facture réelle de quelques demandes.

---

# Phase 6 — Bilans

## Vague 6.1

#### C-08 · Catalogue des tests repères
- **Modèle** : Sonnet · **Dépend de** : recherche sur la bibliothèque (trou T-01), C-01, E-02 · **Texte** : [texte complet plus bas](#c-08-texte-complet)
- **Fichiers** : créer `src/donnees/testsReperes.ts`, `testsReperes.test.ts` ; modifier `src/regles/adaptateur.ts` (`estTest`), `src/regles/passerelles.ts` (résultats de tests).

> **Amendements de consolidation** : tâche nouvelle.

## Vague 6.2

#### D-24 · Bilans sur ordinateur et téléphone
- **Modèle** : Sonnet · **Dépend de** : F2-14, C-08 · **Texte** : [taches-design.md, D-24](specs/design/taches-design.md#d-24--bilans-sur-ordinateur-et-téléphone)
- **Fichiers** : créer `src/ecrans/bureau/Bilans.tsx`, `src/composants/PetitGraphique.tsx`, `src/ecrans/SaisirTest.tsx` ; modifier `src/ecrans/Historique.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`, `src/index.css`.

> **Amendements de consolidation**
> 1. R-2 : onglets « Qualités / Phases / Séances » ; « tests de fin de phase » ; séparations de phase en pointillé.
> 2. « Saisir un test repère » (ordinateur et téléphone) : catalogue C-08, enregistrement d'un `ResultatTest` (table `resultatsTests`).
> 3. Repère de traction (B14) : tracé seulement si `Profil.repereTraction` n'est pas `'aucun'`, en pointillé, légendé « repère : moyenne de population, pas un objectif ».
> 4. (pivot 30/11, H1) **Espace Progression, à toutes les largeurs** (`organisation-par-usage.md` § 8 et § 13) : vues « Séances · Qualités · Phases », dans cet ordre partout, « Séances » par défaut (l'écran de PIV-03) ; sous 1 024 px, un graphique à la fois (choix de la qualité) au lieu de cinq côte à côte, et le tableau des phases en lignes ; « Saisir un test repère » est l'action principale de la vue Qualités, « Renseigner une séance » celle de la vue Séances. **Fichiers** : `src/ecrans/Progression.tsx` et des fichiers voisins (par exemple `src/ecrans/progression/Qualites.tsx`, `Phases.tsx`) au lieu de `src/ecrans/bureau/Bilans.tsx` ; plus de `MiseEnPageBureau.tsx` ; CSS dans `src/styles/progression.css` (R-10).

## Fin de phase 6

**Sur un vrai téléphone** : saisir les tests de fin de phase en semaine 4 ; la liste des séances groupée par semaine. **Sur ordinateur** : les courbes des cinq qualités, la comparaison de deux phases. (pivot 30/11, H1) Les courbes et la comparaison des phases aussi au téléphone, un graphique à la fois.

**Audit Fable** : protocoles de test sourcés et vérifiés (recherche B21) ; courbes exactes (recalcul à la main de deux points) ; repère de traction absent par défaut ; résumés lisibles par un lecteur d'écran.

---

# Tâches ajoutées par la consolidation (texte complet)

Elles suivent la même forme que les autres. Règles à joindre : `CLAUDE.md`, R-1 à R-8, et les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier). Les tâches des phases 4 à 6 seront relues par l'architecte et le concepteur au début de leur phase (plan v2, § 7).

### C-01 (texte complet)

**C-01 · Passerelles entre le modèle v2, la bibliothèque et le moteur** — phase 3, Sonnet.
- **Objectif** : convertir les documents enregistrés (architecture § 3.2) en vues du moteur de vérification (`moteur-verification.md` B.1) et inversement fabriquer des étapes et des séances planifiées à partir de la bibliothèque. C'est le seul endroit où les noms des deux mondes se rencontrent (R-2).
- **Dépend de** : E-02 (types, `ficheDepuisProtocole`, `marqueursVersion`, `zonesDouloureuses`), E-03 (`manquesPrerequis`), F2-12, C-02 ; E-10 pour `seanceDepuisType` (déjà livrée en vague 3.2).
- **Lire** : `docs/architecture-v2.md` § 3.2 et § 3.5 ; `docs/specs/entrainement/moteur-verification.md` B.1 à B.3 ; `src/donnees/modele.ts`, `src/donnees/profil.ts`, `src/moteur/types.ts`, `src/regles/types.ts`, `src/regles/base.ts`, `src/regles/adaptateur.ts`, `src/regles/reglesParDefaut.ts`, `src/regles/verifSeanceProfil.ts`, `src/donnees/seancesTypes.ts`, `src/donnees/objectifsGroupe.ts`, `src/donnees/objectifsSpecifiques.ts`, `src/donnees/bibliotheque/index.ts`.
- **Créer** : `src/regles/passerelles.ts`, `src/regles/passerelles.test.ts`. Fonctions pures uniquement (les écrans lisent la base, puis appellent ces fonctions).
- **Étapes**
  1. `profilVersVerif(p: Profil): ProfilVerif` : `tractionsStrictes` → `tractionsStrictesMax`, `tient15sSur25mm` → `test15sSur25mm`, `majeur` → `adulte`, `niveauBloc` vide → `null` ; le reste tel quel.
  2. `ficheDepuisExercicePerso(e: ExercicePerso): FicheVerif` : `origine: 'perso'`, `marqueurs` tels quels (`null` possible), `prerequis ?? {}`, `contexte`, `contreIndications`, `reposEntreEffortsS`, `solliciteDoigts` selon B.2 (terrain bloc, voie, pan ou poutre). `toutesLesFiches(exercicesPerso)` = `fichesDeLaBibliotheque()` + exercices perso non supprimés.
  3. `etapeDepuisProtocole(p: Protocole, id: string, reglages?: ReglagesEtape): EtapeSeance` et `etapeDepuisExercicePerso(e, id, reglages?)` : recopie complète (titre = nom, `resume`, `consigne`, `preuve`, champs de la `Forme`), `dureeMin = reglages.dureeMin ?? dureeMin`, `reglages.series` appliqué à `config.series` d'un chrono, `reglages.reposS` à `reposS` d'une forme `essais`, `origine: { source, refId, reglages }`.
  4. `seanceDepuisType(st, variante, base: { id, cycleId, phaseId, semaine, date }): SeancePlanifiee` : déroulé solo (ou variante) recopié par l'étape 3, version groupe avec les objectifs du catalogue (`modeleId`, `ficheReference`, `blocs`, `essaisMaxParBloc`, `ecartCotation`, `reposConseilleS`, `accents`) et le mini-bloc, `qualite`, `durete`, `seanceTypeId`, `variante`.
  5. `marqueursVersionPlanifiee(v: VersionSolo | VersionGroupe, fiches): Marqueur[]` : union des marqueurs des fiches citées par `origine.refId` et des `ficheReference` des objectifs (sert à `SeanceRealisee.marqueurs`, D-22).
  6. `seanceVersVerif(s, fiches, realisee?)` et `realiseeVersVerif(r)` (séance hors plan) : `ficheId = origine?.refId ?? etape.id` (une étape sans origine déclenche S-01, c'est voulu), `moduleObjectifId = objectifSpecifiqueId`, groupe : étapes du mini-bloc, objectifs avec `accents ?? []` et marqueurs de leur `ficheReference` ; `realisee` : `version` = mode (`libre` → `solo`), `finLe = creeLe`, `dureeMin`, `effortPercu`, `marqueurs ?? []`, `peau`.
  7. `planVersVerif({ cycle, phases, seances, realisees, objectifs, origine, cycleSuivant? })` : semaines dans l'ordre (phase puis numéro), `lundi` calculé (F2-12), type `allegee` → `decharge`, `mesocycleOrdre`, `numero` ; `mesocycles` : `ordre`, `accent` (`null` possible), `objectifsPersoIds` (ids des `ObjectifSpecifique` de la phase) ; `mode` et `objectif` calculés (nombre de semaines `affutage`, réduction de la première) ; les séances **sautées** et supprimées sont exclues ; `cycleSuivantDebut` si un cycle suivant existe.
  8. `contexteVerif({ profil, reglages, exercicesPerso, douleurs, formes, resultatsTests, objectifs, aujourdhui, maintenant })` : `regles` = `REGLES_PAR_DEFAUT` surchargé par les valeurs de `reglages.reglesSecurite` **du même type** (les autres sont ignorées) ; `objectifsPerso` : catalogue C-02 converti (`objectifVersVerif`) plus les objectifs « écrits à la main » (marqueurs vides, prérequis vides) ; `douleurs` non supprimées ; `formes` ; `resultatsTests` vide tant que C-08 n'existe pas.
  9. `etatPrerequis(fiche: FicheVerif, profil, douleurs, aujourdhui): { manques: string[]; contreIndications: ZoneDouleur[] }` pour la bibliothèque (D-11, D-12).
  10. `cleAvertissement(a)` = `[code, seanceId, version, etapeIndex, lundi, mesocycleOrdre].join('|')` (vides pour les absents) ; `formeAffichage(a)` : `'arret'` pour S-04, S-05, S-06 et J-05 ; `'avertissement'` pour les autres de niveau `fort` ; `'information'` sinon.
  11. (consolidation 18/11) `profilVersVerif` : `lieux` recopiés ; `[]` → `['salle_bloc']` (prudence). `seanceDepuisType` recopie la `recommandation` de la séance type (celle de la variante si elle en a une) et ne pose pas `niveauDetail`.
  12. (consolidation 18/11) Créer `src/regles/resumes.ts` : `partiesDepuisEtapes(etapes, qualiteSeance, fiches)` (familles et fusion de `docs/specs/niveaux-de-detail.md` § 1.4) ; `recommandationParDefaut(version, qualite, durete, fiches)` (§ 1.3) ; `partiesAffichees(version, qualite, fiches)` = `parties` ou `partiesDepuisEtapes` ; `recommandationAffichee(...)` = `recommandation` ou `recommandationParDefaut`.
  13. (consolidation 18/11) `seanceVersVerif(s, fiches, realisee?, cycle?)` : version solo selon § 3.1 de `niveaux-de-detail.md` : étapes réelles s'il y en a ; sinon une étape résumée par partie qui a un `principal` (`ficheId` = `principal.refId`, `reglages.dureeMin` = durée de la partie), `etapesDetaillees: false`, `dureeMin` = somme des parties ; `niveau` = `niveauAffiche(s, cycle)` (N-01). Version groupe inchangée.
  14. (consolidation 18/11) `marqueursVersionPlanifiee` ajoute les fiches des `parties[].principal`.
- **Tests (consolidation 18/11, en plus)** : ST-DOI-02 → 3 parties (43, 47 et 20 min) ; chacune des 26 séances types → 2 à 5 parties ; séance simple écrite à la main avec `principal` `traction-simple-4x5` → une étape résumée et `etapesDetaillees: false` ; même séance détaillée passée en simple → `seanceVersVerif` identique sauf `niveau` ; profil sans lieux → `['salle_bloc']`.
- **Tests** : profil avec `tractionsStrictes: null` → S-03 « (non renseigné) » à travers `verifierSeance` ; aller-retour `etapeDepuisProtocole('doigts-echelles-3-6-9')` → `seanceVersVerif` retrouve le `ficheId` ; `reglages.series` appliqué au chrono ; `EXEMPLE_PHASES` (F2-02) → semaine 4 `decharge` ; séance sautée absente de `planVersVerif` ; réglage utilisateur `heuresEntreSeancesMax: 'x'` ignoré ; `formeAffichage` sur S-04 et W-01 ; ST-DOI-02 via `seanceDepuisType` puis `verifierSeance` sans avertissement (profil « tout rempli » de E-16).
- **Critères** : aucune lecture de base dans le fichier ; aucun champ calculable ajouté aux documents.

### C-02 (texte complet)

**C-02 · Catalogue des objectifs spécifiques** — phase 3, Sonnet.
- **Objectif** : la liste des objectifs spécifiques proposables (0 à 2 par phase, modules de 10 à 15 min), dont ont besoin la fenêtre O-09 (D-14), la règle P-12 et l'assistant (E-13).
- **Dépend de** : F2-02 ; **la recherche sur la bibliothèque (B21)** pour les objectifs aujourd'hui sans fiche.
- **Lire** : `docs/specs/entrainement/regles-planification.md` A.5 et A.7 ; `docs/specs/entrainement/seances-types.md` C.4 ; `src/donnees/bibliotheque/types.ts` et `index.ts`.
- **Créer** : `src/donnees/objectifsSpecifiques.ts`, `objectifsSpecifiques.test.ts`.
- **Étapes**
  1. Type `ObjectifSpecifiqueType { id: string /* "OS-01" */; nom: string; ficheModule: string; reglages?: ReglagesEtape; accents: AccentPhase[]; pourquoi: string /* une phrase */; testRepere?: string /* libellé du test, en clair */; remplacementId?: string }`. Les marqueurs, prérequis et contre-indications **ne sont pas saisis** : `objectifVersVerif(o)` les déduit de la fiche du module (même principe que E-10).
  2. Saisir seulement les objectifs dont la fiche existe (A.7) : bidoigts (`doigts-abrahangs`), traction à un bras (`traction-prises-decalees`), prévention des épaules (`antagonistes-legers`), prévention des coudes (`antagonistes-legers`, avec `pourquoi` qui dit que c'est partiel), peur de la chute en voie (`mental-ecole-de-vol`, 20 min : la règle S-24 le signalera). Remplacement par défaut : prévention des épaules.
  3. Les objectifs arqués, planche de gymnastique (B15), front lever, souplesse de hanches en 10 à 15 min et peur de la chute en bloc **attendent la recherche** : ne rien inventer ; ils seront ajoutés quand leurs fiches existeront.
- **Tests** : chaque `ficheModule` et `remplacementId` existe ; aucune fiche `exclureDeLaGeneration` ; deux objectifs d'une même liste proposée ne partagent pas de marqueur à quota (A7-4).

### C-03 (texte complet)

**C-03 · Forme du jour et contrôles du jour** — phase 4, Sonnet (décision B10).
- (consolidation 26/11, cadrage phase 4) Les amendements 2 à 10 de l'entrée (vague 4.2) priment : fichiers, signatures, S-06 et `verifierJourSansSeance`, tests.
- **Objectif** : quelques questions le matin, qui alimentent les contrôles du jour (J-01 à J-07) affichés sur Aujourd'hui, sans jamais bloquer.
- **Dépend de** : D-22, E-08, E-09, C-01 ; table `formes` (F2-04).
- **Lire** : `docs/architecture-v2.md` § 3.2 (`FormeDuJour`) ; `moteur-verification.md` B.8 ; `parcours-et-ecrans.md` T-06 ; `src/ecrans/Aujourdhui.tsx` ; `src/donnees/stockage.ts`.
- **Fichiers** : créer `src/donnees/formes.ts` (`lireForme(date)`, `enregistrerForme(forme)` par `ecrire('formes', …)` avec `id = date`, `lireFormesEntre(debut, fin)`), `formes.test.ts`, `src/ecrans/FormeDuJour.tsx` ; modifier `src/ecrans/Aujourdhui.tsx`, `src/miseEnPage/MiseEnPageTelephone.tsx` (ouverture de l'écran).
- **Étapes** : (1) écran de 5 questions de 1 à 5 en choix encre — « Sommeil cette nuit », « Fatigue », « Courbatures », « Douleur » (1 = forte, 5 = aucune), « Peau des doigts » (1 = abîmée) — plus « Heures de sommeil » facultatif ; « 30 secondes » ; action principale « Enregistrer » ; (2) ligne « Forme du jour » dans Aujourd'hui : « À renseigner » ou le résumé (« 2 voyants au rouge ») ; (3) contrôles : `verifierJour(seanceDuJour, contexteVerif(…), realisees)` affichés au-dessus de la fiche avec `formeAffichage` (C-01) ; texte des messages = celui du moteur ; aucun bouton désactivé.
- **Critères** : une seule forme par jour, même saisie sur deux appareils (identifiant = date) ; « 2 voyants au rouge » + séance dure → J-01 visible ; hors ligne, tout marche.

### C-04 (texte complet)

**C-04 · Douleurs déclarées** — phase 4, Sonnet.
- (consolidation 26/11, cadrage phase 4) Les amendements 1 à 9 de l'entrée (vague 4.3) priment : plus d'`App.tsx`, liste des signes unique (`SIGNES_ARRET`), signal d'Aujourd'hui, tests ; question pour Arthur sous l'entrée.
- (consolidation 26/11, décision G2) Amendements 10 à 12 : place de la section « Douleurs déclarées » et entrée « Douleurs » du sommaire de l'ordinateur. La question du profil est tranchée (remplacée) ; son retrait et la reprise des zones déjà cochées sont dans G2-01, après C-04.
- **Objectif** : déclarer une douleur datée (zone, signes d'alerte), la voir prise en compte par les règles (S-04 à S-06, J-05), la marquer résolue. Jamais de diagnostic.
- **Dépend de** : C-03, D-08 ; table `douleurs` (F2-04).
- **Lire** : `regles-planification.md` A.8 ; `moteur-verification.md` S-04 à S-06 et J-05 ; `parcours-et-ecrans.md` T-11 ; `src/ecrans/Questions.tsx`, `src/ecrans/MisesEnGarde.tsx`, `src/ecrans/Profil.tsx`.
- **Fichiers** : créer `src/donnees/douleurs.ts` (`declarerDouleur`, `marquerResolue`, `lireDouleursOuvertes(jour)`), `douleurs.test.ts`, `src/ecrans/DeclarerDouleur.tsx` ; modifier `src/ecrans/Questions.tsx`, `src/ecrans/Profil.tsx`, `src/App.tsx`.
- **Étapes** : (1) après « Oui » à la douleur dans Trois questions, proposer « Préciser » (facultatif) ; (2) écran : zone (`ZONES`), puis « As-tu un de ces signes ? » avec les signes d'arrêt de A.8 en cases à cocher (texte mot pour mot) ; au moins un coché → `niveau: 'alerte'` et signal d'arrêt « Arrête la séance et consulte un médecin ou un kiné qui connaît l'escalade. » ; aucun → `niveau: 'reduction'` et l'avertissement « Allège pendant 1 à 2 semaines » des mises en garde ; (3) Profil : liste des douleurs ouvertes avec leur date et « Marquer comme résolue » (`resolueLe` = aujourd'hui).
- **Critères** : aucun champ de texte libre médical ; aucune gravité ni nom de lésion affichés ; une douleur ouverte depuis 14 jours fait apparaître J-05 sur Aujourd'hui.

### C-05 (texte complet)

**C-05 · Petits ajustements du plan sur téléphone** — phase 4, Sonnet (décision B11).
- (consolidation 26/11, cadrage phase 4) Les amendements 1 à 7 de l'entrée (vague 4.2) priment : `joursPossibles`, `deplacerSeance(id, nouvelleDate, aujourdhui)`, avertissements de l'aperçu, test de conflit.
- **Objectif** : depuis le téléphone, déplacer une séance à un autre jour de la même semaine, ou la sauter ; rien d'autre ne se modifie sur téléphone.
- **Dépend de** : D-22.
- **Lire** : `docs/architecture-v2.md` § 2.5 (exception B11) et § 3.5 (statuts) ; `regles-planification.md` A3-6 ; `src/donnees/plan.ts` ; `src/ecrans/Programme.tsx`.
- **Fichiers** : `src/donnees/plan.ts` (ajouter `deplacerSeance(id, nouvelleDate)`, `sauterSeance(id)`, `annulerSaut(id)`, tous par `ecrire`), `src/donnees/plan.test.ts`, `src/ecrans/Programme.tsx` (aperçu d'une séance).
- **Étapes** : (1) dans l'aperçu d'une séance à venir : « Déplacer » (choix d'un jour de la **même semaine**, pas avant aujourd'hui : une séance manquée ne se rattrape pas en fin de semaine, A3-6) et « Sauter cette séance » (`Confirmation`) ; une séance sautée affiche « Annuler » ; (2) après un déplacement, les avertissements de la semaine (W-01 surtout, par C-01 et E-09) s'affichent dans l'aperçu, sans bloquer ; (3) phrase « Ce changement sera aussi visible sur ton ordinateur. »
- **Critères** : statut « sautée » calculé (F2-12) ; un déplacement vers un jour passé ou une autre semaine est impossible ; le changement arrive sur l'ordinateur à la synchronisation suivante.

### C-06 (texte complet)

**C-06 · Appel de l'assistant : clé, modèle, coût estimé** — phase 5, Sonnet (décisions B5 à B7).
- **Objectif** : l'appel à l'API Claude depuis le navigateur avec la clé de l'utilisateur, la vérification de la clé, le coût estimé avant chaque demande, la protection de la page.
- **Dépend de** : D-20 (clé et choix du modèle enregistrés).
- **Lire** : `docs/architecture-v2.md` § 5.1, 5.2, 5.4 (version consolidée) ; `src/donnees/stockage.ts` (`lireAppareil`, `ecrireAppareil`) ; `src/ecrans/bureau/Reglages.tsx`.
- **Fichiers** : créer `src/assistant/appel.ts`, `appel.test.ts`, `src/assistant/cout.ts`, `cout.test.ts`, `docs/cle-api.md` ; modifier `src/ecrans/bureau/Reglages.tsx`, `index.html`.
- **Étapes**
  1. `cout.ts` : `MODELE_PAR_DEFAUT = 'claude-haiku-5-5'`, `MODELES` (Haiku, Sonnet) avec leurs prix par million de jetons (§ 5.4, commentaire « vérifié le 17/11/2026, à revérifier ») ; `estimerCout(texteEnvoye: string, modele): { probable: number; auPlus: number }` : jetons envoyés ≈ caractères / 3,5, jetons rendus = 8 000 au plus, `auPlus` = deux appels (une relance) ; `formaterCout(n)` → « moins de 0,01 $ », « ≈ 0,01 $ ».
  2. `appel.ts` : `appelerAssistant({ cle, modele, systeme, message, signal })` par `fetch` (§ 5.1), sans `output_config` (§ 5.1 consolidé), `max_tokens: 16000`, renvoie le texte du premier bloc `text` ; erreurs traduites : 401 « Ta clé a été refusée. Vérifie-la dans les réglages. », 429 et crédit épuisé « Ta clé n'a plus de crédit ou a atteint sa limite… », 5xx et réseau « Le service ne répond pas, ton plan n'a pas été modifié. », refus CORS d'organisation. La clé n'apparaît jamais dans un message, une erreur ou la console (test).
  3. Réglages : « Vérifier la clé » (un appel minimal à Haiku) → `appareil.cleApiEtat` = `{ etat: 'verifiee' | 'refusee', le }` ; affichage « Vérifiée le 17 nov. » / « Refusée ».
  4. `index.html` : `<meta http-equiv="Content-Security-Policy">` qui n'autorise les connexions (`connect-src`) que vers l'app, l'adresse Supabase du projet (`https://*.supabase.co`) et `https://api.anthropic.com` ; vérifier que l'app, la synchronisation et les polices marchent encore.
  5. `docs/cle-api.md` : guide pas à pas pour un ami peu technique : créer un compte sur la Console Claude, une clé dédiée à l'app avec une date d'expiration (30 jours) et une limite de dépense, la coller dans Profil → Assistant sur l'ordinateur, la retirer au moindre doute ; ce que coûte une demande.
- **Critères** : test de `fetch` simulé (en-têtes exacts, modèle choisi, aucune clé dans les erreurs) ; coût affiché cohérent avec le § 5.4 ; l'assistant n'est proposé que dans la mise en page ordinateur. (pivot 30/11, H1) Ce dernier point devient : « l'entraîneur est proposé à toutes les largeurs, désactivé hors ligne avec la raison » ; la section de la clé est dans `src/ecrans/Profil.tsx` (PIV-13) et non plus `Reglages.tsx` ; `docs/cle-api.md` dit « la coller dans Profil → Entraîneur virtuel, sur chaque appareil où tu prépares ton plan ».

### C-07 (texte complet)

**C-07 · Du brouillon au plan : élément par élément** — phase 5, Sonnet.
- **Objectif** : découper une réponse de l'assistant en éléments que l'utilisateur garde, modifie ou rejette un par un (O-10), et appliquer un élément gardé au plan enregistré, de façon annulable.
- **Dépend de** : E-12, C-01, F2-12 (E-15 en parallèle : C-07 ne l'appelle pas).
- **Lire** : `docs/specs/entrainement/assistant-ia.md` D.4, D.5 ; `parcours-et-ecrans.md` P4 et O-10 ; `src/assistant/format.ts`, `developperBrouillon.ts` ; `src/regles/passerelles.ts` ; `src/donnees/plan.ts`.
- **Fichiers** : créer `src/assistant/elements.ts`, `elements.test.ts`, `src/assistant/appliquer.ts`, `appliquer.test.ts`.
- **Étapes**
  1. `decouperEnElements(reponse, planVerif)` : `cycle` → un élément par phase (3) ; `bloc` (brouillon de phase) → un élément par semaine (4) ; `semaine` → un élément par séance ; `ajustement` → un élément par opération. Chaque élément : `id`, `type` (`ajouter`, `retirer`, `deplacer`, `remplacer`, `regler`, `phase`, `semaine`), phrase de résumé en français (« Déplacer « Puissance au pan » de vendredi à samedi »), `raison`, numéros de sources, cible (`seanceId`, `lundi` ou ordre de phase), statut `en_attente`.
  2. `appliquerElement(element, planActuel)` → `{ aEcrire: documents; avant: documents }` : documents v2 (R-2) : nouveau cycle en `etat: 'brouillon'` avec `TraceAssistant` (sources en texte ; un livre par son titre seul), `PhaseCycle` (type `decharge` → `allegee`), séances par `seanceDepuisType` ou étapes recopiées par C-01 ; `avant` garde les versions précédentes pour `annulerElement`.
  3. Rien n'est écrit par ces fonctions : l'écran (D-23) écrit `aEcrire` par les fonctions de F2-12 après « Garder ».
- **Tests** : exemple 1 de D.9 → 3 éléments ; garder la phase 1 crée un cycle brouillon, une phase et 12 séances ; annuler restaure ; exemple 2 → 3 éléments `remplacer`, dates d'origine conservées.

### C-08 (texte complet)

**C-08 · Catalogue des tests repères** — phase 6, Sonnet.
- **Objectif** : les tests de fin de phase et de fin de cycle (A.5) sous forme de catalogue, pour saisir des résultats, activer la règle P-09 et tracer les courbes.
- **Dépend de** : **la recherche sur la bibliothèque (trou T-01)**, qui fournit des protocoles de test sourcés et vérifiés ; C-01, E-02.
- **Lire** : `regles-planification.md` A.5 ; `seances-types.md` C.4 (T-01) ; `docs/architecture-v2.md` § 3.2 (`ResultatTest`) ; `src/regles/adaptateur.ts`, `src/regles/passerelles.ts`.
- **Fichiers** : créer `src/donnees/testsReperes.ts`, `testsReperes.test.ts` ; modifier `src/regles/adaptateur.ts` (`estTest` pour les fiches de test), `src/regles/passerelles.ts` (`contexteVerif` : `resultatsTests` avec `testNom` et `sensProgres` du catalogue).
- **Étapes** : type `TestRepere { id; nom; unite; sensProgres: 'hausse' | 'baisse'; qualite; quand: 'fin_de_phase' | 'fin_de_cycle'; ficheId?: string }` ; saisir les tests de A.5 dont la fiche existe après la recherche ; aucun test inventé.
- **Critères** : P-09 s'active ; J-06 reçoit des résultats ; chaque test a sa source dans la fiche.

---

# Tâches ajoutées le 18/11 (texte complet)

Décisions F3 à F5 ; conception : `docs/specs/niveaux-de-detail.md` (à lire en entier pour chaque tâche ci-dessous). Règles à joindre : `CLAUDE.md`, R-1 à R-9, et les « Règles communes » de `taches-entrainement.md` pour N-01, G-01 à G-03 (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier), la section 0 de `taches-design.md` pour D-25 à D-27.

### N-01 (texte complet)

**N-01 · Niveaux de détail : types et fonctions de base** — phase 3, vague 3.0, Sonnet.
- **Objectif** : le modèle porte les trois niveaux ; quelques fonctions pures disent à quel niveau une séance s'affiche, sans lire la bibliothèque.
- **Dépend de** : F2-02.
- **Lire** : `docs/specs/niveaux-de-detail.md` § 1 (dont § 1.7, consolidation 23/11) et § 6 ; `docs/architecture-v2.md` § 3.2 et § 3.5 (consolidés 18/11) ; `src/donnees/modele.ts`, `src/donnees/plan.ts` (`dureeEtapes`), `docs/format-seance.md`.
- **Fichiers** : modifier `src/donnees/modele.ts`, `docs/format-seance.md`, `docs/archives/modele-donnees.md` ; créer `src/donnees/niveaux.ts`, `src/donnees/niveaux.test.ts`.
- **Étapes**
  1. `modele.ts` : `NiveauDetail`, `NIVEAUX_DETAIL`, `PartieSeance`, `Cycle.niveauDetail?`, `SeancePlanifiee.niveauDetail?`, `VersionSolo.recommandation?`, `VersionSolo.parties?`, exactement comme l'architecture § 3.2 consolidée, avec leurs commentaires courts.
  2. `niveaux.ts` : (consolidation 23/11, F6) `ACCENTS_NERVEUX` et `niveauPropose(accents: (AccentPhase | null)[]): { niveau: NiveauDetail; pourquoi: string }`, exactement comme `niveaux-de-detail.md` § 1.7 (trois cas dans l'ordre, trois phrases `pourquoi` mot pour mot ; commentaire : « décision F6 d'Arthur : proposer selon les accents, jamais imposer ; jamais 'simple' ») ; `LONGUEUR_MAX_RECOMMANDATION = 120` ; `NB_PARTIES_MAX = 5` ; `ETIQUETTES_NIVEAU` (« Simple », « Grandes lignes », « Détaillé ») ; `EXEMPLES_NIVEAU` (les trois lignes d'exemple de O-13) ; `plusPetitNiveau(a, b)` ; `niveauChoisi(seance, cycle?)` ; `niveauDisponible(v: VersionSolo)` ; `niveauAffiche(seance, cycle?)` ; `dureeVersionSolo(v)` (étapes : `dureeEtapes` de `plan.ts` ; sinon somme des parties ; sinon 0).
  3. `docs/format-seance.md` : § 4.1 (`niveauDetail`), § 4.2 (`recommandation`, `parties`, `PartieSeance`) et une sous-section « Niveaux de détail » qui reprend `niveaux-de-detail.md` § 6 (si `etapes` est vide : recommandation et parties avec un chrono libre, ou ne pas proposer la séance). Ne pas toucher aux fichiers JSON de référence (l'exemple garde ses étapes, sans les nouveaux champs).
  4. `docs/archives/modele-donnees.md` § 8 : une ligne qui renvoie aux niveaux de détail (architecture § 3.2, consolidation 18/11).
- **Tests** : document sans `niveauDetail` → `'detaille'` ; séance `simple` dans un cycle `detaille` → `'simple'` ; choisi `detaille` sans étapes avec des parties → `'grandes_lignes'` ; sans étapes ni parties → `'simple'` ; `dureeVersionSolo` avec étapes, avec deux parties (30 + 45 → 75), vide → 0 ; `NIVEAUX_DETAIL` dans l'ordre simple, grandes lignes, détaillé. (consolidation 23/11, F6) `niveauPropose` : `[]` et `[null, null, null]` → `detaille` (phrase 2) ; `['doigts', 'puissance', 'resistance']`, `['doigts', 'endurance', 'resistance']`, `['traction_gainage', 'endurance', 'puissance']` (les accents de départ) → `detaille` (phrase 1) ; `['endurance', null, 'technique']` → `detaille` (phrase 2) ; `['endurance', 'resistance', 'technique']` et `['technique', 'technique', 'technique']` → `grandes_lignes` (phrase 3) ; sur les 343 combinaisons de trois valeurs (six accents et `null`), jamais `simple`, et `pourquoi` jamais vide.
- **Critères** : `npm run build` et `npm run test` passent sans changer `format.test.ts` ni ses fichiers ; aucun champ calculable ajouté (R-8).

### G-01 (texte complet)

**G-01 · Banque d'exercices : tri commun** — phase 3, vague 3.7, Sonnet.
- **Objectif** : une seule fonction qui dit quelles fiches et quelles séances types le générateur et l'assistant peuvent proposer à ce grimpeur, et pourquoi les autres non.
- **Dépend de** : E-03 (`manquesPrerequis`), E-09 (`index.ts`), E-10 (catalogue), C-01 (`profilVersVerif`, `toutesLesFiches`), D-20 (`Profil.lieux`).
- **Lire** : `docs/specs/niveaux-de-detail.md` § 2.1 et § 2.2 ; `docs/specs/entrainement/taches-entrainement.md` E-13 (étapes 1 et 2, tests) ; `src/regles/types.ts`, `verifSeanceProfil.ts`, `base.ts`, `passerelles.ts` ; `src/donnees/seancesTypes.ts`.
- **Fichiers** : créer `src/regles/banque.ts`, `banque.test.ts` ; modifier `src/regles/index.ts` (une ligne d'export).
- **Étapes**
  1. `type RaisonIndisponible = 'a_verifier' | 'test' | 'prerequis' | 'douleur' | 'contexte'`.
  2. `lieuPermet(terrain, lieux): boolean` selon le tableau du § 2.2.
  3. `trierFiches(fiches: FicheVerif[], profil: ProfilVerif, zones: ZoneDouleur[]): { disponibles: FicheVerif[]; indisponibles: { fiche: FicheVerif; raison: RaisonIndisponible }[] }` : raisons dans l'ordre du § 2.1 (la première trouvée l'emporte).
  4. `seancesTypesDisponibles(disponibles: FicheVerif[]): { seanceType: SeanceType; variantes: string[] }[]` : toutes les fiches du solo et du mini-bloc sont disponibles ; une variante seulement si ses fiches le sont aussi.
- **Tests** : ceux de E-13 (étapes 1 et 2), ici ; plus : profil `lieux: ['salle_bloc']` → `endurance-4x4-voies` indisponible `contexte` ; `['salle_voie']` → disponible ; une fiche `estTest` → `test` ; une fiche à la fois `exclureDeLaGeneration` et à prérequis manquant → `a_verifier` ; disponibles + indisponibles = toutes les fiches, sans doublon.
- **Critères** : aucune lecture de base ; E-13 pourra appeler ces deux fonctions sans les réécrire.

### G-02 (texte complet)

**G-02 · Semaines types du générateur (données)** — phase 3, vague 3.6, Haiku.
- **Objectif** : recopier en données le tableau des choix du générateur.
- **Dépend de** : E-10.
- **Lire** : `docs/specs/niveaux-de-detail.md` § 2.4 (tableau, jours conseillés, accents, secours) ; `src/donnees/seancesTypes.ts` ; `src/donnees/profil.ts` (`JourSemaine`) ; `src/donnees/modele.ts` (`AccentPhase`).
- **Fichiers** : créer `src/donnees/semainesTypes.ts`, `semainesTypes.test.ts`.
- **Étapes**
  1. `interface ChoixSeance { seanceTypeId: string; variante?: string }` ; une **case** = `ChoixSeance[]` dans l'ordre de préférence. Le rôle d'une case (N, C, L, H) n'est pas saisi : c'est celui de sa première séance type (`seanceTypeParId`).
  2. `JOURS_CONSEILLES: Record<2 | 3 | 4 | 5, JourSemaine[]>` ; `SEMAINES_TYPES: Record<AccentPhase, Record<2 | 3 | 4, ChoixSeance[][]>>` (les 18 cases du tableau, identifiants complets « ST-DOI-02 ») ; `CASE_HORS_GRIMPE = [{ seanceTypeId: 'ST-HOR-01' }]` ; `SECOURS: Record<'N' | 'C' | 'L' | 'H', string[]>` ; `DERNIERE_SEANCE_VOIE = { seanceTypeId: 'ST-END-03' }`.
  3. `semaineType(accent, n: 2 | 3 | 4 | 5): ChoixSeance[][]` : pour 5, les cases de 4 avec `CASE_HORS_GRIMPE` en 4e position (vendredi).
  4. `accentsDeDepart(p: { anneesPratique: number; disciplinePrincipale: 'bloc' | 'voie' }): [AccentPhase, AccentPhase, AccentPhase]` (§ 2.4, point 1).
- **Tests** : chaque identifiant et chaque variante existent dans le catalogue ; les 6 accents × 3 nombres sont présents, avec autant de cases que de séances ; `semaineType('doigts', 5)` a 5 cases, ST-HOR-01 en 4e ; `accentsDeDepart` : 0,5 an → traction_gainage, endurance, puissance ; voie → doigts, endurance, resistance ; bloc → doigts, puissance, resistance.

### G-03 (texte complet)

**G-03 · Générateur de plan** — phase 3, vague 3.8, Sonnet.
- **Objectif** : proposer un cycle complet de 12 semaines, pioché dans la banque, vérifié par le moteur, prêt à retoucher. Rien n'est écrit : l'écran (D-25) enregistre.
- **Dépend de** : G-01, G-02, C-01 (`seanceDepuisType`, `etapeDepuisProtocole`, `planVersVerif`, `contexteVerif`), E-09 (`verifierPlan`), N-01.
- **Lire** : `docs/specs/niveaux-de-detail.md` § 2.3 à § 2.5 ; `regles-planification.md` A.1, A.3, A.4, A.6 ; `src/regles/passerelles.ts`, `banque.ts`, `index.ts` ; `src/donnees/semainesTypes.ts`, `seancesTypes.ts`, `plan.ts`.
- **Fichiers** : créer `src/regles/generateur.ts`, `generateur.test.ts`, `src/regles/allegement.ts`, `allegement.test.ts` ; modifier `src/regles/index.ts` (une ligne d'export).
- **Étapes**
  1. `allegement.ts` : `allegerSeance(s: SeancePlanifiee, reductionPct: number, type: 'allegee' | 'affutage', fiches): SeancePlanifiee` (copie, l'entrée n'est jamais modifiée) : chaque étape tirée de la bibliothèque est refaite par `etapeDepuisProtocole` avec `series = ceil(series / 2)` si le chrono a plus d'une série, et `dureeMin = max(1, round(dureeMin × (1 − réduction)))` ; **les étapes de qualité `echauffement` gardent leur durée** (décision F2, point 6 : échauffement complet avant un effort maximal) ; en `allegee`, note « Semaine allégée : niveau flash plutôt que projet. » sur les étapes dont la fiche porte `bloc_limite` ; même traitement pour le mini-bloc ; objectifs de groupe : `blocs` et `cible` divisés par deux (arrondi au-dessus) ; `dureeMin` annoncée du groupe et durée des `parties` × (1 − réduction). Effort prévu et dureté inchangés (A4-4).
  2. `generateur.ts` : `genererCycle(e: EntreesGenerateur): PlanGenere`. Entrées : `profil` (enregistré), `douleurs`, `exercicesPerso`, `reglages`, `debut`, `nom`, `seancesParSemaine`, `accents`, `niveauDetail`, `aujourdhui`, `maintenant`, `nouvelId: () => string`. Sortie : `{ cycle, phases, seances, avertissements, manques: string[] }`.
  3. Jours, choix des séances, secours, variante `lestee`, lecture voie, semaines 1 à 3 identiques, semaine 4 allégée si `dechargeActive` (réduction de `Reglages`, 50 % par défaut) : § 2.4, points 2 à 4, tels quels. Un `maxParSemaine` se compte sur les fiches des séances déjà choisies dans la semaine.
  4. Documents : `Cycle` (`etat: 'brouillon'`, `niveauDetail`, `nbSemaines: 12`, `avertissementsGardes: []`) ; 3 `PhaseCycle` (accent, semaines 3 charge + 1 allégée) ; `SeancePlanifiee` par `seanceDepuisType` (étapes complètes et recommandation, quel que soit le niveau ; sans `niveauDetail` propre).
  5. `avertissements = verifierPlan(planVersVerif(...), contexteVerif(...))` ; `manques` : phrases courtes (« Tu as 2 jours disponibles pour 3 séances : le plan en compte 2. », « Pas de séance possible le jeudi avec ton profil ou tes douleurs : repos. »).
- **Tests** : profil de référence (B.11), 3 séances, accent doigts → phase 1 = ST-DOI-02, ST-TRA-02, ST-END-02 mardi, jeudi, samedi ; pour chaque accent et 2 à 5 séances, aucun avertissement **fort** ; aucune fiche `exclureDeLaGeneration`, `estTest`, contre-indiquée ou hors lieux dans un plan généré (douleur `doigts` ; `lieux: ['salle_bloc']` avec discipline voie) ; aucun `maxParSemaine` dépassé ; poutre « aucune » → ST-DOI-01 ; semaine 4 : `puissance-bloc-limite` à 20 min, échauffement à 35 min, autant de séances maximales qu'en semaine 3 ; mêmes étapes aux niveaux simple et détaillé ; `allegerSeance` ne modifie pas son entrée.
- **Critères** : aucune lecture ni écriture de base ; aucun avertissement masqué ; cycle toujours en brouillon.

### D-25 (texte complet)

**D-25 · Nouveau cycle : accents et « Proposer un plan »** — phase 3, vague 3.9, Sonnet.
- **Objectif** : finir la fenêtre O-13 : le générateur remplit le cycle au niveau choisi.
- **Dépend de** : D-14 (fenêtre), G-03.
- **Lire** : `parcours-et-ecrans.md` O-13 (consolidé 18/11 et 23/11) ; `docs/specs/niveaux-de-detail.md` § 1.7, § 2.3 et § 4.1 ; `src/ecrans/bureau/NouveauCycle.tsx`, `Plan.tsx` ; `src/regles/index.ts` ; `src/donnees/plan.ts`, `src/donnees/niveaux.ts`.
- **Fichiers** : modifier `src/ecrans/bureau/NouveauCycle.tsx`, `src/ecrans/bureau/Plan.tsx`. Ne pas toucher `src/index.css` (classes Topo existantes seulement).
- **Étapes**
  1. Fenêtre : rappel des jours et des lieux du profil avec « Modifier dans ton profil » ; accents des 3 phases en listes (cinq qualités et technique), présélection `accentsDeDepart`. (consolidation 23/11, F6) Les accents sont placés **avant** le niveau de détail. Présélection du niveau : `niveauPropose(accents)` (N-01), avec sa ligne `pourquoi` sous le choix ; tant que l'utilisateur n'a pas touché au niveau, la présélection et la ligne suivent chaque changement d'accent ; dès qu'il choisit, son choix reste, et si la proposition diffère ensuite, la ligne devient « Ton choix. Pour ces accents, l'app propose {Niveau}. » (étiquette de `ETIQUETTES_NIVEAU`).
  2. Action principale « Proposer un plan » : `genererCycle`, puis écriture par `enregistrerCycle`, `enregistrerPhase`, `enregistrerSeancePlanifiee` ; ouvrir la vue 12 semaines du nouveau cycle. « Créer le cycle » devient l'action seconde « Commencer vide ».
  3. En tête de la vue : bandeau d'information « Plan proposé : {n} séances. {f} avertissements forts, {i} informations, à voir semaine par semaine. » et une ligne par manque (`Avertissement` niveau information). Rien n'est bloqué.
- **Critères** : le cycle proposé est en brouillon et n'apparaît pas sur le téléphone ; son niveau est celui choisi ; « Commencer vide » fait ce que faisait « Créer le cycle » ; tout au clavier ; R-6 (aucun lancement de séance). (consolidation 23/11, F6) Le niveau écrit est toujours celui affiché ; trois accents endurance, résistance, technique présélectionnent Grandes lignes ; changer un accent après avoir choisi un niveau ne change pas ce niveau. (pivot 30/11, H1) « n'apparaît pas sur le téléphone » se lit « n'apparaît pas dans Aujourd'hui » ; « R-6 (aucun lancement de séance) » est caduc.

### D-26 (texte complet)

**D-26 · Fiche de séance aux trois niveaux** — phase 3, vague 3.11, Sonnet.
- **Objectif** : sur ordinateur, choisir le niveau d'une séance et l'éditer à ce niveau, sans jamais rien perdre.
- **Dépend de** : D-18 (avertissements dans la fiche), N-01, C-01 (`resumes.ts`), G-01.
- **Lire** : `parcours-et-ecrans.md` O-05 (consolidé 18/11) ; `docs/specs/niveaux-de-detail.md` § 1.5 et § 4.1 ; `src/composants/FicheSeance.tsx`, `RailBibliotheque.tsx` ; `src/donnees/niveaux.ts` ; `src/regles/index.ts`.
- **Fichiers** : modifier `src/composants/FicheSeance.tsx`, `src/index.css` ; créer `src/composants/EditeurResume.tsx`.
- **Étapes**
  1. En-tête de la fiche : « Niveau : Comme le cycle ({niveau}) / Simple / Grandes lignes / Détaillé » (choix encre) → `niveauDetail` de la séance (« Comme le cycle » l'efface).
  2. `EditeurResume` : *simple* = recommandation (compteur sur 120), durée, exercice principal (« Choisir dans la bibliothèque », liste triée par `trierFiches`, étiquettes PRÉREQUIS et contre-indication, tout reste choisissable) ; *grandes lignes* = 1 à 5 parties (titre, durée, principal, consigne ; ajouter, monter, descendre, retirer). Une séance simple écrite à la main enregistre sa durée et son principal dans une seule partie (`titre: 'Séance'`).
  3. Séance avec étapes affichée en simple ou en grandes lignes : résumé calculé (`recommandationAffichee`, `partiesAffichees`), « Modifier le texte » (la valeur devient écrite), « Revenir au texte proposé » (efface le champ), « Voir les étapes ». Si des parties écrites coexistent avec des étapes : « Recalculer les grandes lignes » (efface `parties`).
  4. Séance sans étapes passée en détaillé : « Cette séance n'a pas encore d'étapes. » avec « Remplir depuis la séance type » (si `seanceTypeId` : étapes recopiées par C-01, recommandation et parties gardées) et « Ajouter une étape ».
  5. Avertissements : un avertissement qui vise une étape cachée s'affiche en tête de la fiche avec le nom de l'étape ; S-26 propose « Choisir l'exercice principal ».
- **Critères** : changer de niveau dans tous les sens ne supprime aucune étape, partie ni recommandation (test de composant ou test du fichier de données) ; aucune partie calculée n'est enregistrée (R-8) ; aucun avertissement ne disparaît ; tout au clavier, boutons de 48 px, focus visible.

### D-27 (texte complet)

**D-27 · Séance en bref sur téléphone (simple et grandes lignes)** — phase 4, vague 4.2, Sonnet.
- (consolidation 26/11, cadrage phase 4) Les amendements 1 à 11 de l'entrée (vague 4.2) priment : état du chrono par `horloge.ts`, `lancement.ts` et `peutLancerSolo` au lieu des écrans, rappel de sécurité du bloc dans les trois écrans de séance, durée, place de « Stop ».
- **Objectif** : écran T-16 : faire une séance simple ou en grandes lignes avec un chrono libre, les rappels de sécurité et le suivi habituel.
- **Dépend de** : D-22, D-05, D-08, N-01, C-01.
- **Lire** : `parcours-et-ecrans.md` T-16 et T-06 (consolidés 18/11) ; `docs/specs/niveaux-de-detail.md` § 4.2 ; `src/moteur/seanceSolo.ts`, `src/moteur/independance.test.ts`, `src/chrono/useRepos.ts`, `src/ecrans/SeanceSolo.tsx`, `src/App.tsx`.
- **Fichiers** : créer `src/moteur/seanceEnBref.ts`, `seanceEnBref.test.ts`, `src/ecrans/SeanceEnBref.tsx` ; modifier `src/App.tsx`, `src/index.css`.
- **Étapes**
  1. `seanceEnBref.ts` (pur, sans import d'écran, comme `seanceSolo.ts`) : état `{ parties: { titre; statut: 'faite' | 'passee' | 'a_faire'; refId? }[]; debutMs?; enPauseDepuisMs?; pausesMs }` ; `demarrer`, `pause`, `reprendre`, `marquerPartie(i, statut)`, `tempsEcouleS(etat, maintenantMs)`, `etapesRealisees(etat): EtapeRealisee[]`.
  2. `SeanceEnBref.tsx` : contenu de T-16 (chrono libre, recommandation ou parties cochables, « Lancer un repos » avec `useRepos`, rappels de sécurité d'une séance dure, rappel de sécurité du bloc s'il existe avant une séance `bloc_limite`, « Stop, ça fait mal » toujours visible, « Quitter » par `Confirmation`).
  3. `App.tsx` : « Je grimpe seul » ouvre `SeanceSolo` si le niveau affiché est détaillé, `SeanceEnBref` sinon ; « Terminer la séance » → Trois questions → Débrief ; la séance réalisée porte `mode: 'solo'`, la durée du chrono libre, `etapes` = `etapesRealisees`, `seancePlanifieeId`, `qualite`, `marqueurs` = `marqueursVersionPlanifiee` (C-01).
- **Tests** : `tempsEcouleS` avec une pause ; `etapesRealisees` d'une séance simple (une partie) et de trois parties ; `independance.test.ts` passe toujours.
- **Critères** : hors ligne, tout marche ; « Stop, ça fait mal » visible sur tout l'écran, au même endroit que dans le chrono ; boutons de séance de 64 px ; la séance faite apparaît « faite » dans Aujourd'hui et sur l'ordinateur.

---

# Tâche ajoutée le 23/11 (texte complet)

Deux trous signalés par les développeurs ; conception : `docs/specs/entrainement/moteur-verification.md` (ajouts « consolidation 23/11 » de B.1, B.2, B.3, B.6 et B.11). Règles à joindre : `CLAUDE.md`, R-1 à R-9, et les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier, rien dans `src/donnees/bibliotheque/`).

### E-17 (texte complet)

**E-17 · Plafond de résistance en voie (W-20) et sujet des avertissements** — phase 3, vague 3.5 bis, Sonnet.
- **Objectif** : (1) faire respecter la décision F2 d'Arthur, point 13 : au plus 1 séance de résistance en voie par semaine tant que le profil est « bloc », 2 en voie. Les fiches portent déjà le marqueur `resistance_voie` et `maxParSemaine: 1`, mais rien ne plafonnait le total. (2) Qu'aucune alerte légitime ne disparaisse au dédoublonnage quand une vérification en émet plusieurs pour la même cible (deux objectifs oubliés, deux fiches au-delà de leur plafond…).
- **Dépend de** : E-04, E-05, E-06, E-07, C-01 (livrées). E-09 dépend de E-17.
- **Lire** : `moteur-verification.md` B.1 (`Marqueur`), B.2 (`RESISTANCE_VOIE_PAR_SEMAINE`), B.3 (champ `sujet` et son tableau), B.6 (W-20 et ses précisions), B.11 (cas 17 et 18) ; `docs/archives/recherche-b21/audit.md` (I-8, décision 13) ; `src/regles/types.ts`, `reglesParDefaut.ts`, `base.ts` (`marqueursSeance`), `verifSemaineQuotas.ts`, `verifSemaineContenu.ts`, `verifPlan.ts`, `verifSeanceDeroule.ts`, `passerelles.ts` ; `src/donnees/bibliotheque/resistance.ts` (les trois fiches de résistance en voie, en lecture seule).
- **Fichiers** : modifier `src/regles/types.ts`, `reglesParDefaut.ts`, `reglesParDefaut.test.ts`, `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `verifSemaineContenu.ts`, `verifSemaineContenu.test.ts`, `verifPlan.ts`, `verifPlan.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `passerelles.ts`, `passerelles.test.ts`.
- **Étapes**
  1. `types.ts` : `Avertissement.sujet?: string`, avant `source`, commentaire « ce que vise l'alerte quand une vérification en émet plusieurs pour la même cible (B.3) ».
  2. `reglesParDefaut.ts` : `export const RESISTANCE_VOIE_PAR_SEMAINE: Record<'bloc' | 'voie', number> = { bloc: 1, voie: 2 }`, commentaire « Décision F2 d'Arthur, point 13 : 1 par semaine tant que le profil est « bloc », 2 si l'objectif devient la voie (Lattice : 2 au plus). Une constante, pas un réglage : elle dépend du profil. » `Regles`, `REGLES_PAR_DEFAUT` et `MARQUEURS_QUOTA` ne changent pas.
  3. `verifSemaineQuotas.ts`, dans `verifierQuotasSemaine`, après W-08 : **W-20** selon B.6. Compter les séances de `dansLaSemaine` dont `marqueursSeance(s, fiches)` contient `resistance_voie` ; plafond `RESISTANCE_VOIE_PAR_SEMAINE[ctx.profil.disciplinePrincipale]` ; niveau fort ; les deux messages de B.6 mot pour mot (`{n}` = nombre de séances) ; source « Décision d'Arthur (F2, point 13) ; audit B21, I-8 (Lattice) ». Mettre à jour le commentaire d'en-tête du fichier (W-01 à W-08, et W-20). La signature ne change pas.
  4. `sujet`, selon le tableau de B.3 et nulle part ailleurs : W-05 → `fiche.id` (`ajouter` reçoit un `sujet` facultatif) ; W-18 → identifiant de l'objectif (`verifSemaineContenu.ts`) ; P-11 → `` `${a.id}+${b.id}` ``, dans l'ordre de `objectifsPersoIds`, et P-12 → identifiant de l'objectif (`verifPlan.ts`, par `extra`) ; S-22 → rang de l'objectif dans `objectifs`, `String(i)` (`verifSeanceDeroule.ts`). Aucun message ne change.
  5. `passerelles.ts`, `cleAvertissement(a)` : ajouter `|${a.sujet}` à la fin **seulement si** `a.sujet` est présent. Une clé sans `sujet` reste identique : le test existant ne change pas.
- **Tests**
  - W-20 : cas 17 de B.11 et ses variantes (a), (b), (c), par `verifierQuotasSemaine`. Plus : profil bloc, une seule séance avec deux fiches de résistance en voie → muet (une séance compte une fois) ; profil bloc, une séance `resistance-4x4-blocs` et une `resistance-voies-repetees` → muet (la résistance en bloc ne compte pas) ; l'alerte a `portee: 'semaine'` et `lundi`, sans `mesocycleOrdre` ni `sujet`.
  - `sujet` : cas 18 de B.11 (deux W-18, `sujet` `'o1'` et `'o2'` ; deux W-05) ; trois objectifs portant `poutre` sur une phase → trois P-11 de `sujet` distincts ; deux objectifs inadaptés sur une phase → deux P-12 de `sujet` distincts ; deux objectifs de groupe `bloc_limite` sans plafond → deux S-22, `sujet` `'0'` et `'1'`.
  - `cleAvertissement` : avec `sujet: 'o1'` → finit par `|o1` ; deux W-18 de `sujet` différents → deux clés différentes ; sans `sujet` → clé inchangée.
  - `RESISTANCE_VOIE_PAR_SEMAINE` vaut `{ bloc: 1, voie: 2 }`.
- **Critères** : aucun message existant ne change ; les tests déjà livrés passent sans retouche ; `npm run build` et `npm run test` passent ; ligne « E-17 » au tableau « État » du README, en dernier (R-7).

---

# Tâche ajoutée le 24/11 (texte complet)

Point signalé par les développeurs de C-01 et E-09 ; règle : `docs/specs/niveaux-de-detail.md` § 3.4 ; détail : `docs/specs/entrainement/moteur-verification.md` (ajouts « consolidation 24/11 » de B.1, B.2, B.3, B.5, B.6 et B.11). Règles à joindre : `CLAUDE.md`, R-1 à R-9, et les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier, rien dans `src/donnees/bibliotheque/`).

### E-18 (texte complet)

**E-18 · Exercice principal des grandes lignes absent des étapes** — phase 3, vague 3.8, Sonnet.
- **Objectif** : une séance qui a des étapes et des parties écrites ne perd aucun avertissement de sécurité. L'exercice principal d'une partie absent des étapes (« principal hors étapes ») est vérifié comme un exercice de la séance (prérequis, douleurs, marqueurs), sans place dans l'ordre ; S-27 signale l'écart. Aujourd'hui, la séance prévue l'ignore partout (cas 19 de B.11 : aucun avertissement au lieu de S-03, S-27 et W-01).
- **Dépend de** : C-01, E-09, E-17 (livrées). D-26 dépend de E-18.
- **Lire** : `docs/specs/niveaux-de-detail.md` § 3.1 et § 3.4 ; `moteur-verification.md` B.1 (`VersionVerif`), B.2 (`marqueursVersion`, `seanceSolliciteDoigts`, `sansContenuConnu`), B.3 (tableau `sujet`), B.5 (paragraphe « Principaux hors étapes », S-27), B.6 (W-05), B.11 (cas 19) ; `src/regles/types.ts`, `base.ts`, `passerelles.ts`, `verifSeanceProfil.ts`, `verifSeanceDeroule.ts`, `verifSemaineQuotas.ts`, `integration.test.ts`, `exemples.ts`.
- **Fichiers** : modifier `src/regles/types.ts`, `base.ts`, `base.test.ts`, `passerelles.ts`, `passerelles.test.ts`, `verifSeanceProfil.ts`, `verifSeanceProfil.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `integration.test.ts`. **Ne pas toucher** `src/regles/index.ts` (G-01 puis G-03 y ajoutent leur export) : `verifierSeance`, `verifierPlan` et `verifierJour` reprennent les nouvelles alertes sans changement.
- **Étapes**
  1. `types.ts`, `VersionVerif` : `principauxHorsEtapes?: string[]`, avec le commentaire de B.1.
  2. `passerelles.ts`, `soloVersVerif` : quand la version a des étapes réelles, `principauxHorsEtapes` = les `parties[].principal.refId`, dans l'ordre des parties, sans doublon, qui ne sont le `ficheId` d'aucune étape de la vue. Champ posé seulement s'il n'est pas vide. Sans étapes : rien ne change (étapes résumées). `marqueursVersionPlanifiee` ne change pas.
  3. `base.ts` : `marqueursVersion` ajoute les marqueurs des principaux hors étapes connus ; `seanceSolliciteDoigts` est vrai aussi si un principal hors étapes connu a `solliciteDoigts`. `sansContenuConnu`, `dureeVersion` et `chargePrevue` ne changent pas (étapes seulement).
  4. `verifSemaineQuotas.ts`, `fichesDeLaSeance` (W-05) : ajoute les principaux hors étapes de chaque version comptée.
  5. `verifSeanceProfil.ts` : S-01 à S-04 et S-06 à S-09 sur chaque principal hors étapes, mêmes conditions et mêmes messages qu'à une étape ; alerte de portée `'seance'`, `version: 'solo'`, **sans** `etapeIndex`, `sujet` = identifiant de la fiche. `verifierEtape` reçoit pour cela une cible `{ version, etapeIndex }` ou `{ version, sujet }`.
  6. `verifSeanceDeroule.ts` : S-18 et S-19 sur les principaux hors étapes, même cible qu'à l'étape 5. **S-27** (B.5) : une information par principal hors étapes dont la fiche est connue, même cible, message mot pour mot, source « Choix de l'app ». `verifsOrdre` et `verifRepos` (S-10 à S-16, S-24, S-25) ne lisent toujours que `v.etapes`.
  7. Commentaires d'en-tête des fichiers modifiés : une ligne sur les principaux hors étapes, et S-27 ajouté à la liste des codes.
- **Tests**
  - `passerelles.test.ts` : étapes `echauffement-general`, `traction-simple-4x5` et une partie de principal `doigts-suspensions-max-lestees` → `principauxHorsEtapes: ['doigts-suspensions-max-lestees']`, étapes de la vue inchangées ; principal déjà dans les étapes → champ absent ; deux parties au même principal → une seule fois ; sans étapes → comme avant (étapes résumées, champ absent). Pour chacune de ces séances, `marqueursVersion(vue.solo)` et `marqueursVersionPlanifiee(solo)` donnent les mêmes marqueurs (la séance prévue et la séance réalisée comptent pareil).
  - `base.test.ts` : marqueurs et doigts d'une version avec un principal hors étapes ; principal inconnu → aucun marqueur ; `sansContenuConnu` et `dureeVersion` inchangés.
  - `verifSeanceProfil.test.ts` : S-03 et S-04 sur un principal hors étapes (portée séance, `sujet`, pas d'`etapeIndex`) ; principal inconnu → S-01 seul, même cible.
  - `verifSeanceDeroule.test.ts` : S-27, message exact ; muette si le principal est dans les étapes, si sa fiche est inconnue, ou sans parties ; S-11 muette pour un principal `poutre_intensive` hors étapes ; S-17 sur une séance légère dont le principal hors étapes est maximal.
  - `verifSemaineQuotas.test.ts` : W-05 compte un principal hors étapes ; W-01 entre une séance maximale et, le lendemain, une séance dont seul le principal hors étapes est maximal.
  - `integration.test.ts` : cas 19 de B.11 et ses variantes (a), (b), (c), la séance du 25 construite comme `SeancePlanifiee` et passée par `seanceVersVerif`.
- **Critères** : aucun message existant ne change ; les tests déjà livrés passent sans retouche (aucune séance type n'a de parties écrites) ; aucun champ calculé n'est écrit dans un document (R-8) ; `npm run build` et `npm run test` passent ; ligne « E-18 » au tableau « État » du README, en dernier (R-7).

---

# Tâches ajoutées le 25/11 (texte complet)

Corrections de l'audit de fin de phase 3 (`docs/audits/audit-phase-3.md`) qui demandaient une décision de conception ; décisions dans les amendements « (consolidation 25/11, audit phase 3) » de `docs/specs/entrainement/moteur-verification.md`, `docs/specs/design/parcours-et-ecrans.md`, `docs/specs/design/taches-design.md` et `docs/specs/niveaux-de-detail.md`. Règles à joindre : `CLAUDE.md`, R-1 à R-9 ; pour AUD3-01 et AUD3-02, les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier, rien dans `src/donnees/bibliotheque/`) ; pour AUD3-03 à AUD3-05, la section 0 de `taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins, focus visible, une seule action en résine par écran). Pour toutes : avertir sans bloquer ; aucun avertissement du moteur n'est retiré, masqué ou décompté ; `cleAvertissement` ne change pas (les choix déjà gardés par Arthur doivent tenir).

### AUD3-01 (texte complet)

**AUD3-01 · Moteur : séance liée de W-01, prérequis non renseignés de S-03, S-01 d'un exercice principal** — phase 3, vague 3.12, Sonnet.
- **Objectif** : trois corrections du moteur, toutes sur la forme de sa sortie (B.3), sans nouvelle vérification.
  1. **M-2** : W-01 dit par identifiant quelle séance d'avant il cite (`seanceLieeId`), au lieu que l'écran la cherche par le nom écrit dans le message. Aujourd'hui, le repère « Cette séance est citée par l'avertissement de la séance qui la suit » se pose sur la mauvaise séance avec deux séances homonymes (cas courant : le générateur donne le même nom chaque semaine), ou nulle part avec un nom qui contient « » ou ( ), ou sur une vieille séance du plan quand la séance d'avant a été faite hors plan.
  2. **M-3, partie moteur** : S-03 dit quels prérequis demandés le profil laisse vides (`nonRenseignes`), pour qu'AUD3-04 écrive une seule ligne « Ton profil ne dit pas encore : … ».
  3. **M-12, troisième point** : S-01 sur l'exercice principal d'une partie a son propre message, écrit par le moteur ; l'écran ne le réécrira plus (AUD3-05).
- **Dépend de** : la tâche Haiku en cours M-4, M-5, M-11 (elle modifie `verifSemaineQuotas.ts`). AUD3-04 et AUD3-05 dépendent d'AUD3-01.
- **Lire** : `docs/audits/audit-phase-3.md` (M-2, M-3, M-12) et `docs/audits/preuves-phase-3/w01lien.mjs.txt` (les trois cas qui trompent l'écran) ; `moteur-verification.md` : encadré « consolidation 25/11, audit phase 3 » en tête, B.1 (`SeanceVerif.horsPlan`), B.3 (champs `seanceLieeId`, `nonRenseignes`, type `PrerequisNonRenseigne`, paragraphe « Champs pour l'écran »), B.5 (lignes S-01 et S-03, paragraphe « Principaux hors étapes »), B.6 (W-01), B.11 (cas 2, 3, 5, 19 variante d, 20) ; `src/regles/types.ts`, `index.ts`, `verifSemaineQuotas.ts`, `passerelles.ts` (`realiseeVersVerif`, `planVersVerif`, `cleAvertissement`), `verifSeanceProfil.ts`, `integration.test.ts` ; `src/ecrans/bureau/avertissementsPlan.ts` et son test.
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/index.ts` (une ligne), `verifSemaineQuotas.ts`, `verifSemaineQuotas.test.ts`, `passerelles.ts`, `passerelles.test.ts`, `verifSeanceProfil.ts`, `verifSeanceProfil.test.ts`, `integration.test.ts`, `src/ecrans/bureau/avertissementsPlan.ts`, `src/ecrans/bureau/avertissementsPlan.test.ts`. Rien d'autre (AUD3-02 tourne en même temps sur `reglesParDefaut.ts`, `verifSeanceDeroule.ts`, `verifPlan.ts`).
- **Étapes**
  1. `types.ts` : `SeanceVerif.horsPlan?: true`, après `realisee`, avec le commentaire de B.1 ; `export type PrerequisNonRenseigne = 'tractionsStrictesMax' | 'test15sSur25mm' | 'niveauBloc' | 'adulte'` ; dans `Avertissement`, après `sujet` et avant `source`, `seanceLieeId?: string` et `nonRenseignes?: PrerequisNonRenseigne[]`, avec les commentaires de B.3 (« ni dans la cible, ni dans `cleAvertissement` »). `index.ts` : ajouter `PrerequisNonRenseigne` à la liste `export type { … } from './types.ts'` ; aucune autre ligne.
  2. `passerelles.ts` : `realiseeVersVerif` pose `horsPlan: true` (elle ne sert qu'aux séances réalisées sans séance planifiée dans ce plan) ; `seanceVersVerif` ne le pose jamais. `cleAvertissement` ne change pas ; ajouter au-dessus le commentaire « `seanceLieeId` et `nonRenseignes` n'entrent pas dans la clé : les choix déjà gardés tiennent (B.3). »
  3. `verifSemaineQuotas.ts`, `verifierEspacement` : l'alerte W-01 reçoit `seanceLieeId: a.id`, sauf si `a.horsPlan` (B.6). Le message ne change pas. Commentaire d'une ligne.
  4. `verifSeanceProfil.ts` :
     - `export function prerequisNonRenseignes(prerequis: Prerequis, profil: ProfilVerif): PrerequisNonRenseigne[]`, juste après `manquesPrerequis`, selon B.5 (S-03) : `tractionsStrictesMax` si `tractionsStrictesMin` est demandé et `profil.tractionsStrictesMax === null` ; `test15sSur25mm` si `prerequis.test15sSur25mm` et `profil.test15sSur25mm === null` ; `niveauBloc` si `niveauBlocMin` est demandé et `profil.niveauBloc === null` ; `adulte` si `prerequis.adulte` et `profil.adulte === null` ; dans cet ordre. Une valeur `false` ou trop basse n'y est pas (elle est renseignée).
     - S-03 : ajouter `nonRenseignes` à l'alerte quand cette liste n'est pas vide. Message inchangé.
     - S-01 : une seule fonction qui écrit le message, avec deux formes (B.5) : étape réelle, message actuel ; **exercice principal d'une partie** — principal hors étapes (alerte de portée séance) ou étape d'une version `etapesDetaillees === false` (étape résumée, portée étape) — « Cet exercice n'existe pas dans ta bibliothèque ({ficheId}). Choisis un autre exercice principal pour la partie qui le cite. » Cible, niveau et source inchangés.
  5. `src/ecrans/bureau/avertissementsPlan.ts` : dans `ranger`, la séance liée est `a.seanceLieeId` s'il désigne une séance de `seances`, sinon rien. Supprimer `seanceDAvantPourW01` et son commentaire. Commentaire de `EntreeAvertissement.seanceLieeId` : « Pour W-01 : l'autre séance de la paire, celle d'avant, donnée par le moteur (B.3). » Le reste du fichier ne change pas (AUD3-04 y ajoutera ses fonctions).
  6. En-têtes de `verifSemaineQuotas.ts` et `verifSeanceProfil.ts` : une ligne « (consolidation 25/11) … » sur ce qui a changé.
- **Tests**
  - `verifSemaineQuotas.test.ts` : W-01 entre deux séances prévues → `seanceLieeId` = identifiant de la première ; la première est réalisée hors plan (`horsPlan: true`) → W-01 **sans** `seanceLieeId` ; la première est prévue et faite (`realisee` présent, sans `horsPlan`) → `seanceLieeId` présent ; une séance légère homonyme de la première, le jour de la seconde → `seanceLieeId` inchangé ; message identique au test existant.
  - `passerelles.test.ts` : `realiseeVersVerif(r).horsPlan === true` ; par `planVersVerif`, une séance réalisée qui cite une séance planifiée de ce plan → une seule vue, sans `horsPlan` ; une séance réalisée sans séance planifiée → `horsPlan: true` ; `cleAvertissement` identique avec ou sans `seanceLieeId` et `nonRenseignes`.
  - `verifSeanceProfil.test.ts` : `prerequisNonRenseignes`, un cas par champ, et `false` → absent ; cas 5 de B.11 → S-03 avec `nonRenseignes: ['tractionsStrictesMax']`, et sa variante à 5 tractions → sans `nonRenseignes` ; profil `PROFIL_DE_REFERENCE` modifié avec `adulte: null` et une fiche qui demande `adulte` → `['adulte']` ; S-01 sur une étape réelle → message actuel (test existant, sans retouche) ; principal hors étapes inconnu → nouveau message, même cible qu'avant ; séance sans étapes dont une partie a un principal inconnu (`etapesDetaillees: false`) → S-01 de portée étape, nouveau message.
  - `integration.test.ts` : cas 20 de B.11 et ses variantes (a) à (c), par `verifierPlan` ; cas 19, variante (d), les deux formes ; cas 2 et 3 : `seanceLieeId`.
  - `avertissementsPlan.test.ts` : les trois cas de `w01lien.mjs.txt`, refaits par `calculerAvertissements` puis `ranger` : homonyme le jour de la seconde séance → lien vers la bonne séance ; nom « Bloc « dur » (salle) » → lien vers la bonne séance ; séance d'avant faite hors plan (une `SeanceRealisee` sans `seancePlanifieeId`, marqueurs `['maximale']`) et une vieille séance planifiée du même nom → aucun lien. Le test existant « vise la séance du mardi et lie celle du lundi » passe sans retouche.
- **Critères** : seul le message de S-01 sur un exercice principal de partie change ; codes, niveaux, cibles, tri et dédoublonnage inchangés ; `cleAvertissement` inchangée ; `grep -rn "seanceDAvantPourW01" src` ne trouve rien ; `horsPlan`, `seanceLieeId` et `nonRenseignes` ne sont écrits dans aucun document (R-8) ; les tests déjà livrés passent sans retouche ; `npm run build` et `npm run test` passent ; ligne « AUD3-01 » au tableau « État » du README, en dernier (R-7).

### AUD3-02 (texte complet)

**AUD3-02 · Messages sans identifiant technique : S-21, P-11 et P-01** — phase 3, vague 3.12, Haiku.
- **Objectif** : (1) **M-6** : plus d'identifiant brut dans un message. Aujourd'hui S-21 affiche « (bloc_limite, dureté) » et P-11 « (poutre_intensive) ». (2) **M-7** : P-01 dit « 3 phases de 4 », pas « 3 blocs de 4 » (R-2 : « bloc » ne désigne plus qu'un bloc d'escalade).
- **Dépend de** : — (aucun fichier commun avec les tâches en cours, ni avec AUD3-01 et AUD3-03).
- **Lire** : `moteur-verification.md` B.2 (ligne `NOMS_MARQUEURS`), B.5 (ligne S-21), B.7 (lignes P-01 et P-11) ; `src/regles/reglesParDefaut.ts` (`NOMS_QUALITES`, `MARQUEURS_QUOTA`), `verifSeanceDeroule.ts` (`verifIntensiteSoloGroupe`, `marqueursQuota`), `verifPlan.ts` (P-01, P-11).
- **Fichiers** : modifier `src/regles/reglesParDefaut.ts`, `reglesParDefaut.test.ts`, `verifSeanceDeroule.ts`, `verifSeanceDeroule.test.ts`, `verifPlan.ts`, `verifPlan.test.ts`.
- **Étapes**
  1. `reglesParDefaut.ts`, juste après `NOMS_QUALITES` : `export const NOMS_MARQUEURS: Record<Marqueur, string>`, valeurs de B.2 mot pour mot : `maximale` « effort maximal », `poutre_intensive` « poutre intensive », `bloc_limite` « bloc limite », `pan_gullich` « pan sans pieds », `poutre` « poutre », `arque` « arqué », `bidoigts` « bidoigts », `trou` « trous », `pan` « pan pieds posés », `resistance_voie` « résistance en voie ». Commentaire : « Un message n'affiche jamais l'identifiant brut d'un marqueur (B.2, consolidation 25/11). »
  2. `verifSeanceDeroule.ts`, S-21 : `{différence}` selon B.5. Parcourir `MARQUEURS_QUOTA` dans son ordre ; pour un marqueur présent dans la version solo seulement : « {nom} en solo seulement » ; dans la version groupe seulement : « {nom} en groupe seulement » ; puis, si les duretés diffèrent : « solo {dure | légère}, groupe {dure | légère} » ; morceaux joints par « ; ». Le cadre du message ne change pas. Exemple : « Les versions solo et groupe de « Doigts et bloc » n'ont pas la même intensité (effort maximal en groupe seulement ; solo légère, groupe dure). Aligne-les pour que la semaine reste équilibrée quel que soit ton choix. »
  3. `verifPlan.ts` : P-11 écrit `NOMS_MARQUEURS[commun]` au lieu de `commun` ; P-01 : « Ton cycle s'écarte du format 12 semaines en 3 phases de 4. C'est possible, mais les repères de l'app sont faits pour ce format. »
- **Tests**
  - `reglesParDefaut.test.ts` : chaque marqueur de `MARQUEURS_QUOTA` et de `MARQUEURS_RISQUE_DOULEUR` a un libellé non vide ; aucun libellé ne contient « _ » ; `NOMS_MARQUEURS.poutre_intensive === 'poutre intensive'`.
  - `verifSeanceDeroule.test.ts` : les deux tests S-21 existants changent leur attente de message, et seulement elle (seule retouche admise) : « (bloc limite en solo seulement) » au lieu de « bloc_limite », et « (solo {…}, groupe {…}) » selon les duretés du test au lieu de « (dureté) » ; en plus : un marqueur en groupe seulement et des duretés différentes → message exact de l'exemple de l'étape 2 (nom de séance du test) ; deux marqueurs d'un même côté → dans l'ordre de `MARQUEURS_QUOTA` ; aucun message S-21 ne contient « _ ».
  - `verifPlan.test.ts` : P-01, message exact ; P-11 sur deux objectifs qui partagent `poutre_intensive` → « (poutre intensive) » ; le test existant « (poutre) » passe sans retouche.
- **Critères** : seuls les messages de S-21, de P-11 (quand le libellé diffère de l'identifiant) et de P-01 changent ; codes, niveaux, cibles et `sujet` inchangés ; `grep -rn "blocs de 4" src` ne trouve rien ; `npm run build` et `npm run test` passent ; ligne « AUD3-02 » au tableau « État » du README, en dernier (R-7).

### AUD3-03 (texte complet)

**AUD3-03 · Exercice personnel : « Bidoigts ? » séparé** — phase 3, vague 3.12, Sonnet.
- **Objectif** : **M-12, deuxième point** (amendement 3 de D-13). La question « Arqué, bidoigts ou trous ? » donne les trois marqueurs ensemble : un exercice personnel « arqué, effort maximal » reçoit aussi `bidoigts` et déclenche S-18 fort (« Retire le lest… des bidoigts ») à tort. Elle devient deux questions ; « Je ne sais pas » reste prudent pour chacune.
- **Dépend de** : — (aucun fichier commun avec les tâches en cours, ni avec AUD3-01 et AUD3-02).
- **Lire** : backlog, D-13, amendements 1 et 3 ; `parcours-et-ecrans.md` O-08 (consolidé 25/11) ; `moteur-verification.md` B.5 (S-18) ; `src/donnees/exercicePerso.ts`, `exercicePerso.test.ts`, `src/ecrans/bureau/ExercicePerso.tsx`.
- **Fichiers** : modifier `src/donnees/exercicePerso.ts`, `src/donnees/exercicePerso.test.ts`, `src/ecrans/bureau/ExercicePerso.tsx`.
- **Étapes**
  1. `exercicePerso.ts`, `ReponsesSecurite` : `prises` devient `arqueOuTrous` (commentaire « « Arqué ou trous ? » ») ; ajouter `bidoigts: Reponse` juste après (commentaire « « Bidoigts ? » (séparée le 25/11 : S-18 à tort sur un arqué maximal) »). `REPONSES_PRUDENTES` : les deux à `'je_ne_sais_pas'`. Ces réponses ne sont pas enregistrées : seuls les marqueurs le sont, rien à reprendre dans la base.
  2. `marqueursDepuisReponses` : `arqueOuTrous` (oui ou je ne sais pas) → `arque`, `trou` ; `bidoigts` (oui ou je ne sais pas) → `bidoigts`. Ordre des marqueurs rendus : `maximale`, `poutre`, `poutre_intensive`, `bloc_limite`, `arque`, `trou`, `bidoigts`, `pan_gullich`.
  3. `ExercicePerso.tsx`, `QUESTIONS`, dans cet ordre : « Effort maximal des doigts ? », « Sur poutre ? », « Bloc à ta limite ? », « Arqué ou trous ? », « Bidoigts ? », « Sans pieds au pan ? ». L'aide « Je ne sais pas compte comme oui, par prudence… » ne change pas ; mêmes choix Oui / Non / Je ne sais pas, même mise en forme.
  4. Les exercices déjà créés gardent leurs marqueurs (réponses de l'utilisateur) : aucune migration, aucun recalcul.
- **Tests** (`exercicePerso.test.ts`) : « Arqué ou trous ? » oui, le reste non → `['arque', 'trou']`, sans `bidoigts` ; « Bidoigts ? » oui, le reste non → `['bidoigts']` ; « Bidoigts ? » je ne sais pas, le reste non → `['bidoigts']` (prudence) ; tout « Je ne sais pas » = tout « Oui » (test existant, clés mises à jour), même ensemble trié qu'avant ; le cas de l'audit : effort maximal oui, arqué ou trous oui, bidoigts non → marqueurs sans `bidoigts`, et par `ficheDepuisExercicePerso` puis `verifierSeance` (C-01, E-09) aucun S-18 ; même exercice avec bidoigts « Je ne sais pas » → S-18 fort.
- **Critères** : six questions dans l'ordre de l'étape 3 ; « Je ne sais pas » est la réponse de départ de chacune ; un exercice arqué à effort maximal sans bidoigts n'a plus de S-18 ; `grep -rn "Arqué, bidoigts ou trous" src` ne trouve rien ; boutons de 48 px, focus visible ; `npm run build` et `npm run test` passent ; ligne « AUD3-03 » au tableau « État » du README, en dernier (R-7).

### AUD3-04 (texte complet)

**AUD3-04 · Profil non renseigné et S-03 regroupés** — phase 3, vague 3.12, Sonnet.
- **Objectif** : **M-3**. Avec un profil peu rempli, une fiche exigeante donne un S-03 fort dans chaque séance qui la contient (24 S-03 sur 40 avertissements dans l'exemple de l'audit) : le message utile, « complète ton profil », se noie. Deux règles d'affichage (`parcours-et-ecrans.md` § 4, consolidé 25/11) : une ligne « Ton profil ne dit pas encore : … » avec un lien vers Profil ; les S-03 identiques regroupés en une ligne dans les listes de la semaine. **Rien n'est retiré du moteur** : chaque S-03 reste compté et visible sur son étape, dans la fiche de séance.
- **Dépend de** : AUD3-01 (`Avertissement.nonRenseignes`, type `PrerequisNonRenseigne`, `avertissementsPlan.ts`) ; la tâche Sonnet en cours M-1, M-10, M-12 (elle modifie `TableauDeBord.tsx`, `VueCycle.tsx`, `Plan.tsx` et sans doute `VueSemaine.tsx` : partir de sa version fusionnée, garder ses changements, en particulier les signaux d'arrêt d'abord et hors limite dans le tableau de bord).
- **Lire** : `parcours-et-ecrans.md` § 4 (paragraphe « Profil non renseigné et S-03 répétés »), § 5, O-02, O-03, O-05 ; `moteur-verification.md` B.3 (`nonRenseignes`) ; `src/ecrans/bureau/avertissementsPlan.ts`, `VueSemaine.tsx` (section « semaine-avertissements »), `VueCycle.tsx` (`ResumeAvertissements`), `TableauDeBord.tsx` (« Avertissements ouverts »), `Plan.tsx` (prop `onOuvrirProfil`), `src/miseEnPage/MiseEnPageBureau.tsx`, `src/composants/Avertissement.tsx`.
- **Fichiers** : modifier `src/ecrans/bureau/avertissementsPlan.ts`, `avertissementsPlan.test.ts`, `VueSemaine.tsx`, `VueCycle.tsx`, `TableauDeBord.tsx`, `Plan.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`. **Pas** `src/index.css` : classes existantes (`.avertissement-resume`, `.bouton-texte.bouton-en-ligne`, composant `Avertissement`).
- **Étapes**
  1. `avertissementsPlan.ts`, fonctions pures (section « Profil et regroupement ») :
     - `LIBELLES_NON_RENSEIGNES: Record<PrerequisNonRenseigne, string>` : `tractionsStrictesMax` « combien de tractions strictes tu fais » ; `test15sSur25mm` « si tu tiens 15 s sur une réglette de 25 mm » ; `niveauBloc` « ton niveau en bloc » ; `adulte` « si tu as 18 ans ou plus » ;
     - `enumerer(mots: readonly string[]): string` : « a », « a et b », « a, b et c » ;
     - `nonRenseignesDe(entrees: readonly EntreeAvertissement[]): PrerequisNonRenseigne[]` : réunion des `nonRenseignes` des entrées de code S-03, gardées comprises, sans doublon, dans l'ordre `tractionsStrictesMax`, `test15sSur25mm`, `niveauBloc`, `adulte` ;
     - `phraseProfilIncomplet(champs): string` : « Ton profil ne dit pas encore : {enumerer(libellés)}. » ;
     - `type LigneAvertissement = { type: 'seule'; entree: EntreeAvertissement } | { type: 'groupe'; entrees: EntreeAvertissement[]; seanceIds: string[] }` et `regrouperS03(entrees, seances: readonly SeancePlanifiee[]): LigneAvertissement[]` : les entrées S-03 de message identique qui visent au moins deux séances distinctes forment un groupe, à la place de la première ; `seanceIds` = séances distinctes, dans l'ordre de leur date ; tout le reste, y compris les S-03 d'une seule séance, reste en `'seule'`, dans l'ordre reçu ;
     - `nomDuJour(date: DateISO): string` : « mardi » (jour seul, en minuscules).
  2. `VueSemaine.tsx`, section des avertissements de la semaine : sous le titre (le compte `phraseCompte(compter(deLaSemaine))` ne change pas), si `nonRenseignesDe(deLaSemaine)` n'est pas vide, `<Avertissement niveau="information" titre={phraseProfilIncomplet(…)}>` avec la suite « Ce qui n'est pas renseigné compte comme non rempli, par prudence. » et, si `onOuvrirProfil` est fourni, le bouton texte « Compléter mon profil » (`bouton-texte bouton-en-ligne`). Puis la liste, rendue depuis `regrouperS03(deLaSemaine, seances)` : une ligne `'seule'` comme aujourd'hui ; une ligne `'groupe'` = `<p className="avertissement-resume">` (avec `garde` si tous les S-03 du groupe sont gardés), icône avertissement, `<strong>Dans {n} séances</strong> ({enumerer(jours)}) : {titre}`, « (gardé) » si tous sont gardés, et le bouton « Voir la séance » vers la première séance du groupe ; clé React = `cle` de la première entrée.
  3. `VueCycle.tsx`, `ResumeAvertissements` : sous la ligne du compte, la même ligne d'information, calculée sur toutes les entrées du plan. Pas de regroupement ici (la vue n'a pas de liste de séances). Repères et comptes inchangés.
  4. `TableauDeBord.tsx`, « Avertissements ouverts » : sous la phrase du compte, la même ligne d'information, calculée sur les avertissements de la semaine affichée. Dans la liste (signaux d'arrêt d'abord et hors limite, comme l'a fait M-1), les S-03 passent par `regrouperS03` : un groupe = une rubalise `<Avertissement niveau="avertissement" titre={titre}>Dans {n} séances ({jours}).</Avertissement>`, qui compte pour **une** ligne dans la limite ; la phrase « et {k} autre(s), à voir dans le Plan » compte les avertissements du moteur non montrés (un groupe montré montre tous ses S-03).
  5. Props : `onOuvrirProfil?: () => void` sur `VueSemaine`, `VueCycle` et `TableauDeBord` ; `Plan` passe le sien aux deux vues ; `MiseEnPageBureau` passe `() => onChoisirRubrique('Profil')` au tableau de bord. Sans la prop, pas de bouton, le texte reste.
  6. Rien d'autre : la fiche de séance ne change pas (chaque S-03 sur son étape, avec « Je garde ce choix ») ; aucune clé, aucun compte, aucun repère ne change ; les signaux d'arrêt ne sont jamais regroupés ni repliés.
- **Tests** (`avertissementsPlan.test.ts`)
  - `phraseProfilIncomplet(['tractionsStrictesMax'])` → « Ton profil ne dit pas encore : combien de tractions strictes tu fais. » ; `(['tractionsStrictesMax', 'adulte'])` → « Ton profil ne dit pas encore : combien de tractions strictes tu fais et si tu as 18 ans ou plus. » ; les quatre → « Ton profil ne dit pas encore : combien de tractions strictes tu fais, si tu tiens 15 s sur une réglette de 25 mm, ton niveau en bloc et si tu as 18 ans ou plus. »
  - `nonRenseignesDe` : un S-03 `['adulte']` puis un S-03 `['tractionsStrictesMax', 'adulte']` → `['tractionsStrictesMax', 'adulte']` ; un S-03 gardé compte ; les autres codes sont ignorés ; aucun → `[]`.
  - `regrouperS03`, par `calculerAvertissements` avec `PROFIL_VIDE` et ST-TRA-02 (`seanceDepuisType`) mardi, jeudi et samedi d'une même semaine : les S-03 de même message forment un groupe de 3 séances dans l'ordre des dates ; `compter` de la semaine est le même avant et après regroupement ; une même fiche à deux étapes d'une seule séance → pas de groupe ; deux messages différents → deux lignes ; un S-04 n'est jamais regroupé ; l'ordre des lignes `'seule'` est celui reçu.
  - `nomDuJour('2026-11-24')` → « mardi » ; `enumerer` à 1, 2 et 3 mots.
- **Critères** : à 1280 × 800, avec `PROFIL_VIDE`, un cycle commencé vide et la séance type ST-TRA-02 ajoutée mardi, jeudi et samedi de la semaine en cours : une ligne « Ton profil ne dit pas encore : combien de tractions strictes tu fais et si tu as 18 ans ou plus. » (ou plus de libellés selon les fiches) en tête de la vue 12 semaines, de la liste de la semaine et des avertissements ouverts du tableau de bord ; « Compléter mon profil » ouvre Profil ; la liste de la semaine montre une ligne « Dans 3 séances (mardi, jeudi et samedi) : … » par fiche répétée, au lieu de trois ; les comptes (« n avertissements dont … ») sont identiques à ceux d'avant la tâche ; après avoir rempli tractions et âge dans le profil, la ligne disparaît ; une seule action en résine par écran ; `npm run build` et `npm run test` passent ; ligne « AUD3-04 » au tableau « État » du README, en dernier (R-7).

### AUD3-05 (texte complet)

**AUD3-05 · Fiche de séance : « Réglage estimé » et messages du moteur tels quels** — phase 3, vague 3.12, Haiku.
- **Objectif** : (1) **M-8** : l'étiquette « À VÉRIFIER » d'une étape lit le champ `aVerifier` (réglage que la source ne confirme pas), pas `exclureDeLaGeneration` (fiche écartée) : sur un plan proposé, Arthur peut croire que le générateur a placé des fiches à vérifier. Elle devient « RÉGLAGE ESTIMÉ » ; dans la fiche protocole, la rubalise ambre « À vérifier » devient une section « Réglage estimé » (vocabulaire : O-07 consolidé). (2) **M-12, troisième point, côté écran** : la fiche n'écrit plus par-dessus le message de S-01 (le moteur l'écrit depuis AUD3-01). (3) Trouvé en spécifiant M-12 : pour une séance **sans étapes**, la ligne au-dessus d'un avertissement d'étape cachée dit « Étape « inconnue » » ; elle doit nommer la partie.
- **Dépend de** : AUD3-01 (sans elle, retirer la réécriture ferait réapparaître « supprime l'étape ») ; la tâche Sonnet en cours M-1, M-10, M-12 (elle modifie `FicheSeance.tsx` : partir de sa version fusionnée).
- **Lire** : `parcours-et-ecrans.md` O-05 et O-07 (consolidés 25/11, avec le « Vocabulaire ») ; `niveaux-de-detail.md` § 3.1, § 3.4 (« Exercice principal inconnu ») et § 4.1 ; `moteur-verification.md` B.5 (S-01) ; `src/composants/FicheSeance.tsx` (`AvertissementDuMoteur`, `ListeEtapes`, bloc « Avertissements de la séance ») ; `src/composants/EditeurResume.outils.ts` ; `src/ecrans/bureau/FicheDetail.tsx` ; `src/regles/passerelles.ts` (`soloVersVerif` : une étape résumée par partie qui a un exercice principal, dans l'ordre).
- **Fichiers** : modifier `src/composants/FicheSeance.tsx`, `src/composants/EditeurResume.outils.ts`, `src/composants/EditeurResume.outils.test.ts`, `src/ecrans/bureau/FicheDetail.tsx`.
- **Étapes**
  1. `FicheSeance.tsx`, étiquettes d'une étape : « À vérifier » devient « Réglage estimé » (même classe `etiquette contour`), avec `title={entree.aVerifier}`.
  2. `FicheSeance.tsx`, `AvertissementDuMoteur` : retirer la réécriture du message de S-01 et son commentaire ; le message affiché est `entree.avertissement.message`, tel quel.
  3. `EditeurResume.outils.ts` : `export function nomCibleCachee(seance: SeancePlanifiee, etapeIndex: number): string` : si la version solo a des étapes réelles, « Étape « {titre de l'étape} » » ; sinon (étapes résumées), « Partie « {titre} » », la partie étant la `etapeIndex`-ième de `(seance.solo.parties ?? []).filter((p) => p.principal)` ; introuvable : « Étape « inconnue » ». `FicheSeance.tsx` l'emploie partout où elle écrit le nom d'une étape cachée au-dessus d'un avertissement (bloc `surEtapeCachee`, et le bloc ajouté par M-1 pour l'onglet GROUPE s'il écrit aussi ce nom).
  4. `FicheDetail.tsx` : la rubalise `<Avertissement niveau="avertissement" titre="À vérifier">` devient une section comme « Pour progresser » (`fiche-detail-section`, titre `h3.surtitre` « Réglage estimé », texte `entree.aVerifier`), placée juste avant « Source ». L'import d'`Avertissement` reste (signal d'arrêt des contre-indications).
  5. « à vérifier » ne reste que pour les fiches écartées : message S-02 du moteur (inchangé) et étiquette « À la main seulement » (inchangée).
- **Tests** (`EditeurResume.outils.test.ts`) : `nomCibleCachee` sur une séance avec étapes → « Étape « … » » ; sur une séance sans étapes dont les parties sont « Échauffement » (sans principal) puis « Effort principal » (avec principal), `etapeIndex` 0 → « Partie « Effort principal » » ; index hors liste → « Étape « inconnue » ».
- **Critères** : `grep -rn "À vérifier" src --include=*.tsx` ne trouve rien ; `grep -n "Remplace l'exercice principal de cette partie" src/composants/FicheSeance.tsx` ne trouve rien ; sur un plan proposé (O-13, « Proposer un plan »), aucune étape n'affiche « À VÉRIFIER », les étapes concernées affichent « RÉGLAGE ESTIMÉ » ; la fiche protocole d'une fiche qui a `aVerifier` montre la section « Réglage estimé » sans ambre ; une séance simple sans étapes dont le principal est un exercice personnel supprimé montre « Partie « Séance » » puis le message de S-01 du moteur, tel quel ; `npm run build` et `npm run test` passent ; ligne « AUD3-05 » au tableau « État » du README, en dernier (R-7).

---

# Tâche ajoutée le 26/11 (texte complet)

Écart signalé à la livraison de D-22 et retenu au cadrage de la phase 4. Règles à joindre : `CLAUDE.md`, R-1 à R-9, la section 0 de `taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins et 64 px pour les actions de séance, focus visible, une seule action en résine par écran). Avertir sans bloquer ; « Stop, ça fait mal » toujours visible.

### D-28 (texte complet)

**D-28 · Mini-bloc de la séance en groupe sur téléphone** — phase 4, vague 4.3, Sonnet.
- **Objectif** : une version groupe peut porter un **mini-bloc** solo, joué avant ou après le groupe (`VersionGroupe.miniBloc`, architecture § 3.2 ; 11 des 26 séances types en ont un (toutes les séances de doigts, de traction et de puissance, et ST-RES-04), par exemple l'échauffement à la poutre et la réglette minimale de López avant ST-DOI-02 en groupe). D-22 lance la version groupe sans lui (`lancementDepuisPlan` passe la version à `SeanceGroupe`, qui ne lit que `nom`, `reposConseilleS` et `objectifs`) : le grimpeur ne voit jamais cette partie du plan, alors que le moteur la compte (marqueurs, S-04, 48 h). Le téléphone la fait jouer comme une séance guidée, avant ou après la notation des blocs.
- **Dépend de** : D-22 ; D-27 (elle modifie `lancement.ts`, `App.tsx` et `SeanceSolo.tsx` : partir de sa version fusionnée).
- **Lire** : `parcours-et-ecrans.md` T-08 et T-09 (consolidé 26/11) ; `src/ecrans/lancement.ts` et son test, `src/App.tsx` (vues de séance, `lancer`), `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx` (lecture seule), `src/moteur/seanceSolo.ts`, `src/donnees/modele.ts` (`VersionGroupe`).
- **Fichiers** : modifier `src/ecrans/lancement.ts`, `src/ecrans/lancement.test.ts`, `src/App.tsx`, `src/ecrans/SeanceSolo.tsx`. Pas `SeanceGroupe.tsx`, pas `index.css`.
- **Étapes**
  1. `lancement.ts` : le lancement `groupe` gagne `miniBloc?: { moment: 'avant' | 'apres'; seance: SeanceGuidee }`, rempli par `lancementDepuisPlan` quand `planifiee.groupe.miniBloc` a au moins une étape (`seance` = `{ nom: '{nom de la séance} · avant le groupe' | '… · après le groupe', etapes }`). `brouillonGroupe(l, blocs, dureeMin, salleId?, statutsMiniBloc?: StatutEtape[])` : avec un mini-bloc, `etapes` = ses étapes (`titre`, statut donné ou `a_faire`, `refId` = `origine.refId`) ; sans, `[]` comme aujourd'hui. Les marqueurs du lien ne changent pas (toute la version groupe, par prudence).
  2. `SeanceSolo.tsx` : prop facultative `libelleTerminer?: string` (défaut « Terminer la séance »), employée par les deux boutons « Terminer la séance ». Rien d'autre ne change.
  3. `App.tsx` : nouvelle vue `{ nom: 'mini_bloc'; lancement; temps: 'avant' | 'apres'; blocs?: BlocGrimpe[]; minutesGroupe?: number }` ; la vue `seance_groupe` garde le résultat du mini-bloc d'avant (`{ statuts; minutes }`).
     - **Avant** : lancer → `SeanceSolo` du mini-bloc, `libelleTerminer` « Passer au groupe » ; à la fin → `SeanceGroupe` ; à la fin du groupe → Trois questions avec `brouillonGroupe(…, minutes des deux, …, statuts du mini-bloc)`.
     - **Après** : `SeanceGroupe` d'abord ; à la fin → `SeanceSolo` du mini-bloc, « Terminer la séance » ; puis Trois questions, même brouillon.
     - « Stop, ça fait mal » puis « Terminer et enregistrer », dans l'un ou l'autre écran → Trois questions tout de suite, douleur pré-cochée, avec ce qui a été fait (les étapes du mini-bloc non jouées restent `a_faire`, les blocs non notés n'existent pas). « Quitter » : la même confirmation qu'aujourd'hui (rien n'est enregistré).
     - On peut passer tout le mini-bloc (« Passer l'étape », ou « Passer au groupe » tout de suite) : il reste `a_faire` dans le débrief, rien n'est bloqué.
     - Le rappel de sécurité du bloc (D-27) reste sur l'écran du groupe, et sur le mini-bloc seulement si ses étapes ont `bloc_limite` (même règle : marqueurs du lien).
- **Tests** (`lancement.test.ts`) : ST-DOI-02 par `seanceDepuisType`, mode groupe → `miniBloc.moment` `'avant'`, ses deux étapes (`echauffement-doigts-poutre`, `doigts-reglette-minimale-lopez`), et le nom « … · avant le groupe » ; ST-TRA-01 (mini-bloc après) → `'apres'` ; une version groupe sans mini-bloc, ou avec un mini-bloc vide → pas de `miniBloc` ; `brouillonGroupe` avec statuts du mini-bloc → étapes dans l'ordre avec `refId`, `dureeMin` donnée ; sans statuts → étapes `a_faire` ; le test groupe existant passe sans retouche.
- **Critères** : sur un vrai téléphone, ST-DOI-02 en groupe montre d'abord l'échauffement à la poutre et la réglette minimale avec leur chrono, puis les objectifs ; le débrief montre « étapes faites » et les blocs ; la séance apparaît « faite » dans Aujourd'hui et sur l'ordinateur ; « Stop, ça fait mal » visible sur les deux écrans ; `npm run build` et `npm run test` passent ; ligne « D-28 » au tableau « État » du README, en dernier (R-7).

---

# Tâches ajoutées le 26/11, décision G2 (texte complet)

Décision G2 d'Arthur (`docs/decisions-phase-1.md`, section G) : la question du profil « Une douleur en ce moment ? » (des zones, sans date) est remplacée par les douleurs déclarées et datées de C-04, seule source pour les règles. Conception : amendements « (consolidation 26/11, décision G2) » de `docs/architecture-v2.md` (§ 3.2, § 3.4, § 3.5, § 4.4), `docs/specs/entrainement/moteur-verification.md` (encadré, B.1, B.2, B.11) et `docs/specs/design/parcours-et-ecrans.md` (T-05, T-06, T-14, O-12, § 5). Règles à joindre : `CLAUDE.md`, R-1 à R-9 ; pour G2-01, la section 0 de `taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins, focus visible, une seule action en résine par écran) ; pour G2-02, les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier). Pour les deux : avertir sans bloquer ; aucun diagnostic ; aucun message, code, niveau ni `cleAvertissement` du moteur ne change ; une douleur n'est jamais perdue.

### G2-01 (texte complet)

**G2-01 · Douleurs : une seule source, reprise des zones du profil** — phase 4, vague 4.3, Sonnet (décision G2).
- **Objectif** : la question « Une douleur en ce moment ? » quitte le profil, sur téléphone et sur ordinateur. Une douleur n'existe plus que comme douleur déclarée et datée (C-04). C'est la seule source des règles (S-04 à S-06, J-05, P-12), du signal d'Aujourd'hui, de la banque du générateur et de la bibliothèque. Au premier lancement, la question reste : chaque zone cochée devient une douleur déclarée du jour. Les zones déjà notées dans un profil sont reprises **une seule fois** en douleurs déclarées, datées prudemment, sans perte, d'où que vienne le profil (base de l'appareil, sauvegarde ancienne, serveur).
- **Dépend de** : C-04 (`src/donnees/douleurs.ts` : `declarerDouleur`, `douleursOuvertes`, `signalDouleur`, `marquerResolue` ; section « Douleurs déclarées » de `Profil.tsx`, amendement 10) ; C-03 (`verifierJourSansSeance`, `src/ecrans/controlesDuJour.test.ts`). En parallèle de D-28 : aucun fichier commun.
- **Lire** : `docs/decisions-phase-1.md` G2 ; `docs/architecture-v2.md` § 3.2 (`Profil`, `DouleurDeclaree`) et § 4.4 (reprise, consolidé 26/11) ; `parcours-et-ecrans.md` T-05, T-06, T-14, O-12 et § 5 (consolidés 26/11, décision G2) ; `moteur-verification.md`, encadré « consolidation 26/11, décision G2 », B.2 (`zonesDouloureuses`), B.8 (J-05) ; `src/donnees/base.ts` (`lireProfil`, et `importerDonnees` pour le modèle de transaction et de signaux), `profil.ts`, `douleurs.ts`, `migration.test.ts` ; `src/ecrans/ProfilFormulaire.tsx`, `Bienvenue.tsx`, `Profil.tsx`, `Aujourdhui.tsx`, `bureau/VueSemaine.tsx` (`lireContexte`) ; `src/regles/passerelles.ts` (`profilVersVerif`).
- **Fichiers** : créer `src/donnees/repriseDouleurs.test.ts` ; modifier `src/donnees/profil.ts`, `src/donnees/base.ts`, `src/donnees/migration.test.ts`, `src/donnees/douleurs.ts`, `src/donnees/douleurs.test.ts`, `src/ecrans/ProfilFormulaire.tsx`, `src/ecrans/Bienvenue.tsx`, `src/ecrans/Profil.tsx`, `src/ecrans/Aujourdhui.tsx`, `src/ecrans/controlesDuJour.test.ts` (un cas), `src/ecrans/bureau/VueSemaine.tsx`, `src/regles/passerelles.ts` (une ligne), `src/regles/generateur.test.ts` (un test). **Pas** `App.tsx` (D-28), `index.css`, `Reglages.tsx` (l'entrée du sommaire vient de C-04), `src/synchro/` (rien à changer : la reprise se fait à la lecture du profil), ni le reste de `src/regles/` (G2-02). Aucune nouvelle version de la base Dexie.
- **Étapes**
  1. **Profil** (`profil.ts`) : retirer `douleursEnCours` de `Profil` et de `PROFIL_VIDE`. `ZoneDouleur` et `ZONES` restent (C-04, premier lancement). Commentaire au-dessus de `Profil` : « (décision G2, 26/11) Plus de zones de douleur dans le profil : une douleur est un document daté (table `douleurs`, C-04). Les zones d'un ancien profil sont reprises par `lireProfil` (base.ts). » `completerProfil` ne change pas : il ignore déjà les champs inconnus, donc l'ancien champ ne sort plus d'un profil lu.
  2. **Reprise** (`base.ts`, section « Reprise des zones de l'ancien profil (décision G2) », juste avant `lireProfil`) :
     - `export const PREFIXE_DOULEUR_REPRISE = 'reprise-profil-'` et `export const estRepriseDuProfil = (d: { id: string }): boolean => d.id.startsWith(PREFIXE_DOULEUR_REPRISE)`, avec le commentaire « Calculé depuis l'identifiant : rien de plus n'est stocké (R-8). »
     - `export function dateDeReprise(profil: { creeLe?: unknown; modifieLe?: unknown }, aujourdhui: DateISO): DateISO` (pure) : le jour local (`jourLocal`) de `creeLe` ; à défaut, celui de `modifieLe`. Une valeur compte si c'est un texte lisible par `Date.parse` et pas avant `2020-01-01T00:00:00.000Z` : avant, c'est le 1970 de repli d'un fichier sans date (`completerImporte`). Si aucune ne compte : 14 jours avant `aujourdhui`. Calcul par la formule d'`ajouterJours` de `plan.ts`, recopiée en une ligne : `base.ts` ne doit pas importer `plan.ts`, qui l'importe. Un jour après `aujourdhui` (horloge fausse) est ramené à `aujourdhui`. Commentaire : « La zone a été cochée entre la création du profil et sa dernière modification, on ne sait pas quand. On prend la date la plus ancienne possible : la douleur ne paraît jamais plus récente qu'elle n'est, et J-05 (« consulte ») ne vient jamais trop tard. »
     - `async function reprendreZonesDuProfil(): Promise<void>` :
       - lit le document brut `reglages/profil` (`base.reglages.get`, sans `completerProfil`) ;
       - ne fait rien s'il manque, s'il est supprimé, ou si `douleursEnCours` n'est pas un tableau non vide. C'est le cas courant : aucune transaction, aucune écriture ;
       - sinon, dans **une** transaction `rw` sur `reglages` et `douleurs` (dans `avecReprise`, comme `importerDonnees`), relit le profil (un autre appel a pu passer avant) puis :
         - `zones` = les valeurs du tableau qui sont des `ZoneDouleur` connues (`ZONES`), sans doublon ; les autres sont ignorées ;
         - pour chaque zone : si **aucun** document `douleurs` d'identifiant `PREFIXE_DOULEUR_REPRISE + zone` n'existe (`base.douleurs.get`, qui voit aussi les supprimés), `put` de `{ id, date: dateDeReprise(profil, jourLocal()), zone, niveau: 'reduction', signes: [], versionFormat: 1, creeLe: maintenant, modifieLe: maintenant, aEnvoyer: 1 }`. Un document existant, même résolu ou supprimé, n'est jamais réécrit : la reprise ne se fait qu'une fois par zone ;
         - `put` du profil **sans** le champ (`const { douleursEnCours: _ancien, ...reste } = brut`), avec `modifieLe: maintenant` et `aEnvoyer: 1` : il doit l'emporter sur l'ancien profil du serveur ;
       - après la transaction, s'il y a eu une écriture : `signalerEcriture()` et `signalerDonneesChangees()`, comme `importerDonnees` (synchronisation, et les écrans relisent les douleurs).
       Pas d'`ecrire` dans la transaction : il appelle `avecReprise`, qui fermerait la base en cas d'erreur.
     - `lireProfil()` appelle d'abord `await reprendreZonesDuProfil()`, puis lit comme aujourd'hui. Commentaire : « Avant de lire : les zones de l'ancienne question « Une douleur en ce moment ? » deviennent des douleurs datées (décision G2). Tout profil passe par ici, d'où qu'il vienne : base de l'appareil, sauvegarde rechargée, profil reçu du serveur. » Un échec de la reprise remonte comme un échec de lecture : l'app affiche son écran d'erreur, plutôt que d'oublier une douleur sans le dire.
     - Pourquoi un identifiant fixe (`reprise-profil-coude`) et pas `crypto.randomUUID()` : le téléphone et l'ordinateur reprennent le même profil chacun de leur côté. Avec le même identifiant, la synchronisation garde une seule douleur au lieu de deux (architecture § 4.4).
  3. **Premier lancement**
     - `ProfilFormulaire.tsx` : prop `premierLancement?: boolean` ; `onValider: (p: Profil, zonesDouleur: ZoneDouleur[]) => void`. La question « Une douleur en ce moment ? » (même place, mêmes boutons `aria-pressed` en `.choix.trois`) n'est affichée **que** si `premierLancement`. Son état est local (`useState<ZoneDouleur[]>([])`), hors du profil ; à l'envoi, `onValider(p, zones)`. Aide (`.texte-3`), mot pour mot : « Ne touche rien si tout va bien. Une zone cochée devient une douleur déclarée aujourd’hui : l’app te prévient quand un exercice la sollicite. Tu la marqueras comme résolue dans Profil. » Sans `premierLancement` (Profil, téléphone et ordinateur), pas de question. Mettre à jour le commentaire d'en-tête du composant.
     - `Bienvenue.tsx` : `<ProfilFormulaire premierLancement … onValider={valider} />`. `valider(p, zones)` : pour chaque zone pas encore notée, `await declarerDouleur({ date: jourLocal(), zone, signes: [] })` (C-04 : niveau `reduction`, sans signe), et la retient dans un `useRef<Set<ZoneDouleur>>`. Ainsi, un second « Continuer » après un échec du profil ne la déclare pas deux fois. Puis `onValider(p)`. Si une déclaration échoue : rien d'autre n'est fait, « Ta douleur n’a pas été enregistrée. Réessaie. » s'affiche dans la ligne d'état existante (classe `message-erreur`), et le formulaire reste rempli. Les props de `Bienvenue` ne changent pas (`App.tsx` inchangé).
  4. **Profil** (`Profil.tsx`, section « Douleurs déclarées » de C-04)
     - Sous le titre, aide `.texte-3`, mot pour mot : « Tant qu’elle n’est pas marquée comme résolue, une douleur déclarée compte dans les avertissements de ton plan et du jour. »
     - Sous la ligne d'une douleur reprise (`estRepriseDuProfil(d)`), `.texte-3` : « Reprise de ton ancien profil, sans date : datée du jour où tu as créé ton profil, par prudence. »
     - Rien d'autre ne change (liste, « Marquer comme résolue », « Déclarer une douleur »).
  5. **Aujourd'hui** : dans `douleurs.ts`, `signalDouleur(ouvertes: DouleurDeclaree[])` perd son paramètre `zonesProfil`. Titres et textes inchangés ; les zones sont celles des douleurs ouvertes en réduction. Dans `Aujourdhui.tsx` : `signalDouleur(douleursOuvertes(donnees.douleurs, aujourdhui))`. Retirer les imports devenus inutiles.
  6. **Ordinateur, vue Semaine** (`VueSemaine.tsx`, `lireContexte`) : `zones` = les zones de `douleursOuvertes(douleurs, aujourdhui)` (C-04), sans doublon ; plus de `verif.douleursEnCours`. Commentaire : « Mêmes zones que le moteur : les douleurs déclarées ouvertes aujourd'hui (décision G2). »
  7. **Passerelle** (`passerelles.ts`, `profilVersVerif`) : `douleursEnCours: []`, avec le commentaire « (décision G2) Le profil n'a plus de zones : toutes les douleurs viennent de `douleurs`. Champ retiré du moteur par G2-02. » `contexteVerif` ne change pas : il lit déjà les douleurs déclarées (`EntreesContexteVerif.douleurs`).
  8. **Tests existants** (seules retouches admises)
     - `generateur.test.ts`, « aucune fiche … contre-indiquée par une douleur (doigts) » : `profil: { ...PROFIL, douleursEnCours: ['doigts'] }` devient `douleurs: [une DouleurDeclaree complète, id 'd-doigts', date '2026-11-24', zone 'doigts', niveau 'reduction', signes []]` ; mêmes attentes.
     - `controlesDuJour.test.ts` (C-03), cas de l'ordre : le profil `douleursEnCours: ['coude']` devient une douleur déclarée `reduction` au coude, datée du jour. Attendu : S-04 puis S-06 (`arret`, dans l'ordre du moteur), puis J-04 (`avertissement`), puis J-01 (`information`). S-06 s'ajoute parce qu'une douleur déclarée de moins de 14 jours compte pour lui, ce qu'une zone du profil ne faisait pas.
     - `douleurs.test.ts` (C-04), `signalDouleur` : le cas « profil doigts et réduction au coude » devient « réductions au coude puis aux doigts » → « Douleur déclarée : doigts, coude. » (ordre de `ZONES`) ; les autres cas, sans le premier argument.
     - `migration.test.ts` :
       - le test du profil garde son attente sur le document brut, lu **avant** `lireProfil` : la montée de version de Dexie ne retire rien ;
       - après `lireProfil()`, le profil n'a plus `douleursEnCours` (`'douleursEnCours' in profil` est faux) et la table `douleurs` contient un seul document, `reprise-profil-coude`, avec `date` = `jourLocal(new Date(PROFIL_ANCIEN.creeLe))`, `niveau: 'reduction'`, `signes: []`, `aEnvoyer: 1` ;
       - « crée les nouvelles tables, vides » : `douleurs` sort de la liste, car elle contient la douleur reprise, déjà vérifiée ;
       - « exporte puis réimporte » : l'export contient la douleur reprise, donc `{ seances: 3, autres: 2, ecartes: 0 }`. Le fichier ancien est accepté comme avant (`{ seances: 1, autres: 1, ecartes: 0 }`). Après un nouveau `lireProfil()`, la table `douleurs` a toujours un seul document : le profil du fichier, plus ancien, n'a pas remplacé celui de l'appareil.
     - Tout autre test fusionné entre-temps qui construit un `Profil` avec `douleursEnCours` : même conversion en douleur déclarée, attentes ajustées et signalées dans le rapport de livraison.
- **Tests** (`repriseDouleurs.test.ts`, `fake-indexeddb`, tables vidées avant chaque cas)
  - Profil brut (`base.reglages.put`) avec `douleursEnCours: ['coude', 'doigts']` et `creeLe: '2026-11-03T10:00:00.000Z'` → après `lireProfil()` : le profil rendu n'a pas `douleursEnCours` ; le document brut non plus, avec `aEnvoyer` 1 et un `modifieLe` plus récent ; la table `douleurs` a `reprise-profil-coude` et `reprise-profil-doigts`, chacune avec `date` = `jourLocal(new Date('2026-11-03T10:00:00.000Z'))`, `niveau: 'reduction'`, `signes: []`, sans `resolueLe`, `aEnvoyer` 1.
  - Un second `lireProfil()` n'écrit rien : les trois documents gardent leur `modifieLe`.
  - `marquerResolue('reprise-profil-coude', '2026-11-26')`, puis le profil brut reçoit de nouveau `douleursEnCours: ['coude']` (comme s'il revenait d'un ancien appareil) → après `lireProfil()`, `reprise-profil-coude` reste résolue et inchangée, aucun document nouveau, le champ est retiré. Même chose si le document existant est supprimé (`supprimeLe`).
  - `douleursEnCours: []` → rien n'est écrit, le profil garde son `modifieLe`. Un profil sans le champ → rien.
  - `['coude', 'pied']` → seulement `reprise-profil-coude` ; le champ est retiré.
  - Sauvegarde ancienne (`version: 1`, un profil avec `douleursEnCours: ['genou']` et un `creeLe`) chargée par `importerDonnees` dans une base vide → `lireProfil()` crée `reprise-profil-genou`, datée du jour de création du profil du fichier.
  - `dateDeReprise` : `creeLe` lisible → son jour local ; `creeLe` `'1970-01-01T00:00:00.000Z'` et `modifieLe` lisible → le jour de `modifieLe` ; aucun des deux → 14 jours avant `aujourdhui` ; `creeLe` après `aujourdhui` → `aujourdhui`.
  - Chaîne avec le moteur : douleur reprise au coude datée de 20 jours avant `aujourdhui` → `contexteVerif` puis `verifierJourSansSeance` donne J-05 fort, « Ta douleur (coude) dure depuis 20 jours. Consulte un médecin ou un kiné qui connaît l'escalade. », `formeAffichage` `'arret'`. Datée de 3 jours avant → pas de J-05.
- **Critères**
  - Au premier lancement, « Coude » coché → après « Continuer » : la ligne « Coude · depuis le {jour même} » dans Profil, et « Douleur déclarée : coude. » sur Aujourd'hui.
  - Profil (téléphone et ordinateur) n'a plus la question.
  - Un ancien profil avec une zone (base de l'appareil ou sauvegarde rechargée) donne une seule douleur, datée du jour de création du profil, avec la mention de reprise. Elle reste unique après plusieurs ouvertures de l'app et après la synchronisation des deux appareils. Marquée résolue, elle ne revient pas.
  - Une sauvegarde ancienne se recharge sans erreur. `base.verno` reste 3.
  - `grep -rn "douleursEnCours" src` ne trouve plus que `src/donnees/base.ts` (reprise), `src/donnees/migration.test.ts`, `src/donnees/repriseDouleurs.test.ts`, `src/assistant/format.ts` et des fichiers de `src/regles/` (G2-02).
  - Boutons de 48 px, focus visible, une seule action en résine par écran ; `npm run build` et `npm run test` passent ; ligne « G2-01 » au tableau « État » du README, en dernier (R-7).

### G2-02 (texte complet)

**G2-02 · Moteur : une seule entrée pour les douleurs** — phase 4, vague 4.3, Haiku (décision G2).
- **Objectif** : depuis G2-01, `profilVersVerif` donne toujours `douleursEnCours: []`. Retirer ce champ du moteur : les douleurs n'y entrent plus que par `ContexteVerif.douleurs`. Aucun message, code, niveau ni clé ne change. Pour l'app, aucun comportement ne change.
- **Dépend de** : G2-01 (sans elle, le profil porterait encore des zones que le moteur ne verrait plus) ; C-03 (S-06 dans `verifierJour`, pour le cas 19 (b)). En parallèle de D-28 si elle tourne encore.
- **Lire** : `moteur-verification.md`, encadré « consolidation 26/11, décision G2 », B.1 (`ProfilVerif`), B.2 (`zonesDouloureuses`), B.11 cas 6 et 19 (b) ; `src/regles/types.ts`, `base.ts`, `banque.ts`, `passerelles.ts`, `exemples.ts` et les tests listés.
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/base.ts`, `src/regles/banque.ts`, `src/regles/passerelles.ts`, `src/regles/exemples.ts`, `src/assistant/format.ts` ; tests `src/regles/base.test.ts`, `src/regles/banque.test.ts`, `src/regles/verifSeanceProfil.test.ts`, `src/regles/verifPlan.test.ts`, `src/regles/integration.test.ts`, `src/donnees/bibliotheque/lignesFiche.test.ts`, `src/donnees/seancesTypes.moteur.test.ts`. Rien d'autre.
- **Étapes**
  1. `types.ts` : retirer `douleursEnCours` de `ProfilVerif`.
  2. `base.ts`, `zonesDouloureuses(ctx, jour)` : seulement les zones des douleurs de `ctx.douleurs` ouvertes ce jour-là et déclarées ce jour-là ou avant (le `Set` part vide). Commentaire : « Une seule source (décision G2) : les douleurs déclarées. »
  3. `banque.ts` : `raisonDe` et `phraseRaison` ne lisent plus `profil.douleursEnCours` : `fiche.contreIndications.some((z) => zones.includes(z))` et `.filter((z) => zones.includes(z))`. Dans le commentaire de `trierFiches`, retirer « celles du profil comptent toujours aussi ».
  4. `passerelles.ts` : retirer de `profilVersVerif` la ligne `douleursEnCours: []` et son commentaire.
  5. `exemples.ts` : retirer `douleursEnCours: []` de `PROFIL_DE_REFERENCE`.
  6. `src/assistant/format.ts` : retirer `douleursEnCours` de `ContexteAssistant.profil`. Les douleurs n'arrivent à l'assistant que par `douleursOuvertes` (E-13, amendement 6). Le prompt ne cite pas ce champ : `VERSION_PROMPT` ne change pas.
- **Tests** (seules retouches admises ; aucune attente de message ne change). Une « douleur déclarée » est `{ date, zone, niveau: 'reduction', signes: [] }`, placée dans `douleurs` du contexte.
  - `lignesFiche.test.ts`, `seancesTypes.moteur.test.ts` : retirer `douleursEnCours: []` du profil.
  - `base.test.ts`, test de `zonesDouloureuses` : le profil aux doigts devient une douleur déclarée aux doigts du `2026-11-01`, ouverte. Nouveau titre : « zonesDouloureuses : douleurs ouvertes, déclarées avant le jour ». Mêmes attentes (`['coude', 'doigts']` le 23, `['coude', 'doigts', 'epaule']` le 20).
  - `banque.test.ts` : supprimer « douleur : une douleur du profil compte même si la liste des zones est vide » (la règle n'existe plus). « douleur : zone déclarée du jour » ne change pas.
  - `verifSeanceProfil.test.ts` : chaque `profil({ douleursEnCours: [...] })` devient `douleurs: [douleur({ zone: … }), …]`, avec l'assistant `douleur` du fichier (déclarée le `2026-11-20`, trois jours avant la séance), en gardant les autres champs du profil. Le test « douleur du profil et fiche qui la sollicite » devient « douleur déclarée et fiche qui la sollicite ». Attentes inchangées : S-06 peut s'ajouter, mais les tests filtrent par code, et « la fiche inconnue est ignorée… » reste `['S-01']`.
  - `verifPlan.test.ts`, P-12 (deux tests) : `douleursEnCours: ['coude']` devient une douleur déclarée au coude du `2026-11-20` ; messages identiques.
  - `integration.test.ts`, cas 6 et « à niveau égal : par date, puis par code » : une douleur déclarée aux doigts du `2026-11-20`. Dans le cas 6, le `verifierJour` du 24 reçoit les mêmes `douleurs`.
  - `integration.test.ts`, cas 19 (b) : douleur déclarée aux doigts du `2026-11-25` (le jour même). Attendu : `verifierJour` rend exactement S-04 puis S-06, forts, de même cible (portée séance, version solo, `sujet` P, sans `etapeIndex`), tous deux `formeAffichage` `'arret'` ; toujours ni S-27 ni S-03 (B.11 consolidé).
- **Critères** : `grep -rn "douleursEnCours" src` ne trouve plus que `src/donnees/base.ts`, `src/donnees/migration.test.ts` et `src/donnees/repriseDouleurs.test.ts` (l'ancien champ des documents, repris par G2-01) ; aucun message, code, niveau ni `cleAvertissement` ne change ; les autres tests passent sans retouche ; `npm run build` et `npm run test` passent ; ligne « G2-02 » au tableau « État » du README, en dernier (R-7).

---

# Tâches ajoutées le 30/11, audit de fin de phase 4 (texte complet)

Corrections de l'audit de fin de phase 4 (`docs/audits/audit-phase-4.md`, preuves dans `docs/audits/preuves-phase-4/`). Décisions dans les amendements « (consolidation 30/11, audit phase 4) » de `docs/architecture-v2.md` § 4.4, `docs/specs/entrainement/moteur-verification.md`, `docs/specs/design/parcours-et-ecrans.md` (O-05), `docs/specs/entrainement/seances-types.md` (C.2) et `docs/specs/niveaux-de-detail.md` (§ 2.5). Toutes pour **Sonnet**. Règles à joindre : `CLAUDE.md`, R-1 à R-9 ; pour AUD4-02, les « Règles communes » de `taches-entrainement.md` (fonctions pures, imports en `.ts`, aucune dépendance nouvelle, tests Vitest à côté du fichier, rien dans `src/donnees/bibliotheque/`) ; pour AUD4-04, la section 0 de `taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins, focus visible, une seule action en résine par écran). Pour toutes : avertir sans bloquer ; aucun diagnostic ; une douleur n'est jamais perdue ; rien de calculable n'est stocké (R-8) ; aucune clé « Je garde ce choix » déjà gardée ne change ; jamais de rappel ni de tâche programmée (outil de programmation interdit).

### AUD4-01 (texte complet)

**AUD4-01 · Reprise des douleurs stable entre appareils (I-1)** — phase 4, vague 4.4, Sonnet.
- **Objectif** : **I-1**. La douleur reprise d'un ancien profil et le profil réécrit portaient `modifieLe` = l'heure de la première ouverture de chaque appareil. Le second appareil ouvert après la mise à jour gagnait donc partout : une douleur marquée résolue entre-temps se rouvrait (J-05 « consulte » à tort) et un changement du profil était perdu sans message, par fichier comme par synchronisation. La reprise devient identique sur tous les appareils et toujours plus ancienne qu'une vraie modification (architecture § 4.4, « Horodatage de la reprise »). Rien d'autre ne change : identifiants, date de la douleur (`dateDeReprise`), niveau, protection « un document existant n'est jamais réécrit », transaction, signaux.
- **Dépend de** : G2-01 (fusionnée). En parallèle d'AUD4-02 et AUD4-03.
- **Lire** : `docs/audits/audit-phase-4.md` (I-1) ; `docs/audits/preuves-phase-4/deux-appareils.mjs.txt` (cas 3, 4 et 5, et les fonctions `sauver`, `charger`, `sur`) et `resultat-deux-appareils.txt` ; `resultat-p4.txt` et `resultat-p4-b.txt` (le même cas par fichier) ; `docs/architecture-v2.md` § 2.5, § 3.3 (le déclencheur qui refuse une version plus ancienne) et § 4.4 ; `src/donnees/base.ts` (`reprendreZonesDuProfil`, `lireProfil`, `enregistrerProfil`, `exporterDonnees`, `importerDonnees`) ; `src/donnees/repriseDouleurs.test.ts` ; `src/donnees/douleurs.ts` (`marquerResolue`, `douleursOuvertes`, `lireDouleursOuvertes`, `signalDouleur`) ; `src/synchro/fusion.ts` (`decider`), `synchro.ts` (`synchroniser`), `serveurMemoire.ts`.
- **Fichiers** : modifier `src/donnees/base.ts`, `src/donnees/repriseDouleurs.test.ts`. Rien d'autre : ni `src/synchro/`, ni `importerDonnees` (la règle « strictement plus récent » suffit), ni `migration.test.ts` (il doit passer sans retouche).
- **Étapes**
  1. `base.ts`, section « Reprise des zones de l'ancien profil (décision G2) », avant `reprendreZonesDuProfil` : `export function horodatagesDeReprise(profil: { modifieLe?: unknown }): { douleur: Horodatage; profil: Horodatage }` (pure ; `Horodatage` de `modele.ts`). `t` = `Date.parse(profil.modifieLe)` si c'est un texte, sinon `NaN` ; si `t` n'est pas un nombre, `t = 0` (le 1er janvier 1970). Rend `{ douleur: new Date(t).toISOString(), profil: new Date(t + 1).toISOString() }`. Pas de seuil 2020 ici : un 1970 de repli est seulement plus ancien. Commentaire, mot pour mot : « Les documents de la reprise portent la date de l'ancien profil, pas l'heure de l'ouverture : la reprise d'un même profil donne les mêmes documents sur tous les appareils, toujours plus anciens qu'une vraie modification (résolution, profil changé). Le profil réécrit a 1 ms de plus pour battre l'ancien profil resté sur le serveur ou dans un fichier (audit de fin de phase 4, I-1). »
  2. `reprendreZonesDuProfil` : supprimer `const maintenant = new Date().toISOString()` ; dans la transaction, après la relecture du profil, `const horodatages = horodatagesDeReprise(profil)`. La douleur écrite reçoit `creeLe: horodatages.douleur, modifieLe: horodatages.douleur` ; le profil réécrit reçoit `modifieLe: horodatages.profil` (son `creeLe` reste celui du profil, déjà dans `reste`). Tout le reste de la fonction ne change pas.
  3. En-tête de la section : une ligne « (consolidation 30/11, audit de fin de phase 4, I-1) horodatage fixe de la reprise : voir `horodatagesDeReprise`. »
- **Tests** (`repriseDouleurs.test.ts`, `fake-indexeddb`)
  - **Seule retouche admise d'un test existant** : dans « chaque zone devient une douleur datée du jour de création, et le champ disparaît », `expect(String(apres.modifieLe) > MODIFIE_LE).toBe(true)` devient `expect(apres.modifieLe).toBe('2026-11-05T09:00:00.001Z')` ; ajouter `expect(apres.creeLe).toBe(CREE_LE)` et, pour chaque douleur, `creeLe` et `modifieLe` égaux à `MODIFIE_LE`. Les autres tests existants passent sans retouche.
  - `horodatagesDeReprise` : `'2026-11-05T09:00:00.000Z'` → `{ douleur: '2026-11-05T09:00:00.000Z', profil: '2026-11-05T09:00:00.001Z' }` ; `'2026-11-05T09:00:00Z'` (sans millisecondes) → les mêmes ; sans `modifieLe`, `42`, `'pas une date'` → `{ douleur: '1970-01-01T00:00:00.000Z', profil: '1970-01-01T00:00:00.001Z' }` ; `'1970-01-01T00:00:00.000Z'` → gardé tel quel.
  - **Même reprise partout** : l'ancien profil `['coude']` repris (`lireProfil`), on note les documents bruts ; tables vidées, le même ancien profil posé et repris de nouveau, même après une attente de 5 ms → le document `reprise-profil-coude` et le profil brut sont égaux aux premiers (`toEqual`).
  - Nouveau `describe('deux appareils (audit de fin de phase 4, I-1)')`. Un seul IndexedDB en mémoire : on passe d'un appareil à l'autre en sauvant puis rechargeant **toutes** les tables de `base.tables`, comme `sauver`, `charger` et `sur` de `deux-appareils.mjs` ; toutes les tables vidées avant chaque cas. Au départ, les deux appareils ont le même ancien profil : `ancienProfil({ douleursEnCours: ['coude'], aEnvoyer: 0 })`. On lit « l'appareil » après `sur(nom)`.
    - (a) **Par fichier, l'ordinateur ouvert après la résolution** (le cas de l'audit, `resultat-p4.txt`). Téléphone : `lireProfil()`, `marquerResolue('reprise-profil-coude', '2026-11-26')`, `enregistrerProfil({ ...(await lireProfil())!, niveauBloc: '7B' })`, `fichier = await exporterDonnees()`. Ordinateur : `lireProfil()` (sa première ouverture), puis `importerDonnees(fichier)`. Attendu sur l'ordinateur : `reprise-profil-coude` a `resolueLe: '2026-11-26'` ; `(await lireProfil())!.niveauBloc === '7B'` ; `lireDouleursOuvertes('2026-11-27')` vide ; une seule douleur. Puis l'ordinateur exporte, le téléphone importe ce fichier : mêmes attentes sur le téléphone, et `signalDouleur(douleursOuvertes(await lireTous('douleurs'), '2026-11-27'))` est `null` (avant la correction : « Douleur déclarée : coude. »).
    - (b) Même cas, mais l'ordinateur importe le fichier **avant** sa première lecture du profil, puis `lireProfil()` → mêmes attentes, une seule douleur.
    - (c) **Par synchronisation** (cas 4 de `deux-appareils.mjs`) : `serveurMemoire()` qui a déjà l'ancien profil (ligne `reglages/profil`, `modifie_le` = `MODIFIE_LE`) ; chaque appareil `synchroniser` une fois au départ. Téléphone : `lireProfil()`, `synchroniser`, `marquerResolue(…, '2026-11-26')`, profil passé à `niveauBloc: '7A'` par `enregistrerProfil`, `synchroniser`. Ordinateur : `lireProfil()` **puis** `synchroniser`. Téléphone : `synchroniser`. Attendu : sur le téléphone, sur l'ordinateur et dans `serveur.lignes` (`douleurs/reprise-profil-coude`, `reglages/profil`), `resolueLe` vaut `'2026-11-26'` et `niveauBloc` vaut `'7A'` ; `lireDouleursOuvertes('2026-11-27')` vide sur les deux appareils.
    - (d) **Témoin** (cas 5) : même cas, mais l'ordinateur synchronise **avant** de lire le profil → mêmes attentes (passait déjà).
    - (e) **Un appareil déjà repris avec l'ancienne règle** : sur le téléphone, la douleur `reprise-profil-coude` et le profil sans le champ posés à la main avec `creeLe`/`modifieLe` `'2026-11-20T08:00:00.000Z'` (comme une reprise faite le 20 avec « maintenant ») ; l'ordinateur (ancien profil) fait `lireProfil()`, puis importe le fichier du téléphone → une seule douleur, égale à celle du téléphone, et un profil sans le champ, égal à celui du téléphone ; puis le téléphone importe le fichier de l'ordinateur → `importerDonnees` n'écrit rien sur le téléphone (ses `modifieLe` ne changent pas).
    - (f) **Sauvegarde ancienne rechargée après coup** : à la fin de (a), le téléphone importe le fichier version 1 du cas « une sauvegarde ancienne avec des zones » (profil avec `douleursEnCours: ['coude']` et `modifieLe` = `MODIFIE_LE`), puis `lireProfil()` → la douleur reste résolue, `niveauBloc` reste `'7B'`, le profil n'a pas le champ, une seule douleur.
- **Critères** : la reprise d'un même ancien profil écrit les mêmes documents sur tous les appareils (date de l'ancien profil, + 1 ms pour le profil) ; une résolution ou un changement du profil faits sur un appareil ne sont jamais défaits par la première ouverture d'un autre appareil, par fichier comme par synchronisation, dans les deux ordres ; `grep -n "new Date().toISOString()" src/donnees/base.ts` ne trouve plus la reprise (seulement la montée de version 3 et `exporterDonnees`) ; `npm run build` et `npm run test` passent ; ligne « AUD4-01 » au tableau « État » du README, en dernier (R-7).

### AUD4-02 (texte complet)

**AUD4-02 · Moteur : S-04 et S-06 sur les objectifs de groupe (M-2)** — phase 4, vague 4.4, Sonnet.
- **Objectif** : **M-2**. Dans la version groupe, S-01 à S-09 ne lisaient que les étapes du mini-bloc : une version groupe sans mini-bloc n'était jamais vérifiée contre une douleur, même avec l'objectif « 3 blocs à ta limite » (OG-01, effort maximal). S-04 et S-06 lisent désormais aussi chaque objectif : S-04 par les contre-indications de sa fiche de référence, S-06 par ses marqueurs. Aucun autre contrôle, code, niveau, message d'étape ni clé ne change.
- **Dépend de** : — . En parallèle d'AUD4-01 et AUD4-03.
- **Lire** : `docs/audits/audit-phase-4.md` (M-2) ; `docs/audits/preuves-phase-4/groupe-douleur.mjs.txt` et `resultat-groupe-douleur.txt` (la contre-épreuve) ; `moteur-verification.md` : encadré « consolidation 30/11 », B.1 (`ObjectifGroupeVerif.ficheReference`), B.3 (ligne « S-04, S-06 » du tableau des `sujet`), B.5 (paragraphe « Objectifs de groupe et douleurs », lignes S-04 et S-06), B.11 (cas 21) ; `src/regles/types.ts`, `passerelles.ts` (`groupeVersVerif`, `cleAvertissement`, `formeAffichage`), `verifSeanceProfil.ts`, `reglesParDefaut.ts` (`NOMS_ZONES`, `MARQUEURS_RISQUE_DOULEUR`), `base.ts` (`zonesDouloureuses`, `joursEntre`), `exemples.ts` ; `src/ecrans/controlesDuJour.ts` et son test.
- **Fichiers** : modifier `src/regles/types.ts`, `src/regles/passerelles.ts`, `src/regles/passerelles.test.ts`, `src/regles/verifSeanceProfil.ts`, `src/regles/verifSeanceProfil.test.ts`, `src/regles/integration.test.ts`, `src/ecrans/controlesDuJour.test.ts`. Pas `src/regles/index.ts` (le type est déjà exporté), aucun écran : les alertes d'un objectif ont une portée séance sans `etapeIndex`, la fiche de séance de l'ordinateur les montre déjà en tête, et Aujourd'hui les montre par `verifierJour`.
- **Étapes**
  1. `types.ts`, `ObjectifGroupeVerif` : après `marqueurs`, `ficheReference?: string`, commentaire « (consolidation 30/11) fiche solo de référence ; S-04 y lit les contre-indications (B.5). Absente = objectif sans fiche. »
  2. `passerelles.ts`, `groupeVersVerif` : chaque objectif reçoit `...(o.ficheReference !== undefined ? { ficheReference: o.ficheReference } : {})`. Rien d'autre dans ce fichier.
  3. `verifSeanceProfil.ts` :
     - la condition de douleur de S-06 devient une petite fonction, employée par les étapes et par les objectifs : `douleurRecenteEnReduction(ctx: ContexteVerif, date: string): boolean` (même code qu'aujourd'hui : une douleur `reduction`, ouverte à `date`, déclarée 0 à 14 jours avant) ;
     - nouvelle fonction `verifierObjectifs(v: VersionVerif, s: SeanceVerif, ctx: ContexteVerif, zones: string[]): Avertissement[]` : pour chaque objectif `o` de rang `i` de `v.objectifs ?? []`, cible `{ portee: 'seance', seanceId: s.id, version: 'groupe', sujet: String(i) }` ; **S-04** si `o.ficheReference` désigne une fiche de `ctx.fiches` dont des `contreIndications` sont dans `zones` (zones touchées par `NOMS_ZONES`, jointes par « , ») ; puis **S-06** si `douleurRecenteEnReduction(ctx, s.date)` et `o.marqueurs` contient un marqueur de `MARQUEURS_RISQUE_DOULEUR`. Niveau `fort`, sources `SOURCE.S04` et `SOURCE.S06`. Messages, mot pour mot (apostrophes droites, comme les autres messages du moteur) :
       - S-04 : `Tu as signalé une douleur (${zones}). L'objectif de groupe « ${o.libelle} » la sollicite : remplace-le par un objectif qui ne fait pas mal, ou retire-le.`
       - S-06 : `Tu as une douleur en cours. Pendant 1 à 2 semaines, retire l'objectif de groupe « ${o.libelle} » : pas d'arqué, de pan, de trous ni d'effort maximal. Garde de la grimpe facile qui ne fait pas mal.`
       Un objectif sans fiche de référence, ou dont la fiche est inconnue, ne donne rien (ni S-01).
     - `verifierVersion` : si `version === 'groupe'`, ajoute `verifierObjectifs(v, s, ctx, zones)` après les alertes des étapes ;
     - commentaires : en-tête « (consolidation 30/11) S-04 et S-06 lisent aussi les objectifs de groupe (B.5, audit de fin de phase 4, M-2). » ; doc de `verifierSeanceProfil` : « … puis à la version groupe (étapes du mini-bloc ; S-04 et S-06 aussi sur ses objectifs). »
- **Tests**
  - `verifSeanceProfil.test.ts` (vue du moteur écrite à la main, `contexteDeReference`) : séance du 2026-11-24, solo légère sans étapes, groupe dure sans étapes avec un objectif `{ libelle: '3 blocs à ta limite, 4 essais max chacun', accents: ['puissance'], marqueurs: ['maximale', 'bloc_limite'], ficheReference: 'puissance-bloc-limite', blocs: 3, essaisMaxParBloc: 4 }` :
    - douleur `reduction` au coude du 2026-11-21 → exactement deux alertes S-04 puis S-06, `fort`, `portee: 'seance'`, `version: 'groupe'`, `sujet: '0'`, sans `etapeIndex`, messages exacts de B.11 (cas 21) ;
    - au dos → S-06 seul ; au coude du 2026-11-05 (19 jours) → S-04 seul ; résolue le 2026-11-23 → rien ;
    - douleur `alerte` au coude (un signe) → S-04 sur l'objectif, S-05 une seule fois pour la séance, pas de S-06 ;
    - objectif sans `ficheReference`, `marqueurs: []` → rien ; `ficheReference: 'fiche-inventee'`, `marqueurs: []` → rien, et pas de S-01 ;
    - deux objectifs concernés → `sujet` `'0'` et `'1'`, chacun avec son libellé ;
    - le même identifiant de fiche dans le mini-bloc et dans l'objectif → les alertes de l'étape (portée étape, `etapeIndex`) et celles de l'objectif (`sujet`) coexistent.
  - `passerelles.test.ts` : `seanceVersVerif(EXEMPLE_SEANCE_PLANIFIEE, …)` → `groupe.objectifs[0].ficheReference === 'puissance-bloc-limite'`, `groupe.objectifs[1]` sans propriété `ficheReference` ; `cleAvertissement` d'un S-04 d'objectif (`seanceId` `'x'`, version groupe, `sujet` `'0'`) vaut `'S-04|x|groupe||||0'`.
  - `integration.test.ts` : **cas 21** de B.11 et ses variantes (a) à (f), par `seanceDepuisType` (ST-DOI-01 retouchée comme dans B.11), `seanceVersVerif`, `verifierSeance`, et `verifierJour` + `formeAffichage` pour le cas principal.
  - `controlesDuJour.test.ts` : la contre-épreuve de l'audit par le chemin du téléphone (`controlesDuJour` avec `duJour`) : même séance tirée de ST-DOI-01, douleur au coude déclarée 3 jours avant → deux contrôles `arret` dont les messages contiennent « L'objectif de groupe « 3 blocs à ta limite, 4 essais max chacun » » ; au dos → un seul (S-06).
  - Les tests existants passent sans retouche. Exception admise : un test qui compte exactement les S-04 ou S-06 d'une séance dont la version groupe a un objectif à fiche de référence, avec une douleur ; ajouter les nouvelles alertes à l'attente et le dire dans le rapport de livraison.
- **Critères** : la contre-épreuve de `groupe-douleur.mjs` donne, pour le coude, S-04 et S-06 en signal d'arrêt qui nomment l'objectif, et S-06 pour le dos (avant : « aucun contrôle ») ; les 82 cas des séances types restent signalés ; aucun autre message, code, niveau ni `cleAvertissement` d'étape ne change ; `ficheReference` n'existe que dans la vue du moteur (rien de nouveau n'est stocké, R-8) ; `npm run build` et `npm run test` passent ; ligne « AUD4-02 » au tableau « État » du README, en dernier (R-7).

### AUD4-03 (texte complet)

**AUD4-03 · Catalogue : recommandation et nom lisible de chaque variante (M-3)** — phase 4, vague 4.4, Sonnet.
- **Objectif** : **M-3**. La variante `lestee` de ST-DOI-02 gardait le nom « Suspensions max (réglette minimale) + bloc limite » et la recommandation de la réglette minimale ; au niveau simple, le téléphone n'affichait que cette recommandation, et Arthur pouvait faire un autre protocole que celui du plan. Décisions (`seances-types.md`, encadré du 30/11) : toute variante a sa propre recommandation et un nom lisible, obligatoires ; le nom de la séance ne suit pas la variante, il devient vrai pour toutes : « Suspensions max + bloc limite ».
- **Dépend de** : — . En parallèle d'AUD4-01 et AUD4-02. AUD4-04 en dépend.
- **Lire** : `docs/audits/audit-phase-4.md` (M-3) ; `seances-types.md` (encadré « consolidation 30/11 », ST-DOI-02, ST-PUI-02) ; `niveaux-de-detail.md` § 2.5 (consolidé 30/11) ; `src/donnees/seancesTypes.ts` et son test ; `src/regles/passerelles.ts` (`seanceDepuisType`, lecture seule : il appelle déjà `recommandationSeanceType`) ; `src/ecrans/bureau/VueSemaine.tsx` (`libelleSeanceType`, lecture seule : AUD4-04 le remplacera).
- **Fichiers** : modifier `src/donnees/seancesTypes.ts`, `src/donnees/seancesTypes.test.ts`. Rien d'autre.
- **Étapes**
  1. `VarianteType` : nouveau champ obligatoire `libelle: string`, en premier, commentaire « Nom lisible, affiché après celui de la séance (« lestée ») : jamais l'identifiant. » ; `recommandation` devient obligatoire, commentaire « Une variante change le déroulé : sa recommandation le dit (audit de fin de phase 4, M-3). »
  2. Données, mot pour mot (apostrophes droites, comme le reste du catalogue) :
     - ST-DOI-02 : `nom: 'Suspensions max + bloc limite'` ;
     - sa variante `lestee` : `libelle: 'lestée'`, `recommandation: 'Suspensions max lestées sur 18 à 20 mm, 3 s de marge, puis bloc à ta limite : 4 essais max par bloc.'` ; commentaire au-dessus mis à jour : « Poutre régulière : la suspension lestée remplace la réglette minimale, aussi dans le mini-bloc ; sa recommandation le dit. » ;
     - sa variante `entretien` : `libelle: 'entretien'` ; recommandation inchangée ;
     - ST-PUI-02, variante `poutre_entretien` : `libelle: 'avec poutre d\'entretien'`, `recommandation: 'Suspensions max sur réglette minimale, puis bloc limite sur planche : 4 essais max par bloc, 4 min de repos.'`.
  3. `recommandationSeanceType(st, variante?)` : `variante === undefined ? st.recommandation : varianteOuErreur(st, variante).recommandation` (plus de repli sur la séance). Commentaire : « Celle de la variante, toujours (M-3). »
  4. Nouvelle fonction exportée, à côté : `libelleSeanceType(st: SeanceType, variante?: string): string` = `st.nom` sans variante ; sinon `` `${st.nom} · ${varianteOuErreur(st, variante).libelle}` ``. Commentaire : « Nom d'une séance type dans un menu : jamais l'identifiant brut de la variante. »
  5. En-tête du fichier : une ligne « (consolidation 30/11) Chaque variante a son nom lisible et sa recommandation (audit de fin de phase 4, M-3). »
- **Tests** (`seancesTypes.test.ts`)
  - **Seule retouche admise** : « la variante entretien de ST-DOI-02 a la sienne ; les autres gardent celle de la séance » devient « chaque variante a sa recommandation, différente de celle de sa séance » : pour toute séance et toute variante, `recommandationSeanceType(st, nom) !== st.recommandation` ; `lestee` de ST-DOI-02 → la phrase exacte de l'étape 2, qui contient « lestées » et pas « réglette minimale » ; `entretien` → contient « bloc limite court (20 min) » ; `poutre_entretien` de ST-PUI-02 → la phrase exacte, qui contient « réglette minimale » et « planche ».
  - `libelleSeanceType` : ST-DOI-02 → « Suspensions max + bloc limite » ; ST-DOI-02 `lestee` → « Suspensions max + bloc limite · lestée » ; ST-PUI-02 `poutre_entretien` → « Planche · avec poutre d'entretien » ; variante inconnue → erreur.
  - Chaque variante a un `libelle` non vide, sans « _ ».
  - Les tests existants de longueur (120 caractères au plus) et « essais max » couvrent les nouvelles recommandations sans retouche ; les autres tests du projet passent sans retouche (le générateur, la banque et `passerelles.test.ts` ne lisent pas le nom de la séance).
- **Critères** : `grep -rn "réglette minimale) +" src` ne trouve rien ; une séance ST-DOI-02 lestée créée par `seanceDepuisType` s'appelle « Suspensions max + bloc limite » et porte la recommandation lestée (au niveau simple, le téléphone l'affiche) ; aucun marqueur, prérequis, durée ni étape ne change ; `npm run build` et `npm run test` passent ; ligne « AUD4-03 » au tableau « État » du README, en dernier (R-7).

### AUD4-04 (texte complet)

**AUD4-04 · Vue Semaine : séance faite, sautée ou manquée ; menu des variantes (M-1, M-3)** — phase 4, vague 4.4, Sonnet.
- **Objectif** : (1) **M-1**. Sur l'ordinateur, la vue Semaine montrait une séance faite ou sautée comme une séance à venir, alors que le tableau de bord disait « Faite » ou « Sautée » ; Arthur pouvait retoucher une séance passée en la croyant à venir. Chaque fiche de séance faite, sautée ou manquée porte désormais sa marque, avec les mots du tableau de bord et du téléphone (O-05 consolidé). (2) **M-3, menu** : « Ajouter une séance type » montre la recommandation de la variante et son nom lisible, jamais l'identifiant brut.
- **Dépend de** : AUD4-03 (`libelleSeanceType`, recommandations des variantes). En parallèle d'AUD4-01 et AUD4-02 si elles tournent encore.
- **Lire** : `docs/audits/audit-phase-4.md` (M-1) et `docs/audits/preuves-phase-4/resultat-p4-semaine-ordinateur.txt` ; `parcours-et-ecrans.md` O-05 (deux points « consolidation 30/11 ») et O-02 ; `src/donnees/plan.ts` (`statutSeance`) ; `src/ecrans/bureau/TableauDeBord.outils.ts` (`ETIQUETTES_STATUT`) et son test ; `src/ecrans/Programme.tsx` (mêmes mots sur le téléphone, lecture seule) ; `src/ecrans/bureau/Plan.tsx` (`moteur.realisees`) ; `src/ecrans/bureau/VueSemaine.tsx` ; `src/composants/FicheSeance.tsx` ; `src/composants/composants.test.tsx` (rendu statique) ; `src/donnees/seancesTypes.ts` (`libelleSeanceType`, `recommandationSeanceType`).
- **Fichiers** : modifier `src/ecrans/bureau/TableauDeBord.outils.ts`, `src/ecrans/bureau/TableauDeBord.outils.test.ts`, `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/ecrans/bureau/Plan.tsx` ; créer `src/composants/FicheSeance.test.tsx`. **Pas** `src/index.css` (classes existantes `mention`, `texte-3`, `pile`), ni `VuePhase.tsx`, ni les écrans du téléphone.
- **Étapes**
  1. `TableauDeBord.outils.ts`, à côté d'`ETIQUETTES_STATUT` (qui ne change pas) :
     - `export type StatutMarque = 'faite' | 'sautee' | 'manquee'` ;
     - `export function statutAMarquer(s: SeancePlanifiee, realisees: SeanceRealisee[] | undefined, aujourdhui: DateISO): StatutMarque | null` : `null` si `realisees` est `undefined` (pas encore lues : sinon « Manquée » s'afficherait un instant sur une séance faite) ; sinon `statutSeance(s, realisees, aujourdhui)`, gardé s'il vaut `faite`, `sautee` ou `manquee`, `null` pour `aujourdhui` et `a_venir` ;
     - `export const PHRASES_STATUT_SEMAINE: Record<StatutMarque, string>`, mot pour mot : `faite` « La modifier ne change pas la séance enregistrée. » ; `sautee` « Elle ne compte plus dans les avertissements de la semaine. » ; `manquee` « Elle n’est pas rattrapée : on continue le plan. » ;
     - commentaire : « Vue Semaine de l'ordinateur (O-05, audit de fin de phase 4, M-1) : mêmes mots que le tableau de bord et le téléphone. »
  2. `Plan.tsx` : passer `realisees={moteur?.realisees}` à `VueSemaine` (`undefined` tant que le moteur n'est pas lu). Rien d'autre.
  3. `VueSemaine.tsx` :
     - prop `realisees?: SeanceRealisee[]`, commentaire « Séances faites, lues par `Plan` pour le moteur : elles donnent le statut de chaque séance (O-05). » ;
     - chaque `FicheSeance` reçoit `statut={statutAMarquer(s, realisees, aujourdhui)}` ;
     - menu « Ajouter une séance type » : la fonction locale `libelleSeanceType(c)` disparaît ; la ligne en gras et le message « Séance type ajoutée : « … », {jour}. » emploient `libelleSeanceType(c.seanceType, c.variante)` de `seancesTypes.ts` ; la ligne d'une séance proposée montre `recommandationSeanceType(c.seanceType, c.variante)` au lieu de `c.seanceType.recommandation`. Le reste du menu ne change pas.
  4. `FicheSeance.tsx` :
     - prop facultative `statut?: StatutMarque | null`, commentaire « Faite, sautée ou manquée : marque en tête de la fiche (O-05) ; rien n'est bloqué. » ;
     - si `statut` : premier élément de l'`article`, juste après la ligne `zone-texte` du glisser et avant l'en-tête, `<div className="pile">` avec `<p className="mention">{ETIQUETTES_STATUT[statut]}</p>` puis `<p className="texte-3">{PHRASES_STATUT_SEMAINE[statut]}</p>` ;
     - `aria-label` de l'`article` : `` `Séance : ${seance.solo.nom}` `` suivi, si `statut`, de `` `, ${ETIQUETTES_STATUT[statut].toLowerCase()}` `` (« Séance : Doigts et bloc limite, sautée ») ;
     - rien d'autre : tout reste modifiable (contenu, dureté, niveau, versions, « Retirer la séance »), aucun bouton désactivé, pas d'« Annuler le saut » sur l'ordinateur (B11 : c'est un ajustement du téléphone). (pivot 30/11, H1) Caduc pour « Annuler le saut » : PIV-06 met les actions de la séance (dont « Annuler le saut ») au pied de chaque fiche.
- **Tests**
  - `TableauDeBord.outils.test.ts` : `statutAMarquer` avec `EXEMPLE_SEANCE_PLANIFIEE` (mardi 17/11) : `realisees` `undefined` → `null`, quel que soit le jour ; une séance réalisée qui la cite → `'faite'` (même sautée, même le 20/11) ; la même séance réalisée supprimée (`supprimeLe`) → pas `'faite'` ; `sauteeLe` posé → `'sautee'` ; le 18/11 sans séance réalisée → `'manquee'` ; le 17/11 → `null` ; le 16/11 → `null`. `PHRASES_STATUT_SEMAINE` : les trois phrases exactes. `ETIQUETTES_STATUT` des trois statuts : « Faite », « Sautée », « Manquée » (inchangé).
  - `FicheSeance.test.tsx` (nouveau ; rendu statique `renderToStaticMarkup`, comme `composants.test.tsx` ; données `EXEMPLE_SEANCE_PLANIFIEE`, `EXEMPLE_CYCLE`, fiches et entrées de la bibliothèque, fonctions vides pour les rappels) : `statut="sautee"` → le texte contient « Sautée » et « Elle ne compte plus dans les avertissements de la semaine. », et `aria-label="Séance : {nom}, sautée"` ; `statut="faite"` → « Faite » et « La modifier ne change pas la séance enregistrée. » ; sans `statut` → ni « Faite », ni « Sautée », ni « Manquée », et `aria-label="Séance : {nom}"`.
  - Les tests existants passent sans retouche.
- **Critères** : à 1280 × 800, après le rechargement sur l'ordinateur d'une sauvegarde du téléphone qui contient une séance faite, une séance sautée et une séance passée non faite (comme `p4-sauvegardes.mjs`) : la vue Semaine montre « Faite », « Sautée » et « Manquée » en tête des bonnes fiches, avec leur phrase, les mêmes mots que le tableau de bord ; les séances d'aujourd'hui et à venir n'ont aucune marque ; chaque fiche reste modifiable ; au lecteur d'écran, la fiche se nomme « Séance : …, faite » ; dans « Ajouter une séance type », la ligne lestée s'écrit « Suspensions max + bloc limite · lestée » avec sa recommandation, et aucun identifiant brut (`lestee`, `poutre_entretien`) n'est visible ; une seule action en résine par écran, focus visible, boutons de 48 px ; `npm run build` et `npm run test` passent ; ligne « AUD4-04 » au tableau « État » du README, en dernier (R-7).

---

# Tâches ajoutées le 01/12, pivot (texte complet)

Phase 4 bis, « Organisation par usage » : décisions H1 à H3 d'Arthur, cadrage `docs/specs/design/organisation-par-usage.md` (cité ci-dessous « OU », avec ses paragraphes : « OU § 7.7 »). Toutes pour **Sonnet**. Règles à joindre : `CLAUDE.md`, R-1 à R-10, la section 0 de `docs/specs/design/taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins, focus visible, une seule action en résine par écran), OU § 2, § 11 et § 15. Pour toutes : avertir sans bloquer ; signaux d'arrêt jamais repliés ni cachés ; aucun diagnostic ; rien de calculable stocké (R-8), aucun champ nouveau ; tout marche hors ligne ; les tests existants passent sans retouche, sauf celles que le texte admet ; `npm run build` et `npm run test` passent ; une ligne au tableau « État » du README, en dernier (R-7) ; jamais de rappel ni de tâche programmée (outil de programmation interdit). Le rapport de livraison joint le relevé du protocole OU § 2.1 à 390, 768 et 1280 px pour chaque écran touché.

### PIV-01 (texte complet)

**PIV-01 · Composants communs : repli, feuille, en-tête de page** — phase 4 bis, vague 4b.1, Sonnet.
- **Objectif** : les composants que la phase emploie pour la structure étroite (OU § 4.3, § 11.2, RU-03, RU-05, RU-10, RU-14), et l'ordre du CSS (OU § 15, R-10). Aucun écran existant ne change d'aspect, sauf les fenêtres larges sous 600 px.
- **Dépend de** : — . En parallèle de PIV-02 et PIV-03.
- **Lire** : OU § 2 (RU-02 à RU-05, RU-10, RU-14, RU-17), § 4.3, § 11.2, § 15 ; `DESIGN.md` § 4, § 5 (« Lignes et listes », « Fenêtre de confirmation », et les entrées « Repli », « Feuille », « En-tête de page » ajoutées le 30/11), § 7 ; `src/composants/PanneauLateral.tsx` et `Confirmation.tsx` (même mécanique de `<dialog>`) ; `src/composants/Icone.tsx` ; `src/ecrans/ElementsTelephone.tsx` (`ContenuFiche`) ; `src/ecrans/Aujourdhui.outils.ts` (`formaterDuree`) ; `src/composants/composants.test.tsx` (rendu statique) ; `src/miseEnPage/useEcranLarge.ts`.
- **Fichiers** : créer `src/composants/Repli.tsx`, `src/composants/Feuille.tsx`, `src/composants/EnTetePage.tsx`, `src/composants/communs.test.tsx` ; modifier `src/composants/Icone.tsx`, `src/ecrans/ElementsTelephone.tsx` (`ContenuFiche` seulement), `src/index.css`, `src/main.tsx`. Rien d'autre.
- **Étapes**
  1. `main.tsx` : `import './index.css'` passe avant `import App from './App.tsx'`, avec le commentaire « Le thème d'abord : le CSS d'un écran (dossier src/styles/), importé par son composant, vient après et peut le préciser (R-10). »
  2. `Icone.tsx` : deux icônes Phosphor de plus, `deplier` (`CaretDown`) et `menu` (`DotsThree`).
  3. `Repli.tsx` : `export function Repli({ titre, resume, niveau = 2, ouvertAuDepart = false, children }: { titre: string; resume?: string; niveau?: 2 | 3; ouvertAuDepart?: boolean; children: ReactNode })`.
     - Structure large (`useEcranLarge()` vrai) : `<section>` avec un titre `h2` ou `h3` (classe `sous-titre`) qui porte `titre` puis, s'il existe, `resume` en `span.donnee` ; puis `children`. Aucun bouton (RU-03).
     - Sinon : `<section className="repli">` ; le titre `h2` ou `h3` contient un `<button type="button" className="repli-bouton" aria-expanded aria-controls={id}>` avec `titre` (gras), `resume` (`donnee`) et l'icône `deplier` (`aria-hidden`, tournée de 180° quand c'est ouvert) ; la zone `<div id={id}>` n'est rendue que si c'est ouvert. Le focus reste sur le bouton quand on ouvre ou ferme.
     - Commentaire de tête : « Un repli (divulgation progressive, H2) : sous 1 024 px, une ligne qui dit ce qu'elle cache, avec ses nombres ; sur large, une section ouverte. Jamais pour un signal d'arrêt ni pour ce que RU-04 interdit de cacher. »
  4. `Feuille.tsx` : `export function Feuille({ titre, onFermer, aConfirmer = false, pied, children }: { titre: string; onFermer: () => void; aConfirmer?: boolean; pied?: ReactNode; children: ReactNode })`. Mécanique de `PanneauLateral` : `<dialog className="feuille" aria-labelledby>` modal, ouvert tant qu'il est monté ; focus sur le titre (`h2.titre.moyen`, `tabIndex={-1}`) à l'ouverture ; à la fermeture, le focus revient à l'élément d'origine s'il existe encore. En-tête : titre et croix (`bouton-second`, 48 × 48 px, `aria-label="Fermer"`, icône `fermer`). Corps qui défile seul ; pied facultatif, toujours visible. Échap, croix et clic sur le fond appellent une fonction `fermer` : si `aConfirmer`, `Confirmation` « Abandonner les changements ? » / « Ce que tu as saisi ici ne sera pas enregistré. » / action « Abandonner » / « Rester » ; sinon `onFermer()`. Commentaire : « Une seule feuille à la fois : une feuille qui en ouvre une autre se ferme d'abord (RU-10). »
  5. `EnTetePage.tsx` : `export function EnTetePage({ origine, onRetour, mention, titre }: { origine: string; onRetour: () => void; mention?: string; titre: string })` : `div.pile.page-entete` ; `button.bouton-discret.retour` « ← {origine} », `aria-label` « Retour : {origine} » ; `p.mention` si `mention` ; `h1.titre.moyen` avec `tabIndex={-1}`, focalisé au montage (`preventScroll`). Commentaire : « En-tête d'une page (RU-09, RU-14) : le retour en haut à gauche, le titre lu à l'ouverture. À la fermeture de la page, le parent rend le focus à la ligne qui l'a ouverte. »
  6. `ContenuFiche` (`ElementsTelephone.tsx`) : prop facultative `limite?: number`. Sans elle : rendu identique à aujourd'hui. Avec elle, et plus de `limite` lignes : les `limite` premières, puis un `Repli` de niveau 3 titré « Voir les {reste} autres étapes » (détaillé) ou « Voir les {reste} autres parties » (grandes lignes), résumé `formaterDuree(minutes restantes)`, qui contient les lignes restantes, numérotées à la suite. Une recommandation (simple) n'est jamais coupée.
  7. `index.css`, section nouvelle « Composants communs de l'organisation par usage (PIV-01) » : `.repli`, `.repli-bouton` (ligne de 56 px au moins, filet en haut, chevron à droite, transition de `transform` seulement) ; `.feuille` : sous 600 px collée en bas, pleine largeur, `max-height: 85dvh`, coins du haut arrondis (un rayon de `index.css`), `padding-bottom` avec `env(safe-area-inset-bottom)`, corps en `overflow-y: auto` et `overscroll-behavior: contain` ; à partir de 600 px fenêtre centrée de 560 px, hauteur `calc(100% - 32px)` au plus ; `.page-entete` ; utilitaires `.seulement-etroit` (caché à partir de 600 px) et `.sauf-etroit` (caché sous 600 px) ; sous 600 px, `.confirmation.fenetre-large` prend la forme d'une feuille du bas, et `dialog.plein-ecran-etroit` occupe tout l'écran (`100dvh`, sans marge, zones sûres respectées). Variables de `index.css` seulement.
- **Tests** (`communs.test.tsx`, rendu statique ; en environnement `node`, `useEcranLarge` vaut faux : structure étroite)
  - `Repli` fermé : `aria-expanded="false"`, titre et résumé présents, enfants absents ; `ouvertAuDepart` : `aria-expanded="true"`, enfants présents ; `aria-controls` égal à l'`id` de la zone.
  - `EnTetePage` : « ← Semaine 6 », `aria-label="Retour : Semaine 6"`, un `h1` avec `tabindex="-1"`, la mention si elle est donnée.
  - `Feuille` : un `dialog` de classe `feuille`, `aria-labelledby` égal à l'`id` du `h2`, un bouton `aria-label="Fermer"`, le pied s'il est donné.
  - `ContenuFiche` : 9 lignes détaillées avec `limite={4}` → 4 `li` hors du repli, « Voir les 5 autres étapes » et la durée restante ; sans `limite` → 9 `li`, aucun `aria-expanded` ; une recommandation avec `limite` → rendue entière.
- **Critères** : à 1280, Aujourd'hui, Plan, Bibliothèque et Profil ont le même aspect qu'avant ; aucune couleur en dur dans la section ajoutée ; focus visible sur `.repli-bouton` et sur la croix ; `prefers-reduced-motion` : le chevron ne tourne plus (règle générale existante) ; build, test ; ligne « PIV-01 » au README, en dernier.

### PIV-02 (texte complet)

**PIV-02 · Accueil carrefour : état du jour, arrêts de la semaine, ligne « Mon plan » (fonctions pures)** — phase 4 bis, vague 4b.1, Sonnet.
- **Objectif** : les calculs du carrefour U-01 (OU § 5.1, § 5.2, § 5.4), testés avant l'écran (PIV-07). Rien n'est stocké (R-8).
- **Dépend de** : — . En parallèle de PIV-01 et PIV-03.
- **Lire** : OU § 5 ; `src/ecrans/Aujourdhui.outils.ts` (`vueDuJour`, `VueDuJour`) ; `src/donnees/plan.ts` (`cycleEnCours`, `cycleTermine`, `finCycle`) ; `src/ecrans/bureau/Plan.outils.ts` (`cycleAMontrer`, `semaineDuJour`, `ETIQUETTES_ACCENT`) ; `src/ecrans/bureau/avertissementsPlan.ts` (`EntreeAvertissement`) ; `src/donnees/exemplesV2.ts`.
- **Fichiers** : créer `src/ecrans/accueil.outils.ts`, `src/ecrans/accueil.outils.test.ts`. Rien d'autre ; aucun import de React ni de la base.
- **Étapes**
  1. `export type EtatAccueil = { type: 'seance'; seance: SeancePlanifiee } | { type: 'faite'; seance: SeancePlanifiee; realisee: SeanceRealisee } | { type: 'repos'; sautee: boolean } | { type: 'brouillon'; cycle: Cycle } | { type: 'a_venir'; cycle: Cycle } | { type: 'termine'; cycle: Cycle; fin: DateISO } | { type: 'aucun' } | { type: 'reception' }`.
  2. `etatAccueil(e: { cycles: Cycle[]; plan: { cycle: Cycle; phases: PhaseCycle[]; seances: SeancePlanifiee[] } | null; realisees: SeanceRealisee[]; aujourdhui: DateISO; synchroEnCours: boolean }): EtatAccueil`, dans l'ordre d'OU § 5.2 : `plan` non nul → `vueDuJour` (`seance`, `faite`, `repos`) ; sinon, aucun cycle non supprimé et `synchroEnCours` → `reception` ; sinon `c = cycleAMontrer(cycles)` : absent → `aucun` ; `c.etat === 'brouillon'` → `brouillon` ; `c.debut > aujourdhui` → `a_venir` ; `cycleTermine(c, aujourdhui)` → `termine` avec `fin = finCycle(c)` ; sinon `aucun` (commentaire : « un cycle validé qui couvre aujourd'hui donne un plan en cours : ce cas ne se présente pas »).
  3. `arretsHorsPile(entrees: readonly EntreeAvertissement[], dejaMontres: readonly { code: string; message: string }[]): EntreeAvertissement[]` : les entrées de forme `arret` dont le couple (code, message) n'est pas dans `dejaMontres`, dans l'ordre reçu, chaque couple une seule fois.
  4. `resumeMonPlan(cycle: Cycle, phases: PhaseCycle[], aujourdhui: DateISO): string` : cycle commencé → « Semaine {n} sur {nbSemaines} · Phase {ordre} · {accent en minuscules} » (sans accent choisi : « Semaine 6 sur 12 · Phase 2 ») ; pas commencé → « Début le {jour mois} » ; fini → « Fini le {jour mois} » (dates par `Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })`, jour local).
  5. `export const TEXTES_ACCUEIL` : les titres, phrases et libellés des états d'OU § 5.2 et § 5.4, mot pour mot, pour que l'écran et les tests partagent les mêmes mots.
- **Tests** (`accueil.outils.test.ts`, données de `exemplesV2.ts` adaptées)
  - `etatAccueil` : séance du jour à faire → `seance` ; faite → `faite` avec sa séance réalisée ; sautée → `repos`, `sautee` vrai ; aucun cycle et synchronisation en cours → `reception`, sans synchronisation → `aucun` ; un seul cycle, brouillon, qui couvre aujourd'hui (`plan` nul) → `brouillon` ; validé qui commence dans 3 jours → `a_venir` ; validé fini hier → `termine`, `fin` = hier ; un brouillon plus récent qu'un cycle validé en cours (`plan` non nul) → l'état vient du cycle en cours ; un cycle supprimé seul → `aucun`.
  - `arretsHorsPile` : un arrêt S-04 déjà montré → absent ; un avertissement W-01 → absent ; deux arrêts identiques → un seul.
  - `resumeMonPlan` : semaine 6 → « Semaine 6 sur 12 · Phase 2 · {accent} » ; avant le début ; après la fin ; phase sans accent.
- **Critères** : fonctions pures (la date et l'état de la synchronisation viennent des paramètres) ; textes identiques à OU § 5.2 et § 5.4 ; build, test ; README.

### PIV-03 (texte complet)

**PIV-03 · Progression et « Renseigner une séance » (U-02)** — phase 4 bis, vague 4b.1, Sonnet.
- **Objectif** : OU § 8. L'écran Bilans devient **Progression** (résumé de la semaine, séances rangées par date de séance, 4 dernières semaines d'abord) ; on **renseigne une séance faite sans l'app**, en deux temps, et elle compte comme une séance faite dans l'app ; le débrief ne montre plus « 0/0 ». Aucun champ nouveau.
- **Dépend de** : — . En parallèle de PIV-01 et PIV-02 : elle n'emploie ni `Repli` ni `EnTetePage` (le retour est le `button.bouton-discret.retour` existant, comme dans Programme ; PIV-08 passera à `EnTetePage`).
- **Lire** : OU § 8, § 4.5 (demande `renseigner`), RU-01, RU-11 ; `src/ecrans/Historique.tsx`, `Questions.tsx`, `DeclarerDouleur.tsx`, `MisesEnGarde.tsx`, `Debrief.tsx` ; `src/donnees/base.ts` (`enregistrerSeance`, `Brouillon`, `jourLocal`), `debrief.ts` (`chargeSeance`, `lundiDe`), `plan.ts` (`lirePlanEnCours`, `statutSeance`, `ajouterJours`, `lireExercicesPerso`), `niveaux.ts` (`dureeVersionSolo`) ; `src/ecrans/lancement.ts` (champs du lien) ; `src/regles/index.ts` (`marqueursVersionPlanifiee`, `toutesLesFiches`) ; `src/miseEnPage/MiseEnPageTelephone.tsx` et `MiseEnPageBureau.tsx` (là où `Historique` est rendu) ; `src/donnees/formes.test.ts` (modèle de test avec `fake-indexeddb`).
- **Fichiers** : renommer `src/ecrans/Historique.tsx` en `src/ecrans/Progression.tsx` (`git mv`) ; créer `src/ecrans/Progression.outils.ts`, `src/ecrans/Progression.outils.test.ts`, `src/ecrans/RenseignerSeance.tsx`, `src/ecrans/RenseignerSeance.outils.ts`, `src/ecrans/RenseignerSeance.outils.test.ts`, `src/donnees/enregistrerSeance.test.ts`, `src/styles/progression.css` ; modifier `src/donnees/base.ts` (`enregistrerSeance` seulement), `src/ecrans/Questions.tsx` (prop `date`), `src/ecrans/Debrief.tsx`, `src/miseEnPage/MiseEnPageTelephone.tsx` et `src/miseEnPage/MiseEnPageBureau.tsx` (l'écran importé et ses props seulement). Pas `App.tsx`, pas `index.css`, pas `navigation.ts` (le nom de l'onglet change avec PIV-04).
- **Étapes**
  1. `base.ts` : `enregistrerSeance(brouillon, reponses, date?: DateISO)` ; `date: date ?? jourLocal(maintenant)` ; commentaire « Une séance renseignée après coup (U-02) porte le jour où elle a été faite ; `creeLe` reste l'heure de l'enregistrement. » Rien d'autre.
  2. `Questions.tsx` : prop facultative `date?: DateISO`, passée à `DeclarerDouleur` (`date ?? jourLocal()`) ; commentaire « La douleur d'une séance renseignée après coup est datée du jour de la séance (U-02). »
  3. `Progression.outils.ts` (pur) :
     - `resumeDeLaSemaine(seancesDuPlan: SeancePlanifiee[] | null, realisees: SeanceRealisee[], aujourdhui: DateISO): { faites: number; prevues: number | null; charge: number }` : règles d'OU § 8.1 (semaine du lundi au dimanche de `aujourdhui` ; `prevues` nul sans plan ; séances supprimées ignorées) ;
     - `phraseResume(r)` : « Cette semaine : 2 séances faites sur 4 prévues · charge 1 240 » ; « 1 séance faite sur 1 prévue » ; « aucune séance faite sur 3 prévues » ; sans plan « Cette semaine : 2 séances · charge 1 240 » (et « aucune séance ») ; nombres par `Intl.NumberFormat('fr-FR')` ;
     - `groupesParSemaine(realisees): { lundi: DateISO; charge: number; seances: SeanceRealisee[] }[]` : sans les supprimées, triées par `date` décroissante puis `creeLe` décroissant, groupées par `lundiDe(date)` ;
     - `libelleMode(r)` : « seul » (`solo`), « en groupe », « libre ».
  4. `Progression.tsx` (ex-`Historique`) : props `{ profil: Profil; onOuvrir: (id: string) => void; renseigner?: { seancePlanifieeId?: string } }`. Titre `h1` « Progression » ; la phrase du résumé (plan par `lirePlanEnCours(jourLocal())`) ; action principale « Renseigner une séance » ; les 4 groupes les plus récents (en-tête « Semaine du {jour mois} · charge {n} ») ; s'il y en a d'autres, bouton second « Voir les {n} semaines précédentes », qui les ajoute à la suite ; chaque ligne : nom, `<small>` « {date de la séance, « mar. 17 nov. »} · {libelleMode} », « charge {n} » ; un toucher → `onOuvrir(id)`. États : chargement (silhouettes), vide (« Aucune séance enregistrée pour l'instant. Termine une séance, ou renseigne une séance faite sans l'app. », avec l'action principale), erreur (texte actuel). Relit après `surDonneesChangees` et `surEcriture`. Page U-02 : état local `saisie: { seancePlanifieeId?: string } | null` ; « Renseigner une séance » l'ouvre ; la prop `renseigner`, quand elle change, l'ouvre aussi, préremplie ; la page remplace le contenu de l'espace (la barre reste).
  5. `RenseignerSeance.outils.ts` (pur) :
     - `seancesARenseigner(seances: SeancePlanifiee[], realisees: SeanceRealisee[], aujourdhui: DateISO): SeancePlanifiee[]` : statut `manquee`, `aujourdhui` ou `sautee`, date entre `aujourdhui − 7 jours` et `aujourdhui`, de la plus récente à la plus ancienne ;
     - `datesPossibles(aujourdhui): DateISO[]` : aujourd'hui et les 7 jours d'avant, du plus récent au plus ancien ;
     - `choixParDefaut(candidates, aujourdhui, demandeeId?): { seanceId: string | null; date: DateISO }` (OU § 8.2 ; une demandée absente de la liste → hors plan, aujourd'hui) ;
     - `lireDuree(texte: string): number | 'vide' | 'hors_bornes'` (entier de 5 à 300 ; une virgule ou un nombre hors bornes → `hors_bornes`) ;
     - `brouillonRenseigne(choix: { seance: SeancePlanifiee | null; mode: 'solo' | 'groupe'; dureeMin: number; nom?: string }, fiches: Record<string, FicheVerif>, effort: number, salleId?: string): Brouillon` : règles « Ce qui est enregistré » d'OU § 8.2 (séance du plan : version solo ou groupe, `marqueursVersionPlanifiee(version, fiches)`, `qualite`, `seancePlanifieeId`, `durete` de la version, nom de la version ; hors plan : `mode` `libre` (seul) ou `groupe`, `durete` `dure` si `effort >= 7` sinon `legere`, nom saisi ou « Séance libre », ni marqueurs ni lien) ; toujours `etapes: []`, `objectifs: []`, `blocs: []`, `salleId` s'il est donné.
  6. `RenseignerSeance.tsx` (OU § 8.2) : props `{ profil; candidates: SeancePlanifiee[]; demandeeId?: string; fiches: Record<string, FicheVerif>; aujourdhui: DateISO; onAnnuler: () => void; onEnregistree: (id: string, douleur: boolean) => void }`.
     - Temps 1 : « ← Progression » ; `h1` « Renseigner une séance » (focus à l'ouverture) ; aide ; `fieldset.question` « Quelle séance ? » (une ligne par candidate, « {Lundi 30} · {nom} · {Manquée | Aujourd'hui | Sautée} », puis « Une séance hors plan » ; choix encre, `aria-pressed`) ; « Quel jour ? » (« Aujourd'hui », « Hier », puis « sam. 28 »…) ; « Seul ou en groupe ? » (« En groupe » absent si la séance choisie n'a pas de version groupe) ; champ « Durée (minutes) » (`input` dans `.champ`, `type="text"`, `inputMode="numeric"`, `autoComplete="off"`, préremplie) ; hors plan, champ « Nom (facultatif) » (60 caractères au plus) ; action principale « Continuer » ; durée invalide : « Entre 5 et 300 minutes. » sous le champ, focus dessus.
     - Temps 2 : `Questions` avec `contexte` « {nom} · {seul | en groupe} · {date courte} » et `date` = la date choisie ; à la validation, `enregistrerSeance(brouillonRenseigne(…), reponses, date)` ; échec : `erreur` de `Questions` (« La séance n’a pas pu être enregistrée. Tes réponses sont gardées : réessaie. »), rien de perdu ; réussite : `onEnregistree(id, reponses.douleur)`.
     - « ← Progression » après un changement du temps 1 → `Confirmation` « Abandonner cette saisie ? » / « Rien ne sera enregistré. » / « Abandonner » / « Rester ». Le temps 2 n'a pas de retour, comme après une séance.
     - `Progression.tsx`, à `onEnregistree` : douleur → `MisesEnGarde` en place (`libelleFermer` « Voir le débrief »), puis `onOuvrir(id)` ; sinon `onOuvrir(id)` directement.
  7. `Debrief.tsx` : (a) une séance sans étapes ni blocs n'affiche ni le chiffre « étapes faites » ni la liste des étapes : seulement les minutes et l'effort (jamais « 0/0 ») ; (b) « Enregistrée sur ce téléphone » devient « Enregistrée sur cet appareil » (et ses suites « · envoyée », « · envoi au retour du réseau »), commentaire de la ligne 23 de même.
  8. `MiseEnPageTelephone.tsx` et `MiseEnPageBureau.tsx` : importer `Progression` au lieu d'`Historique`, lui passer `profil` et `onOuvrir`. Rien d'autre (PIV-04 les remplace).
  9. `src/styles/progression.css`, importé par `Progression.tsx` : seulement ce qui manque aux classes Topo (espacement du résumé, liste des candidates qui se coupe sans déborder).
- **Tests**
  - `enregistrerSeance.test.ts` (`fake-indexeddb`) : sans date → `date` = jour local ; avec `'2026-11-17'` → `date` 2026-11-17 et `creeLe` = l'instant de l'enregistrement ; `aEnvoyer` 1.
  - `Progression.outils.test.ts` : `resumeDeLaSemaine` (faites de la semaine, prévues sans les sautées, charge, séance de la semaine d'avant ignorée, séance supprimée ignorée, sans plan) ; `phraseResume` (singulier, pluriel, aucune, sans plan) ; `groupesParSemaine` (une séance du lundi enregistrée le mercredi est rangée au lundi ; ordre par date puis `creeLe`) ; `libelleMode`.
  - `RenseignerSeance.outils.test.ts` : `seancesARenseigner` (une faite exclue ; une de 8 jours exclue ; une à venir exclue ; une sautée incluse ; ordre) ; `datesPossibles` (8 dates, aujourd'hui d'abord) ; `choixParDefaut` (demandée ; d'aujourd'hui à faire ; plus récente manquée ; hors plan) ; `lireDuree` (« 90 » → 90 ; « 4 », « 301 », « 1,5 » → `hors_bornes` ; « » → `vide`) ; `brouillonRenseigne` (séance du plan en solo : lien, `qualite`, marqueurs égaux à `marqueursVersionPlanifiee(seance.solo, fiches)`, dureté de la version, listes vides, `mode: 'solo'` ; en groupe : marqueurs de la version groupe, `mode: 'groupe'` ; hors plan seul, effort 7 → `mode: 'libre'`, `durete: 'dure'`, ni lien ni marqueurs ; effort 6 → `legere` ; nom vide → « Séance libre »).
- **Critères** : (1) une séance du plan manquée lundi, renseignée mardi : « Faite » dans Aujourd'hui (« Cette semaine ») et, après synchronisation, sur l'ordinateur ; comptée une fois dans la charge ; plus proposée dans U-02 ; (2) une séance hors plan renseignée pour hier est rangée à hier ; (3) « Oui » à la douleur → « Préciser la douleur » datée du jour de la séance → mises en garde → débrief ; (4) le débrief d'une séance renseignée n'affiche pas « 0/0 » ; (5) hors ligne, tout marche ; (6) à 390, 768 et 1280 : protocole OU § 2.1 (pas de débordement, une action principale, cibles de 48 px, champs en 16 px) ; à 390, le temps 1 tient jusqu'à la durée sans défiler avec 3 séances candidates ; focus sur le titre à l'ouverture de la page ; (7) `src/donnees/modele.ts` inchangé ; build, test ; README.

### PIV-04 (texte complet)

**PIV-04 · Navigation : quatre espaces, une barre, à toutes les largeurs** — phase 4 bis, vague 4b.2, Sonnet.
- **Objectif** : OU § 3, § 4 et § 15 : une seule mise en page, une seule barre (en bas sous 600 px, en haut au-dessus), les quatre espaces dans l'adresse, les demandes entre espaces ; les écrans de séance à toutes les largeurs avec le fond de phase plein écran. Transition assumée : sur large, Aujourd'hui montre encore le tableau de bord (jusqu'à PIV-07) ; sous 1 024 px, le Plan montre encore Programme (jusqu'à PIV-06) ; le Profil a encore deux écrans (jusqu'à PIV-13).
- **Dépend de** : PIV-01 (ordre du CSS, utilitaires `seulement-etroit`, `sauf-etroit`), PIV-03 (`Progression`). En parallèle de PIV-05.
- **Lire** : OU § 3, § 4, § 9, § 15 ; RU-08, RU-09 (l'adresse seulement : le retour du système vient avec PIV-08), RU-12, RU-13, RU-14 ; `src/App.tsx` ; `src/miseEnPage/` (tout) ; `src/composants/BarreBureau.tsx` ; `src/ecrans/Aujourdhui.tsx` ; `src/ecrans/bureau/TableauDeBord.tsx` (ses props) ; `src/index.css` (sections « Structure générale », « Barre d'onglets », « Mise en page bureau », « Écrans de lecture », « Profil et réglages sur ordinateur », « Plan sur ordinateur », « Bibliothèque sur ordinateur », « Écran de chrono ») ; `vite.config.ts` (ne pas changer `orientation`, OU § 3).
- **Fichiers** : créer `src/miseEnPage/MiseEnPage.tsx`, `src/composants/BarreNavigation.tsx`, `src/composants/BarreNavigation.test.tsx`, `src/miseEnPage/espaceAdresse.ts`, `src/miseEnPage/espaceAdresse.test.ts`, `src/styles/navigation.css` ; modifier `src/App.tsx`, `src/miseEnPage/navigation.ts`, `src/miseEnPage/miseEnPage.test.ts`, `src/miseEnPage/useEcranLarge.ts` (commentaire), `src/ecrans/Aujourdhui.tsx` (props et transition seulement), `src/index.css` ; supprimer `src/miseEnPage/MiseEnPageTelephone.tsx`, `src/miseEnPage/MiseEnPageBureau.tsx`, `src/composants/BarreBureau.tsx`, `src/miseEnPage/rubriqueAdresse.ts`, `src/miseEnPage/rubriqueAdresse.test.ts`. Pas `Plan.tsx`, `Bibliotheque.tsx` ni les vues du Plan (PIV-05).
- **Étapes**
  1. `navigation.ts` : `ESPACES` (dans l'ordre : `{ nom: 'Aujourd’hui', icone: 'aujourdhui' }`, `{ nom: 'Plan', icone: 'programme' }`, `{ nom: 'Progression', icone: 'bilans' }`, `{ nom: 'Profil', icone: 'profil' }`) ; types `Espace` et `Demande` = `{ espace: 'Aujourd’hui' } | { espace: 'Plan'; semaine?: number; seanceId?: string; preparer?: boolean } | { espace: 'Progression'; renseigner?: { seancePlanifieeId?: string } } | { espace: 'Profil' }` (OU § 4.5). Supprimer `ONGLETS`, `RUBRIQUES_BUREAU`, `rubriquePourOnglet`, `ongletPourRubrique`. Commentaire : « Les quatre espaces, les mêmes à toutes les largeurs (H1, organisation-par-usage.md § 4). »
  2. `espaceAdresse.ts` : `espaceDepuisAdresse(hash: string): Espace | null` (lit `espace=` ; sinon l'ancien `rubrique=` : Tableau de bord → Aujourd’hui, Plan → Plan, Bibliothèque → Plan, Bilans → Progression, Profil → Profil ; inconnu ou vide → `null`) ; `hashAvecEspace(hash: string, espace: Espace): string` (pose `espace`, retire `rubrique`, garde les autres paramètres). Commentaire repris de `rubriqueAdresse.ts` (pourquoi le « # » et pas le « ? »).
  3. `App.tsx` : un seul état `espace` (de l'adresse, sinon « Aujourd’hui ») et `demande: Demande | null` ; l'adresse suit l'espace à toutes les largeurs (`replaceState`, sans entrée d'historique, sans toucher au « ? ») ; `aller(d)` → `setEspace(d.espace)` et `setDemande(d)` ; un espace choisi par la barre → `setEspace(e)` et `setDemande(null)` ; `cleEcran` emploie `espace`. Les actions passées aux écrans (`ActionsEcrans`, déplacé dans `MiseEnPage.tsx`) gagnent `onLancer` (le `lancer` existant, à toutes les largeurs) et `onAller`. Commentaire de la ligne 51 remplacé par « Une seule app à toutes les largeurs (H1) : la largeur ne décide que de la mise en page. » ; celui de la ligne 57 par « L'adresse suit l'espace, à toutes les largeurs ; sans nouvelle entrée d'historique, sans toucher au « ? » des filtres. » Les vues de séance, de questions, du compte, des mises en garde et du débrief ne changent pas.
  4. `BarreNavigation.tsx` : props `{ espace: Espace; onChoisir: (e: Espace) => void; avecCompte: boolean; idContenu: string }` ; le lien d'évitement (repris de `BarreBureau`) ; `header.barre` : la marque « Get me to 9a » (icône `prise`, classe `sauf-etroit`) ; `nav aria-label="Navigation principale"` avec les 4 boutons (icône et nom, `aria-current="page"` sur l'espace ouvert) ; la mention de synchronisation (classe `sauf-etroit`, « PAS DE COMPTE » sans compte ; `useEtatSynchroCourt` repris de `BarreBureau`). Plus de bouton « Assistant ».
  5. `MiseEnPage.tsx` : props `ActionsEcrans & { espace; onChoisirEspace; demande; large: boolean; avecCompte: boolean }`. Rend `BarreNavigation`, puis la zone de contenu (`id`, `tabIndex={-1}`, cible du lien d'évitement), les bandeaux « Hors ligne. Tout est gardé sur cet appareil, l’envoi se fera au retour du réseau. » (si `comptesDisponibles` et hors ligne) et « Nouvelle version disponible · Mettre à jour », à toutes les largeurs, puis l'espace, dans un conteneur qui porte la classe de l'espace :
     - Aujourd’hui → `Aujourdhui` (à toutes les largeurs ; étape 6) ;
     - Plan → large : `Plan` (`onOuvrirProfil` → `onAller({ espace: 'Profil' })`, `semaineInitiale` = `demande.semaine`) ; sinon `Programme` (props actuelles) ;
     - Progression → `Progression` (`profil`, `onOuvrir`, `renseigner` = `demande.renseigner`) ;
     - Profil → large : `Reglages` ; sinon `Profil` (props actuelles).
     Commentaire au-dessus des deux choix par largeur : « Transition (phase 4 bis) : le Plan passe à toutes les largeurs avec PIV-06, le Profil avec PIV-13. »
  6. `Aujourdhui.tsx` : la prop `onVoirProgramme` devient `onAller: (d: Demande) => void` (« Voir la semaine » → `onAller({ espace: 'Plan' })`). Le composant actuel devient `AujourdhuiEtroit` (même fichier, rien d'autre ne change) ; `Aujourdhui`, exporté, choisit : large → `TableauDeBord` (`onOuvrirSemaine(n)` → `onAller({ espace: 'Plan', semaine: n })` ; `onOuvrirPlan` → `onAller({ espace: 'Plan' })` ; `onOuvrirBilans` → `onAller({ espace: 'Progression' })` ; `onOuvrirProfil` → `onAller({ espace: 'Profil' })`) ; sinon `AujourdhuiEtroit`. Commentaire : « Transition jusqu'au carrefour (PIV-07). »
  7. CSS. `src/styles/navigation.css`, importé par `MiseEnPage.tsx` : la mise en page en colonne de hauteur 100 % ; la barre en haut à partir de 600 px (64 px, filet encre en bas, entrées de 48 px avec l'icône à côté du nom, l'active soulignée en résine de 3 px) et en bas sous 600 px (`order`, entrées de 64 px, icône au-dessus du nom, l'active avec un trait résine de 4 px en haut, `padding-bottom: env(safe-area-inset-bottom)`) ; sous la barre du haut, `padding-top` avec `env(safe-area-inset-top)` ; la zone de contenu défile seule (`overflow-y: auto`, `overscroll-behavior: contain`) ; un conteneur centré de **480 px** au plus sous 600 px, **720 px** de 600 à 1 023 px, **1 280 px** à partir de 1 024 px (marges 20 px, puis 32 px) ; sur large, Progression et le Profil étroit gardent 640 px au plus. Dans `index.css` : retirer les règles de `.onglets`, `.onglet`, `.bureau`, `.bureau-barre`, `.bureau-marque`, `.bureau-liens`, `.bureau-lien`, `.bureau-droite`, `.bureau-contenu`, `.bureau-conteneur` ; remplacer les sélecteurs `.bureau-plan`, `.bureau-bibliotheque`, `.bureau-reglages`, `.bureau-lecture`, `.bureau-tableau` par les classes d'espace posées par `MiseEnPage` (par exemple `.espace-plan`), sans changer l'aspect à 1280. `.app` (480 px) ne sert plus qu'aux écrans de séance, au compte et au premier lancement.
  8. **Écrans de séance à toutes les largeurs** (OU § 3, § 9) : la colonne de 480 px reste centrée ; le fond de phase du chrono (`.chrono.preparation`, `.chrono.effort`, `.chrono.repos`) couvre toute la fenêtre à partir de 600 px (par exemple une ombre portée de la couleur de phase de `100vmax` de chaque côté, découpée en hauteur par `clip-path`), sans changer la colonne ni les chiffres.
  9. `useEcranLarge.ts` : commentaire « Au-dessus de ce seuil, l'app prend la structure large (plusieurs colonnes) ; en dessous, la structure étroite. La largeur ne décide que de la mise en page (H1). »
- **Tests**
  - `espaceAdresse.test.ts` : `#espace=Plan` → Plan ; « Aujourd’hui » aller-retour par `hashAvecEspace` ; chacune des 5 anciennes rubriques → son espace ; inconnu ou vide → `null` ; `hashAvecEspace('#x=1&rubrique=Plan', 'Profil')` contient `x=1` et `espace=Profil`, pas `rubrique`.
  - `miseEnPage.test.ts` : seuil de 1 024 px inchangé ; `ESPACES` = les 4 noms dans l'ordre ; ni « Bibliothèque » ni « Assistant ».
  - `BarreNavigation.test.tsx` (rendu statique) : 4 boutons dans l'ordre, `aria-current="page"` sur l'espace donné et sur lui seul, le lien d'évitement, aucun `disabled`.
- **Critères** : (1) à 390, 768 et 1280 : les mêmes 4 entrées, dans le même ordre ; barre en bas à 390, en haut à 768 et 1280 ; protocole OU § 2.1 sur chaque espace (pas de débordement, cibles de 48 px) ; (2) rotation ou redimensionnement entre 390, 768 et 1280 : l'espace ouvert reste ; (3) l'adresse suit (`#espace=…`), une ancienne `#rubrique=Bilans` ouvre Progression ; changer d'espace n'ajoute pas d'entrée d'historique ; (4) à 1280, les quatre espaces ont le même aspect qu'avant (comparer avec `main`), sans la rubrique Bibliothèque ni le bouton « Assistant » ; (5) à 768, une séance lancée depuis Aujourd'hui a son fond de phase sur toute la largeur ; la barre disparaît pendant la séance et revient après le débrief ; (6) iPhone installé : barre au-dessus de l'indicateur d'accueil, rien sous l'encoche (RU-13) ; (7) clavier à 1280 : lien d'évitement, focus visible sur les entrées ; (8) hors ligne : le bandeau à toutes les largeurs ; `grep -rn "MiseEnPageBureau\|MiseEnPageTelephone\|BarreBureau\|rubriqueAdresse" src` ne trouve rien ; build, test ; README.

### PIV-05 (texte complet)

**PIV-05 · Plan : la coquille commune (cycle montré, vue par défaut, deux chemins, page Exercices, mots)** — phase 4 bis, vague 4b.2, Sonnet.
- **Objectif** : OU § 7.1, 7.2, 7.3, 7.12, 7.13 et les textes du Plan qui renvoient au téléphone. Visible à 1 024 px et plus dès la fusion ; sous 1 024 px avec PIV-06, qui fait passer le Plan à toutes les largeurs : écrire le code pour les deux structures.
- **Dépend de** : PIV-01 (`EnTetePage`, classe `plein-ecran-etroit`). En parallèle de PIV-04.
- **Lire** : OU § 7 ; `src/ecrans/bureau/Plan.tsx`, `Plan.outils.ts` (+ test), `NouveauCycle.tsx`, `VueCycle.tsx`, `VuePhase.tsx`, `VueSemaine.tsx` (en-têtes et textes), `Bibliotheque.tsx` (en-tête) ; `src/donnees/plan.ts` (`cycleEnCours`, `finCycle`) ; `src/ecrans/bureau/TableauDeBord.tsx` (les « fiches de départ », pour la forme des fiches-boutons).
- **Fichiers** : modifier `src/ecrans/bureau/Plan.tsx`, `src/ecrans/bureau/Plan.outils.ts`, `src/ecrans/bureau/Plan.outils.test.ts`, `src/ecrans/bureau/NouveauCycle.tsx`, `src/ecrans/bureau/VueCycle.tsx`, `src/ecrans/bureau/VuePhase.tsx`, `src/ecrans/bureau/VueSemaine.tsx`, `src/ecrans/bureau/Bibliotheque.tsx` ; créer `src/ecrans/plan/CommentPreparer.tsx`, `src/styles/plan.css`. Pas `index.css`, `App.tsx`, `MiseEnPage.tsx`.
- **Étapes**
  1. `Plan.outils.ts` : `cycleDuPlan(cycles: Cycle[], aujourdhui: DateISO, choisiId?: string): { montre: Cycle | undefined; autre: Cycle | undefined }` (OU § 7.3 : le cycle choisi s'il est encore là, ni supprimé ni abandonné ; sinon `cycleEnCours` ; sinon `cycleAMontrer` ; `autre` = celui des deux, `cycleEnCours` ou `cycleAMontrer`, qui n'est pas montré, s'il existe) ; `vueParDefaut(cycle: Cycle, aujourdhui: DateISO): { vue: 'semaine'; numero: number } | { vue: 'cycle' }` (semaine si `cycle.debut <= aujourdhui <= finCycle(cycle)`, quel que soit son état ; numéro de `semaineDuJour`). `cycleAMontrer` ne change pas.
  2. `Plan.tsx` :
     - `lireDonnees` passe par `cycleDuPlan(cycles, jourLocal(), choisiId)` ; l'état garde `autre` ;
     - état `choisiId` : après `creer` et `proposer`, le nouveau cycle ; « Ouvrir » de la ligne « autre cycle » le change ;
     - au premier chargement, la vue vient de `semaineInitiale` si elle est donnée, sinon de `vueParDefaut` (au lieu de toujours « cycle ») ; après `proposer`, vue Cycle et bandeau du générateur (inchangé) ;
     - en-tête commun, rendu une fois au-dessus des trois vues (OU § 7.3) : la ligne « autre cycle » (`p.mention` « Tu prépares aussi « {nom} » (brouillon) » ou « Cycle en cours : « {nom} » », et `bouton-texte` « Ouvrir ») ; le bouton second « Exercices » (icône `bibliotheque`) ; le choix de vue dit « Cycle · Phase · Semaine » (au lieu de « 12 semaines ») ;
     - état `page: 'plan' | 'preparer' | 'exercices'` : `preparer` (U-04) quand il n'y a pas de cycle, quand `preparerInitial` est vrai (prop nouvelle, facultative ; PIV-06 la passera) ou après « Nouveau cycle » (`onNouveauCycle` de `VueCycle` ouvre U-04 au lieu de O-13) ; `exercices` → `Bibliotheque` avec `onRetour` ;
     - `NouveauCycle` reçoit le chemin choisi dans U-04 ;
     - `changeSurTelephone` devient `changeAilleurs` (état, et prop de `VueSemaine`) ;
     - commentaire de tête (ligne 69) : « Espace Plan (Préparer) : le cycle et ses trois vues, à toutes les largeurs. Les écritures passent par `src/donnees/plan.ts`. »
  3. `src/ecrans/plan/CommentPreparer.tsx` (U-04, OU § 7.1) : props `{ aUnCycle: boolean; onRetour?: () => void; onChoisir: (chemin: 'entraineur' | 'sur_mesure') => void; onExercices: () => void }` ; `EnTetePage` « ← Plan » si `aUnCycle`, sinon `h1` seul ; la phrase ; deux fiches-boutons (« Avec l'entraîneur » en `bouton principal`, « Sur mesure » en bouton second), chacune avec son titre en gras et sa phrase, mot pour mot ; « Parcourir les exercices » (`bouton-discret`). Commentaire : « Troisième fiche, « Importer un plan », en phase 5 (organisation-par-usage.md § 12) : rien avant, même désactivé. » `src/styles/plan.css` (importé ici) : les deux fiches l'une sous l'autre sous 600 px, côte à côte au-dessus.
  4. `NouveauCycle.tsx` : prop `chemin: 'entraineur' | 'sur_mesure'` : action principale « Proposer un plan » ou « Commencer vide », l'autre en second, « Annuler » discret, à la fin du formulaire ; classe `plein-ecran-etroit` sur le `dialog` (règle de PIV-01).
  5. Textes : `VueCycle.tsx` — retirer « Les séances se lancent depuis ton téléphone. » ; la confirmation de « Valider le cycle » dit « Tes séances apparaîtront chaque jour dans Aujourd'hui. Tu pourras encore modifier le cycle. » ; `VuePhase.tsx` — retirer la même phrase ; commentaire de la ligne 42 sans « (R-6) » ; `VueSemaine.tsx` — retirer la phrase de l'en-tête ; « Ce plan a changé sur un autre appareil. » ; commentaire de la ligne 184 sans « (R-6) » ; `Bibliotheque.tsx` — « La banque dans laquelle ton plan pioche. » ; commentaire de la ligne 47 : « Écran O-06 : la banque d'exercices, page de l'espace Plan ; le plan, puis l'entraîneur virtuel, y piochent. » ; prop facultative `onRetour` : avec elle, `EnTetePage` « ← Plan » (titre « Les exercices ») remplace le surtitre et le titre.
- **Tests** (`Plan.outils.test.ts`) : `cycleDuPlan` — un cycle validé en cours et un brouillon plus récent → montré : en cours, autre : brouillon ; choisi : le brouillon → montré : brouillon, autre : en cours ; choisi supprimé → montré : en cours ; un seul cycle → autre indéfini ; aucun → montré indéfini ; un cycle abandonné n'est jamais montré. `vueParDefaut` — un cycle (brouillon ou validé) qui couvre aujourd'hui → semaine, avec le numéro de `semaineDuJour` ; avant le début, après la fin → cycle.
- **Critères** (à 1280 dès la fusion ; à 390 et 768, vérifiés dans PIV-06) : (1) un cycle en cours et le brouillon du cycle suivant : le Plan s'ouvre sur la semaine du jour du cycle en cours, avec « Tu prépares aussi « … » (brouillon) · Ouvrir » ; « Ouvrir » montre le brouillon, et la ligne propose de revenir ; (2) sans cycle : U-04 ; « Avec l'entraîneur » → O-13 avec « Proposer un plan » en résine ; « Sur mesure » → « Commencer vide » en résine ; après création, le nouveau cycle est montré ; (3) « Nouveau cycle » (vue Cycle) → U-04 avec « ← Plan » ; (4) « Exercices » → la page, « ← Plan » revient à la même vue ; les filtres restent dans l'adresse ; (5) aucun texte du Plan ne dit « téléphone » ; le choix de vue dit « Cycle » ; (6) une seule action principale par écran (U-04 : « Avec l'entraîneur ») ; focus sur le titre à l'ouverture de U-04 et de la page Exercices ; build, test ; README.

### PIV-06 (texte complet)

**PIV-06 · La séance du plan : semaine en liste, page de séance, actions à toutes les largeurs** — phase 4 bis, vague 4b.3, Sonnet.
- **Objectif** : OU § 7.6, 7.7, 7.13, 7.14. Le Plan s'affiche à toutes les largeurs et l'écran Programme disparaît. Sous 1 024 px : la vue Semaine en liste de jours et la page de séance U-03 (lancer, déplacer, sauter, annuler le saut, revoir le débrief, renseigner une séance manquée). Sur large : les mêmes actions au pied de chaque fiche. Une seule façon d'écrire le plan.
- **Dépend de** : PIV-01, PIV-04, PIV-05. En parallèle de PIV-07 et PIV-08 : aucun fichier commun.
- **Lire** : OU § 4.5, § 7, RU-01, RU-03 à RU-07, RU-10, RU-14 ; `src/ecrans/Programme.tsx`, `Programme.outils.ts` et son test (à reprendre puis supprimer) ; `src/ecrans/bureau/Plan.tsx` (file d'écriture `sauver`, `changerSeances`, avertissements D-18) ; `VueSemaine.tsx` (`AjouterSeanceType`, `Fenetre`, fiches, `actionsFiche`) ; `src/composants/FicheSeance.tsx` (`AvertissementDuMoteur`) ; `src/donnees/plan.ts` (`joursPossibles`, `deplacerSeance`, `sauterSeance`, `annulerSaut`, `statutSeance`) et son test ; `src/ecrans/ElementsTelephone.tsx` (`BoutonMode`, `ContenuFiche` avec `limite`) ; `src/ecrans/Aujourdhui.outils.ts` (`peutLancerSolo`, `peutLancerGroupe`, `sousTitreSolo`, `sousTitreGroupe`, `libelleDurete`, `formaterDuree`) ; `src/ecrans/bureau/TableauDeBord.outils.ts` (`ETIQUETTES_STATUT`, `PHRASES_STATUT_SEMAINE`, `contenuDeLaSeance`) ; `src/ecrans/bureau/avertissementsPlan.ts` (`entreesDesSeances`, `nombreDuRepere`, `ranger`) ; `src/ecrans/donneesTelephone.ts` (`useCompteLie`) ; `src/miseEnPage/MiseEnPage.tsx`.
- **Fichiers** : créer `src/ecrans/plan/SemaineEtroite.tsx`, `src/ecrans/plan/PageSeance.tsx`, `src/ecrans/plan/ActionsSeance.tsx`, `src/ecrans/plan/ActionsSeance.test.tsx`, `src/ecrans/plan/AjouterSeanceType.tsx`, `src/ecrans/plan/semaine.outils.ts`, `src/ecrans/plan/semaine.outils.test.ts`, `src/styles/plan-semaine.css` ; modifier `src/ecrans/bureau/Plan.tsx`, `src/ecrans/bureau/VueSemaine.tsx`, `src/composants/FicheSeance.tsx`, `src/donnees/plan.ts`, `src/donnees/plan.test.ts`, `src/miseEnPage/MiseEnPage.tsx` ; supprimer `src/ecrans/Programme.tsx`, `src/ecrans/Programme.outils.ts`, `src/ecrans/Programme.outils.test.ts`. Pas `index.css`, `ElementsTelephone.tsx`, `Aujourdhui.tsx`, `Aujourdhui.outils.ts`, `App.tsx`.
- **Étapes**
  1. `plan.ts`, section « Écriture » : fonctions pures `avecDate(s: SeancePlanifiee, jour: DateISO, aujourdhui: DateISO): SeancePlanifiee` (erreur « Ce jour n’est pas possible : même semaine, pas avant aujourd’hui. » hors de `joursPossibles`), `avecSaut(s, maintenant: Horodatage)`, `sansSaut(s)` ; `deplacerSeance`, `sauterSeance` et `annulerSaut` s'en servent (comportement inchangé). Commentaires : ligne 75 « depuis le téléphone » → « depuis la page de séance ou la fiche » ; ligne 112 « Le plan à montrer sur le téléphone » → « Le plan en cours (Aujourd'hui, Progression) » ; lignes 184-185 → « Déplacer, sauter, annuler le saut (C-05, organisation-par-usage.md § 7.14) : le document entier est réécrit ; si un autre appareil modifie la même séance sans réseau, la modification la plus récente gagne. »
  2. `semaine.outils.ts` : `joursDeLaSemaineOuverte` et `mentionSemaine` repris de `Programme.outils.ts`, avec leurs tests ; `actionsDeSeance(statut: StatutSeance, s: SeancePlanifiee, aujourdhui: DateISO): { lancer: boolean; deplacer: boolean; sauter: boolean; annulerSaut: boolean; revoirDebrief: boolean; renseigner: boolean }` (table d'OU § 7.7 ; `deplacer` seulement si `joursPossibles` n'est pas vide ; `annulerSaut` si sautée et `s.date >= aujourdhui`). `avertissementsAutourDe` n'est pas repris : la page lit les avertissements du Plan (`parSeance`, `lieesParSeance`), comme la fiche de l'ordinateur ; son cas de test (le W-01 porté par la séance du mercredi apparaît aussi pour celle du mardi) est réécrit dans `semaine.outils.test.ts` sur `ranger(calculerAvertissements(…))` et `lieesParSeance`.
  3. `ActionsSeance.tsx` : props `{ seance; statut: StatutSeance; habituel: 'solo' | 'groupe'; niveau: NiveauDetail; aujourdhui; compteLie: boolean; principal: boolean; realiseeId?: string; onLancer: (d: DemandeLancement) => void; onRevoirDebrief: (id: string) => void; onRenseigner: () => void; onDeplacer: (jour: DateISO) => void; onSauter: () => void; onAnnulerSaut: () => void; retour?: { type: 'ok' | 'echec'; texte: string } | null }`. Selon `actionsDeSeance` : lancer → `BoutonMode` (le mode habituel « Faire cette séance maintenant », l'autre « La faire seul » ou « La faire en groupe » ; si `principal` est faux, aucun bouton en résine) ; « Déplacer » → `Feuille` « Déplacer « {nom} » au… » avec un bouton de 48 px par jour possible (« jeudi 4 ») ; « Sauter cette séance » → `Confirmation` (textes de C-05, inchangés) ; « Annuler le saut » ; « Revoir le débrief » ; « Je l'ai faite : la renseigner » (discret). Le message `retour` en `role="status"` (OU § 7.7), focalisé ; « Ce changement sera aussi visible sur tes autres appareils. » seulement si `compteLie` ; un échec : `Avertissement` « Le changement n’a pas été enregistré. Réessaie. ».
  4. `Plan.tsx` :
     - props nouvelles : `onLancer`, `onOuvrirDebrief`, `onAller`, `seanceInitialeId`, `preparerInitial` (déjà déclarée par PIV-05) ; le profil (déjà lu) donne le mode habituel (`grimpeSouventEnGroupe`) ; `useEcranLarge()` ;
     - `ouvrirSeance(id)` : sous 1 024 px → page U-03 (`pageSeance = id`) ; sur large → vue Semaine de sa semaine, puis focus sur `[data-seance="{id}"]` ; une `seanceInitialeId` fait de même au chargement ;
     - vue Semaine : `large ? <VueSemaine …/> : <SemaineEtroite …/>` ; page U-03 : `<PageSeance …/>` à la place de la vue, sous 1 024 px seulement ; au passage en large, la page se ferme et la fiche est focalisée ;
     - déplacer, sauter, annuler le saut : `changerSeances({ ecrites: [avecDate(…)], retirees: [] })` (de même `avecSaut`, `sansSaut`), par la file d'écriture (OU § 7.14) ; le message de retour ;
     - « Je l'ai faite : la renseigner » → `onAller({ espace: 'Progression', renseigner: { seancePlanifieeId } })` ; « Revoir le débrief » → `onOuvrirDebrief(realiseeId)` ;
     - à la fermeture de la page, le focus revient sur la ligne de la séance (`data-seance`).
  5. `SemaineEtroite.tsx` (OU § 7.6) : props `{ cycle; phases; seances; realisees; aujourdhui; numero; avertissements: AvertissementsDuPlan; changeAilleurs; onVoirNouvelle; onChoisirSemaine; onChangerSeances; onOuvrirSeance; onOuvrirProfil? }`. Dans l'ordre d'OU § 7.6 : en-tête et action principale « Ajouter une séance » (même fonction que `VueSemaine`) ; bande des 12 semaines (`BandeSemaines`, classe `bande-etroite` de `plan-semaine.css`, qui reprend les deux règles de `.bande-telephone`) et « Semaine précédente », « Semaine suivante » ; arrêts de la semaine en entier (`AvertissementDuMoteur`) ; `Repli` « Avertissements de la semaine » (résumé : `phraseCompte` des entrées de la semaine, OU § 7.6) : la ligne de profil incomplet, une ligne par avertissement avec « Voir la séance » (→ `onOuvrirSeance`), S-03 regroupés (`regrouperS03`) ; 7 lignes de jour (classes `.semaine-jours`, `.jour-ligne`, `.jour-nom`, `.jour-repos`) ; une séance = `button` (`data-seance`) : nom en gras, « {Séance dure} · {1 h 30} · {statut} », repère ambre et nombre si elle a des avertissements (`entreesDesSeances`, `nombreDuRepere`) ; un jour de repos : « Repos », « Ajouter une séance type » (→ `AjouterSeanceType`) et « Séance vide » (mêmes fonctions et mêmes messages `role="status"` que `VueSemaine`) ; la ligne « Ce plan a changé sur un autre appareil. · Voir la nouvelle version ».
  6. `AjouterSeanceType.tsx` : le composant de `VueSemaine.tsx`, sorti dans son fichier et posé sur `Feuille` (au lieu de `Fenetre`) ; `VueSemaine` et `SemaineEtroite` l'emploient tous deux.
  7. `PageSeance.tsx` (OU § 7.7) : `EnTetePage` (« ← Semaine {n} », mention « {Jeudi 3 déc.} · {statut} », titre) ; la marque et la phrase du statut (`PHRASES_STATUT_SEMAINE`) ; les avertissements de la séance (`AvertissementDuMoteur`, mêmes actions que la fiche : « Je garde ce choix », « Revoir », « Décaler au lendemain ») ; la fiche (dureté, durée, `ContenuFiche` avec `limite={4}`) ; `ActionsSeance` avec `principal` ; `Repli` « Version en groupe » (résumé « {n} objectifs »), qui liste les objectifs. Pas encore « Modifier la séance » (PIV-12).
  8. `FicheSeance.tsx` : prop facultative `pied?: ReactNode`, rendue à la fin de l'`article` ; commentaire « Actions de la séance (U-03 sur large, organisation-par-usage.md § 7.7). » Rien d'autre.
  9. `VueSemaine.tsx` : une prop `actionsSeance` (callbacks et données d'`ActionsSeance` : `onLancer`, `onRevoirDebrief`, `onRenseigner`, `onDeplacer`, `onSauter`, `onAnnulerSaut`, `habituel`, `compteLie`) ; chaque `FicheSeance` reçoit `pied={<ActionsSeance principal={false} …/>}` ; `AjouterSeanceType` importé du nouveau fichier ; `Fenetre` reste pour « Ajouter à… ».
  10. `MiseEnPage.tsx` : espace Plan → `Plan` à toutes les largeurs, avec `onLancer`, `onOuvrirDebrief` (le `onOuvrirSeance` d'App), `onAller`, `onOuvrirProfil`, `semaineInitiale`, `seanceInitialeId` et `preparerInitial` tirés de la demande. Retirer `Programme` et le commentaire de transition du Plan.
  11. `src/styles/plan-semaine.css` (importé par `SemaineEtroite.tsx`) : `.bande-etroite` ; ligne de séance (48 px au moins, texte qui se coupe, repère à droite) ; pied d'actions de la fiche sur large (boutons seconds côte à côte, à la ligne si la place manque).
- **Tests**
  - `plan.test.ts` : `avecDate`, `avecSaut`, `sansSaut` (purs ; mêmes cas que C-05 : jour possible ; jour passé ou d'une autre semaine → erreur ; saut posé ; champ retiré) ; les tests existants passent sans retouche.
  - `semaine.outils.test.ts` : les tests repris de `Programme.outils.test.ts` ; `actionsDeSeance` pour chaque ligne de la table d'OU § 7.7 (manquée : ni déplacer ni sauter, renseigner ; faite : revoir ; sautée à venir : annuler ; sautée passée : rien ; aujourd'hui un mercredi : lancer, déplacer, sauter ; dimanche : pas de déplacer) ; le W-01 lié.
  - `ActionsSeance.test.tsx` (rendu statique) : séance à venir avec `principal` → un seul `bouton principal`, « Faire cette séance maintenant » ; sans `principal` → aucun `bouton principal` ; manquée → « Je l'ai faite : la renseigner », ni « Déplacer » ni « Sauter cette séance ».
- **Critères** : (1) à 390 : la semaine du jour s'ouvre ; protocole OU § 2.1 (une action principale, « Ajouter une séance » ; cibles de 48 px ; pas de débordement) ; au plus 5 blocs dans le premier écran ; (2) à 390 : toucher une séance ouvre U-03, focus sur son titre ; « Faire cette séance maintenant » lance la séance au bon niveau ; après le débrief, retour au Plan ; (3) déplacer, sauter, annuler le saut, à 390 et à 1280 : même résultat, même message, visible aussitôt dans la semaine et dans Aujourd'hui (« Cette semaine ») ; une séance manquée ne propose ni « Déplacer » ni « Sauter » ; « Je l'ai faite : la renseigner » ouvre U-02 préremplie ; (4) à 1280 : chaque fiche a ses actions au pied, en boutons seconds ; la seule résine reste « Ajouter une séance » ; « Annuler le saut » existe ; (5) RU-07 : les actions d'une séance à venir à 390 (page) et à 1280 (fiche) sont les mêmes ; (6) à 390 et 768, ce que PIV-05 a posé : U-04, la ligne « autre cycle », la page Exercices, « Nouveau cycle » en plein écran à 390 (protocole OU § 2.1) ; les vues Cycle et Phase étroites arrivent avec PIV-10 et PIV-09 (transition) ; (7) rotation de 390 à 1280 avec U-03 ouverte : sur large, la fiche est focalisée dans la semaine ; (8) hors ligne, tout marche ; `grep -rn "Programme" src` ne trouve plus l'écran ; build, test ; README.

### PIV-07 (texte complet)

**PIV-07 · Accueil carrefour (U-01)** — phase 4 bis, vague 4b.3, Sonnet.
- **Objectif** : OU § 5. Aujourd'hui devient le carrefour à toutes les largeurs : les huit états, la séance du jour à un toucher (aussi sur l'ordinateur), les signaux d'arrêt de la semaine, les blocs « Mon plan » et « Ma progression ». Le tableau de bord de l'ordinateur disparaît.
- **Dépend de** : PIV-01, PIV-02, PIV-03 (`resumeDeLaSemaine`, `phraseResume`), PIV-04. En parallèle de PIV-06 et PIV-08.
- **Lire** : OU § 4.5, § 5, RU-01 à RU-07 ; `src/ecrans/Aujourdhui.tsx` (avec `AujourdhuiEtroit` de PIV-04), `Aujourdhui.outils.ts`, `accueil.outils.ts`, `Progression.outils.ts`, `donneesTelephone.ts`, `ElementsTelephone.tsx` (lecture), `controlesDuJour.ts` ; `src/ecrans/bureau/TableauDeBord.tsx` et `TableauDeBord.outils.ts` ; `src/ecrans/bureau/avertissementsPlan.ts` (`calculerAvertissements`, `ranger`, `compter`, `phraseCompte`, `regrouperS03`, `nonRenseignesDe`, `phraseProfilIncomplet`, `arretsEnPremier`, `scinderMessage`) ; `src/composants/BandeSemaines.tsx`.
- **Fichiers** : modifier `src/ecrans/Aujourdhui.tsx`, `src/ecrans/donneesTelephone.ts`, `src/ecrans/accueil.outils.ts` et `accueil.outils.test.ts` (ajouts seulement, si besoin) ; créer `src/ecrans/BlocMonPlan.tsx`, `src/ecrans/BlocMaProgression.tsx`, `src/ecrans/accueil.test.tsx`, `src/styles/accueil.css` ; supprimer `src/ecrans/bureau/TableauDeBord.tsx`. Pas `ElementsTelephone.tsx` (`SansPlan` n'est plus employé : PIV-14 le supprime), `Aujourdhui.outils.ts`, `MiseEnPage.tsx`, `index.css`.
- **Étapes**
  1. `donneesTelephone.ts` : `DonneesTelephone` gagne `cycles: Cycle[]` (tous les cycles non supprimés, par `lireCycles`) ; rien d'autre.
  2. `Aujourdhui.tsx` : un seul composant à toutes les largeurs (la transition de PIV-04 disparaît) ; l'état vient d'`etatAccueil` (`synchroEnCours` = `useSynchroEnCours()`) ; l'ordre d'OU § 5.1 ; les titres, phrases et actions de la table d'OU § 5.2 (`TEXTES_ACCUEIL`) ; la mention « Suivre ma séance » au-dessus du titre ; la fiche avec `ContenuFiche` et `limite={large ? undefined : 4}` ; « Séance faite » sans étapes ni blocs : minutes et effort (jamais « 0/0 ») ; les arrêts de la semaine : `ranger(calculerAvertissements(…))` sur le plan en cours, entrées de la semaine du jour, `arretsHorsPile` avec la pile du jour, chacun avec « Voir la séance » → `onAller({ espace: 'Plan', seanceId })` ; séance manquée : « Je l'ai faite : la renseigner » (discret) → `onAller({ espace: 'Progression', renseigner: { seancePlanifieeId } })` ; « Voir la semaine » → `onAller({ espace: 'Plan', semaine })` ; « Préparer mon cycle » et « Finir mon cycle » → `onAller({ espace: 'Plan' })` ; « Préparer le cycle suivant » → `onAller({ espace: 'Plan', preparer: true })` ; « Voir ma progression » → `onAller({ espace: 'Progression' })` ; l'annotation du premier lancement (OU § 5.3) ; l'invitation (OU § 5.4) ; la mention de synchronisation avec la classe `seulement-etroit` (à partir de 600 px, elle est dans la barre).
  3. `BlocMonPlan.tsx` (OU § 5.1, bloc 6) : props `{ large: boolean; cycle; phases; seances; realisees; objectifs; avertissements: AvertissementsDuPlan; aujourdhui; onAller }` (la largeur arrive en prop, pour le test) ; `h2` « Mon plan », `resumeMonPlan`, puis, sous 1 024 px, la bande des 7 jours (`joursDeLaSemaine`, classes `.semaine`) ; sur large, la liste « Cette semaine » (jour, nom, statut, `seancesDeLaSemaine`), la bande des 12 semaines (`BandeSemaines`, une case → `onAller({ espace: 'Plan', semaine })`), « Avertissements ouverts » (repris de `TableauDeBord.tsx` : arrêts d'abord et hors limite, 3 lignes, ligne de profil incomplet avec « Compléter mon profil » → `onAller({ espace: 'Profil' })`, S-03 regroupés, « et {k} autre(s), à voir dans le Plan »), « Objectifs de la phase » ; à toutes les largeurs, « {n} avertissements cette semaine » (icône ambre, `phraseCompte` des entrées de la semaine) s'il y en a, et `button.ligne` « Ouvrir la semaine ».
  4. `BlocMaProgression.tsx` : props `{ large; seancesDuPlan; realisees; aujourdhui; onAller; onOuvrirSeance }` ; `h2` « Ma progression », `phraseResume(resumeDeLaSemaine(…))`, `button.ligne` « Voir ma progression » ; sur large, les 3 dernières séances (lignes → `onOuvrirSeance(id)`).
  5. `src/styles/accueil.css` (importé par `Aujourdhui.tsx`) : de 600 à 1 023 px, les blocs 6 et 7 côte à côte ; à 1 024 px et plus, grille de 12 colonnes (blocs 1 à 5 sur 7 colonnes, 6 et 7 sur 5) ; la fiche de la séance ne dépasse pas 640 px de large.
  6. Supprimer `TableauDeBord.tsx` ; `TableauDeBord.outils.ts` reste, commentaire de tête : « Fonctions pures du plan, partagées par le carrefour et la vue Semaine. »
- **Tests**
  - `accueil.test.tsx` (rendu statique) : `BlocMonPlan` avec `large` faux → « Mon plan », la mention, « Ouvrir la semaine », aucun `bouton principal` ; avec `large` vrai → « Avertissements ouverts » et « Objectifs de la phase » ; `BlocMaProgression` → la phrase du résumé et « Voir ma progression ».
  - `accueil.outils.test.ts` : les ajouts éventuels. Les tests existants passent sans retouche.
- **Critères** : (1) à 390, une séance du jour de 9 étapes, sans signal : le bouton du mode habituel est visible sans défiler ; un toucher lance la séance ; protocole OU § 2.1 ; au plus 5 blocs dans le premier écran ; (2) les huit états d'OU § 5.2 vus à 390 et à 1280 (données d'essai : sans cycle, brouillon, à venir, terminé, séance, faite, repos, réception) : mêmes titres et mêmes actions aux deux largeurs ; (3) à 1280 : la grille 7 + 5, les blocs dans l'ordre ; « Je grimpe seul » lance la séance sur l'ordinateur, fond de phase sur toute la fenêtre (PIV-04) ; (4) à 768 : « Mon plan » et « Ma progression » côte à côte ; (5) une douleur au coude et un exercice contre-indiqué jeudi : lundi, le signal d'arrêt est en tête, une seule fois, avec « Voir la séance » ; aucun arrêt replié ; (6) « Je l'ai faite : la renseigner » ouvre U-02 préremplie ; « Voir la semaine » ouvre la semaine du jour ; (7) le nombre d'avertissements de « Mon plan » est celui de la vue Semaine pour la même semaine ; (8) aucun bouton désactivé ; aucun texte ne nomme un appareil ; hors ligne, tout marche ; build, test ; README.

### PIV-08 (texte complet)

**PIV-08 · Retour du système** — phase 4 bis, vague 4b.3, Sonnet.
- **Objectif** : RU-09. Le bouton retour d'Android et « Précédent » du navigateur ferment ce qui est ouvert (page, feuille, panneau) au lieu de quitter l'app ; pendant une séance, ils ouvrent « Quitter la séance ? ». Une séance n'est jamais perdue par un retour.
- **Dépend de** : PIV-01, PIV-03, PIV-04. En parallèle de PIV-06 et PIV-07.
- **Lire** : OU § 4.4, RU-09, RU-14 ; Vercel, *Navigation & State* ; `src/App.tsx` (vues de séance, `quitter`, `fenetreQuitter`) ; `src/composants/Feuille.tsx`, `EnTetePage.tsx`, `PanneauLateral.tsx` ; `src/ecrans/Progression.tsx`, `RenseignerSeance.tsx`.
- **Fichiers** : créer `src/miseEnPage/retour.ts`, `src/miseEnPage/retour.test.ts` ; modifier `src/composants/Feuille.tsx`, `src/composants/EnTetePage.tsx`, `src/composants/PanneauLateral.tsx`, `src/App.tsx`, `src/ecrans/Progression.tsx`, `src/ecrans/RenseignerSeance.tsx`. Aucune prop existante ne change de forme : PIV-06 et PIV-07 emploient ces composants en même temps.
- **Étapes**
  1. `retour.ts`, une pile d'entrées ouvertes, testable sans navigateur : `creerRetour(historique: Pick<History, 'pushState' | 'back'>, ecouterRetour: (rappel: () => void) => () => void)` → `{ ouvrir(fermer: () => void): () => void }`. `ouvrir` ajoute une entrée d'historique (`pushState({ getMeTo9a: n }, '')`) et garde `fermer` ; un retour (`popstate`) appelle le `fermer` du dessus de la pile et l'en retire ; la fonction rendue par `ouvrir` (fermeture par l'écran) retire l'entrée de la pile et appelle `back()` si c'était la dernière, en ignorant le `popstate` qui en résulte. Instance par défaut sur `window.history` et `window`. Hook `useRetourSysteme(fermer: () => void)` : `ouvrir` au montage, la fonction rendue au démontage. Commentaire : « Le retour du système ferme ce qui est ouvert, du plus récent au plus ancien (RU-09). »
  2. `Feuille`, `EnTetePage` (donc chaque page) et `PanneauLateral` : `useRetourSysteme` avec leur fonction de fermeture (`fermer` de la feuille, `onRetour` de la page, `onFermer` du panneau). Une `Feuille` avec `aConfirmer` : le retour ouvre la confirmation et remet une entrée (la feuille reste).
  3. `App.tsx` : pendant une vue de séance (solo, en bref, groupe, mini-bloc), une entrée d'historique ; un retour ouvre `fenetreQuitter` et remet l'entrée (la séance reste affichée, intacte) ; pendant « questions » et « débrief », un retour remet l'entrée sans rien faire d'autre (il faut finir par « Enregistrer » ou « Terminer »). Commentaire : « Le retour du système ne quitte jamais une séance sans confirmation (RU-09). »
  4. `Progression.tsx` et `RenseignerSeance.tsx` : le bouton « ← Progression » devient `EnTetePage` (même texte ; la confirmation « Abandonner cette saisie ? » reste).
- **Tests** (`retour.test.ts`, historique et écoute simulés) : deux entrées ouvertes puis un retour → seule la dernière se ferme ; une fermeture par l'écran → `back()` appelé une fois, et le `popstate` qui suit ne ferme rien ; fermer une entrée qui n'est plus la dernière → pas de `back()` ; trois ouvertures et trois retours → fermées dans l'ordre inverse.
- **Critères** : (1) navigateur à 1280 : feuille « Déplacer » ouverte, « Précédent » → la feuille se ferme, la page reste ; à 390, U-02 ouverte (ou U-03 après PIV-06) → « Précédent » revient à la liste, focus sur la ligne ; (2) pendant une séance, « Précédent » → « Quitter la séance ? » ; « Rester » → la séance continue, chrono intact ; (3) émulation Android dans les outils du navigateur : mêmes résultats ; (4) changer d'espace par la barre n'ajoute pas d'entrée ; « Précédent » sans rien d'ouvert quitte l'app comme avant ; (5) ouvrir et fermer dix fois une feuille, puis « Précédent » : on sort de l'app, sans feuille fantôme ni boucle ; build, test ; README.

### PIV-09 (texte complet)

**PIV-09 · Vue Phase étroite** — phase 4 bis, vague 4b.4, Sonnet.
- **Objectif** : OU § 7.5. Sous 1 024 px, les 4 semaines d'une phase en sections, avec les mêmes actions que sur large ; sur large, les mêmes mots (« Retirer » au lieu de « Vider ») et « Ouvrir la séance ».
- **Dépend de** : PIV-06. En parallèle de PIV-10 et PIV-11.
- **Lire** : OU § 7.5, § 7.11, RU-03, RU-06, RU-07, RU-10 ; `src/ecrans/bureau/VuePhase.tsx` et `VuePhase.outils.ts` (+ test) ; `src/ecrans/bureau/Plan.tsx` (`ouvrirSeance`, `ouvrirSemaine`) ; `Repli`, `Feuille`.
- **Fichiers** : créer `src/ecrans/plan/PhaseEtroite.tsx`, `src/ecrans/plan/PhaseEtroite.test.tsx`, `src/styles/plan-phase.css` ; modifier `src/ecrans/bureau/VuePhase.tsx`, `src/ecrans/bureau/VuePhase.outils.ts`, `src/ecrans/bureau/VuePhase.outils.test.ts`, `src/ecrans/bureau/Plan.tsx` (le choix de la version et ses props seulement).
- **Étapes**
  1. `VuePhase.outils.ts` : `resumeSemainePhase(seances, phase, semaine)` → « S5 · 3 séances · 2 dures · allégée » (« S2 · aucune séance » ; singuliers), pure.
  2. `PhaseEtroite.tsx` (OU § 7.5) : mêmes props que `VuePhase`, plus `onOuvrirSeance(id)` et `onOuvrirSemaine(numero)` ; choix de la phase ; en-tête ; action principale « Ajouter une séance » (`premiereCaseLibre`) ; « Recopier la semaine 1 sur les semaines 2 et 3 » (second, même note et même confirmation que sur large) ; 4 `Repli` (résumé `resumeSemainePhase`, la semaine en cours ou la 1 ouverte au départ) ; dans chaque semaine : la barre de charge ; une ligne par séance avec un bouton « … » (`aria-label` « Actions pour « {nom} » », icône `menu`) qui ouvre une `Feuille` : « Ouvrir la séance », « Déplacer », « Copier », « Retirer la séance » ; « Repos : {jours} » ; « Coller ici » quand une séance est copiée (`Feuille` des jours libres de la semaine) ; « Ouvrir la semaine {n} ». Les actions appellent les fonctions pures existantes (`copierSurCase`, `deplacerSurCase`, `recopierSemaine1`…) et `onChangerSeances` ; « Retirer la séance » passe par la même `Confirmation` que la vue Semaine.
  3. `VuePhase.tsx` (large) : le menu de case dit « Retirer » au lieu de « Vider » (même action) ; le nom d'une séance ouvre la séance (`onOuvrirSeance`) ; `DeplacerSeance` exporté pour `PhaseEtroite` (dans une `Feuille` sous 1 024 px) ; commentaire de tête sans « (R-6) ». Dans `plan-phase.css` : `touch-action: none` de `.glissable` seulement pour un pointeur fin (`@media (pointer: fine)`), pour que la page défile au doigt en partant d'une étiquette (OU § 7.11).
  4. `Plan.tsx` : vue Phase → `large ? <VuePhase …/> : <PhaseEtroite …/>`, avec `onOuvrirSeance = ouvrirSeance` et `onOuvrirSemaine = ouvrirSemaine`.
- **Tests** : `VuePhase.outils.test.ts` : `resumeSemainePhase` (singulier, pluriel, allégée, vide). `PhaseEtroite.test.tsx` (rendu statique) : 4 boutons `aria-expanded`, un seul à « true » ; un seul `bouton principal`. Seule retouche admise d'un test existant : un test qui cherche « Vider ».
- **Critères** : à 390 et 768, protocole OU § 2.1 ; au plus 7 replis ; ni tableau ni défilement horizontal ; chaque action du large existe sous 1 024 px (lister) ; copier puis coller, déplacer, retirer, recopier : même résultat aux deux largeurs, avertissements recalculés ; à 1180 × 820 au doigt (iPad en paysage), la page défile en partant d'une étiquette ; build, test ; README.

### PIV-10 (texte complet)

**PIV-10 · Vue Cycle étroite** — phase 4 bis, vague 4b.4, Sonnet.
- **Objectif** : OU § 7.4 ; les champs de la vue Cycle en 16 px (RU-11).
- **Dépend de** : PIV-06. En parallèle de PIV-09 et PIV-11.
- **Lire** : OU § 7.4, RU-03, RU-04, RU-11 ; `src/ecrans/bureau/VueCycle.tsx` ; `Repli` ; `src/index.css`, section « Plan sur ordinateur » (lecture seule).
- **Fichiers** : modifier `src/ecrans/bureau/VueCycle.tsx`, `src/ecrans/bureau/Plan.outils.ts`, `src/ecrans/bureau/Plan.outils.test.ts` ; créer `src/styles/plan-cycle.css`. Rien d'autre.
- **Étapes**
  1. `Plan.outils.ts` : `resumeReglagesCycle(cycle)` → « 4 séances par semaine · niveau grandes lignes » et `resumePhase(phase, seances, aujourdhui)` → « Phase 1 · doigts · 12 séances · faite » (« en cours », « à venir »), pures.
  2. `VueCycle.tsx`, sous 1 024 px, dans l'ordre d'OU § 7.4 : nom en lecture et « BROUILLON » (jamais dans un repli) ; dates ; « Niveau : … » ; « Valider le cycle » (second, si brouillon) ; action principale « Ouvrir la semaine en cours » (ou « … la semaine 1 ») ; résumé des avertissements (arrêts en entier, ligne de profil incomplet) ; bande des 12 semaines ; `Repli` « Réglages du cycle » (résumé `resumeReglagesCycle` ; dedans : nom modifiable, séances par semaine, niveau, objectif du cycle, « Nouveau cycle ») ; la phase en cours dans un `Repli` ouvert au départ, les deux autres fermés (résumé `resumePhase`). Sur large : inchangée.
  3. `src/styles/plan-cycle.css` (importé par `VueCycle.tsx`) : `.semaine-type select` en 16 px (RU-11) ; sous 600 px, `.plan-nom` en 32 px et `.plan-actions .bouton` sans largeur minimale de 280 px.
- **Tests** : `Plan.outils.test.ts` : `resumeReglagesCycle` (niveau absent = détaillé) ; `resumePhase` (faite, en cours, à venir, sans accent).
- **Critères** : à 390 : au plus 5 blocs dans le premier écran ; « BROUILLON » visible ; protocole OU § 2.1 (`champsSous16px` : 0 à toutes les largeurs) ; modifier le nombre de séances par semaine dans le repli : enregistré aussitôt, avertissements recalculés ; à 1280, inchangée ; build, test ; README.

### PIV-11 (texte complet)

**PIV-11 · Exercices, fiche et exercice perso en étroit** — phase 4 bis, vague 4b.4, Sonnet.
- **Objectif** : OU § 7.10.
- **Dépend de** : PIV-05, PIV-06. En parallèle de PIV-09 et PIV-10.
- **Lire** : OU § 7.10, RU-01, RU-03, RU-04, RU-10, RU-11 ; `src/ecrans/bureau/Bibliotheque.tsx`, `FicheDetail.tsx`, `ExercicePerso.tsx` ; `src/composants/PanneauLateral.tsx` (lecture) ; `src/donnees/bibliotheque/filtres.ts` (`filtresActifs`).
- **Fichiers** : modifier `src/ecrans/bureau/Bibliotheque.tsx`, `src/ecrans/bureau/FicheDetail.tsx`, `src/ecrans/bureau/ExercicePerso.tsx` ; créer `src/styles/exercices.css`. Pas `RailBibliotheque.tsx` (PIV-12), pas `PanneauLateral.tsx`.
- **Étapes**
  1. `Bibliotheque.tsx`, sous 1 024 px : « ← Plan » (PIV-05) ; recherche visible ; « Filtres ({n}) » (second, `n` = nombre de filtres actifs) qui ouvre une `Feuille` avec tous les groupes de filtres et, dans son pied, « Voir les {n} exercices » (ferme la feuille) ; filtres actifs en boutons à retirer ; compteur ; action principale « Créer un exercice » sous le titre ; liste en une colonne (deux de 600 à 1 023 px) ; tri (liste de choix en 16 px). Sur large : inchangée.
  2. `FicheDetail.tsx` : sous 1 024 px, le panneau prend tout l'écran (règle dans `exercices.css` : `.panneau` pleine largeur sous 1 024 px, ce qui vaut aussi pour la fiche ouverte depuis le Plan) ; « Ajouter au plan », quand il existe, dans le pied (toujours visible). Commentaires des lignes 45 et 62 : « rien n'est enregistré : ce n'est pas une séance » ; retirer « Rien ne se lance d'ici (R-6) ».
  3. `ExercicePerso.tsx`, sous 1 024 px : formulaire en une colonne, dans l'ordre actuel ; les questions de sécurité jamais repliées ; `Repli` « Référence de livre (facultatif) » et « Voir l'aperçu de la fiche » (à la fin) ; action principale « Créer l'exercice » à la fin ; quitter avec des changements : confirmation (existante).
  4. `src/styles/exercices.css` (importé par `Bibliotheque.tsx`) : la grille et les filtres sous 1 024 px, le panneau plein écran.
- **Tests** : si une fonction pure est ajoutée (le libellé « Filtres ({n}) », par exemple), son test. Les tests existants passent sans retouche.
- **Critères** : à 390 et 768 : protocole OU § 2.1 ; les filtres en feuille ; « Voir les {n} exercices » ferme la feuille sur la liste filtrée, l'adresse garde les filtres ; la fiche en plein écran, « Ajouter au plan » visible sans défiler quand il existe ; exercice perso : les questions de sécurité visibles, aucun champ sous 16 px ; à 1280, inchangé ; build, test ; README.

### PIV-12 (texte complet)

**PIV-12 · Éditeur de séance en page et « Ajouter un exercice » (U-05)** — phase 4 bis, vague 4b.5, Sonnet.
- **Objectif** : OU § 7.8 et § 7.9 ; « Modifier la séance » sur la page U-03 (table d'OU § 7.7). Après cette tâche, tout le plan se construit au téléphone.
- **Dépend de** : PIV-06, PIV-09 (dernière à toucher `Plan.tsx`). En parallèle de PIV-13.
- **Lire** : OU § 7.7 à 7.9, RU-03, RU-06, RU-07, RU-10 ; `src/composants/FicheSeance.tsx` (+ test), `RailBibliotheque.tsx` ; `src/ecrans/bureau/VueSemaine.tsx` et `VueSemaine.outils.ts` (`ajouterEtape`, `etapeDepuisFiche`, `remplacerEtape`, `duretePropose`) ; `src/ecrans/plan/PageSeance.tsx` ; `src/ecrans/bureau/Plan.tsx` ; `src/ecrans/bureau/FicheDetail.tsx`.
- **Fichiers** : créer `src/ecrans/plan/EditeurSeance.tsx`, `src/ecrans/plan/AjouterExercice.tsx`, `src/styles/plan-editeur.css` ; modifier `src/composants/FicheSeance.tsx`, `src/composants/FicheSeance.test.tsx`, `src/composants/RailBibliotheque.tsx`, `src/ecrans/plan/PageSeance.tsx`, `src/ecrans/bureau/Plan.tsx`.
- **Étapes**
  1. `PageSeance.tsx` : « Modifier la séance » (second) pour chaque statut, avec la phrase de la séance faite (« La modifier ne change pas la séance enregistrée. »), → `onModifier()`.
  2. `Plan.tsx` : page `editeur` (identifiant de séance) ; `EditeurSeance` ; à sa fermeture, retour à U-03, focus sur « Modifier la séance ».
  3. `EditeurSeance.tsx` (OU § 7.8) : `EnTetePage` « ← {Jeudi 3 déc.} » ; `FicheSeance` avec `etroit` ; action principale « Ajouter un exercice » → `AjouterExercice` ; « Remplacer » d'une étape → `AjouterExercice` en remplacement. Écritures par `onChangerSeances` (file d'écriture du Plan), comme sur large.
  4. `FicheSeance.tsx`, prop `etroit?: boolean` : pas de poignée ni de glisser ; « Niveau de détail : {niveau} » et « Réglages de la séance » dans des `Repli` ; le menu d'une étape : bouton « … » (`aria-label` « Actions pour « {étape} » ») qui ouvre une `Feuille` : « Voir la fiche », « Remplacer », « Monter », « Descendre », « Retirer ». Sans `etroit` : inchangée. Texte de la ligne 449 : « Pendant la séance, elle s'affiche en {niveau} tant qu'elle n'a pas d'étapes. »
  5. `RailBibliotheque.tsx`, prop `dansFeuille?: boolean` : pas de poignée ; même contenu (recherche, filtres rapides, « Seulement ceux qui me conviennent », compteur, fiches, « Voir la fiche », « Ajouter »).
  6. `AjouterExercice.tsx` (U-05, OU § 7.9) : `Feuille` titrée « Ajouter un exercice » (ou « Remplacer « {étape} » par… ») avec `RailBibliotheque dansFeuille` ; « Ajouter » pose l'exercice à la fin de la version solo de cette séance (`etapeDepuisFiche`, `ajouterEtape`) ; si la séance a un mini-bloc de groupe, la question « Dans la version seul » / « Dans le mini-bloc » d'abord ; « Voir la fiche » ferme la feuille et ouvre `FicheDetail`, dont « Ajouter au plan » fait la même chose ; une fiche dont les prérequis manquent reste ajoutable.
  7. `src/styles/plan-editeur.css` (importé par `EditeurSeance.tsx`).
- **Tests** : `FicheSeance.test.tsx` : avec `etroit` → aucune `.poignee`, deux `aria-expanded` (niveau, réglages), des boutons « Actions pour « … » » ; sans `etroit` → la poignée présente, comme avant. Les tests existants passent sans retouche.
- **Critères** : à 390, sur une séance du plan : changer le nom, la dureté, le niveau ; ajouter, remplacer, monter, descendre, retirer une étape ; la version groupe : tout est enregistré aussitôt et visible dans la semaine et dans Aujourd'hui ; avertissements recalculés et affichés ; protocole OU § 2.1 ; une seule action principale (« Ajouter un exercice ») ; RU-07 : les actions de l'éditeur à 390 et de la fiche à 1280 sont les mêmes (hors glisser) ; une fiche aux prérequis manquants s'ajoute ; à 1280, la fiche est inchangée ; build, test ; README.

### PIV-13 (texte complet)

**PIV-13 · Profil unifié** — phase 4 bis, vague 4b.5, Sonnet.
- **Objectif** : OU § 10. Un seul écran Profil à toutes les largeurs, avec tous les champs ; sous 1 024 px, des replis ; sur large, le sommaire.
- **Dépend de** : PIV-01, PIV-04. En parallèle de PIV-12.
- **Lire** : OU § 10, RU-01, RU-03, RU-04 ; `src/ecrans/Profil.tsx`, `ProfilFormulaire.tsx`, `src/ecrans/bureau/Reglages.tsx` et `Reglages.outils.ts` ; `src/ecrans/Compte.tsx` (ligne 136) ; `src/ecrans/Bienvenue.tsx` (premier lancement, lecture seule) ; `src/miseEnPage/MiseEnPage.tsx`.
- **Fichiers** : modifier `src/ecrans/Profil.tsx`, `src/ecrans/ProfilFormulaire.tsx`, `src/ecrans/bureau/Reglages.outils.ts` (commentaires), `src/ecrans/Compte.tsx` (un texte), `src/miseEnPage/MiseEnPage.tsx` ; créer `src/ecrans/ProfilSections.tsx` (sections « Règles » et « Entraîneur virtuel », reprises de `Reglages.tsx`), `src/ecrans/Profil.outils.ts`, `src/ecrans/Profil.outils.test.ts`, `src/styles/profil.css` ; supprimer `src/ecrans/bureau/Reglages.tsx`.
- **Étapes**
  1. `Profil.outils.ts` : `resumeProfil(profil)` → « Arthur · bloc 7A · 4 séances par semaine » (les parties absentes sont omises) ; `champsACompleter(profil)` → le nombre de champs du formulaire non renseignés (pour le résumé « Mon profil : 3 champs à compléter »).
  2. `ProfilFormulaire.tsx` : la prop `bureau` disparaît ; jours disponibles, lieux, repère de traction et date des prérequis s'affichent toujours, sauf au premier lancement (`premierLancement`) ; commentaire de la ligne 13 : « Au premier lancement, seulement l'essentiel (H2) ; ensuite, tous les champs, à toutes les largeurs. »
  3. `Profil.tsx` : ordre d'OU § 10 ; sous 1 024 px : `h1` « Profil », la ligne de résumé, `Repli` « Mon profil » (le formulaire ; résumé « {n} champs à compléter » ou « complet »), la section « Douleurs déclarées » ouverte (jamais repliée), puis `Repli` « Règles », « Entraîneur virtuel », « Compte » (résumé : e-mail ou « Pas de compte »), « À savoir et données » (même ordre que sur large, RU-07) ; sur large : le sommaire à gauche (repris de `Reglages.tsx`) et toutes les sections ouvertes, Douleurs déclarées après Mon profil. Une seule action principale, « Enregistrer le profil », à la fin du formulaire. Textes d'OU § 10 (clé « sur cet appareil », aide de l'entraîneur virtuel, phrase sans compte). Commentaire de la ligne 26 retiré avec la prop `bureau`.
  4. `ProfilSections.tsx` : `SectionRegles` et `SectionEntraineur` (ex-`SectionAssistant`, titre « Entraîneur virtuel ») reprises de `Reglages.tsx`, mêmes comportements, nouveaux textes.
  5. `Compte.tsx`, ligne 136 : « Avec un compte, tes séances et ton plan se retrouvent sur tous tes appareils. Sans compte, tout reste sur cet appareil. »
  6. `Reglages.outils.ts` : commentaire de tête « Petites fonctions des réglages (règles de sécurité, clé de l'entraîneur virtuel), à part pour les tester sans écran. » ; commentaires « cet ordinateur » → « cet appareil ».
  7. `MiseEnPage.tsx` : espace Profil → `Profil` à toutes les largeurs ; retirer le commentaire de transition.
  8. `src/styles/profil.css` (importé par `Profil.tsx`) : le sommaire sur large, les sections sous 1 024 px.
- **Tests** : `Profil.outils.test.ts` : `resumeProfil` (complet, sans prénom, sans niveau) ; `champsACompleter`. Les tests existants passent sans retouche (seule retouche admise : un test qui passait `bureau`).
- **Critères** : à 390 : résumé et Douleurs déclarées visibles sans défiler ; les autres sections en replis avec leur résumé ; protocole OU § 2.1 ; à 1280 : sommaire et sections, même ordre ; tous les champs aux deux largeurs (lister) ; premier lancement inchangé (T-05 sans les champs en plus) ; la clé « Clé enregistrée sur cet appareil. » ; aucun texte ne nomme un appareil pour dire où faire quelque chose ; build, test ; README.

### PIV-14 (texte complet)

**PIV-14 · Textes, commentaires et noms : plus de « bureau » ni de « téléphone »** — phase 4 bis, vague 4b.6, Sonnet, seule dans sa vague.
- **Objectif** : OU § 14 (caduc). Aucun texte affiché ne dit où faire quelque chose selon l'appareil ; aucun commentaire ne cite R-6 ; aucun nom de fichier, de dossier ou de fonction ne parle de « bureau » ou de « téléphone ». **Aucun comportement ne change.**
- **Dépend de** : PIV-01 à PIV-13, toutes fusionnées.
- **Lire** : OU § 14, § 15 ; la liste des textes et des commentaires est ci-dessous (relevée le 30/11 et le 01/12).
- **Fichiers et étapes**
  1. **Déplacements** (`git mv`, puis les imports) :
     - vers `src/ecrans/plan/` : `Plan.tsx`, `Plan.outils.ts` (+ test), `VueCycle.tsx`, `VuePhase.tsx`, `VuePhase.outils.ts` (+ test), `VueSemaine.tsx`, `VueSemaine.outils.ts` (+ test), `NouveauCycle.tsx`, `NouveauCycle.outils.ts` (+ test), `avertissementsPlan.ts` (+ test) ; `TableauDeBord.outils.ts` (+ test) devient `src/ecrans/plan/seances.outils.ts` (+ test) ;
     - vers `src/ecrans/exercices/` : `Bibliotheque.tsx`, `FicheDetail.tsx`, `ExercicePerso.tsx` ;
     - vers `src/ecrans/` : `Reglages.outils.ts` (+ test) ;
     - `src/ecrans/bureau/` doit être vide et disparaître.
  2. **Renommages** : `src/ecrans/donneesTelephone.ts` → `src/ecrans/donneesDuJour.ts` (`DonneesTelephone` → `DonneesDuJour`, `useDonneesTelephone` → `useDonneesDuJour`, commentaire de tête « Lecture du plan en cours et de ce qui sert à le vérifier, pour Aujourd'hui et Progression. ») ; `src/ecrans/ElementsTelephone.tsx` → `src/ecrans/ElementsSeance.tsx`, et `SansPlan` (plus employé depuis PIV-06 et PIV-07) supprimé ; `LARGEUR_BUREAU_PX` → `LARGEUR_LARGE_PX` (`useEcranLarge.ts`, `miseEnPage.test.ts`).
  3. **Textes affichés** : `Bienvenue.tsx` (T-01, OU § 6) : « Prépare ton plan, suis tes séances et ta progression, sur ton téléphone comme sur ton ordinateur, même sans réseau. Tes séances restent à toi. » ; `src/regles/verifPlan.ts`, message de P-15 : « … mais pas l'ordre des exercices ni les repos. L'app te rappellera ces règles pendant la séance. » (`moteur-verification.md` P-15, amendé le 30/11 ; le test vérifie seulement le début du message) ; tout autre texte affiché trouvé par l'étape 6.
  4. **Commentaires** : `src/donnees/modele.ts` (ligne 65 : « un brouillon n'apparaît jamais dans Aujourd'hui » ; ligne 135 : « l'utilisateur a choisi de la sauter ») ; `src/ecrans/lancement.ts` ligne 1 (« Ce qu'on lance : … ») ; `src/regles/verifJour.ts` ligne 2 (« au moment de l'ouvrir dans Aujourd'hui ») ; `src/regles/resumes.ts` ligne 90 (« Les parties que la séance montre ») ; `src/donnees/base.ts` ligne 12 (« stockée sur l'appareil ») ; `src/compte/useEnLigne.ts` et `src/ecrans/Compte.tsx` ligne 22 (« Vrai tant que l'appareil a du réseau ») ; tout autre commentaire trouvé par l'étape 6.
  5. **CSS** : retirer de `src/index.css` les règles qui ne servent plus (après `grep` dans `src`) : `.tableau-bord`, `.tableau-gauche`, `.tableau-droite`, `.tableau-depart`, `.tableau-action`, `.bande-telephone` et ce qu'a laissé PIV-04.
  6. **Contrôle** : `grep -rniE "ordinateur|téléphone|telephone|bureau" src` ne trouve plus que des faits techniques, à recopier dans le rapport : mise en veille (`src/chrono/`, `src/moteur/horloge.ts`), mémoire de l'app installée (`src/miseAJour.ts`), possibilités de l'appareil (`src/chrono/signaux.ts`), couleur de la barre du système (`src/ecrans/Chrono.tsx`), et le texte de Bienvenue ; `grep -rn "R-6" src` ne trouve rien.
- **Tests** : aucun test nouveau ; seules retouches admises : les chemins d'import et le nom `LARGEUR_LARGE_PX`.
- **Critères** : l'app identique à 390, 768 et 1280 (parcours rapide des quatre espaces, une séance lancée, une séance renseignée) ; les deux `grep` du point 6 ; build, test ; ligne « PIV-14 » au README, et les chemins de sa section « Où trouver quoi » s'ils citent un fichier déplacé.

---

# Tâches ajoutées le 02/12, audit de fin de phase 4 bis (texte complet)

Corrections de l'audit de fin de phase 4 bis (`docs/audits/audit-phase-4-bis.md`, preuves dans `docs/audits/preuves-phase-4-bis/`). Décisions dans les amendements « (consolidation 02/12, audit phase 4 bis) » de `docs/specs/design/organisation-par-usage.md` (cité « OU » ; lire d'abord son encadré du 02/12), de `docs/specs/entrainement/moteur-verification.md` (B.8), de `docs/specs/design/parcours-et-ecrans.md` (O-03) et de `docs/specs/design/DESIGN.md` (bouton Arrêt). Toutes pour **Sonnet**. Règles à joindre : `CLAUDE.md`, R-1 à R-10, la section 0 de `docs/specs/design/taches-design.md` (variables de `src/index.css` seulement, boutons de 48 px au moins, focus visible, une seule action en résine par écran), OU § 2, § 11 et § 15, et la vague 4b.7 ci-dessus (décisions, fichiers, contre-épreuve). Pour toutes : avertir sans bloquer ; signaux d'arrêt jamais repliés ni cachés (RU-04 amendée) ; aucun diagnostic ; **aucun champ nouveau**, rien de calculable stocké (R-8) ; tout marche hors ligne ; apostrophes typographiques (’) dans les textes affichés, comme le reste de l'app ; les tests existants passent sans retouche, sauf celles que le texte admet (à dire dans le rapport) ; `npm run build` et `npm run test` passent ; une ligne au tableau « État » du README, en dernier (R-7) ; jamais de rappel ni de tâche programmée (outil de programmation interdit). Le rapport de livraison joint, pour chaque écran touché, le relevé du protocole OU § 2.1 à 390, 768 et 1280 px, la liste des actions comparées entre 390 et 1280 (RU-07), et la sortie de la contre-épreuve (avant, après).

### AUD4B-01 (texte complet)

**AUD4B-01 · Vue Cycle : signaux d'arrêt regroupés, texte de « Valider le cycle », retour dans ses fenêtres (I-1, M-9, M-1, I-4)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **I-1**. Sous 1 024 px, avec une douleur déclarée, la vue Cycle alignait les 104 signaux d'arrêt du plan en entier (de 15 000 à 20 000 px avant la bande des 12 semaines) ; sur large, aucun. Désormais, aux deux largeurs, ils y sont **regroupés** (OU RU-04 et § 7.4 amendés) : la ligne chiffrée en brique, une phrase et « Ouvrir la semaine {n} », le compte dans le résumé d'une phase repliée, le repère brique de chaque semaine (déjà là). Chacun reste en entier dans sa semaine, sur sa séance, au carrefour et dans « Avant de commencer » (AUD4B-04). (2) **M-9** : le texte exact de « Valider le cycle ? ». (3) **I-4**, pour les deux fenêtres propres à la vue Cycle : le retour du système ferme « Passer le cycle en … ? » et les objectifs d'une phase (O-09) au lieu de quitter l'app (la fenêtre « Valider le cycle ? » est une `Confirmation` : AUD4B-06). (4) **M-1** : avec RU-03 amendée, le premier écran à 390 compte 5 blocs.
- **Dépend de** : — . En parallèle de n'importe quelle autre tâche de la vague (aucun fichier commun).
- **Lire** : l'audit (I-1, I-4, M-1, M-9) ; `docs/audits/preuves-phase-4-bis/securite.mjs.txt` et `resultat-securite.txt` (ligne « Plan · Cycle ») ; `releves.mjs.txt` et `resultat-releves.txt` (vue Cycle à 390) ; `retour-systeme.mjs.txt` et `resultat-retour-systeme.txt` (« Feuille « Objectifs » (O-09) ») ; OU RU-03, RU-04, RU-05, § 4.4, § 7.4 et § 7.12 (amendements du 02/12) ; `src/ecrans/plan/VueCycle.tsx` (`ResumeAvertissements`, `ColonnePhase`, `ChangerNiveau`, `ChoisirObjectifs`, la `Confirmation` de validation) ; `src/ecrans/plan/Plan.outils.ts` (`resumePhase`, `semaineDuJour`) et son test ; `src/ecrans/plan/avertissementsPlan.ts` (`ranger`, `compter`, `phraseCompte`, `nombreDuRepere`, `formeDuRepere`) ; `src/composants/Repli.tsx` (props `titre` et `resume`) ; `src/composants/Avertissement.tsx` (classe `signal-arret` d'un arrêt) ; `src/miseEnPage/retour.ts` (`useRetourSysteme`, lecture seule) ; `src/ecrans/plan/PhaseEtroite.tsx` et `PhaseEtroite.test.tsx` (lecture : comment une semaine repliée dit son compte, et comment rendre une vue du Plan en statique).
- **Fichiers** : modifier `src/ecrans/plan/VueCycle.tsx`, `src/ecrans/plan/Plan.outils.ts`, `src/ecrans/plan/Plan.outils.test.ts` ; créer `src/ecrans/plan/VueCycle.test.tsx` ; `src/styles/plan-cycle.css` seulement si un style manque. Rien d'autre : pas `Confirmation.tsx` (AUD4B-06), pas `Plan.tsx` (AUD4B-04), pas `avertissementsPlan.ts`.
- **Étapes**
  1. `Plan.outils.ts` : `export function semaineDesArrets(parSemaine: ReadonlyMap<number, readonly { forme: string }[]>, depuis: number): number | null` (pure) : la plus petite semaine `>= depuis` dont une entrée a la forme `'arret'` ; sinon la plus petite de toutes celles qui en ont une ; `null` s'il n'y en a aucune. Commentaire : « La semaine à ouvrir pour lire en entier les signaux d'arrêt du plan : la prochaine qui en porte, sinon la première (vue Cycle, audit de fin de phase 4 bis, I-1). »
  2. `VueCycle.tsx`, `ResumeAvertissements` :
     - retirer `arretsEnEntier` et la prop `etroit` : le résumé a le même contenu à toutes les largeurs (RU-07) ; il reçoit en plus `parSemaine` (`avertissements.parSemaine`) et `depuis` (la variable `numeroAOuvrir`, déjà calculée : semaine en cours ; avant le début, 1 ; après la fin, la dernière) ;
     - la ligne chiffrée garde son texte (`phraseCompte(compter(entrees))`) ; son icône : `arret` (brique) dès qu'une entrée est un arrêt (`formeDuRepere(entrees) === 'arret'`), sinon `avertissement` comme aujourd'hui ;
     - s'il y a un arrêt et que `semaineDesArrets(parSemaine, depuis)` n'est pas nul, juste sous la ligne chiffrée : `<p className="texte-2">Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur séance. <button type="button" className="bouton-texte bouton-en-ligne" onClick={() => onOuvrirSemaine(n)}>Ouvrir la semaine {n}</button></p>` ;
     - la ligne « Ton profil ne dit pas encore… » et les avertissements de portée plan (`duPlan`) : inchangés ;
     - commentaire de la fonction : « (consolidation 02/12, audit phase 4 bis, I-1) Vue d'ensemble : les signaux d'arrêt sont regroupés, pas répétés (RU-04 amendée) ; chacun se lit en entier dans sa semaine, sur sa séance, au carrefour et dans « Avant de commencer ». »
  3. Phases sous 1 024 px : chaque `Repli` de phase reçoit `resume` = `phraseCompte(compter(entreesPhase))` quand `nombreDuRepere(entreesPhase) > 0`, rien sinon (`entreesPhase` = `avertissements.parPhase.get(phase.ordre) ?? []`) ; le titre reste `resumePhase(…)` ; la phase ouverte au départ ne change pas. Sur large, rien ne change dans les colonnes (leurs semaines portent déjà le repère). Le filtre de `duNiveauPhase` ne change pas.
  4. **M-9** : la `Confirmation` de validation dit, mot pour mot, « Tes séances apparaîtront chaque jour dans Aujourd’hui. Tu pourras encore modifier le cycle. »
  5. **I-4** : `ChoisirObjectifs` : `useRetourSysteme(() => { onAnnuler() })` (comme « Annuler » et Échap) ; `ChangerNiveau` : `useRetourSysteme(() => { onRester() })`. Commentaire : « Le retour du système ferme la fenêtre, comme Échap (RU-09, audit de fin de phase 4 bis, I-4). »
  6. Rien d'autre ne change : bande des 12 semaines, réglages, colonnes, repères et comptes.
- **Tests**
  - `Plan.outils.test.ts` : `semaineDesArrets` — table vide → `null` ; seulement des `avertissement` et des `information` → `null` ; arrêts en semaines 1 à 12, `depuis` 3 → 3 ; arrêts en semaines 1 et 2, `depuis` 5 → 1 ; un arrêt en semaine 7, `depuis` 1 → 7.
  - `VueCycle.test.tsx` (nouveau ; rendu statique `renderToStaticMarkup` ; en environnement `node`, `useEcranLarge` vaut faux : structure étroite ; cycle et phases de `nouveauCycleVide` comme `PhaseEtroite.test.tsx`, du lundi 30 novembre 2026, `aujourdhui` le 2 décembre ; trois séances, en semaines 1, 3 et 5 ; `ranger` sur trois avertissements bruts S-04 de portée étape, un par séance, et une information de portée plan ; fonctions vides pour les rappels) : aucune rubalise d'arrêt (`signal-arret` absent) ; le texte contient « 3 signaux d’arrêt, 1 information », « Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur séance. » et « Ouvrir la semaine 1 » ; le repli de la phase 2 a pour résumé « 1 signal d’arrêt » ; « Tu pourras encore modifier le cycle. » est dans la fenêtre de validation ; un seul `bouton principal` hors des fenêtres. Sans aucun arrêt : ni la phrase ni « Ouvrir la semaine » du résumé.
  - Les tests existants passent sans retouche.
- **Contre-épreuve** : `securite.mjs` (douleur aux doigts déclarée le 13 novembre, jeudi 3 décembre) : « Plan · Cycle : arrêts visibles 0, cachés 0 » aux cinq largeurs (avant : 104 à 360, 390 et 768) ; les autres lignes inchangées (Aujourd'hui 6, Semaine 8 en étroit et 6 sur large, page de séance 2) ; joindre `securite-390-Plan_Cycle.png`. `releves.mjs`, vue Cycle à 390 : relevé § 2.1 conforme, et 5 blocs au plus comptés selon RU-03 amendée (l'en-tête de la vue et l'en-tête commun comptent pour un). `retour-systeme.mjs`, ligne « Feuille « Objectifs » (O-09) » : « Précédent » → la vue « Hiver », l'app n'est plus quittée ; ajouter le même essai sur « Passer le cycle en … ? ».
- **Critères** : (1) à 390, 768 et 1280, avec la douleur de l'audit : aucune rubalise d'arrêt dans la vue Cycle ; la ligne chiffrée en brique, la phrase et « Ouvrir la semaine 1 », qui ouvre la semaine 1 ; mêmes éléments, même ordre, mêmes mots aux trois largeurs (RU-07) ; (2) à 390, phases repliées avec leur compte (RU-05) ; dans la phase ouverte, les semaines gardent leur repère brique ; (3) à 390, premier écran : en-tête (vue et en-tête commun), résumé, bande, « Réglages du cycle », phase en cours ; (4) sans douleur : la vue est celle d'avant ; (5) relevé § 2.1 (pas de débordement, une action principale au plus, cibles de 48 px sauf le bouton en ligne de 24 px, champs en 16 px) ; focus visible sur « Ouvrir la semaine {n} » ; (6) la confirmation de validation dit le texte exact ; « Précédent » sur « Passer le cycle en … ? » et sur les objectifs ferme la fenêtre seulement ; (7) build, test ; ligne « AUD4B-01 » au README, en dernier (R-7).

### AUD4B-02 (texte complet)

**AUD4B-02 · Vue Semaine : « Ajouter une séance » à partir d'aujourd'hui ; séance d'un cycle en brouillon (I-2, M-4)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **I-2**, vue Semaine, aux deux largeurs : « Ajouter une séance » posait la séance sur le premier jour libre de la semaine, même passé (un mardi : le lundi, aussitôt « Manquée », et le carrefour annonçait « Séance de lundi pas faite »). Désormais : le premier jour libre **d'aujourd'hui ou après** ; sinon le bouton est inactif avec sa phrase ; un jour de repos passé ne montre que « Repos » (OU § 7.6 amendé). (2) **M-4** : une séance d'un cycle en brouillon se lançait, se sautait, se déplaçait, et sa page ne disait pas « Brouillon ». Désormais elle se prépare seulement (OU § 7.7 et § 7.12 amendés).
- **Dépend de** : — .
- **Lire** : l'audit (I-2, M-4) ; `docs/audits/preuves-phase-4-bis/parcours-390.mjs.txt` (dernière étape) et `resultat-parcours-390.txt` ; `constats-connus.mjs.txt` (cas 2) et `resultat-constats-connus.txt` ; OU RU-04, § 7.6, § 7.7 et § 7.12 (amendements du 02/12) ; `src/ecrans/plan/semaine.outils.ts` et son test ; `SemaineEtroite.tsx` (`premierLibre`, lignes de jour) ; `VueSemaine.tsx` (`premierLibre`, jours de repos, `PiedDeFiche`) ; `ActionsSeance.tsx` et son test ; `PageSeance.tsx` ; `src/donnees/plan.ts` (`statutSeance`, `joursPossibles`, lecture seule).
- **Fichiers** : modifier `src/ecrans/plan/semaine.outils.ts`, `src/ecrans/plan/semaine.outils.test.ts`, `src/ecrans/plan/SemaineEtroite.tsx`, `src/ecrans/plan/VueSemaine.tsx`, `src/ecrans/plan/ActionsSeance.tsx`, `src/ecrans/plan/ActionsSeance.test.tsx`, `src/ecrans/plan/PageSeance.tsx`. Rien d'autre : pas `Plan.tsx` (AUD4B-04), ni les fichiers de la vue Phase (AUD4B-03) ; le rail, « Ajouter à… » et le glisser ne changent pas (OU § 7.6).
- **Étapes**
  1. `semaine.outils.ts` :
     - `export type SansJourLibre = 'semaine_passee' | 'pas_de_jour_libre'` ;
     - `export function premierJourLibre(jours: readonly { date: DateISO; nbSeances: number }[], aujourdhui: DateISO): { index: number } | { raison: SansJourLibre }` (pure) : le premier jour, du lundi au dimanche, dont `date >= aujourdhui` et `nbSeances === 0` ; sinon `semaine_passee` si le dernier jour est avant `aujourdhui`, sinon `pas_de_jour_libre` ;
     - `export const PHRASES_SANS_JOUR_LIBRE: Record<SansJourLibre, string>`, mot pour mot : `semaine_passee` « Semaine passée : on n’y ajoute plus de séance. » ; `pas_de_jour_libre` « Tous les jours restants de la semaine ont une séance. » ;
     - `export const peutAjouterCeJour = (date: DateISO, aujourdhui: DateISO): boolean => date >= aujourdhui` ;
     - commentaire commun : « (consolidation 02/12, audit phase 4 bis, I-2) On ne pose jamais une séance sur un jour passé : elle y naîtrait « Manquée », ne se déplacerait plus (A3-6) et fausserait le carrefour. Une séance faite sans l'app se renseigne (U-02). » ;
     - `actionsDeSeance(statut, s, aujourdhui, brouillon = false)` : si `brouillon`, tout est faux sauf `revoirDebrief: statut === 'faite'` ; commentaire : « (consolidation 02/12, audit phase 4 bis, M-4) une séance de brouillon se prépare seulement : un brouillon n'apparaît jamais dans une séance (organisation-par-usage.md § 7.12). » ;
     - `export const PHRASE_SEANCE_BROUILLON = 'Cycle en brouillon : valide-le dans la vue Cycle pour faire cette séance.'`
  2. `SemaineEtroite.tsx` : `const libre = premierJourLibre(jours.map((j) => ({ date: j.date, nbSeances: j.lignes.length })), aujourdhui)` à la place de `premierLibre` ; « Ajouter une séance » inactif quand `'raison' in libre`, avec `PHRASES_SANS_JOUR_LIBRE[libre.raison]` dessous (au lieu de « Tous les jours de la semaine ont une séance. ») ; un jour sans séance montre « Ajouter une séance type » et « Séance vide » seulement si `peutAjouterCeJour(j.date, aujourdhui)`, sinon « Repos » seul.
  3. `VueSemaine.tsx` (large) : la même règle pour l'action principale et pour les deux boutons d'un jour de repos ; les zones de dépôt du glisser et « Ajouter à… » ne changent pas ; `PiedDeFiche` passe `brouillon={cycle.etat === 'brouillon'}` à `ActionsSeance`.
  4. `ActionsSeance.tsx` : prop facultative `brouillon?: boolean` (faux par défaut ; commentaire « Séance d'un cycle en brouillon : elle se prépare, elle ne se fait pas (§ 7.12). »), passée à `actionsDeSeance` ; si elle est vraie, `<p className="texte-3">{PHRASE_SEANCE_BROUILLON}</p>` en tête du bloc d'actions. Rien d'autre ne change.
  5. `PageSeance.tsx` : si `cycle.etat === 'brouillon'`, juste sous `EnTetePage`, `<p><span className="etiquette contour">Brouillon</span></p>` (comme l'en-tête de la vue Semaine), avant la phrase du statut ; `brouillon` passé à `ActionsSeance`. « Modifier la séance » reste.
- **Tests**
  - `semaine.outils.test.ts` : `premierJourLibre` avec la semaine du lundi 7 au dimanche 13 décembre 2026 et `aujourdhui` le mardi 8 : lundi et mardi libres → `{ index: 1 }` ; lundi libre, mardi pris → `{ index: 2 }` ; mardi à dimanche pris → `pas_de_jour_libre` ; semaine du 30 novembre au 6 décembre → `semaine_passee` ; semaine du 14 au 20, vide → `{ index: 0 }` ; `aujourdhui` le dimanche 13, pris → `pas_de_jour_libre`. Les deux phrases exactes. `peutAjouterCeJour` : hier faux, aujourd'hui vrai. `actionsDeSeance` avec `brouillon` : `aujourdhui` et `a_venir` → tout faux ; `faite` → seulement `revoirDebrief` ; `manquee` → tout faux (pas `renseigner`). Les cas existants passent sans retouche.
  - `ActionsSeance.test.tsx` : `brouillon`, statut `aujourdhui`, `principal` → ni « Faire cette séance maintenant », ni « Déplacer », ni « Sauter cette séance », ni « Je l’ai faite : la renseigner » ; la phrase exacte ; aucun `bouton principal`. Les tests existants passent sans retouche.
- **Contre-épreuve** : `parcours-390.mjs` (mardi 8 décembre ; la séance du mardi est faite, donc le mardi est pris) : dernière étape « nouvelle séance : 2026-12-09 » et « Séance ajoutée : mercredi 9 déc. » (avant : 2026-12-07, un lundi passé), et le carrefour ensuite **sans** « Séance de lundi pas faite » ; `constats-connus.mjs`, cas 2 (brouillon qui couvre le jeudi 3 décembre) : « Faire cette séance maintenant » proposé : false ; « Sauter » : false ; « BROUILLON » visible sur la page : true ; aucune séance enregistrée liée au brouillon ; ajouter le même cas à 1280 × 800 : le pied de la fiche n'a que la phrase.
- **Critères** : (1) à 390, 768 et 1280, un mardi : « Ajouter une séance » pose la séance le mardi s'il est libre, sinon le premier jour libre suivant, avec les mêmes mots aux deux structures (« Séance ajoutée : mercredi 9 déc. ») ; (2) semaine passée : bouton inactif avec « Semaine passée : on n’y ajoute plus de séance. » ; semaine en cours sans jour libre restant : « Tous les jours restants de la semaine ont une séance. » ; (3) jours de repos passés : « Repos » seul ; aujourd'hui et après : les deux boutons ; (4) cycle en brouillon : page (390) et fiche (1280) sans lancer, déplacer, sauter, annuler le saut ni renseigner ; étiquette « Brouillon » sous le titre de la page ; la phrase à la place des actions ; « Modifier la séance » présent ; (5) cycle validé : toutes les actions du tableau OU § 7.7, comme avant ; (6) relevé § 2.1 ; RU-07 (mêmes actions à 390 et 1280) ; aucun bouton désactivé par un avertissement ; hors ligne ; (7) build, test ; ligne « AUD4B-02 » au README, en dernier.

### AUD4B-03 (texte complet)

**AUD4B-03 · Vue Phase : « Ajouter une séance » à partir d'aujourd'hui ; un bouton par jour libre en étroit (I-2, M-2)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **I-2**, vue Phase, aux deux largeurs : « Ajouter une séance » posait la séance sur la première case libre de la phase, même passée (un jeudi 3 décembre : le lundi 30 novembre). Désormais : la première case libre **d'aujourd'hui ou après** ; sur large, pas de « + » sur une case passée. (2) **M-2** : sous 1 024 px, aucun moyen d'ajouter une séance un jour précis (0 bouton à 390, 16 « + » à 1280). Une ligne « Ajouter une séance : » avec un bouton par jour libre à venir, dans chaque semaine ouverte (OU § 7.5 amendé).
- **Dépend de** : — .
- **Lire** : l'audit (I-2, M-2) ; `docs/audits/preuves-phase-4-bis/constats-connus.mjs.txt` (cas 3) et `resultat-constats-connus.txt` ; `releves.mjs.txt` et `resultat-releves.txt` (partie RU-07, « O-04 Plan · Phase ») ; OU § 7.5 (amendement du 02/12), RU-02, RU-07, RU-12 ; `src/ecrans/plan/VuePhase.outils.ts` (`premiereCaseLibre`, `dateDeLaCase`, `seancesDeLaCase`, `nomDeLaCase`, `JOURS_COURTS`) et son test ; `PhaseEtroite.tsx` et son test ; `VuePhase.tsx` (« + » de case, `MenuCase`) ; `src/styles/plan-phase.css`.
- **Fichiers** : modifier `src/ecrans/plan/VuePhase.outils.ts`, `src/ecrans/plan/VuePhase.outils.test.ts`, `src/ecrans/plan/PhaseEtroite.tsx`, `src/ecrans/plan/PhaseEtroite.test.tsx`, `src/ecrans/plan/VuePhase.tsx`, `src/styles/plan-phase.css`. Rien d'autre.
- **Étapes**
  1. `VuePhase.outils.ts` :
     - `premiereCaseLibre(seances, phase, cycle, aujourdhui: DateISO)` : la première case libre, dans le même ordre, dont la date est `>= aujourdhui` ; `null` sinon. Commentaire : « (consolidation 02/12, audit phase 4 bis, I-2) Jamais un jour passé : la séance y naîtrait « Manquée » et ne se déplacerait plus (A3-6). » ;
     - `export function phraseSansCaseLibre(phase, cycle, aujourdhui): string` : « Phase passée : on n’y ajoute plus de séance. » si `dateDeLaCase(cycle, phase, 4, 6) < aujourdhui`, sinon « Toutes les cases restantes de la phase sont prises. » ;
     - `export function joursLibresAVenir(seances, phase, cycle, semaine: NumeroSemaine, aujourdhui): number[]` : les jours (0 = lundi) sans séance dont la date est `>= aujourdhui`, dans l'ordre ;
     - `export function libelleCaseCourte(cycle, phase, semaine, jour): string` : « mar. 8 » (`JOURS_COURTS[jour]` et le jour du mois de `dateDeLaCase`, sans zéro devant).
  2. `PhaseEtroite.tsx` :
     - `premiereCaseLibre(…, aujourdhui)` ; sous le bouton inactif, `phraseSansCaseLibre(…)` (au lieu de « Toutes les cases de la phase sont prises. ») ;
     - dans chaque semaine ouverte, juste après la ligne « Repos : … » (inchangée), si `joursLibresAVenir(…)` n'est pas vide : `<div className="phase-ajouter-jour" role="group" aria-label={`Ajouter une séance, semaine ${numero}`}>` avec `<span className="texte-3">Ajouter une séance :</span>` puis, pour chaque jour, un `button.bouton-second` : texte `libelleCaseCourte(…)`, `aria-label` `Ajouter une séance, ${nomDeLaCase(phase, semaine, jour)}` (le nom du « + » de la case sur large), `onClick={() => ajouter(semaine, jour)}` (fonction existante : même séance vide, même message « Séance ajoutée : … de la semaine n. ») ;
     - commentaire : « Le « + » de chaque case de la structure large, sous 1 024 px (RU-07, audit de fin de phase 4 bis, M-2) : seulement aujourd'hui et après. »
  3. `VuePhase.tsx` (large) : `premiereCaseLibre(…, aujourdhui)` et `phraseSansCaseLibre` ; le « + » d'une case libre seulement si `dateDeLaCase(…) >= aujourdhui` ; `MenuCase` reçoit `passee: boolean` et son entrée « Ajouter une séance » est inactive si `!vide || passee` (comme sur une case prise). Rien d'autre : glisser, « Copier », « Coller ici », « Déplacer », « Recopier la semaine 1 » ne changent pas.
  4. `plan-phase.css` : `.phase-ajouter-jour` : `display: flex; flex-wrap: wrap; align-items: center; gap: 8px` ; boutons de 48 px de haut au moins (RU-02), sans largeur minimale qui ferait déborder à 360 (RU-12). Variables de `index.css` seulement.
- **Tests**
  - `VuePhase.outils.test.ts` : **seule retouche admise** : les deux appels existants de `premiereCaseLibre` reçoivent une date antérieure au cycle (par exemple `'2020-01-01'`), leurs attentes ne changent pas. Nouveaux cas, cycle du lundi 30 novembre 2026 : `aujourdhui` le jeudi 3 décembre, rien de posé → semaine 1, jour 3 ; jeudi pris → jour 4 ; `aujourdhui` le 1er février 2027 (phase 1 passée) → `null` et « Phase passée : on n’y ajoute plus de séance. » ; toutes les cases à venir prises → `null` et « Toutes les cases restantes de la phase sont prises. » ; `joursLibresAVenir` (un jour passé exclu, aujourd'hui inclus, un jour pris exclu) ; `libelleCaseCourte(…, 1, 3)` → « jeu. 3 ».
  - `PhaseEtroite.test.tsx` : les tests existants passent sans retouche (« Repos : mar, mer, jeu, ven, sam, dim » reste). Nouveaux : `aujourdhui` le 2 décembre, la semaine 1 ouverte a « Ajouter une séance : » et un bouton `aria-label="Ajouter une séance, mercredi de la semaine 1"`, mais aucun pour mardi (passé) ni pour lundi (pris) ; avant le cycle (`'2026-01-05'`), la semaine 1 a 6 boutons (mardi à dimanche) ; toujours un seul `bouton principal`.
- **Contre-épreuve** : `constats-connus.mjs`, cas 3 (jeudi 3 décembre) : à 390 **et** à 1280, « Ajouter une séance » pose la séance le 2026-12-03 ou le premier jour libre suivant (avant : 2026-11-30) ; à 390, les boutons « Ajouter une séance, … » existent pour les jours libres à venir (avant : 0) ; à 1280, aucun « + » sur une case passée. `releves.mjs`, RU-07 « O-04 Plan · Phase » : la liste des actions à 390 contient les ajouts par jour, comme celle de 1280.
- **Critères** : (1) à 390, 768 et 1280 : « Ajouter une séance » ne pose jamais une séance avant aujourd'hui ; phase passée ou pleine : bouton inactif avec sa phrase ; (2) à 390 et 768 : dans la semaine ouverte, un bouton par jour libre à venir, 48 px de haut, à la ligne si la place manque, sans débordement à 360 ; un toucher pose une séance vide ce jour-là, message annoncé ; (3) à 1280 : pas de « + » sur une case passée ; « Ajouter une séance » du menu inactif sur une case passée ; (4) RU-07 : mêmes jours proposés aux deux largeurs ; (5) relevé § 2.1 ; au plus 7 replis ; une action principale ; (6) build, test ; ligne « AUD4B-03 » au README, en dernier.

### AUD4B-04 (texte complet)

**AUD4B-04 · « Avant de commencer » : les contrôles du jour quand on lance depuis le Plan (I-3)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : **I-3**. Depuis la page de séance (390) ou la fiche de la vue Semaine (1280), « Faire cette séance maintenant » lançait la séance sans montrer les contrôles du jour : ni J-05 « Ta douleur (doigts) dure depuis 20 jours. Consulte… », ni le signal « Douleur déclarée : doigts », visibles seulement sur Aujourd'hui (J-01 à J-04 manquaient de même). Désormais, à toutes les largeurs, un lancement depuis le Plan passe par les mêmes contrôles que le carrefour, calculés pour la séance lancée comme si elle était faite aujourd'hui (OU § 7.7, encadré I-3 ; `moteur-verification.md` B.8 amendé) : rien à dire → la séance part au premier toucher, comme avant ; sinon, la feuille « Avant de commencer ». **Rien n'est jamais bloqué.**
- **Dépend de** : — . Lot 1, en premier.
- **Lire** : l'audit (I-3, et le point 3 de « Fin de phase 4 bis ») ; `docs/audits/preuves-phase-4-bis/securite-j05.mjs.txt`, `resultat-securite-j05.txt`, `securite.mjs.txt` (dernière ligne de chaque largeur) ; OU § 4.3, § 7.7 (encadré I-3), § 9, RU-01, RU-04, RU-09, RU-10, RU-14 ; `moteur-verification.md` B.4 et B.8 ; `src/ecrans/controlesDuJour.ts` et son test ; `src/ecrans/Aujourdhui.tsx` (lecture : le signal de douleur, la pile, le rendu d'un contrôle avec `scinderMessage` et « Pourquoi ? ») ; `src/donnees/douleurs.ts` (`douleursOuvertes`, `signalDouleur`) ; `src/ecrans/plan/Plan.tsx` (`moteur`, `lireDonneesMoteur`, `profil`, `donnees.objectifs`, `onLancer`, `actionsSeance`, rendu de `PageSeance`) ; `src/composants/Feuille.tsx` (prop `pied`) et `Avertissement.tsx` ; `src/ecrans/lancement.ts` (`DemandeLancement`) ; `src/ecrans/plan/avertissementsPlan.ts` (`scinderMessage`).
- **Fichiers** : créer `src/ecrans/plan/AvantDeCommencer.tsx`, `src/ecrans/plan/AvantDeCommencer.test.tsx` ; modifier `src/ecrans/controlesDuJour.ts`, `src/ecrans/controlesDuJour.test.ts`, `src/ecrans/plan/Plan.tsx`. Rien d'autre : pas `ActionsSeance.tsx` ni `PageSeance.tsx` (AUD4B-02 ; le lancement passe déjà par la prop `onLancer` que `Plan` leur donne), pas `Aujourdhui.tsx` (AUD4B-05), aucun fichier de `src/regles/` (le moteur ne change pas).
- **Étapes**
  1. `controlesDuJour.ts` (pur) :
     - `export interface ContenuAvantDeCommencer { signal: { titre: string; texte: string } | null; controles: ControleDuJour[] }` ;
     - `export function avantDeCommencer(e: EntreesContexteVerif, realisees: SeanceRealisee[], seance: SeancePlanifiee, cycle: Cycle): ContenuAvantDeCommencer` : `signal` = `signalDouleur(douleursOuvertes(e.douleurs, e.aujourdhui))` (comme le carrefour) ; `controles` = `controlesDuJour(e, realisees, { seance: { ...seance, date: e.aujourdhui }, cycle })`, sans doublon (même code et même message : le premier est gardé, l'ordre ne change pas ; le moteur dit S-04 une fois par version) ;
     - `export const rienAVoir = (c: ContenuAvantDeCommencer): boolean => c.signal === null && c.controles.length === 0` ;
     - commentaire : « (consolidation 02/12, audit phase 4 bis, I-3) Ce qu'on montre avant de lancer une séance depuis le Plan : le signal de douleur et les contrôles du jour, comme au carrefour. La séance lancée est vérifiée comme faite aujourd'hui, quelle que soit sa date prévue (moteur-verification.md B.8). »
  2. `AvantDeCommencer.tsx` : `export function AvantDeCommencer({ nomSeance, contenu, onCommencer, onFermer }: { nomSeance: string; contenu: ContenuAvantDeCommencer; onCommencer: () => void; onFermer: () => void })`. Une `Feuille` titrée « Avant de commencer », `onFermer` (croix, Échap, fond et retour du système : rien n'est lancé). Corps : `p.mention` avec `nomSeance` ; le signal (`Avertissement niveau="arret"`, titre et texte du signal) ; puis chaque contrôle, dans l'ordre reçu, rendu comme au carrefour : `Avertissement` de niveau `forme`, titre et suite par `scinderMessage`, `pourquoi` « Source : {source} » sauf pour une information ; ni correction, ni « Je garde ce choix », ni repli. Pied (`pied` de `Feuille`, toujours visible) : « Pas maintenant » (`bouton-second`, `onFermer`) puis « Commencer la séance » (`bouton principal centre`, `<strong>`, `onCommencer`). Commentaire de tête : « Feuille « Avant de commencer » (organisation-par-usage.md § 7.7) : les contrôles du jour sont lus avant l'effort, quel que soit le chemin ; on avertit, on ne bloque jamais. »
  3. `Plan.tsx` :
     - état `avant: { demande: Extract<DemandeLancement, { type: 'plan' }>; contenu: ContenuAvantDeCommencer } | null` ;
     - `lancerDepuisLePlan(d: DemandeLancement)` : si `d.type !== 'plan'`, `onLancer(d)` ; sinon calcule `avantDeCommencer({ profil: profil ?? PROFIL_VIDE, reglages (si lus), exercicesPerso, douleurs, formes, objectifs: donnees.objectifs, aujourdhui: jourLocal(), maintenant: new Date().toISOString() }, realisees, d.seance, donnees.cycle)` avec les données de `moteur` (relues à chaque changement des données) ; `rienAVoir` → `onLancer(d)` ; sinon `setAvant({ demande: d, contenu })`. Si `moteur` n'est pas encore lu, le lire d'abord (`lireDonneesMoteur()`) : **jamais de lancement sans les contrôles calculés** ;
     - `lancerDepuisLePlan` remplace `onLancer` là où le Plan lance une séance : la prop `onLancer` de `PageSeance` et celle d'`actionsSeance` (pieds des fiches de la vue Semaine). Aucun autre appel ne change ;
     - rendu, à côté de la vue (page de séance ou semaine), aux deux largeurs : `{avant && <AvantDeCommencer nomSeance={avant.demande.seance.solo.nom} contenu={avant.contenu} onFermer={() => setAvant(null)} onCommencer={() => { const d = avant.demande; setAvant(null); onLancer(d) }} />}` ;
     - commentaire : « (consolidation 02/12, audit phase 4 bis, I-3) Une séance lancée depuis le Plan passe par les contrôles du jour du carrefour ; s'il n'y a rien à dire, elle part au premier toucher. »
- **Tests**
  - `controlesDuJour.test.ts` (mêmes aides que le fichier) : `avantDeCommencer` — (a) douleur `reduction` aux doigts déclarée 20 jours avant `AUJOURDHUI` → `signal.titre` « Douleur déclarée : doigts. » et un contrôle `J-05` de forme `arret` ; (b) ni douleur, ni forme, ni séance faite, séance légère → `rienAVoir` vrai ; (c) une séance prévue **demain**, avec un exercice à effort maximal qui sollicite les doigts, et une douleur `reduction` aux doigts déclarée 14 jours avant aujourd'hui → `S-06` présent (vérifiée comme faite aujourd'hui : 14 jours ; avec sa date prévue, 15 jours, il ne sortirait pas) ; (d) le même S-04 dans la version solo et dans le mini-bloc d'une séance avec version groupe → une seule fois ; (e) J-01 (deux voyants au rouge) et S-04 → l'arrêt d'abord, l'information ensuite.
  - `AvantDeCommencer.test.tsx` (rendu statique ; ne pas retirer le `dialog`, c'est la feuille) : le titre « Avant de commencer », le nom de la séance, le titre du signal et celui d'un J-05 ; « Pas maintenant » ; un seul `bouton principal`, « Commencer la séance » ; aucun bouton `disabled`.
  - Les tests existants passent sans retouche.
- **Contre-épreuve** : `securite-j05.mjs` (douleur aux doigts du 13 novembre ; jeudi 3 décembre), à adapter dans la copie : à 390 (page de séance) et à 1280 (pied de la fiche dans la vue Semaine), toucher « Faire cette séance maintenant » → la feuille « Avant de commencer » montre « dure depuis 20 jours » et « Douleur déclarée : doigts » (avant : rien entre le toucher et la séance) ; « Commencer la séance » → la séance démarre (« Stop, ça fait mal » visible) ; « Pas maintenant » et « Précédent » → retour à la page ou à la fiche, rien n'est lancé. Témoin : sans douleur ni forme du jour, la séance démarre au premier toucher, sans feuille. `securite.mjs`, dernière ligne de chaque largeur : J-05 visible avant la séance.
- **Critères** : (1) à 390, 768 et 1280 : feuille du bas à 390, fenêtre centrée de 560 px à 768 et 1280 ; focus sur son titre à l'ouverture, retour au bouton touché à la fermeture (RU-10, RU-14) ; « Précédent » la ferme sans rien lancer ; (2) mêmes contrôles et mêmes mots que la pile du carrefour le même jour, pour la séance du jour ; une séance d'un autre jour, lancée aujourd'hui, est vérifiée avec la forme, les douleurs et la dernière séance maximale d'aujourd'hui ; (3) une seule action principale dans la feuille ; aucun bouton désactivé ; rien à dire → aucun toucher de plus qu'avant ; (4) le carrefour ne change pas ; (5) RU-07 : même feuille, mêmes contrôles aux deux structures ; hors ligne ; (6) build, test ; ligne « AUD4B-04 » au README, en dernier.

### AUD4B-05 (texte complet)

**AUD4B-05 · Carrefour : arrêts des seules séances à venir, séance du jour plus haut (M-7, M-5)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **M-7** : un jeudi, avec une douleur déclarée lundi et la séance du mardi manquée, le carrefour alignait 8 signaux d'arrêt dont 3 sur la séance du mardi, qui ne peut plus se faire ; le bouton de la séance du jour était à 2 372 px à 390. Les arrêts de la semaine ajoutés à la pile sont désormais ceux des séances d'aujourd'hui et à venir, et ceux de portée semaine. (2) **M-5** : l'invitation à créer un compte et « Séance de … pas faite », en tête, poussaient le bouton de la séance du jour sous la barre du bas à 390 × 844 et à 10 px de la flottaison à 1280 × 800. Elles passent après la séance (OU § 5.1, ordre corrigé).
- **Dépend de** : — .
- **Lire** : l'audit (M-5, M-7) ; `docs/audits/preuves-phase-4-bis/carrefour-signaux.mjs.txt` et `resultat-carrefour-signaux.txt` ; `carrefour-comptes.mjs.txt` et `resultat-carrefour-comptes.txt` ; `constats-connus.mjs.txt` (cas 4) ; OU § 5.1 (ordre corrigé le 02/12), § 5.2, RU-01, RU-04, RU-07 ; `src/ecrans/accueil.outils.ts` (`arretsHorsPile`) et son test ; `src/ecrans/Aujourdhui.tsx` (`page`, `infoManquee`, la pile) ; `src/donnees/plan.ts` (`statutSeance`, lecture seule) ; `src/styles/accueil.css`.
- **Fichiers** : modifier `src/ecrans/accueil.outils.ts`, `src/ecrans/accueil.outils.test.ts`, `src/ecrans/Aujourdhui.tsx` ; `src/styles/accueil.css` seulement si un espacement manque. Rien d'autre : pas `FormeDuJour.tsx` (AUD4B-06), pas `BlocMonPlan.tsx` (le compte de « Mon plan » reste celui de la vue Semaine).
- **Étapes**
  1. `accueil.outils.ts` : `export function arretsAVenir(entrees: readonly EntreeAvertissement[], seances: readonly SeancePlanifiee[], realisees: readonly SeanceRealisee[], aujourdhui: DateISO): EntreeAvertissement[]` (pure) : garde, dans l'ordre reçu, les entrées sans `seanceId` et celles dont la séance (cherchée dans `seances`) a pour statut `statutSeance(s, realisees, aujourdhui)` `aujourdhui` ou `a_venir` ; une entrée dont la séance est introuvable est écartée. Commentaire : « (consolidation 02/12, audit phase 4 bis, M-7) Au carrefour, seulement les arrêts de ce qui reste à faire cette semaine : ceux d'une séance faite, sautée ou manquée restent en entier dans la vue Semaine et sur sa page. » `arretsHorsPile` ne change pas.
  2. `Aujourdhui.tsx` :
     - `arretsHorsPile(arretsAVenir(entreesDeLaSemaine, plan.seances, realisees, aujourdhui), …)` quand il y a un plan (sans plan, rien ne change) ;
     - `page()` : `invitation` passe après `ligneForme`, à toutes les largeurs (dans `accueil-principal`) ; ordre : signal de douleur, pile, en-tête, corps, forme du jour, invitation ;
     - `infoManquee` passe après les actions de l'état : séance à faire, après la `div.pile` des boutons de mode ; repos, après la `div.pile` de « Voir la semaine » et « Faire une séance quand même » ; faite : déjà après « Revoir le débrief » ;
     - commentaires : « (consolidation 02/12, audit phase 4 bis, M-5) L'invitation et la séance manquée viennent après la séance du jour : en tête, elles la poussaient sous la barre du bas. »
  3. `accueil.css` : seulement si une marge de `.invitation-compte` supposait la tête de l'écran.
- **Tests** : `accueil.outils.test.ts` : `arretsAVenir`, un jeudi 3 décembre 2026 : arrêt d'une séance manquée le mardi → écarté ; d'une séance faite → écarté ; d'une séance du jeudi sautée → écartée ; d'une séance du jeudi à faire → gardé ; du samedi → gardé ; sans séance (portée semaine) → gardé ; séance introuvable → écarté ; ordre gardé. Les tests existants passent sans retouche.
- **Contre-épreuve** : `carrefour-signaux.mjs` (jeudi 3 décembre, douleur lundi, mardi manqué ; 390 et 1280) : aucun signal d'arrêt « Voir la séance » ne vise la séance du mardi ; donner le nouveau nombre d'arrêts et la nouvelle position du bouton « Je grimpe seul » (avant : 8 arrêts, 2 372 px à 390, 2 079 px à 1280). `carrefour-comptes.mjs` (configuration Supabase fictive, sans compte) et `constats-connus.mjs`, cas 4 : jeudi, avec l'invitation et « Séance de mardi pas faite », sans douleur : à 390 × 844, le bas du bouton est au-dessus du haut de la barre du bas ; à 1280 × 800, au-dessus du bas de la fenêtre, **aussi** avec le bandeau « Nouvelle version disponible » (48 px) ; l'invitation est toujours là, après la forme du jour.
- **Critères** : (1) à 390, 768 et 1280 : même ordre des blocs (RU-07, § 11.3) ; sans signal, le bouton du mode habituel visible sans défiler avec l'invitation, une séance manquée et le bandeau de mise à jour ; (2) la pile garde tous les contrôles du jour et les arrêts de la séance du jour ; les arrêts des séances à venir de la semaine y sont, une seule fois ; aucun arrêt replié ; (3) « Je l'ai faite : la renseigner » marche toujours (U-02 préremplie) ; l'invitation se masque comme avant ; (4) relevé § 2.1 ; au plus 5 blocs dans le premier écran à 390 sans signal ; aucun bouton désactivé ; hors ligne ; (5) build, test ; ligne « AUD4B-05 » au README, en dernier.

### AUD4B-06 (texte complet)

**AUD4B-06 · Retour du système : saisies, fenêtres et rechargement (I-4, M-6)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **I-4** : « Précédent » (Android, navigateur) quittait l'app depuis la Forme du jour, « Préciser la douleur » et la confirmation « Valider le cycle ? » ; il fermait « Nouveau cycle » **et** U-04, sans confirmation, saisie perdue. Désormais tout ce qui s'ouvre par-dessus un écran prend le retour, et une saisie non enregistrée demande d'abord confirmation (OU RU-09 et § 4.4 amendés ; les deux fenêtres propres à la vue Cycle sont dans AUD4B-01). (2) **M-6** : après un rechargement avec une feuille ouverte, les deux premiers « Précédent » ne faisaient rien. Les entrées d'historique orphelines sont sautées, au démarrage et après chaque retour ; la même règle évite l'entrée orpheline qu'on laisserait en fermant deux écrans dans le même tour (une `Confirmation` qui a sa propre entrée et la page qu'elle ferme).
- **Dépend de** : — .
- **Lire** : l'audit (I-4, M-6) ; `docs/audits/preuves-phase-4-bis/retour-systeme.mjs.txt` et `resultat-retour-systeme.txt` ; `constats-connus.mjs.txt` (cas 5) ; OU RU-09, RU-10, § 4.4 (amendements du 02/12) ; `src/miseEnPage/retour.ts` et `retour.test.ts` ; `src/App.tsx`, `src/composants/Feuille.tsx`, `EnTetePage.tsx` (lecture : comment ils emploient `useRetourSysteme`) ; `src/composants/Confirmation.tsx` ; `src/ecrans/FormeDuJour.tsx`, `src/ecrans/DeclarerDouleur.tsx`, `src/ecrans/RenseignerSeance.tsx` (lecture : la confirmation « Abandonner cette saisie ? » de U-02) ; `src/ecrans/plan/NouveauCycle.tsx`, `NouveauCycle.outils.ts` et son test ; `src/main.tsx`.
- **Fichiers** : modifier `src/miseEnPage/retour.ts`, `src/miseEnPage/retour.test.ts`, `src/main.tsx`, `src/composants/Confirmation.tsx`, `src/ecrans/FormeDuJour.tsx`, `src/ecrans/DeclarerDouleur.tsx`, `src/ecrans/plan/NouveauCycle.tsx`, `src/ecrans/plan/NouveauCycle.outils.ts`, `src/ecrans/plan/NouveauCycle.outils.test.ts`. Rien d'autre : pas `App.tsx`, `Feuille.tsx`, `EnTetePage.tsx`, `PanneauLateral.tsx` (leur logique reste ; la branche « confirmation déjà ouverte » de `App` et de `Feuille` ne sera plus atteinte, sans effet), pas `VueCycle.tsx` (AUD4B-01). Aucune prop existante ne change de forme.
- **Étapes**
  1. `retour.ts` :
     - chaque entrée poussée porte `{ getMeTo9a: numero, chargement }`, où `chargement` est un identifiant tiré une fois par instance (`crypto.randomUUID()`) ;
     - `Historique` devient `Pick<History, 'pushState' | 'back'> & { readonly state?: unknown }` ;
     - **entrée orpheline** : `historique.state` porte `getMeTo9a`, et son `chargement` n'est pas celui de l'instance, ou ce n'est pas l'entrée du dessus de la pile ;
     - à la création de l'instance, puis **à la fin du traitement de chaque `popstate`** (ignoré, fermé ou remis) : si l'entrée courante est orpheline, `aIgnorer++` et `back()` ; on recule ainsi jusqu'à une entrée sans marque ou à celle du dessus de la pile ;
     - `export function preparerRetour(): void` : crée l'instance de l'app (le nettoyage se fait au démarrage) ;
     - quand un écran reprend l'entrée d'historique d'un écran fermé dans le même tour (la « reprise » existante, sans `pushState`), il reprend aussi **son numéro** : la marque de l'entrée reste celle du dessus de la pile, et un retour qui y revient ne la prend pas pour une orpheline ;
     - commentaire : « (consolidation 02/12, audit de fin de phase 4 bis, M-6) L'entrée courante est soit sans marque, soit celle du dessus de la pile. Une entrée orpheline (d'avant un rechargement, ou laissée par deux écrans fermés dans le même tour) est sautée : aucun « Précédent » sans effet. » Le reste de la logique (pile, reprise d'une entrée dans le même tour, `aIgnorer`) ne change pas.
  2. `main.tsx` : `preparerRetour()` avant le rendu ; commentaire « Défait au démarrage les entrées d'historique d'avant un rechargement (RU-09, M-6). »
  3. `Confirmation.tsx` : `useRetourSysteme(() => { onRester() }, ouverte)` ; commentaire : « Le retour du système vaut « Rester » (RU-09, audit de fin de phase 4 bis, I-4). Une confirmation ouverte a sa propre entrée : le retour la ferme, l'écran dessous reste. »
  4. `FormeDuJour.tsx` : état `confirmer` ; `modifiee` = une réponse ou les heures de sommeil différentes de celles de l'ouverture ; `quitter = () => (modifiee ? setConfirmer(true) : onFini())` ; « Plus tard » appelle `quitter` ; `useRetourSysteme(() => { if (!enCours) quitter(); return false })` (rendre `false` : si l'écran se ferme, son démontage défait l'entrée, comme `EnTetePage`) ; `Confirmation` « Abandonner cette saisie ? » / « Rien ne sera enregistré. » / « Abandonner » (→ `onFini`) / « Rester » (mots de U-02).
  5. `DeclarerDouleur.tsx` : la même règle pour « Annuler » ; `modifiee` = une zone ou un signe choisi ; après l'enregistrement (écran « Douleur enregistrée »), le retour fait « Continuer » (`onFini`), sans confirmation.
  6. `NouveauCycle.outils.ts` : `export interface SaisieCycle { nom: string; debut: DateISO; seancesParSemaine: number; accents: AccentPhase[]; niveauChoisi: NiveauDetail | null }` et `export function saisieModifiee(depart: SaisieCycle, actuelle: SaisieCycle): boolean` (pure ; le nom comparé sans les espaces autour ; les accents un à un). `NouveauCycle.tsx` : garde la saisie de départ ; `annuler = () => (saisieModifiee(depart, actuelle) ? setConfirmer(true) : onAnnuler())` pour « Annuler », pour Échap (`onCancel`) et pour `useRetourSysteme(() => { if (!enCours) annuler(); return false })` ; pendant l'enregistrement, rien ; `Confirmation` « Abandonner les changements ? » / « Ce que tu as saisi ici ne sera pas enregistré. » / « Abandonner » (→ `onAnnuler`) / « Rester » (mots de `Feuille`).
- **Tests**
  - `retour.test.ts` : un faux historique qui garde une liste d'entrées, une position et `state`, et une écoute qu'on déclenche à la main : (a) démarrage sur une entrée d'un autre chargement, précédée d'une autre orpheline puis d'une entrée sans marque → deux `back()`, on finit sur l'entrée sans marque, aucune fonction `fermer` appelée ; (b) deux entrées ouvertes puis fermées par l'écran dans le même tour → on finit sur l'entrée de base, sans orpheline ; (c) un retour de l'utilisateur qui tombe sur une orpheline → un `back()` de plus ; (d) une entrée remise par un `fermer` qui rend `false` n'est pas orpheline (aucun `back()` de plus) ; (e) un écran fermé et un autre ouvert dans le même tour : le nouveau reprend l'entrée et son numéro, aucun `pushState` ; un écran ouvert ensuite puis fermé par un retour ramène sur cette entrée sans `back()` de plus. Les tests existants passent sans retouche (leur faux historique n'a pas de `state` : rien n'y est orphelin).
  - `NouveauCycle.outils.test.ts` : `saisieModifiee` — identique → faux ; nom « Hiver » → vrai ; nom fait seulement d'espaces → faux ; début, séances par semaine, un accent, un niveau choisi : chacun → vrai.
- **Contre-épreuve** : `retour-systeme.mjs` : Forme du jour (avec une réponse) → « Abandonner cette saisie ? », un second « Précédent » vaut « Rester », l'app n'est jamais quittée ; « Préciser la douleur » (avec une zone) → la même chose ; « Nouveau cycle » avec un nom → « Abandonner les changements ? », U-04 reste ; « Valider le cycle ? » → la fenêtre se ferme, la vue Cycle reste ; « Sauter cette séance ? » → la fenêtre se ferme, la page de séance reste (avant : la page se fermait) ; les lignes déjà conformes ne changent pas. `constats-connus.mjs`, cas 5 : après le rechargement, le premier « Précédent » fait ce que faisait le troisième (aucun « Précédent » sans effet) ; le témoin ne change pas. `parcours-390.mjs` et `hors-ligne.mjs` : pendant une séance, « Précédent » → « Quitter la séance ? », un second → « Rester », séance intacte ; « Quitter la séance » → l'accueil, puis un « Précédent » quitte l'app (aucune entrée orpheline).
- **Critères** : (1) navigateur à 390 et 1280, et émulation Android : aucun écran ouvert ne fait plus quitter l'app au retour ; (2) une saisie non enregistrée n'est jamais perdue sans confirmation, par le bouton comme par le retour ; sans saisie, le retour ferme directement ; (3) une fenêtre de confirmation se ferme au retour, l'écran dessous reste ; (4) ouvrir et fermer dix fois une feuille, puis « Précédent » : on sort de l'app, sans feuille fantôme ni boucle (critère de PIV-08, rejoué) ; (5) après un rechargement avec une page et une feuille ouvertes, aucun « Précédent » sans effet ; (6) focus : à la fermeture d'une confirmation, il revient à l'élément d'origine ; (7) build, test ; ligne « AUD4B-06 » au README, en dernier.

### AUD4B-07 (texte complet)

**AUD4B-07 · Tests à l'horloge fixée ; « Stop, ça fait mal » à 64 px (M-8, M-10)** — phase 4 bis, vague 4b.7, Sonnet.
- **Objectif** : (1) **M-8** : trois tests supposent que `Date.now()` a avancé pendant un `setTimeout(5)` (`modifieLe` strictement plus grand) ; ils échouent dès que l'horloge avance par paliers, à n'importe quelle heure. C'est la cause la plus probable du lancer raté signalé par le gérant. On fixe l'horloge au lieu d'attendre. (2) **M-10** : la règle `.stop-seance` de `index.css` ramène « Stop, ça fait mal » à 48 px de haut sur les séances solo, en groupe et en bref ; RU-02 et `DESIGN.md` demandent 64 px pour une action de séance (OU § 9 et `DESIGN.md` amendés).
- **Dépend de** : — . Au premier créneau libre de la vague : aucun fichier commun.
- **Lire** : l'audit (M-8, M-10) ; `docs/audits/preuves-phase-4-bis/resultat-tests-instables.txt` (en entier : les trois tests, et les fichiers de configuration recopiés à la fin) ; `seance-largeurs.mjs.txt`, `resultat-seance-largeurs.txt`, `chrono-fond.mjs.txt`, `zones-stop-defile.mjs.txt` ; OU RU-02, RU-13, § 9 ; `DESIGN.md` (« Boutons », « Zones tactiles ») ; `src/donnees/formes.test.ts`, `src/donnees/plan.test.ts`, `src/synchro/synchro.test.ts` ; `src/index.css` (`.stop-seance`).
- **Fichiers** : modifier `src/donnees/formes.test.ts`, `src/donnees/plan.test.ts`, `src/synchro/synchro.test.ts`, `src/index.css` (seule tâche de la vague qui le touche, R-10) ; seulement si la contre-épreuve les fait tomber, `src/donnees/stockage.test.ts`, `src/donnees/repriseDouleurs.test.ts`, `src/synchro/reprise.test.ts` (même correction, à dire dans le rapport). Aucun autre fichier, aucun fichier de code hors `index.css`.
- **Étapes**
  1. Dans les trois tests nommés par l'audit — `formes.test.ts` « deux enregistrements le même jour : un seul document, le second gagne, creeLe du premier gardé » ; `plan.test.ts` « deplacerSeance > change la date seulement, et marque le document à envoyer » ; `synchro.test.ts` « laisse « à envoyer » un document modifié pendant l'envoi » —, remplacer l'attente `setTimeout(5)` par une horloge fixée : `vi.useFakeTimers({ toFake: ['Date'] })`, `vi.setSystemTime(…)` avant la première écriture, une heure plus tardive (d'au moins une seconde) avant la seconde ; `vi.useRealTimers()` dans un `afterEach` (ou un `finally`). Seul `Date` est simulé : `fake-indexeddb` et les promesses gardent leurs minuteries. Si l'attente servait aussi à laisser passer une promesse, garder un `await` qui ne dépend pas de l'heure. Les attentes (`expect`) ne changent pas. Commentaire : « Horloge fixée : le test ne dépend plus de la finesse de l'horloge (audit de fin de phase 4 bis, M-8). »
  2. `index.css`, `.stop-seance` : `min-height: 64px` (au lieu de 48 px) ; commentaire « 64 px : action de séance, doigts magnésiés (RU-02, audit de fin de phase 4 bis, M-10). » Rien d'autre ; le « Stop » du chrono garde ses 76 px.
- **Tests** : aucun test nouveau ; les trois tests corrigés gardent leur nom et leurs attentes.
- **Contre-épreuve** : (M-8) recréer hors du dépôt la configuration de l'audit (« Fichiers de configuration du point 4 » de `resultat-tests-instables.txt`), avec `advanceTimeDelta: 20` (le pas de 20 ms qui faisait tomber les trois tests) et `root` = la copie de travail ; lancer la suite pour les cinq heures du point 5 → 0 échec à chaque fois (avant : 1 à 3) ; puis `npm run test` cinq fois de suite. (M-10) `seance-largeurs.mjs` → « stop » : hauteur=64 aux cinq largeurs (avant : 48) ; `chrono-fond.mjs` → 76 px, inchangé ; `zones-stop-defile.mjs` → le « Stop » collant ne passe jamais sous l'encoche.
- **Critères** : (1) les trois tests ne dépendent plus du temps qui passe ; la contre-épreuve à pas de 20 ms passe ; (2) à 360, 390, 768, 1024 et 1280 : « Stop, ça fait mal » fait 64 px en haut des séances solo, en groupe (mini-bloc compris) et en bref ; collé en haut pendant le défilement, il ne cache ni le titre de l'étape en cours ni un bouton focalisé (RU-14) ; rien sous l'encoche (RU-13, en émulation) ; (3) aucune couleur en dur ; (4) build, test ; ligne « AUD4B-07 » au README, en dernier.

---

# Points où Arthur agit

| Quand | Action | Guide |
|---|---|---|
| Entre les vagues 2.1 et 2.7 | Créer l'adresse Gmail dédiée ; créer le compte et le projet Supabase ; coller le script SQL et la vérification ; s'inscrire sur la liste d'invités ; régler la connexion par code, les modèles d'e-mail « Get me to 9a » et l'envoi par Gmail ; copier les deux valeurs publiques dans GitHub et dans `.env.local` (environ 1 h 15) | [`docs/supabase.md`](supabase.md), étapes 0 à 8 (écrit par F2-03 ; source : `docs/architecture-v2.md` § 9) |
| Après la vague 2.7 (F2-07) | Première connexion ; essai avec une adresse non invitée | `docs/supabase.md`, étape 9 |
| Après la vague 2.9 (F2-10) | Essai téléphone et ordinateur ; test d'isolement à deux comptes | `docs/supabase.md`, « Test d'isolement » |
| Fin de phase 2 | Recette complète ; inviter les amis (une ligne SQL chacun) ; réinstaller l'app pour voir le nom « Get me to 9a » **seulement après une synchronisation vérifiée** (supprimer l'icône efface les données de l'appareil) | `docs/recette-phase-2.md` (F2-16), `docs/supabase.md`, « Inviter un ami » |
| Avant la phase 3 | Lancer puis valider la recherche sur les trous de la bibliothèque (B21) | Section suivante |
| Avant la vague 3.0 (consolidation 18/11) | Fait le 18/11 (F6, F7), reporté le 23/11 : niveau proposé selon les accents ; séance dure sans exercice comptée comme séance dure ordinaire | `docs/specs/niveaux-de-detail.md` § 8 |
| Fin de phase 3 | Construire un cycle complet à la main sur l'ordinateur | Fin de phase 3 ci-dessus |
| Fin de phase 4 | Suivre une vraie semaine ((pivot 30/11, H3) reportée à la fin de la phase 4 bis) | Fin de phase 4 ci-dessus |
| Avant la vague 4b.1 (pivot 30/11) | Répondre aux trois questions du cadrage (noms des destinations, séance renseignée après coup, début de la semaine réelle) ; en attendant, les recommandations sont appliquées | Phase 4 bis, « Questions pour Arthur » |
| Fin de phase 4 bis (pivot 30/11) | Mettre à jour l'app sur le téléphone, faire une sauvegarde, puis suivre et préparer une vraie semaine sur le téléphone seul, en notant ce qui est trop chargé | Fin de phase 4 bis ci-dessus |
| Avant la semaine réelle (consolidation 02/12, audit phase 4 bis) | Répondre aux trois questions de la vague 4b.7 (début de la semaine, reprise d'une séance interrompue, signaux d'arrêt regroupés dans la vue Cycle ; en attendant, les recommandations s'appliquent) ; quand la vague 4b.7 est en ligne : mettre à jour l'app, sauvegarder, valider le cycle s'il est encore en brouillon ; pendant la semaine, les trois parades qui restent | Phase 4 bis, vague 4b.7 et « Fin de phase 4 bis » |
| Avant la semaine réelle, quand la vague 4.4 est en ligne (consolidation 30/11) | Installer la mise à jour sur le téléphone **et** sur l'ordinateur avant toute résolution de douleur, tout changement du profil et tout transfert ; vérifier qu'aucune douleur résolue n'est revenue ; si le vrai cycle date d'avant AUD4-03, corriger ou recréer les séances ST-DOI-02 lestées | Fin de phase 4 ci-dessus, « Avant la semaine réelle » |
| Avant la vague 5.1 | Créer sa clé API Claude (expiration, limite de dépense) | `docs/cle-api.md` (écrit par C-06 ; source : `docs/architecture-v2.md` § 5.2) |
| Fin de phase 6 | Faire les tests de fin de phase en semaine 4 | Fin de phase 6 ci-dessus |
| À chaque fin de phase | Lancer l'audit Fable et le test réel | Encadrés « Fin de phase » |

(consolidation 26/11, décision G2) La ligne « Avant ou pendant la vague 4.3 : dire si la question du profil « Une douleur en ce moment ? » reste à côté des douleurs déclarées » est retirée : Arthur a tranché le 26/11 (décision G2 : remplacer par les douleurs datées). Mise en œuvre : G2-01 et G2-02, vague 4.3.

---

# Tâches bloquées par les trous de la bibliothèque

La recherche sourcée (B21 ; même méthode que la bibliothèque : recherche, vérification à la source, audit) porte sur : tests de fin de phase (T-01) ; échauffement court de 15 à 20 min (T-02) ; modules de 10 à 15 min, dont souplesse des hanches et bidoigts dédiés (T-03) ; fiches de groupe (T-04) ; résistance en voie (T-06) ; planche de gymnastique et front lever (T-08, B15) ; arqués à faible charge (T-09) ; peur de la chute en bloc (T-10). Référence : `docs/specs/entrainement/seances-types.md` C.4. Elle doit être finie avant la phase 3.

| Tâche | Ce qui attend | Peut démarrer avant ? |
|---|---|---|
| C-02 · Catalogue des objectifs spécifiques | Objectifs arqués, planche de gymnastique, front lever, peur de la chute en bloc, modules de 10 à 15 min | Oui avec les 5 objectifs qui ont déjà une fiche ; complétée après la recherche |
| C-08 · Catalogue des tests repères | Toutes les fiches de test (T-01) | Non |
| D-24 · Bilans | Les tests (par C-08) | Non |
| E-07 (règle P-09) | Fiches de test | Oui : P-09 reste inactive, c'est prévu |
| E-10, E-16 · Séances types | Échauffement court, résistance en voie, fiches de groupe | Oui ; une tâche de mise à jour du catalogue suivra la recherche (consolidation 18/11 : avec la recommandation de chaque séance ajoutée et, si besoin, les cases du tableau de G-02) |
| G-02, G-03 · Générateur (consolidation 18/11) | Les mêmes séances (résistance en voie surtout) | Oui : le générateur tourne avec le catalogue actuel ; les fiches hors génération ne sont jamais proposées |
| E-13 · Contexte de l'assistant | Les mêmes catalogues (moins de séances proposables pour un grimpeur de voie) | Oui |
