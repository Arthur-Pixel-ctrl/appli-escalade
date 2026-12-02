# Get me to 9a

(dépôt et adresse : `appli-escalade`)

Application d'entraînement à l'escalade : séances guidées avec chrono, séances en groupe à objectifs, programme par blocs de 4 semaines, mobilité et repères de nutrition.

Elle s'installe sur le téléphone comme une app (PWA) et fonctionne hors ligne. Les données restent sur l'appareil. Avec un compte (facultatif), elles se synchronisent entre téléphone et ordinateur.

Les contenus d'entraînement, de nutrition et de mobilité sont des repères généraux, pas un avis médical.

## État

| Lot | Contenu | État |
|---|---|---|
| 3.1 | Squelette de l'app, thème, navigation | Fait |
| 3.1 bis | Mise en ligne automatique (GitHub Pages) | Fait |
| 3.2 | Moteur de chrono (4 gabarits, sons, vibrations, écran allumé) | Fait |
| 3.3 | Séance guidée (solo), sur une séance d'exemple | Fait |
| 3.4 | Séance en groupe, saisie des blocs par couleur | Fait |
| 3.5 | Trois questions, débrief, enregistrement des séances, historique | Fait |
| 3.6 | Profil, premier lancement, sauvegarde des données | Fait |
| 4.1 | Bibliothèque de 60 protocoles, vérifiée à la source et auditée (`docs/verifications.md`, `docs/archives/audit-bibliotheque.md`) | Fait |

### Plan v2 (`docs/plan-v2.md`, liste des tâches : `docs/backlog-v2.md`)

Phase 2 (fondations) : la base de données est passée à la version 3, avec écriture unique, migration sans perte et sauvegarde complète. L'app accepte un compte facultatif (connexion par code e-mail), synchronise les séances entre téléphone et ordinateur, et a une mise en page ordinateur. Recette de fin de phase : [`docs/recette-phase-2.md`](docs/recette-phase-2.md).

| Tâche | Contenu | État |
|---|---|---|
| F2-01 | Moteur de séance indépendant de l'affichage (`src/moteur/`) | Fait |
| F2-03 | Script du serveur Supabase et guide d'installation (`supabase/`, `docs/supabase.md`) | Fait |
| D-01 | Polices et couleurs de l'identité « Topo », nom « Get me to 9a » | Fait |
| F2-02 | Modèle de données v2 : types, exemples, profil complété (`src/donnees/modele.ts`) | Fait |
| F2-06 | Client Supabase, sans effet tant que le projet n'est pas configuré (`src/compte/client.ts`) | Fait |
| D-02 | Composants de base « Topo » en CSS (fiches, étiquettes, avertissements, signaux d'arrêt) | Fait |
| F2-13 | Format de séance documenté pour une future montre (`docs/format-seance.md`) | Fait |
| F2-15 | Réveil automatique du projet Supabase, lundi et jeudi (`.github/workflows/reveil-supabase.yml`) | Fait |
| D-03 | Icônes, pastille de prise et encadré d'avertissement (`src/composants/`) | Fait |
| F2-04 | Base locale version 3 : nouvelles tables, écriture unique `ecrire()`, migration sans perte (`src/donnees/stockage.ts`) | Fait |
| D-04 | Fenêtre de confirmation et erreur d'enregistrement affichée dans l'écran (`src/composants/Confirmation.tsx`) | Fait |
| F2-05 | Profil : quatre prérequis facultatifs pour débloquer les exercices exigeants | Fait |
| F2-08 | Moteur de synchronisation, pas encore branché sur l'app (`src/synchro/`) | Fait |
| D-05 | Chrono plein écran : préparation sur encre, effort sur craie, repos sur résine | Fait |
| F2-12 | Accès au plan : dates des phases, statut des séances, fin du cycle, calculés à la lecture (`src/donnees/plan.ts`) | Fait |
| D-06 | Barre d'onglets avec icônes et nouvel écran Aujourd'hui (données d'exemple jusqu'à D-22) | Fait |
| F2-07 | Connexion par code reçu par e-mail, visible seulement une fois Supabase configuré (`src/ecrans/Compte.tsx`) | Fait, essai réel à faire |
| D-07 | Séance solo et séance en groupe au style « Topo », avertissement au-delà de 4 essais | Fait |
| F2-09 | Lien du compte et reprise des séances déjà sur l'appareil, sans rien effacer (`src/synchro/reprise.ts`) | Fait, essai réel à faire |
| D-08 | Trois questions, débrief, bilans par semaine et mises en garde au style « Topo » | Fait |
| F2-10 | Synchronisation automatique (démarrage, retour du réseau, après chaque écriture) et indicateur, active seulement avec un compte lié (`src/synchro/automatique.ts`) | Fait, essai réel à faire |
| D-09 | Profil, bienvenue (prénom demandé), chargement, icône « 9a » au style « Topo » | Fait |
| F2-11 | Sauvegarde complète (11 tables, sans clé API), rechargement des anciens fichiers, suppression du compte | Fait, suppression à essayer pour de vrai |
| F2-14 | Mise en page ordinateur (1024 px et plus) : barre du haut et rubriques, sans lancement de séance | Fait |
| D-21 | Bienvenue avec compte ou sans compte, « J'ai une sauvegarde » avant de créer le profil, bandeau hors ligne | Fait |
| F2-16 | Recette de fin de phase 2 et README (`docs/recette-phase-2.md`) | Fait |
| Audit 2 | Audit de fin de phase 2 (`docs/audits/audit-phase-2.md`) : 0 bloquant, 2 importants et 11 mineurs, tous corrigés | Fait |
| B21 | Recherche sur les trous de la bibliothèque, auditée (`docs/archives/recherche-b21/`) ; 27 fiches ajoutées à la banque d'exercices (9 proposables, 18 hors génération jusqu'à validation), zones de douleur « hanche » et « cheville » | Fait |
| N-01 | Niveaux de détail : types et fonction `niveauPropose` (proposition selon les accents des phases) | Fait |
| E-01 | Moteur de vérification : types et réglages par défaut (`src/regles/`) | Fait |
| C-02 | Catalogue des objectifs spécifiques (10, dont 4 à ajouter à la main seulement) | Fait |
| D-20 | Profil et réglages sur ordinateur : jours, lieux, règles, clé de l'assistant gardée sur l'appareil | Fait |
| E-02 | Moteur de vérification : fonctions de base et adaptateur de la bibliothèque | Fait |
| E-10 | Catalogue des 26 séances types (avec leur recommandation d'une ligne) et des 21 objectifs de groupe | Fait |
| E-03 à E-08 | Moteur de vérification : séance (S-01 à S-26), semaine (W-01 à W-19), jour (J-01 à J-07), plan (P-01 à P-15) | Fait |
| D-14 | Plan sur ordinateur : vue 12 semaines, fenêtre « Nouveau cycle » avec niveau de détail proposé selon les accents | Fait |
| C-01 | Passerelles entre le plan, la banque d'exercices et le moteur ; résumés des niveaux Simple et Grandes lignes | Fait |
| D-15 | Plan sur ordinateur : vue phase (4 semaines × 7 jours), ajouter, copier, déplacer, recopier une semaine | Fait |
| G-02 | Semaines types du générateur (2 à 5 séances, 6 accents) et accents de départ selon le profil | Fait |
| E-17 | Plafond de résistance en voie (W-20 : 1 par semaine en profil bloc, 2 en voie) et avertissements distincts par sujet | Fait |
| D-11 | Bibliothèque sur ordinateur : banque d'exercices filtrable (qualité, terrain, durée, prérequis, preuve, groupe), étiquette « À la main seulement » | Fait |
| E-09 | Moteur de vérification : point d'entrée unique (`src/regles/index.ts`), dédoublonnage, les 18 cas d'exemple vérifiés de bout en bout | Fait |
| E-16 | Les 26 séances types et leurs 3 variantes passent le moteur sans avertissement, aux trois niveaux de détail | Fait |
| G-01 | Banque d'exercices : tri commun (disponible, ou indisponible avec sa raison : à vérifier, test, prérequis, douleur, lieu) | Fait |
| D-12 | Fiche d'exercice en panneau latéral : consigne, prérequis, sécurité, source ; réglages bornés pour l'essai du chrono | Fait |
| G-03 | Générateur de plan : cycle de 12 semaines pioché dans la banque, semaine 4 allégée, vérifié par le moteur (aucun avertissement fort pour 6 accents × 2 à 5 séances), toujours en brouillon | Fait |
| E-18 | Un exercice écrit seulement dans les grandes lignes est contrôlé (prérequis, douleurs, récupération) ; information S-27 si grandes lignes et étapes ne correspondent pas | Fait |
| E-14 | Consignes (prompt système) de l'assistant IA, recopiées mot pour mot de la spécification (`src/assistant/promptSysteme.ts`) | Fait |
| D-16 | Plan sur ordinateur : vue semaine (rail de la bibliothèque, 7 jours, séances types proposées d'abord) et fiche de séance (dureté, qualité, effort prévu, étapes, version groupe avec objectifs types) ; tout se fait au clavier | Fait |
| SPEC-PROMPT | Consignes de l'assistant corrigées : il ne choisit jamais le niveau de détail (règle F-10) ; repères d'assiette rattachés à leur source, chiffre de boisson non vérifié retiré | Fait |
| E-11 | Format des réponses de l'assistant et contrôle avant affichage (A-01 à A-07, F-1 à F-10) | Fait |
| D-25 | Nouveau cycle : rappel des jours et lieux du profil, accents préremplis selon le profil, niveau proposé selon les accents, « Proposer un plan » (cycle complet en brouillon, vérifié par le moteur) ou « Commencer vide » | Fait |
| D-13 | Créer un exercice personnel sur ordinateur : formulaire avec aperçu en direct, « Essayer le chrono », référence de livre (titre et page, sans rien recopier), questions de sécurité où « Je ne sais pas » compte comme oui | Fait |
| D-17 | Glisser-déposer dans le plan, à la souris et au doigt : une fiche du rail vers un jour ou une séance, les étapes dans une séance, une séance d'un jour à l'autre dans la vue Phase ; Échap annule ; tout reste faisable au clavier | Fait |
| D-18 | Avertissements de sécurité en direct dans le plan : résumé en tête de semaine, repère et ligne surlignée sur la séance, repère ambre dans les vues Phase et 12 semaines, « Pourquoi ? » (source), « Décaler au lendemain » pour les 48 h, « Je garde ce choix » ; rien n'est bloqué | Fait |
| D-19 | Tableau de bord sur ordinateur : sans cycle (trois départs), cycle en cours (semaine, prochaine séance au niveau affiché, avertissements ouverts), cycle terminé ; « Ouvrir la semaine en cours » mène à la vue Semaine ; la rubrique reste ouverte au rechargement | Fait |
| D-26 | Fiche de séance aux trois niveaux sur ordinateur : « Comme le cycle », Simple (recommandation, durée, exercice principal), Grandes lignes (1 à 5 parties), Détaillé (étapes) ; changer de niveau n'efface rien ; S-26 et S-27 avec leurs boutons | Fait |
| AUDIT-3 | Audit de fin de phase 3 (Opus, effort élevé) : prêt pour l'essai réel, avec réserves ; 0 bloquant, 1 important, 12 mineurs (`docs/audits/audit-phase-3.md`) | Fait |
| CORR-MOTEUR, CORR-ECRANS, CORR-TEXTES | Corrections directes de l'audit : I-1, M-1, M-4, M-5, M-9, M-10, M-11, M-12 (annonce clavier) | Fait |
| SPEC-AUDIT3 | Conception des autres corrections et vague 3.12 (Opus, effort extra-élevé) | Fait |
| AUD3-01 | Moteur : séance liée de W-01, prérequis non renseignés de S-03, S-01 d'un exercice principal | Fait |
| AUD3-02 | Messages S-21, P-11 et P-01 sans identifiant technique (`NOMS_MARQUEURS`) | Fait |
| AUD3-03 | Exercice personnel : « Bidoigts ? » séparé de « Arqué ou trous ? » | Fait |
| AUD3-04 | Profil non renseigné : ligne « Ton profil ne dit pas encore » avec « Compléter mon profil », S-03 identiques regroupés | Fait |
| AUD3-05 | Étiquette « Réglage estimé » (au lieu de « À vérifier ») et messages du moteur affichés tels quels | Fait |
| D-22 | Téléphone : « Aujourd'hui » et « Programme » branchés sur le cycle validé en cours (jamais un brouillon), séance au niveau affiché, séance lancée depuis le plan reliée à son débrief, séance manquée non rattrapée, plus aucune séance d'exemple | Fait |
| D-27 | Téléphone : séance en bref pour les niveaux Simple et Grandes lignes (chrono libre, repos, « Stop, ça fait mal » collé en haut, « Voir la fiche »), rappel de sécurité du bloc dans les trois écrans de séance | Fait |
| C-05 | Téléphone : déplacer une séance (jours permis à partir d'aujourd'hui, jamais une séance manquée) ou la sauter (avec confirmation, annulable) ; avertissements autour de la séance affichés sans bloquer ; « dernière modification gagne » testée | Fait |
| C-03 | Téléphone : forme du jour (cinq notes, sommeil facultatif) et contrôles du jour (J-01 à J-07, S-04 à S-06) dans une seule pile, signaux d'arrêt d'abord, aussi les jours sans séance | Fait |
| C-04 | Douleurs déclarées et datées (Profil sur téléphone et ordinateur, après une séance) : zones, signes d'alerte (une seule liste), conduite de réduction, aucun diagnostic ; « Marquer comme résolue » avec confirmation ; S-04 à S-06 et J-05 dans Aujourd'hui | Fait |
| D-28 | Téléphone : mini-bloc des séances de groupe joué avant ou après le groupe (chrono, « Stop, ça fait mal »), ses étapes enregistrées et montrées au débrief avec les blocs | Fait |
| G2-01 | Décision G2 : la question du profil disparaît (téléphone et ordinateur) ; au premier écran, les zones cochées deviennent des douleurs datées du jour ; les zones déjà notées sont reprises une seule fois, avec une date prudente | Fait |
| G2-02 | Décision G2 : l'ancien champ des douleurs du profil est retiré du moteur et de l'assistant ; les règles lisent seulement les douleurs déclarées (aucune douleur perdue, S-04 à S-06 et J-05 testés) | Fait |
| AUDIT-4 | Audit de fin de phase 4 (Opus, effort élevé) : prêt pour la semaine réelle, avec réserves ; 0 bloquant, 1 important, 3 mineurs (`docs/audits/audit-phase-4.md`) | Fait |
| SPEC-AUDIT4 | Conception des corrections de l'audit de phase 4 et vague 4.4 (Opus, effort extra-élevé) | Fait |
| AUD4-03 | Catalogue : chaque variante a sa recommandation et un nom lisible ; ST-DOI-02 devient « Suspensions max + bloc limite » | Fait |
| AUD4-01 | Reprise des douleurs stable entre appareils : dates fixes tirées de l'ancien profil, une douleur résolue ne se rouvre plus et un changement du profil n'est plus perdu (fichier ou synchronisation) | Fait |
| AUD4-02 | Moteur : S-04 et S-06 contrôlent aussi les objectifs de groupe (par exemple « 3 blocs à ta limite » avec une douleur aux doigts) | Fait |
| AUD4-04 | Ordinateur, vue Semaine : « Faite », « Sautée » ou « Manquée » sur les séances passées (rien sur celles à venir) ; menu des séances types avec le nom lisible des variantes | Fait |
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
| AUD4B-07 | Tests à l’horloge fixée (plus de test instable) ; « Stop, ça fait mal » à 64 px sur les écrans de séance (M-8, M-10) | Fait |
| Phase 4 bis | Organisation par usage : corrections de l’audit (AUD4B-01 à AUD4B-07), puis semaine réelle sur le téléphone seul | En cours |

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
```

Pour tester les comptes, copier `.env.exemple` en `.env.local` et y mettre les valeurs du projet Supabase (voir `docs/supabase.md`). Sans ce fichier, l'app fonctionne sans compte.

## Où trouver quoi

| Dossier ou fichier | Rôle |
|---|---|
| `src/main.tsx` | Point d'entrée : démarre l'app |
| `src/App.tsx` | Structure générale et barre d'onglets |
| `src/ecrans/` | Un fichier par écran |
| `src/donnees/seanceExemple.ts` | La séance d'exemple et la forme d'une étape |
| `src/donnees/seanceGroupeExemple.ts` | Les objectifs de groupe d'exemple |
| `src/donnees/bibliotheque/` | La bibliothèque de protocoles, un fichier par qualité, testée |
| `src/donnees/profil.ts` | La forme du profil du grimpeur |
| `src/moteur/` | Le moteur de séance, sans affichage (testé) |
| `src/compte/` | Connexion par code, client Supabase, session |
| `src/synchro/` | Synchronisation entre téléphone et serveur, reprise des séances |
| `src/miseEnPage/` | Mise en page téléphone et mise en page ordinateur (bascule à 1 024 px) |
| `src/donnees/base.ts` | La base de données sur le téléphone et l'enregistrement d'une séance |
| `src/donnees/modele.ts` | Forme des données v2 (séances, plan, profil) |
| `src/donnees/stockage.ts` | Écriture unique des données, sauvegarde et rechargement |
| `src/donnees/plan.ts` | Dates des phases et statut des séances, calculés à la lecture |
| `src/donnees/debrief.ts` | Calculs du débrief (charge, semaine, blocs par couleur), testés |
| `src/donnees/salles.ts` | Les salles et leurs couleurs de blocs |
| `src/chrono/sequence.ts` | Calcul du chrono : phases d'effort et de repos, testé |
| `src/chrono/useChrono.ts` | Fait tourner le chrono dans un écran |
| `src/chrono/signaux.ts` | Bips, vibrations, écran qui reste allumé |
| `src/index.css` | Thème : couleurs, police, composants de base |
| `vite.config.ts` | Configuration de la construction et de l'installation sur téléphone |
| `supabase/` | Script SQL de la base serveur et sa vérification |
| `docs/archives/modele-donnees.md` | Modèle de données de l'app (version 1, remplacée) |
| `docs/architecture-v2.md` | Architecture de la phase 2 |
| `docs/supabase.md` | Guide pas à pas du serveur Supabase |
| `docs/format-seance.md` | Format de séance documenté pour une future montre |

## Technique

React, TypeScript, Vite. Stockage local avec Dexie (IndexedDB) : les séances restent sur l'appareil. Tests avec Vitest. Comptes et synchronisation avec Supabase : connexion par code envoyé par e-mail, et une table de documents protégée par des règles d'accès (une personne ne voit que ses données).
