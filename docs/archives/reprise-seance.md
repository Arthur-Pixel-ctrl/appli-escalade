# Reprendre une séance interrompue (décision H10, vague 4b.8)

Spécification du 07/12/2026 (Opus). Elle fait foi pour la vague 4b.8 ; elle ne modifie aucune autre spécification, elle s'y
ajoute. Lire d'abord `docs/contexte.md`.

## 1. Le problème

Pendant une séance, tout l'état vit en mémoire (`App.tsx` : la vue ; `SeanceSolo`, `SeanceGroupe`, `SeanceEnBref` : l'état
du moteur). Si le téléphone ferme l'app (veille longue, appel, appareil photo, mise à jour, rechargement), la séance est
perdue : l'app rouvre sur l'accueil, rien n'est enregistré (preuve : `docs/audits/preuves-phase-4-bis/resultat-recharge-seance.txt`).
La seule parade est « Renseigner une séance » (U-02). H10 : la reprendre là où elle en était, avant la semaine réelle (H9).

## 2. Ce que voit le grimpeur

**R-1. Interruption courte (moins de 3 h depuis le dernier geste dans la séance) : l'app rouvre la séance directement.**
Même écran, même étape, mêmes blocs notés, mêmes parties cochées. En tête, une annotation sépia (pas un avertissement) :
« Séance reprise là où tu l'avais laissée. » (`role="status"`, disparaît au premier geste). Aucune question, aucun bouton
en plus : on reprend en un toucher de moins que si l'app ne s'était jamais fermée.

**R-2. Interruption longue (3 h ou plus), ou séance commencée un autre jour : l'app ne la rouvre pas d'elle-même.**
Au carrefour, une fiche « Séance pas terminée » se place **en tête de la partie 4** (§ 5.1 d'`organisation-par-usage.md`),
au-dessus de la séance du jour, sous les signaux (qui restent premiers) :

- titre : « Séance pas terminée » ; ligne : « {nom} · commencée {aujourd'hui | hier | lundi 7 déc.} à {18 h 40} » ;
  ligne chiffrée : « {n} étapes faites sur {m} » (solo, en bref) ou « {n} blocs notés » (groupe) ;
- « Terminer et l'enregistrer » (bouton second) : passe aux trois questions avec ce qui a été fait, durée arrêtée au
  dernier geste (§ 4, D-3) ;
- « La reprendre » (bouton second) : rouvre la séance comme en R-1 ;
- « L'abandonner » (bouton texte) : confirmation « Abandonner cette séance ? » / « Rien ne sera enregistré. » /
  « Abandonner » (danger) / « Rester ».

La séance du jour garde son bouton principal : un écran, une action principale.

**R-3. La séance était aux trois questions** (séance finie, réponses pas encore enregistrées) : même règle de 3 h ; R-1
rouvre les trois questions (réponses à redonner, elles ne sont pas gardées) ; R-2 propose « Terminer et l'enregistrer »
(mêmes trois questions) et « L'abandonner », pas « La reprendre ».

**R-4. « Stop, ça fait mal » avait été touché** (mises en garde ouvertes par-dessus la séance) : la reprise rouvre **les
mises en garde après douleur**, pas la séance. Sécurité : un signal de douleur n'est jamais perdu par une fermeture.

**R-5. Lancer une autre séance alors qu'une séance n'est pas terminée** (cas R-2) : confirmation « Une séance n'est pas
terminée » / « {nom}, commencée {quand}. La lancer quand même ? L'autre sera abandonnée. » / « Lancer quand même » /
« Rester ». « Rester » ne lance rien. Avertir sans bloquer.

**R-6. « Quitter la séance » confirmé** : la séance gardée est effacée (inchangé pour le grimpeur : « Elle ne sera pas
enregistrée. »).

## 3. Ce qui est gardé, et ce qui ne l'est pas

Gardé (assez pour reprendre et pour enregistrer) :

| Vue de `App` | Gardé |
|---|---|
| `seance_solo` | le `Lancement` (instantané, déjà autonome : il ne relit jamais le plan), `EtatSeanceSolo` |
| `seance_en_bref` | le `Lancement`, `EtatSeanceEnBref` (chrono libre compris : il se recalcule à l'heure réelle) |
| `mini_bloc` | le `Lancement`, `temps`, `blocs`, `minutesGroupe`, `EtatSeanceSolo` du mini-bloc |
| `seance_groupe` | le `Lancement`, `miniAvant`, `EtatSeanceGroupe` (blocs notés, objectif affiché) |
| `questions` | le `Brouillon`, `douleurInitiale` |

Et pour toutes : `commenceeLeMs` (premier lancement), `dernierGesteLeMs`, `douleurSignalee` (R-4), `versionFormat: 1`.

**Pas gardé**, exprès :

- **un chrono d'intervalles en cours** (`Chrono`, `useChrono`) : à la reprise, l'étape est toujours « en cours », chrono
  fermé ; on le relance. Raison de sécurité : des suspensions « faites » pendant que l'app était fermée n'ont pas été
  faites ; reprendre un chrono au milieu, sans signaux, serait trompeur ;
- les minuteurs de repos (`useRepos`), le compteur d'essais d'une étape « essais », la couleur et le nombre d'essais en
  cours de saisie dans « Noter un bloc », les fiches dépliées : rien de cela n'est enregistré dans la séance réalisée ;
- les `fiches` et `exercicesPerso` de `seance_en_bref` : relus à la reprise comme au lancement (`App.lancer`).

## 4. Décisions techniques

**D-1. Où** : table Dexie `appareil`, clé `seanceEnCours` (`lireAppareil`, `ecrireAppareil`, `effacerAppareil` de
`src/donnees/stockage.ts`). Cette table n'est jamais synchronisée ni exportée (architecture-v2 § 3.1 et § 5.2) : une séance
en cours appartient à l'appareil où elle se joue. **Pas de nouvelle version de la base**, rien à changer côté serveur.
Une seule séance en cours à la fois. Ce n'est pas une donnée calculable : la règle « rien de calculable n'est stocké » est
respectée.

**D-2. Quand on écrit** : à chaque changement de l'état gardé (vue de séance, état du moteur, `douleurSignalee`), avec
`dernierGesteLeMs = Date.now()` ; et une fois de plus à `visibilitychange` (passage en arrière-plan) et `pagehide`. Une
écriture qui échoue ne dérange pas la séance : rien ne s'affiche, l'écriture suivante réessaie (la séance passe avant).
**Quand on efface** : après l'enregistrement réussi des trois questions ; « Quitter la séance » confirmé ; « L'abandonner »
confirmé ; R-5 confirmé (remplacée par la nouvelle).

**D-3. Le temps fermé** : `aReprendre(s, maintenant)` rend `'rouvrir'` si `maintenant − dernierGesteLeMs < 3 h` et que le
jour local de `commenceeLeMs` est aujourd'hui, sinon `'proposer'`. À la reprise, le temps où l'app était fermée compte
**jusqu'à 15 min** (une veille, un appel) ; au-delà, l'excédent est retiré : `debutMs` (et le `departMs` d'un chrono libre
en marche) sont avancés de `(maintenant − dernierGesteLeMs) − 15 min`. « Terminer et l'enregistrer » (R-2) arrête la durée
à `dernierGesteLeMs`. Ces deux calculs sont des fonctions pures, testées.

**D-4. La date** : la séance réalisée est datée du **jour local de `commenceeLeMs`**, pas du jour de l'enregistrement
(`enregistrerSeance(brouillon, reponses, date)`, paramètre déjà utilisé par U-02). Sans cela, une séance de la veille
terminée le matin fausserait la règle des 48 h et les quotas.

**D-5. Lecture prudente** : au démarrage, une séance gardée illisible (`versionFormat` inconnu, champ manquant, vue
inconnue) est effacée, et le carrefour affiche une fois l'information « Une séance en cours n'a pas pu être reprise. Tu
peux la renseigner dans Progression. » (avertissement informatif, RU-04 : une phrase qui dit qu'une donnée n'est pas
enregistrée ne se replie pas). Une mise à jour de l'app entre-temps ne casse rien tant que `versionFormat` vaut 1.

**D-6. Les écrans de séance** reçoivent deux props facultatives, sans changer les autres : `etatInitial` (l'état du moteur
à reprendre ; absent = `demarrer…` comme aujourd'hui) et `onChangement(etat)` (appelée à chaque changement de l'état du
moteur). `SeanceSolo`, `SeanceEnBref` et `SeanceGroupe` signalent aussi l'ouverture des mises en garde (R-4) par
`onChangement`. Le moteur (`src/moteur/`) ne change pas : ses états sont déjà de simples données, sans fonction.

**D-7. Retour du système et contrôles du jour** : inchangés. Une séance rouverte reprend son entrée d'historique comme
une séance lancée (« Précédent » → « Quitter la séance ? »). « Avant de commencer » (AUD4B-04) ne se rejoue pas : il a été
vu au lancement.

**D-8. Deux onglets** (ordinateur) : la dernière écriture gagne ; cas rare, accepté, rien de plus.

## 5. Tâches (vague 4b.8, Sonnet, l'une après l'autre)

#### REP-01 · Garder une séance en cours : le document et ses fonctions pures
- **Fichiers** : créer `src/donnees/seanceEnCours.ts` et `src/donnees/seanceEnCours.test.ts`. Rien d'autre.
- **Contenu** : le type `SeanceEnCours` (§ 3, union discriminée par `vue`) ; `lireSeanceEnCours()` (rend `undefined` si
  absente, `'illisible'` et efface si D-5), `garderSeanceEnCours(s)`, `effacerSeanceEnCours()` ; les fonctions pures
  `aReprendre(s, maintenantMs)` (D-3), `decalerApresInterruption(s, maintenantMs)` (D-3), `dureeArreteeAuDernierGeste(s)`,
  `dateDeLaSeance(s)` (D-4), `resumeSeanceEnCours(s)` (nom, quand, « {n} étapes faites sur {m} » ou « {n} blocs notés »).
- **Tests** : seuil de 3 h de part et d'autre ; séance de la veille à 23 h 50 reprise à 0 h 10 → `'proposer'` ; 10 min
  fermée → rien retiré ; 2 h fermée → 1 h 45 retirée ; chrono libre en pause → rien à décaler ; date du jour de début ;
  document illisible (cinq formes) → `'illisible'` ; aller-retour écrire/lire avec `fake-indexeddb` comme les autres tests
  de `donnees/` ; la clé `seanceEnCours` n'apparaît ni dans l'export JSON ni dans `TABLES_SYNCHRONISEES`.

#### REP-02 · Les écrans de séance reprennent un état
- **Fichiers** : modifier `src/ecrans/SeanceSolo.tsx`, `src/ecrans/SeanceGroupe.tsx`, `src/ecrans/SeanceEnBref.tsx` ;
  créer `src/ecrans/repriseSeance.test.tsx` si un test de composant est utile. Rien d'autre.
- **Contenu** : D-6. Sans les nouvelles props, rien ne change (tous les tests existants passent sans retouche).
  `douleurSignalee` : `true` à l'ouverture des mises en garde après « Stop », `false` à leur fermeture par « Revenir à la
  séance ».

#### REP-03 · L'app garde, rouvre et efface la séance
- **Fichiers** : modifier `src/App.tsx` ; `src/ecrans/lancement.ts` seulement si une aide pure manque. Rien d'autre.
- **Contenu** : D-2 (écritures, effacements) ; au démarrage, après la lecture du profil : `'rouvrir'` → la vue gardée,
  avec `etatInitial` décalé (D-3), l'annotation de R-1, ou les mises en garde (R-4) ; `'proposer'` → rien (REP-04 affiche
  la fiche) ; `'illisible'` → l'information de D-5 ; enregistrement daté par D-4 ; R-5 dans `lancer`.

#### REP-04 · La fiche « Séance pas terminée » au carrefour
- **Fichiers** : modifier `src/ecrans/Aujourdhui.tsx`, `src/ecrans/accueil.outils.ts`, `src/ecrans/accueil.outils.test.ts`,
  `src/App.tsx` (le passage des trois actions) ; `src/styles/accueil.css` seulement si un espacement manque.
- **Contenu** : R-2, R-3 (texte et place exacts du § 2), D-5 (l'information). Vérifier à 390, 768 et 1280 (RU-01 à
  RU-18) : la fiche ne repousse pas la séance du jour sous la ligne de flottaison à 390 plus que d'un bloc.

#### Contre-épreuve (le gérant, après REP-04)
`recharge-seance.mjs` (preuves de la phase 4 bis), rejoué et complété : séance solo, une étape faite, rechargement →
même séance, étape 2 en cours, annotation R-1 ; groupe, 3 blocs notés, rechargement → 3 blocs ; chrono lancé puis
rechargement → étape en cours, chrono fermé ; « Stop » puis rechargement → mises en garde ; horloge avancée de 4 h →
fiche au carrefour, « Terminer et l'enregistrer » → trois questions, séance datée du jour de début, durée arrêtée au
dernier geste ; « Quitter la séance » puis rechargement → accueil, rien gardé ; « Précédent » pendant une séance
rouverte → « Quitter la séance ? ». Puis `npm run build`, `npm run test`, et la ligne de chaque tâche au README.

## 6. Hors périmètre

La reprise sur un autre appareil (la séance en cours n'est pas synchronisée) ; garder les réponses des trois questions ;
la montre (le format de séance n'est pas touché).
