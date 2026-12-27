# Get me to 9a

(dépôt et adresse : `appli-escalade`)

Application d'entraînement à l'escalade : préparer son cycle, suivre une séance guidée (chrono, décompte des séries), des séances en groupe à objectifs, renseigner ses séances et voir sa progression. Tout se fait sur téléphone, iPad ou ordinateur.

Elle s'installe comme une app (PWA) et fonctionne hors ligne. Les données restent sur l'appareil. Avec un compte (facultatif), elles se synchronisent entre appareils.

Les contenus d'entraînement, de nutrition et de mobilité sont des repères généraux, pas un avis médical.

**Pour développer** : lire d'abord [`docs/contexte.md`](docs/contexte.md) (l'app aujourd'hui, où on en est, pourquoi elle est comme ça), puis `CLAUDE.md`.

## État

Phases 0 à 4 faites (fondations, construire son plan, suivre le plan). Phase **4 bis, organisation par usage**, en cours. Feuille de route : [`docs/plan-v2.md`](docs/plan-v2.md) ; tâches à faire : [`docs/backlog-v2.md`](docs/backlog-v2.md) ; tâches faites : [`docs/archives/backlog-v2-historique.md`](docs/archives/backlog-v2-historique.md) et [`docs/archives/historique-taches.md`](docs/archives/historique-taches.md).

| Tâche | Contenu | État |
|---|---|---|
| TRI-1 | Pivot du 30/11 : tri du dépôt, documents dépassés rangés dans `docs/archives/`, code mort supprimé | Fait |
| CADRAGE-PIVOT | Pivot du 30/11 (décisions H1 à H3) : tout se fait sur tous les appareils, en trois espaces (faire, suivre, préparer) ; règles d'UX vérifiables pour le téléphone ; phase 4 bis découpée en 14 tâches (`docs/specs/design/organisation-par-usage.md`) | Fait |
| PIV-01 | Composants communs pour toutes les largeurs : repli (sur téléphone, une ligne qui dit ce qu'elle cache, avec ses nombres), feuille du bas, en-tête de page avec retour | Fait |
| PIV-02 | Accueil carrefour, calculs : état du jour (8 cas), signaux d'arrêt de la semaine sans doublon, ligne « Mon plan » | Fait |
| PIV-03 | Progression (ancien historique) avec le résumé de la semaine, et « Renseigner une séance » faite sans l'app : elle compte dans le plan, une seule fois (décision H5) | Fait |
| PIV-04 | Une seule navigation à toutes les largeurs : Aujourd’hui · Plan · Progression · Profil, barre en bas sur téléphone, en haut à partir de 600 px ; une séance peut se lancer sur grand écran | Fait |
| PIV-05 | Plan : le cycle en cours d’abord, « Tu prépares aussi … » pour l’autre ; deux chemins pour préparer un cycle (avec l’entraîneur, sur mesure) ; la page Exercices s’ouvre depuis le Plan | Fait |
| PIV-06 | Plan sur téléphone : la semaine en liste de jours, une page par séance (lancer, déplacer, sauter, annuler le saut, renseigner) ; mêmes actions au pied des fiches sur grand écran ; l’ancien écran Programme disparaît | Fait |
| PIV-07 | Accueil carrefour à toutes les largeurs : la séance du jour à un toucher (aussi sur ordinateur), les signaux d’arrêt de la semaine en tête, « Mon plan » et « Ma progression » ; huit états (pas de plan, brouillon, à venir, séance, faite, repos, terminé, réception) | Fait |
| PIV-08 | Retour du système (bouton Android, « Précédent ») : il ferme la page, la feuille ou le panneau ; pendant une séance il demande « Quitter la séance ? », aucune séance perdue | Fait |
| PIV-09 | Vue Phase sur téléphone : quatre semaines repliées avec leur résumé, actions d’une séance dans une feuille (ouvrir, déplacer, copier, retirer), sans glisser | Fait |
| PIV-10 | Vue Cycle sur téléphone : en-tête avec « Ouvrir la semaine », réglages du cycle et phases repliés ; menus à 16 px (plus de zoom de Safari) | Fait |
| PIV-11 | Exercices sur téléphone : filtres dans une feuille, fiche en plein écran, exercice perso en une colonne (questions de sécurité toujours visibles) | Fait |
| PIV-13 | Un seul Profil à toutes les largeurs : résumé en tête, « Mon profil », douleurs, règles, entraîneur, compte et données en sections (repliées sur téléphone) ; plus aucun texte qui nomme un appareil | Fait |
| PIV-12 | Modifier une séance sur téléphone : éditeur en pleine page (sans glisser, actions d’étape dans une feuille), « Ajouter un exercice » et « Remplacer » dans une feuille, à toutes les largeurs | Fait |
| PIV-14 | Textes, commentaires et noms : plus de « bureau » ni de « téléphone » (dossiers `plan/` et `exercices/`), styles inutiles retirés, apostrophes typographiques partout, mêmes mots et mêmes retours à toutes les largeurs | Fait |
| AUDIT-4BIS | Audit de fin de phase 4 bis (Opus, effort élevé ; Fable sans crédits) : prêt pour la semaine réelle, avec réserves ; 0 bloquant, 4 importants, 11 mineurs (`docs/audits/audit-phase-4-bis.md`) | Fait |
| SPEC-AUDIT4BIS | Conception des corrections (Opus, effort extra-élevé) : vague 4b.7, 7 tâches AUD4B-01 à AUD4B-07 ; M-3, M-11 et la reprise d’une séance interrompue reportés | Fait |
| AUD4B-04 | « Avant de commencer » : une séance lancée depuis le Plan montre d’abord les contrôles du jour (douleur, forme, 48 h), sans jamais bloquer ; rien à dire, elle part au premier toucher (I-3) | Fait |
| AUD4B-02 | Vue Semaine : « Ajouter une séance » part d’aujourd’hui, plus d’ajout sur un jour passé ; une séance d’un cycle en brouillon ne se lance plus et affiche « Brouillon » (I-2, M-4) | Fait |
| AUD4B-01 | Vue Cycle : signaux d’arrêt regroupés (nombre en tête, repère sur chaque semaine, « Ouvrir la semaine »), en entier dans la semaine et sur la séance (décision H8) ; texte de « Valider le cycle » ; « Précédent » ferme ses fenêtres (I-1, M-9, M-1, I-4) | Fait |
| AUD4B-03 | Vue Phase : « Ajouter une séance » part d’aujourd’hui ; sur téléphone, un bouton par jour libre à venir dans chaque semaine, comme les « + » du grand écran (I-2, M-2) | Fait |
| AUD4B-05 | Carrefour : seuls les signaux d’arrêt des séances d’aujourd’hui et à venir en tête ; « Séance de … pas faite » et l’invitation au compte passent sous les boutons de la séance du jour (M-7, M-5) | Fait |
| AUD4B-06 | Retour du système : « Précédent » ne quitte plus l’app depuis un écran ouvert ; une saisie non enregistrée demande confirmation ; une confirmation se ferme au retour ; plus de « Précédent » sans effet après un rechargement (I-4, M-6) | Fait |
| AUD4B-07 | Tests à l’horloge fixée (plus de test instable) ; « Stop, ça fait mal » à 64 px sur les écrans de séance (M-8, M-10) | Fait |
| SPEC-REPRISE | Conception de la reprise d’une séance interrompue (Opus) : rouvrir la séance là où elle en était, fiche « Séance pas terminée » au carrefour au-delà de 3 h ; vague 4b.8, 4 tâches REP-01 à REP-04 (`docs/archives/reprise-seance.md`) | Fait |
| REP-01 | Reprise d’une séance : le document de la séance en cours (table `appareil`, jamais synchronisée) et ses fonctions pures : seuil de 3 h, temps fermé, durée arrêtée, date du début (H10) | Fait |
| REP-02 | Reprise d’une séance : les trois écrans de séance reprennent un état (`etatInitial`), préviennent à chaque changement (`onChangement`), rouvrent les mises en garde après « Stop » et annoncent la reprise (H10) | Fait |
| REP-03 | Reprise d’une séance : l’app garde la séance à chaque changement (et en quittant le premier plan), la rouvre si moins de 3 h, l’efface à l’enregistrement ou en quittant, date la séance du jour de son début ; lancer une autre séance demande confirmation (H10) | Fait |
| REP-04 | Reprise d’une séance : au carrefour, la fiche « Séance pas terminée » (terminer et l’enregistrer, la reprendre, l’abandonner) au-dessus de la séance du jour, et l’information quand une séance gardée était illisible (H10) | Fait |
| SPECS-A-JOUR | Spécifications réécrites à l’état actuel, sans leurs amendements empilés ; backlog réduit aux tâches ouvertes (phase 5 et au-delà), l’ancien et les fichiers de tâches dans `docs/archives/` | Fait |
| ECARTS-0812 | Quatre écarts specs-code corrigés : arrêts des séances passées en entier dans « Avertissements ouverts » ; J-07 lit la dernière séance qui note la peau ; accueil sans nom d’appareil ; suppression du compte décrite comme le code la fait | Fait |
| MOT-01 | Un plan qui change sans échec (H13) : « Manquée » devient « Pas faite » (« Rien à rattraper : la suite du plan t’attend. ») ; nouveau statut « Remplacée » (séance libre du même jour ou du lendemain, ne compte pas deux fois dans les quotas) ; Progression et le carrefour : « Cette semaine : {n} séances · charge {c} » et « {r} semaines d’affilée avec au moins une séance » | Fait |
| SPEC-PHI | Philosophies de plan (H15 à H17) : « Linéaire, une qualité après l’autre » (présélectionné au premier cycle, filet minimal : technique, une séance dure, antagonistes) ou « Accent tournant » au choix dans O-13 ; blocs remis à plus tard. Spécifié, codé par PHI-03 | Fait |
| TEST-01 | Bilan de départ (H14) : trois fiches de test sans lest ni capteur, `test-suspension-poids-du-corps-30mm`, `test-powerslap` (effort maximal) et `test-blocs-reperes` ; jamais générées, sans poutre choisie exigée | Fait |
| TEST-02 | Bilan de départ et de fin (H14) : écran « Bilan » (tests dans l’ordre de passage, résultats gardés au fur et à mesure, chronomètre, départ → fin), « Terminer mon bilan » par les trois questions ; rappel sur Aujourd’hui et annotation dans Nouveau cycle ; un résultat de moins de 28 jours sert de départ (`src/ecrans/Bilan.tsx`, `Bilan.outils.ts`) | Fait |
| UX-01 | Moins d’informations par écran (H18, retour de la semaine d’essai) : « Nouveau cycle » en écrans successifs (début, séances, phases) puis un récapitulatif avec « Changer » ; vue Cycle : séances, détail, accent et objectif lus comme des informations, choix après « Changer », semaines réglées à la demande ; Profil sur deux colonnes en grand écran, douleurs en une ligne, facultatif et exercices exigeants à la demande, tractions remplies par le bilan | Fait |
| UX-02 | « Stop, ça fait mal » seulement pendant l’effort (H19) : étapes d’essais ou de chrono, séance en bref démarrée, chrono, groupe et bilan ; plus pendant l’échauffement ni le retour au calme | Fait |
| UX-03 | Objectifs spécifiques du cycle (H20) : « À travailler pendant le cycle » dans l’en-tête de la vue Cycle, deux au plus, parmi ceux des accents du cycle ; plus de liste par phase (enregistrés sur chaque phase pour le moteur) | Fait |
| UX-04 | « Stop, ça fait mal » discret en séance libre et en groupe (H22) : bouton second brique au pied de l’écran au lieu du grand bouton collé en tête | Fait |
| UX-05 | « Nouveau cycle » et vue Cycle alignés sur H21 : plus de choix « Détail des séances » à la création ; dans la vue Cycle, « Pendant les séances » à deux choix (pas à pas ou en bref), comme sur la page d’une séance | Fait |
| C-06 | Entraîneur virtuel, appel à Claude : `src/assistant/appel.ts` (appel direct, erreurs traduites, la clé n’apparaît jamais dans un message ni la console, `verifierCle`), `cout.ts` (coût estimé, prix revérifiés le 13/12), guide `docs/cle-api.md`, politique de sécurité du contenu dans `index.html` (connexions limitées à l’app, Supabase et l’API Claude), « Vérifier la clé » et conseils à la saisie dans le Profil | Fait |
| E-12 | Du brouillon de l’entraîneur au plan vérifiable : `src/assistant/developperBrouillon.ts` (cycle, phase, semaine, ajustement ; semaines allégées par `allegerSeance`, modules suspendus sauf mobilité et prévention, A4-7) | Fait |
| SPEC-H23 | L’entraîneur passe d’abord par le copier-coller avec le compte Claude de chacun, la clé API devient une option (H23) : `assistant-ia.md` D.11, O-10, § 13 de l’organisation par usage, `architecture-v2.md` § 3 et § 5 ; deux tâches au backlog (CC-01, CC-02), D-23 et E-15 ajustées | Fait |
| CC-01 | Copier-coller (H23), sans écran : `src/assistant/copierColler.ts` (`assemblerDemande`, `extraireReponse`, `messageDeCorrection`) et `demandeEnAttente.ts` (la demande copiée survit à la fermeture de l’app, sur l’appareil seulement) | Fait |
| CC-02 | Profil, « Entraîneur virtuel » : choix « Comment joindre l’entraîneur » (copier-coller par défaut, ou clé API) enregistré dans `Reglages.assistantMode` (`modeDepuis`, `enregistrerMode`, sans toucher aux règles, au modèle ni à la clé) ; la clé, sa vérification et le modèle ne s’affichent qu’avec la clé API ; relevé RU à 390, 768 et 1280 px | Fait |
| SEM-01 | Refonte de la semaine et de la page de séance (H21) : une seule façon de lire une séance (qualité, dureté, durée, nombre d’exercices, profil d’intensité), la page montre les parties et leurs exercices ; « Pendant la séance : pas à pas ou en bref » remplace « Comme le cycle » et les trois niveaux sur la séance ; un « + » par jour remplace « Ajouter une séance » (`docs/specs/design/refonte-semaine.md`) | Fait |
| PHI-01 | Doigts sans poutre et technique sur terrain exigeant (H11, H12) : fiches `doigts-bloc-reglettes`, `technique-bloc-limite-habilete`, `test-grille-technique` ; séances ST-DOI-06 (et variante `entretien`), ST-TEC-04, variante `reglettes_entretien` de ST-PUI-02 ; grille technique en dernier au bilan ; le générateur n’est pas modifié | Fait |
| PHI-02 | Poutre au choix et technique en phase 1 (H11, H12) : `Profil.poutreChoisie` et `poutreEffective()`, question dans le Profil et à l’étape « poutre » de Nouveau cycle ; accents de départ du nouveau tableau A.2 ; sans poutre, ST-DOI-06 et `reglettes_entretien` à la place de la poutre, jamais de fiche de poutre ; phase technique avec une séance dure par semaine de charge ; prompt système et contexte de l’assistant | Fait |
| PHI-03 | Philosophie du cycle (H15, H16) : `Cycle.philosophie` (absente = accent tournant), étape « organisation » de Nouveau cycle (présélection selon A1b-2, ligne « pourquoi ») et réglage « Organisation » de la vue Cycle ; `accentsDeDepart` suit le tableau linéaire ; en linéaire, semaines types sans séance d’entretien, technique glissée au début de chaque séance de grimpe, une séance dure et des antagonistes chaque semaine ; W-13 ne porte que sur l’accent, nouvelle information W-21 « pas de séance dure » ; prompt système et contexte de l’assistant | Fait |
| E-13 | Contexte envoyé à l’assistant (`src/assistant/contexte.ts`) : `construireContexte` (profil, plan en cours, 4 dernières semaines, tests, forme, douleurs ouvertes, banque triée par `trierFiches`, poutre écartée si elle n’est pas choisie, séances types, objectifs) et `idsAutorisesDepuis` ; aucun poids du corps ni prénom. Sans écran | Fait |
| UX-06 | Retours d’Arthur du 13/12 : trois questions, débrief et bilan en mise en page large (colonne de 720 px à partir de 600 px, deux colonnes à partir de 1 024 px) ; bilan : tractions propres toujours proposées pour mesurer les tractions, traction lestée ajoutée dès 10, grille technique notée point par point avec total calculé, suspension au poids du corps sur 20 mm (H24, `test-suspension-poids-du-corps-20mm`, 30 mm gardé pour comparer un départ) | Fait |
| Phase 4 bis | Organisation par usage : corrections de l’audit (AUD4B-01 à AUD4B-07), puis semaine réelle sur le téléphone seul | En cours |
| E-15 | Traitement d’une réponse de l’entraîneur (`src/assistant/traiterReponse.ts`) : `traiterReponse` (validation, développement, moteur, au plus une relance ; `messageRelance` qui s’enchaîne avec `messageDeCorrection`), `choisirMeilleure` ; un ajustement n’est jugé que sur les avertissements qu’il fait apparaître. Sans écran | Fait |
| C-07 | Du brouillon au plan, élément par élément (`src/assistant/elements.ts`, `appliquer.ts`) : `decouperEnElements` (phases, semaines, séances ou opérations, avec leur phrase de résumé), `accentsDuBrouillon` (pour `niveauPropose`), `appliquerElement` (documents à écrire et versions d’avant ; cycle brouillon avec trace de l’assistant, niveau et philosophie du cycle choisis à l’écran, jamais de niveau tiré de la réponse) et `annulerElement`. Sans écran | Fait |
| M-3 | « Mes cycles » (O-14) : fenêtre `MesCycles.tsx` (plein écran sous 600 px, centrée au-dessus) ouverte par « Voir » dans les réglages du cycle et par « · Mes cycles » dans l’en-tête dès trois cycles ; `groupesDeCycles` (En cours, Brouillons, À venir, Terminés, « Affiché »), « Ouvrir » rend le cycle choisi du Plan (un cycle arrêté aussi), `supprimerBrouillon` (suppression douce du brouillon, de ses phases, objectifs et séances prévues ; refuse un cycle validé ; séances réalisées intactes), confirmation `danger` sans nom d’appareil | Fait |
| D-23 | Panneau « Entraîneur virtuel » (O-10, `src/ecrans/plan/Assistant.tsx`, `Assistant.outils.ts` machine d’états pure, `Assistant.donnees.ts` chaîne contexte → demande → réponse → « Garder » / « Annuler », `src/composants/ElementProposition.tsx`, `src/styles/assistant.css`) : panneau de 404 px à droite sur large, page plein écran sous 1 024 px ; entrées « Avec l’entraîneur » (U-04) et bouton « Entraîneur » de l’en-tête du Plan ; copier-coller par défaut (demande copiée, « Ouvrir Claude », réponse collée, « Copier la correction », demande en attente relue à l’ouverture) et mode clé (coût avant l’envoi, « Arrêter », relance automatique unique, états pas de clé, clé refusée, crédit, hors ligne) ; tri élément par élément (Garder, Modifier, Rejeter, Annuler, « Garder tout ce qui reste », « Ne s’applique plus »), niveau du cycle choisi avant de garder (F6), organisation d’un brouillon de cycle présélectionnée comme dans « Nouveau cycle » et modifiable avant l’envoi, sources numérotées et « Lecture conseillée ». Rien n’est écrit sans « Garder ». « CLÉ ENREGISTRÉE ICI » remplace « CLÉ SUR CET APPAREIL ». | Fait |
| FRISE | Plan en calendrier sur une ligne (`src/composants/Frise.tsx`, `src/ecrans/plan/frise.outils.ts`, décision H25) : une case par jour, une couleur par type de séance et par cycle, légende qui filtre, fenêtre de séance avec « Déplacer » sur la frise ; mêmes couleurs dans Aujourd’hui, la semaine, la phase et Progression ; remplace la bande des 12 semaines | Fait |
| REFONTE-FRISE | Toute l’app autour de la frise (décisions H26 à H30, `docs/specs/design/refonte-frise.md`) : une page Plan au lieu d’« Aujourd’hui » et des vues Cycle, Phase et Semaine ; une fenêtre par jour, semaine, phase et cycle, avec la méthode de chaque phase ; « Remplacer par une séance libre » ; plus aucun panneau d’arrêt, une ligne « À savoir » ; frise et charge dans Progression ; audit et 36 corrections, dont une modification du plan qui pouvait se perdre | Fait |
| FRISE-MARGE | Avec un seul cycle, la frise garde la marge de la page à droite (retour d’Arthur) : collée au bord, elle semblait coupée | Fait |
| CARTE-EXERCICES | Les exercices en carte, sur le modèle de la frise (décision H31, `docs/specs/design/organisation-par-usage.md` § 7.10) : une ligne par type, une colonne par durée, une case par exercice (pleine = déjà fait, claire = à essayer, contour = pas pour toi en ce moment, cerclée = prévu) ; filtres d’un toucher, recherche, et « Ajouter à une séance » depuis la fiche. Code : `src/ecrans/exercices/` | Fait |
| SEANCE-LIBRE | Séance libre seul et en groupe sur le même écran (décision H32, `docs/specs/design/refonte-frise.md` § 3) : carte des blocs (`CarteBlocs`, `SaisieBlocs`), une ligne par couleur, une case par bloc, « + » et cases ouvrent la fenêtre d’un bloc ; seul garde son échauffement et note enfin ses blocs ; même carte pour les objectifs de groupe, « Renseigner une séance » et le débrief ; effort de 7 ou plus = séance dure ; relevé à 360, 390, 768 et 1280 px | Fait |
| COULEURS | Une seule palette (décision H33) : les types de séance et les cycles prennent les couleurs des blocs (`--bloc-*` dans `src/index.css`), traits fins foncés pour que le jaune se voie ; un test garde le thème et `src/donnees/salles.ts` d’accord ; relevé à 390, 768 et 1280 px | Fait |
| TESTS | « Mes tests » en tableau (décision H34, `docs/specs/design/organisation-par-usage.md` § 7.10) : une ligne par test, une colonne par bilan, le résultat dans la case ; fenêtre d’un test avec consigne, chrono plein écran (5 s pour se placer), « − » et « + », comparaison au bilan d’avant, passage au suivant ; correction et effacement d’un résultat ; résumé avant « Terminer mon bilan » ; tests hors bilan ; le bilan de départ n’est plus proposé plus de 28 jours avant le cycle. Code : `src/ecrans/bilan/` ; relevé à 360, 390, 768 et 1280 px | Fait |
| SANS-STOP | Bouton « Stop, ça fait mal » retiré du chrono et de toutes les séances (décision H35) : la douleur se déclare aux trois questions de fin, un « oui » ouvre les mises en garde avant le débrief ; une séance gardée par la version d’avant se reprend normalement | Fait |
| CYCLE-JOURS | Nouveau cycle : on choisit ses jours de séance, un jour sur deux proposé ; la date de la première séance s’affiche (décision H36) | Fait |
| CYCLE-GERER | « Valider le cycle » en tête de la page Plan, croix rouge pour supprimer tout cycle dans « Mes cycles » (H37) ; « Séance par séance » pour composer un cycle à la main (H38) ; séance de tests physiques proposée en début de cycle (H39) | Fait |
| EDITEUR-GLISSER | « Modifier la séance » refaite : la page Exercices (carte, recherche, filtres) ouverte à droite sur grand écran, une case ou un nom se glisse dans la séance (H41), « Annuler » après chaque geste, réglages repliés dessous (H40) | Fait |
| SEANCE-CARRES | Une séance se lit en petits carrés, un par exercice, avec les noms dessous : séance du jour, fenêtre du jour, page de la séance, et pendant la séance où ils se remplissent ; dans l’éditeur, on touche un carré pour le remplacer, le déplacer ou le retirer, ou on glisse un exercice dessus (H42) | Fait |
| APPUI-LONG | Dans « Modifier la séance », garder l’appui sur un carré ou un nom prend l’exercice pour le déplacer, sans gêner le défilement (H43) | Fait |
| SANS-PLUS-TOT | « Plus tôt » et « Plus tard » retirés de « Modifier la séance » ; au clavier, les flèches déplacent un carré (H44) | Fait |
| LOGO-ACCUEIL | Le logo et l’entrée « Plan » ramènent à l’accueil depuis toutes les pages ; une saisie non enregistrée demande d’abord confirmation (H45) | Fait |
| PROGRESSION-GRAPHIQUES | Progression : la frise remonte tout l’historique et montre la suite ; « Tes tests », avant et après sur un même graphique ; « Tes blocs », par couleur et dans le temps ; un profil d’essai pour montrer les écrans (H46) | Fait, validé par Arthur |
| SEANCES-REPLIEES | Progression : « Tes séances » repliée en bas de page, tests et blocs côte à côte sur grand écran, page qui ne glisse plus de côté sur petit écran (H47) | Fait |
| UN-SEUL-TRAJET | Renseigner une séance se fait seulement dans Plan et y revient ; Progression n’est plus qu’à regarder, sans « Cette semaine » ni bouton (H48) | Fait |
| DEBRIEF-UTILE | Débrief : ce qui ressort de la séance, l’effort face au prévu, un seul conseil, un mot à relire la prochaine fois et la suite, sans les charges (H49) | Fait, validé par Arthur |
| BLOCS-APRES-COUP | Renseigner après coup une séance du plan : ses blocs peuvent être notés, dans un repli facultatif, et nourrissent le débrief et « Tes blocs » (H50) | Fait, à valider par Arthur |

## Ouvrir l'app

Adresse : https://arthur-pixel-ctrl.github.io/appli-escalade/

À chaque enregistrement sur la branche `main`, l'app est testée, construite et mise en ligne automatiquement (onglet « Actions » du dépôt). Sur téléphone, ouvrir l'adresse puis « Ajouter à l'écran d'accueil » pour l'installer.

L'app installée vérifie les nouvelles versions à chaque ouverture. Quand il y en a une, un bandeau « Nouvelle version disponible » apparaît en haut des onglets : il suffit de le toucher. La date de la version en cours est affichée en bas de l'onglet Profil.

## Lancer l'app sur son ordinateur

Il faut Node.js 22 ou plus récent.

```bash
npm install     # installe les dépendances (une seule fois)
npm run dev     # lance l'app en local, adresse affichée dans le terminal
npm run test    # lance les tests
npm run build   # construit la version à mettre en ligne (dossier dist/)
npm run demo    # ouvre l'app avec un faux profil (dossier demo/), sans toucher aux vraies données
```

Pour tester les comptes, copier `.env.exemple` en `.env.local` et y mettre les valeurs du projet Supabase (voir `docs/supabase.md`). Sans ce fichier, l'app fonctionne sans compte.

## Où trouver quoi

| Dossier ou fichier | Rôle |
|---|---|
| `src/main.tsx`, `src/App.tsx` | Point d'entrée et structure générale |
| `src/miseEnPage/` | Une seule mise en page pour toutes les largeurs (bascule à 1 024 px), navigation, retour du système |
| `src/ecrans/` | Les écrans : séance du jour, séances, débrief, Progression, Profil ; `plan/` (la page Plan, ses fenêtres, la page et l'éditeur d'une séance) et `exercices/` (banque, fiche, exercice perso) |
| `src/composants/` | Composants communs (repli, feuille, en-tête de page, fiches, avertissements) |
| `src/styles/` | CSS propre à chaque zone ; le thème est dans `src/index.css` |
| `src/moteur/` | Le moteur de séance, sans affichage (testé) |
| `src/chrono/` | Calcul du chrono, bips, vibrations, écran allumé |
| `src/regles/` | Moteur de vérification (règles de sécurité) et générateur de plan |
| `src/assistant/` | Consignes et contrôle des réponses de l'assistant IA |
| `src/donnees/` | Modèle de données, écriture unique, sauvegarde, plan, niveaux, banque d'exercices (`bibliotheque/`), séances types, salles |
| `src/compte/`, `src/synchro/` | Connexion par code, client Supabase, synchronisation et reprise des données |
| `supabase/` | Script SQL de la base serveur et sa vérification |
| `docs/contexte.md` | Contexte de développement : à lire en premier |
| `docs/` | Plan, décisions, backlog, architecture, théorie ; `docs/specs/` pour le design et l'entraînement ; `docs/audits/` ; `docs/archives/` pour ce qui n'est plus une référence |

## Technique

React, TypeScript, Vite. Stockage local avec Dexie (IndexedDB) : les séances restent sur l'appareil. Tests avec Vitest. Comptes et synchronisation avec Supabase : connexion par code envoyé par e-mail, et une table de documents protégée par des règles d'accès (une personne ne voit que ses données).
