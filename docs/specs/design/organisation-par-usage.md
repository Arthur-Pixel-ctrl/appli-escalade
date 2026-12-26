# Organisation par usage : tout sur tous les appareils

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Ce document **fait foi** pour la navigation, la mise en page selon la largeur, la place de chaque écran et les règles
d’UX (RU-01 à RU-18). Il met en œuvre les décisions H1 à H4, H8 et H10 d’Arthur. Le style est celui de `DESIGN.md`
(identité « Topo »). Le contenu de chaque écran est décrit dans `parcours-et-ecrans.md` (T-xx, O-xx), sauf ce que ce
document précise ; les écrans propres à cette organisation portent un identifiant **U-xx** (« usage »). Tâches : § 16.

---

## 0. En bref

- **Quatre destinations, les mêmes partout** : Aujourd’hui (l’accueil carrefour), Plan (préparer), Progression (suivre),
  Profil. Une séance (faire) prend tout l’écran ; elle se lance depuis Aujourd’hui ou depuis le Plan.
- **Tout se fait partout** : on lance une séance sur l’ordinateur ; on construit son plan sur le téléphone.
- **La largeur ne décide que de la mise en page** : sous 1 024 px, une colonne, des replis, des pages et des feuilles ;
  au-dessus, plusieurs colonnes, des fiches éditables et des panneaux. La barre est en bas sous 600 px, en haut au-dessus.
- **Moins à la fois sur téléphone** (H2) : l’essentiel et l’action principale d’abord ; le reste replié, avec ses
  nombres. Rien de ce qui touche à la sécurité n’est replié.
- **Écrans propres à cette organisation** : U-01 accueil carrefour, U-02 renseigner une séance, U-03 page de séance du
  plan, U-04 deux chemins pour préparer un cycle, U-05 ajouter un exercice.
- **Une séance interrompue se reprend** là où elle en était si l’app se ferme (H10, § 9.1).
- **Communs à toutes les largeurs** : le moteur de séance, le moteur de vérification, la banque, le modèle de données, la
  synchronisation et les règles de sécurité (§ 14).

---

## 1. Principes

### 1.1 Trois intentions, aucun appareil imposé (H1)

L’app se découpe par **ce que la personne veut faire maintenant**, jamais par appareil. Tout se fait sur le téléphone,
l’iPad et l’ordinateur.

| Intention | La question qu’on se pose | Ce qu’on y fait | Écrans |
|---|---|---|---|
| **Faire** | « Qu’est-ce que je fais maintenant ? » | Suivre sa séance : chrono, repos, étapes, blocs notés, « Stop, ça fait mal », trois questions, débrief | T-08, T-09, T-10, T-16, T-11, T-12 |
| **Suivre** | « Où j’en suis ? » | Renseigner ses séances : pendant (c’est Faire), après coup ou chez soi (U-02) ; voir sa progression | U-02, Progression (§ 8.1), T-12 |
| **Préparer** | « Qu’est-ce que je vais faire ? » | Construire son plan **avec l’entraîneur** (« Proposer un plan » ; l’entraîneur virtuel en phase 5) ou **sur mesure** (banque, exercices perso, phases) ; importer un plan en fichier (prévu, phase 5) | U-04, O-13, O-03, O-04, O-05, U-03, U-05, O-06, O-07, O-08, O-09, O-10 (phase 5) |

Deux lieux transverses : **Profil** (toi, douleurs déclarées, règles, entraîneur virtuel, compte, données) et l’**accueil
carrefour** (U-01), qui ouvre les trois intentions.

### 1.2 La largeur ne décide que de la mise en page (H1)

Mêmes fonctions, mêmes données, mêmes mots et même ordre à toutes les largeurs. La largeur change seulement : la
**disposition** (une colonne ou plusieurs), la **densité** (replié ou ouvert d’emblée) et la **forme d’un conteneur**
(page, feuille du bas, fenêtre centrée, panneau latéral). Règle RU-07 et section 11.

### 1.3 Lisibilité sur téléphone (H2)

Moins d’informations à la fois sur petit écran : le premier écran montre l’essentiel et l’action principale ; le reste
est **replié** derrière une ligne qui dit ce qu’elle cache, avec ses nombres (divulgation progressive). Ce qui touche à la
sécurité ne se replie jamais (RU-04).

### 1.4 Ordre de travail (H3, H9)

La phase 4 bis est faite : le carrefour, le plan en version étroite, les corrections de son audit et la reprise d’une
séance interrompue. Suivent, dans l’ordre :

1. la **semaine réelle d’Arthur sur le téléphone seul** (H9), qui reprend les vérifications prévues pour la semaine
   réelle de la fin de phase 4 ;
2. la **phase 5** : l’entraîneur virtuel (l’assistant), avec l’import d’un plan en fichier (§ 12 et § 13) ;
3. la **phase 6** : les bilans en courbes (§ 13).

### 1.5 Les mots à l’écran

« Faire », « Suivre » et « Préparer » sont des mots de conception : ils ne s’affichent pas. À l’écran :

| Conception | Destination de la barre | Bloc du carrefour |
|---|---|---|
| Accueil carrefour | **Aujourd’hui** | — |
| Faire | (pas de destination : une séance prend tout l’écran) | « Suivre ma séance » |
| Préparer | **Plan** | « Mon plan » |
| Suivre | **Progression** | « Ma progression » |
| Profil | **Profil** | — |

Pourquoi « Aujourd’hui » et pas « Accueil » : un nom de destination dit ce qu’il contient, en un mot si possible
(Apple, *Tab bars*), et ce carrefour montre d’abord la séance du jour. « Suivre ma séance » (les mots d’Arthur, H1)
désigne la séance qu’on suit ; la destination « Progression » évite la confusion avec ce « suivre ».

L’assistant s’appelle à l’écran **« l’entraîneur »** (« Avec l’entraîneur », « Entraîneur virtuel »), le mot d’Arthur
(H1). Dans le code et les spécifications, il reste « l’assistant » (`src/assistant/`, O-10, D-23).

---

## 2. Règles d’UX vérifiables

Tailles de vérification : **390 × 844** (téléphone), **768 × 1024** (iPad portrait), **1280 × 800** (ordinateur) ;
en plus **360 × 740** et **1024 × 768** pour le défilement horizontal et les seuils. « Premier écran » = ce qui est
visible sans défiler, barre comprise.

| N° | Règle | Comment vérifier | D’où elle vient |
|---|---|---|---|
| **RU-01** | **Une action principale** (résine) par écran, au plus. Elle est dans le flux, juste après ce qu’elle concerne (la fiche de la séance du jour, le résumé de la semaine, le titre d’une liste longue), **à la même place relative à toutes les largeurs**. Sur un écran de séance ou un formulaire, elle est à la fin. Jamais dans la barre, jamais collée en bas de l’écran par-dessus le contenu. | Protocole § 2.1, compte `principales` : 0 ou 1, à 390 et à 1280. | `DESIGN.md` § 9 ; `parcours-et-ecrans.md` principe 2 |
| **RU-02** | **Cibles de 48 × 48 px** au moins, **64 px** pour les actions de séance, **8 px** au moins entre deux cibles voisines. Deux exceptions : la frise du plan (H25 : cases, numéros de semaine et phases, 22 px de large au moins), parce que des boutons de 48 px font la même chose : la carte de la prochaine séance, « Séance précédente » et « Séance suivante » dans la fenêtre, « Semaine précédente » et « Semaine suivante », le choix de la phase, les jours de « Déplacer » ; un bouton en ligne dans une phrase (`bouton-en-ligne`, par exemple « Compléter mon profil »), 24 px de haut au moins. | Protocole § 2.1, liste `ciblesTropPetites` vide à 390. | Google : 48 × 48 dp et 8 dp d’écart ; Apple : 44 × 44 pt ; WCAG 2.2, critère 2.5.8 (24 px ; exceptions d’un contrôle équivalent et d’une cible dans une phrase) |
| **RU-03** | **Divulgation progressive** sous 1 024 px : au plus **5 blocs** dans le premier écran ; au plus **7 replis** par écran. Un bloc = un enfant direct du contenu : en-tête, fiche, groupe de boutons, ligne ; les signaux d’arrêt ne comptent pas ; l’en-tête d’une vue du Plan et l’en-tête commun du Plan qui le suit (§ 7.3 : frise et légende, choix de vue) forment **un seul bloc**, comme « ← {origine} », la mention et le titre d’une page. Un repli a un libellé qui dit ce qu’il montre (« Réglages du cycle », « Voir les 5 autres étapes »). **Un seul niveau** : pas de repli dans un repli ; le « Pourquoi ? » d’un avertissement est le seul second niveau admis. À 1 024 px et plus, les replis sont des sections ouvertes, sans bouton, sauf dans la vue Cycle, où réglages, phases et informations restent repliés (H25). **Formulaire** (U-02 temps 1, O-13, O-08, « Mon profil » ouvert) : la limite de 5 blocs ne s’applique pas ; les champs restent dans l’ordre, chacun avec son libellé, le facultatif replié (RU-11), l’action principale à la fin, sous le pli s’il le faut (RU-01) ; le premier écran montre le titre et le premier champ. Pourquoi : un formulaire coupé en écrans pour tenir la règle serait plus long à remplir, pas plus lisible. **Exception (H18, 13/12)** : « Nouveau cycle » (O-13) est un parcours en écrans successifs, une question par écran, parce que chaque réponse y est déjà proposée : on confirme plus qu'on ne remplit. **Un réglage déjà choisi** (vue Cycle, récapitulatif de O-13) se lit comme une information, « Changer » à côté ; ses choix s'ouvrent dessous. Ce n'est pas un repli au sens de cette règle : il peut se trouver dans un repli. | À 390 : compter les blocs du premier écran ; protocole § 2.1, compte `replis`. | Apple, *Disclosure controls* (l’essentiel visible, libellé descriptif) ; Nielsen Norman Group, *Progressive disclosure* (deux niveaux au plus, déclencheur dont on devine l’effet) |
| **RU-04** | **Jamais replié, jamais caché** : un signal d’arrêt (rubalise brique) ; « Stop, ça fait mal » **pendant l’effort** (H19, 13/12 : sur le chrono, les étapes d’essais ou de chrono d’une séance guidée, une séance en bref démarrée, la séance en groupe et le bilan ; pas pendant une étape en liste comme l’échauffement, où la douleur se signale aux trois questions ; H22 : en séance libre et en groupe, bouton second brique au pied de l’écran) ; le signal de douleur et la liste des douleurs déclarées ouvertes ; le statut d’une séance (faite, sautée, pas faite, remplacée) ; « BROUILLON » sur un cycle non validé ; les rappels de sécurité d’une séance (« À respecter », rappel du bloc) ; le coût estimé avant une demande à l’entraîneur (phase 5) ; toute phrase qui dit qu’une donnée n’est pas enregistrée ou pas envoyée ; les questions de sécurité d’un exercice perso. Un **avertissement ambre** peut être résumé et compté dans une vue d’ensemble (semaine, carrefour) s’il est ouvert en entier là où il est le plus précis (page de séance, fiche) ; là, son titre reste visible et seuls son « Pourquoi ? » et sa suite se replient (ou « Je garde ce choix », qui le réduit à une ligne). **Vue d’ensemble de plusieurs semaines** (vues Cycle et Phase, aux deux largeurs ; H8) : les signaux d’arrêt du plan y sont **regroupés**, ni répétés ni repliés : leur nombre en brique dans la ligne chiffrée et dans le résumé de chaque repli qui en contient (RU-05), un repère brique avec son nombre sur chaque semaine concernée, et « Ouvrir la semaine {n} ». Chacun reste **en entier** là où il se lit pour agir : sa semaine (vue Semaine), la page ou la fiche de sa séance, le carrefour (séances d’aujourd’hui et à venir de la semaine, § 5.1) et « Avant de commencer » (§ 7.7). Pourquoi : avec une douleur déclarée, un cycle de 12 semaines en porte une centaine ; répétés en entier, ils rendaient la vue Cycle inutilisable au téléphone et usaient la confiance dans les signaux. Les seuls signaux d’arrêt du plan viennent des douleurs déclarées (S-04, S-05, S-06), dont le signal reste en tête du carrefour. | Revue de chaque écran à 390 : aucun de ces éléments dans un repli fermé ; dans une vue d’ensemble, chaque signal d’arrêt compté et repéré sur sa semaine. | `CLAUDE.md` (signaux d’arrêt visibles) ; C-03 (pile jamais limitée) ; `parcours-et-ecrans.md` § 4 (ouvert au niveau le plus précis, résumé ailleurs) ; H8 |
| **RU-05** | **Un repli ne cache pas de compte** : fermé, il montre les nombres utiles (« 3 avertissements », « 5 autres étapes · 45 min », « 2 objectifs »). Un avertissement résumé reste compté partout. | À 390 : chaque repli fermé a un résumé chiffré quand son contenu se compte. | `parcours-et-ecrans.md` § 4 |
| **RU-06** | **Rien ne dépend du survol ni du glisser.** Chaque glisser-déposer a son bouton (« Ajouter à… », « Monter », « Descendre », « Déplacer », « Copier », « Coller ») ; sous 1 024 px, pas de glisser du tout. Chaque infobulle a son équivalent visible au toucher. Sur large au doigt (iPad en paysage), la page défile même quand le doigt part d’une fiche ou d’une étiquette. | Chaque parcours du plan au toucher seul à 390, puis au clavier seul à 1280. | Vercel, *Touch & Interaction* (gestes doublés d’un toucher et du clavier) ; Apple, *Accessibility* |
| **RU-07** | **Même app à toutes les largeurs** : mêmes fonctions, mêmes libellés, même ordre des blocs. Seuls changent la disposition, la densité et la forme d’un conteneur. Exceptions admises, liste fermée : (a) sur large, le glisser-déposer en plus des boutons ; (b) sur large, le carrefour montre un aperçu du plan et de la progression (mêmes données, aucune action en plus) ; (c) sur large, la page de séance U-03 n’existe pas : ses actions sont au pied de la fiche dans la semaine, et « Modifier la séance » n’y existe pas (la fiche est déjà éditable) ; (d) sur large, le sommaire du Profil. | Pour chaque écran : lister les actions à 390 et à 1280 ; les deux listes sont identiques, aux exceptions près. | H1 ; Android, *Window size classes* (choisir la mise en page par la largeur, jamais par le type d’appareil) ; Apple, *Tab bars* (mêmes onglets d’une taille à l’autre) |
| **RU-08** | **Navigation** : 4 destinations (Aujourd’hui, Plan, Progression, Profil), même ordre, mêmes noms, mêmes icônes. Barre en bas sous 600 px (icône au-dessus du nom), en haut à partir de 600 px (marque, destinations, état de synchronisation). La destination active porte `aria-current="page"`. La barre reste visible partout, sauf pendant le parcours d’une séance (séance, trois questions, mises en garde, débrief), sur les écrans du compte et sous une fenêtre ou un panneau modal. Aucune destination désactivée ni cachée : un espace vide dit pourquoi. | À 390, 768 et 1280 : mêmes 4 entrées, dans cet ordre. | Apple, *Tab bars* (barre visible, onglets jamais désactivés ni cachés, libellés d’un mot, barre en haut sur iPad) ; Android, *Layout and navigation patterns* (barre de 3 à 5 destinations ; en largeur moyenne, éléments de navigation horizontaux) |
| **RU-09** | **Retour** : toute page ouverte depuis un écran a, en haut à gauche, « ← {lieu d’origine} » (48 px). Le retour du système (bouton Android, bouton « Précédent » du navigateur) ferme **tout ce qui s’ouvre par-dessus un écran** : page, feuille, panneau, mais aussi la Forme du jour, « Préciser la douleur », chaque fenêtre (une `Confirmation` : retour = « Rester ») et « Nouveau cycle » ; une saisie non enregistrée demande d’abord confirmation (§ 4.4). Pendant une séance, il ouvre « Quitter la séance ? » au lieu de quitter. Changer d’espace par la barre ne crée pas d’entrée d’historique. Après un rechargement, aucun « Précédent » n’est sans effet. | Navigateur à 1280 et émulation Android : « Précédent » sur une page de séance du plan, sur une feuille, sur la Forme du jour, sur « Préciser la douleur », sur une fenêtre de confirmation, sur « Nouveau cycle », puis pendant une séance ; après un rechargement avec une feuille ouverte. | Vercel, *Navigation & State* (l’adresse suit l’état) ; Android (le retour remonte d’un niveau) |
| **RU-10** | **Feuille, page ou fenêtre** : une petite tâche liée à l’écran (choisir un jour, ajouter un exercice, filtres, séance type, objectifs, menu « … ») s’ouvre en **feuille du bas** sous 600 px, en **fenêtre centrée** de 560 px au-dessus ; une tâche longue (page de séance, modifier une séance, exercice perso, renseigner une séance) en **page** ; un parcours de création (nouveau cycle) en **fenêtre plein écran** sous 600 px. **Une seule feuille à la fois** : une feuille qui en appelle une autre se ferme d’abord. Une feuille se ferme par sa croix, Échap ou le fond ; si elle contient une saisie non enregistrée, une fenêtre de confirmation le demande. Le défilement d’une feuille ne fait pas défiler la page dessous. | Ouvrir chaque feuille à 390 et à 768 : forme attendue, focus sur son titre, retour du focus à la fermeture. | Apple, *Sheets* (une feuille à la fois, plein écran pour les tâches longues, fenêtre centrée sur iPad, confirmation si des changements ne sont pas enregistrés) ; Vercel (`overscroll-behavior: contain` dans les feuilles) |
| **RU-11** | **Champs** : libellé visible, `type`, `inputmode` et `autocomplete` justes ; police de **16 px au moins** dans `input`, `select` et `textarea` (sinon Safari agrandit la page au toucher) ; message d’erreur sous le champ et focus sur la première erreur ; collage jamais bloqué ; zoom jamais bloqué. | Protocole § 2.1, compte `champsSous16px` : 0. Sur iPhone : toucher chaque champ, la page ne s’agrandit pas. | Vercel, *Forms* ; `DESIGN.md` § 8 |
| **RU-12** | **Aucun défilement horizontal de la page** à 360, 390, 768, 1024 et 1280 px. Les textes longs se coupent (`min-width: 0`, `overflow-wrap: anywhere`) ; un paragraphe ne dépasse pas 65 caractères de large. | Protocole § 2.1, `debordement` faux à chaque largeur. | Vercel, *Content Handling* et *Safe Areas & Layout* |
| **RU-13** | **Zones sûres** : `env(safe-area-inset-*)` respecté en haut et en bas (barre du bas au-dessus de l’indicateur d’accueil de l’iPhone, barre du haut sous l’encoche). | iPhone avec l’app installée : rien sous l’encoche ni sous l’indicateur. | Vercel, *Safe Areas & Layout* |
| **RU-14** | **Focus** visible partout ; à l’ouverture d’une page, d’une feuille ou d’un panneau, le focus va sur son titre ; à la fermeture, il revient à l’élément qui l’a ouvert (ou à sa ligne recréée) ; une barre collante ne cache jamais l’élément focalisé. | Clavier seul à 1280 ; VoiceOver à 390. | Vercel, *Focus States* |
| **RU-15** | **États communs identiques** aux trois largeurs : chargement (silhouettes après 400 ms), vide (une phrase qui dit pourquoi, et l’action), erreur (ce qui s’est passé, si quelque chose est perdu, quoi faire). | Couper la base ou vider le plan, regarder à 390 et à 1280. | `parcours-et-ecrans.md` § 0 |
| **RU-16** | **Hors ligne** : Faire, Suivre et Préparer marchent entièrement sans réseau. Seuls la connexion et l’entraîneur virtuel (prévu, phase 5) demandent le réseau, et le disent. | Mode avion : créer une séance dans le plan, la faire, la renseigner après coup. | `parcours-et-ecrans.md` principe 5 |
| **RU-17** | **Mouvement** : seulement `transform` et `opacity`, jamais `transition: all` ; `prefers-reduced-motion` respecté. | Lecture du CSS ; réglage « Réduire les animations ». | `DESIGN.md` § 7 ; Vercel, *Animation* |
| **RU-18** | **Une couleur par rôle** (Topo) à toutes les largeurs : résine pour l’action, ambre pour avertir, brique pour arrêter, sépia pour annoter ; les couleurs de prises seulement dans une pastille. | Revue visuelle. | `DESIGN.md` § 2 |

### 2.1 Protocole de vérification à trois largeurs

Pour chaque écran touché par une tâche, à 390 × 844, 768 × 1024 et 1280 × 800 (mode adaptatif des outils du
navigateur, ou navigateur sans tête) :

1. Coller dans la console le relevé ci-dessous et noter le résultat dans le rapport de livraison.
2. Lister les actions visibles et repliées (RU-07) ; les comparer entre 390 et 1280.
3. À 390, compter les blocs du premier écran et les replis (RU-03), vérifier RU-04.
4. Faire le parcours au toucher seul à 390, au clavier seul à 1280 (RU-06, RU-14).

```js
// Relevé d'UX : à coller dans la console du navigateur. Ne modifie rien.
(() => {
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.closest('dialog:not([open])') }
  const tous = (sel) => [...document.querySelectorAll(sel)].filter(visible)
  const cibles = tous('button, a[href], select, textarea, input:not([type=checkbox]):not([type=radio]):not([type=file])')
    .filter((e) => !e.closest('.bande-semaines') && !e.classList.contains('bouton-en-ligne'))
    .filter((e) => e.getBoundingClientRect().height < 48)
  return {
    largeur: window.innerWidth,
    debordement: document.documentElement.scrollWidth > window.innerWidth,
    principales: tous('.bouton.principal').length,
    ciblesTropPetites: cibles.map((e) => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 40)),
    champsSous16px: tous('input, select, textarea').filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).length,
    replis: tous('.repli-bouton').length,
  }
})()
```

Résultat attendu : `debordement: false`, `principales` 0 ou 1, `ciblesTropPetites: []`, `champsSous16px: 0`, `replis` 7 au
plus sous 1 024 px.

---

## 3. Points de rupture

| Nom | Largeur | Appareils typiques | Structure | Pourquoi |
|---|---|---|---|---|
| **Étroit** | moins de 600 px | téléphones en portrait (360 à 430 px) | **Structure étroite** : une colonne de **480 px** au plus ; replis fermés d’emblée (RU-03) ; pages pour les tâches longues ; feuilles du bas. Barre **en bas**. | 600 px est la limite « compacte » d’Android, qui couvre les téléphones en portrait. |
| **Moyen** | 600 à 1 023 px | iPad en portrait (744 à 834 px), téléphone en paysage, fenêtre réduite | **Structure étroite** aussi, dans une colonne de **720 px** au plus ; grilles à 2 colonnes là où elles aident (blocs du carrefour, exercices) ; feuilles en fenêtres centrées. Barre **en haut**. | Le constructeur large (rail de 312 px et fiches éditables côte à côte) ne tient pas sous 1 024 px. Barre en haut : comme sur iPadOS (barre près du haut de l’écran) et comme Android en largeur moyenne (éléments de navigation horizontaux) ; un iPad garde ainsi sa barre au même endroit quand on le tourne. |
| **Large** | 1 024 px et plus | iPad en paysage (1 133 à 1 376 px), grand iPad en portrait, ordinateur | **Structure large** : barre en haut, conteneur de 1 280 px, plusieurs colonnes, fiches de séance éditables dans la semaine, panneaux latéraux ; replis ouverts. | Seuil de `useEcranLarge` (D-10), validé par Arthur. |

Les écrans de **séance** (T-08, T-09, T-10, T-16, T-11, T-12) gardent la colonne de 480 px centrée à toutes les largeurs
(`DESIGN.md` § 8) ; on les lit à deux mètres. Le fond de phase du chrono couvre toute la fenêtre, pas seulement la
colonne.

Décisions liées :
- **Deux seuils, deux outils.** La structure (étroite ou large) se décide par `useEcranLarge()` (1 024 px), seul seuil
  connu du JavaScript. Le seuil de 600 px n’existe qu’en CSS (place de la barre, largeur de colonne, grilles, forme des
  feuilles) : aucune logique ne dépend du « moyen ».
- Le passage d’une largeur à l’autre (rotation, fenêtre redimensionnée) garde l’espace ouvert ; une page ouverte sous
  1 024 px se referme au passage en large si la structure large n’a pas de page équivalente (U-03 : la fiche se montre
  dans la semaine).
- **Le manifeste garde `orientation: 'portrait'`.** Safari (iPhone, iPad) ne lit pas ce réglage : l’iPad tourne. Sur
  Android, il évite qu’un téléphone posé au sol pendant une séance bascule en paysage. Toutes les fonctions existent en
  portrait (structures étroite et large).

---

## 4. Navigation

### 4.1 Les quatre destinations

| Ordre | Libellé | Icône (`Icone`) | Ce qu’on y trouve | Action principale |
|---|---|---|---|---|
| 1 | **Aujourd’hui** | `aujourdhui` (soleil) | Le carrefour U-01 | Selon l’état (§ 5.2) |
| 2 | **Plan** | `programme` (calendrier) | Préparer : vues Cycle, Phase, Semaine ; page de séance ; page **Exercices** (la banque) | Selon la vue (§ 7) |
| 3 | **Progression** | `bilans` (courbe) | Suivre : séances faites, résumé de la semaine, « Renseigner une séance » ; courbes en phase 6 | « Renseigner une séance » |
| 4 | **Profil** | `profil` | Toi, douleurs déclarées, règles, entraîneur virtuel, compte, données | « Enregistrer le profil » (section ouverte) |

- **Faire** n’est pas une destination : une séance prend tout l’écran (pas de barre) et se quitte par « Quitter »
  (fenêtre de confirmation) ou par « Terminer la séance ».
- **Exercices** est une page de l’espace **Plan** : bouton second « Exercices » (icône `bibliotheque`) dans l’en-tête du
  Plan, à toutes les largeurs, et feuille « Ajouter un exercice » depuis une séance. Pourquoi pas une 5e destination
  (H4) : la banque sert à construire le plan ; cinq entrées dont deux noms longs (« Aujourd’hui », « Progression ») ne
  tiennent pas lisiblement à 360 px.
- L’**entraîneur virtuel** (prévu, phase 5) n’est pas un bouton de la barre : il vit dans le Plan, derrière « Avec
  l’entraîneur » (§ 13). La barre n’a aucun bouton « Assistant ».

### 4.2 La barre

Un seul composant (`BarreNavigation`) à toutes les largeurs :
- un lien d’évitement « Aller au contenu », premier élément focalisable ;
- sous 600 px : barre **en bas**, 4 entrées de 64 px, icône au-dessus du nom (`DESIGN.md`, « Onglets ») ; l’état de
  synchronisation est dans la ligne de date d’Aujourd’hui ;
- à partir de 600 px : barre **en haut** de 64 px : marque « Get me to 9a », les 4 entrées (icône à côté du nom, 48 px),
  l’état de synchronisation à droite (mention, ou « PAS DE COMPTE ») ;
- l’entrée active : nom en gras et trait résine (en haut de l’entrée en bas d’écran, souligné en haut d’écran),
  `aria-current="page"`.

Les bandeaux « Hors ligne… » (encre) et « Nouvelle version disponible » (résine) se placent sous la barre du haut, ou en
haut du contenu sous 600 px, à toutes les largeurs ; jamais pendant une séance.

### 4.3 Pages, feuilles, fenêtres, panneaux

| Conteneur | Étroit (moins de 600 px) | Moyen | Large | Exemples |
|---|---|---|---|---|
| **Page** | remplace le contenu de l’espace, barre visible, « ← {origine} » en haut | idem | idem, ou contenu en place quand la structure large le montre déjà | U-03 page de séance, éditeur de séance, U-02 renseigner une séance, page Exercices, O-08 exercice perso |
| **Feuille** (`Feuille`) | collée en bas, 85 % de la hauteur au plus, titre et croix en haut | fenêtre centrée de 560 px | fenêtre centrée de 560 px | choisir un jour, séance type, ajouter un exercice, filtres, objectifs d’une phase, menu « … », « Avant de commencer » (§ 7.7) |
| **Panneau latéral** (`PanneauLateral`) | plein écran | plein écran | 560 px à droite | O-07 fiche d’exercice ; O-10 entraîneur virtuel (404 px, phase 5) |
| **Fenêtre plein écran** | plein écran | fenêtre centrée de 560 px | fenêtre centrée de 560 px | O-13 nouveau cycle |
| **Fenêtre de confirmation** (`Confirmation`) | centrée | centrée | centrée | « Sauter cette séance ? », « Quitter la séance ? », « Abandonner cette séance ? », « Une séance n’est pas terminée » (§ 9.1) |

### 4.4 L’adresse et le retour

- L’espace ouvert est gardé dans l’adresse, à toutes les largeurs : `#espace=Plan`. Une ancienne adresse `#rubrique=…`
  est encore lue : Tableau de bord → Aujourd’hui, Plan → Plan, Bibliothèque → Plan, Bilans → Progression, Profil →
  Profil. Les filtres de la page Exercices restent dans le « ? ».
- Changer d’espace ne crée pas d’entrée d’historique (`replaceState`). Ouvrir une page, une feuille, un panneau ou une
  séance en crée une, pour que le retour du système la referme (RU-09).
- **Ce que fait le retour, écran par écran** (en plus des pages, feuilles et panneaux, qu’il ferme) :

  | Écran ouvert | Retour du système |
  |---|---|
  | Fenêtre `Confirmation` (toutes : « Valider le cycle ? », « Sauter cette séance ? », « Retirer la séance ? »…) | « Rester » (la fenêtre se ferme, l’écran dessous reste) |
  | « Passer le cycle en … ? » (vue Cycle) | « Rester » |
  | Objectifs d’une phase (O-09) | « Annuler » (comme son bouton et Échap) |
  | Forme du jour | comme « Plus tard » ; si une réponse a changé, d’abord « Abandonner cette saisie ? · Rien ne sera enregistré. · Abandonner · Rester » |
  | « Préciser la douleur » | comme « Annuler » ; si un choix est fait, la même confirmation ; après l’enregistrement, comme « Continuer » |
  | « Nouveau cycle » (O-13) | comme « Annuler » ; si un champ a changé, d’abord « Abandonner les changements ? · Ce que tu as saisi ici ne sera pas enregistré. · Abandonner · Rester » (mots de `Feuille`) ; rien pendant l’enregistrement |
  | « Avant de commencer » (§ 7.7) | comme « Pas maintenant » : rien n’est lancé |
  | Séance (solo, en groupe, en bref, mini-bloc), lancée ou rouverte (§ 9.1) | « Quitter la séance ? » ; un second retour, fenêtre ouverte, vaut « Rester » ; la séance reste intacte derrière |
  | Trois questions | rien : seul « Enregistrer et voir le débrief » les quitte, sinon les réponses seraient perdues |

  Les boutons de sortie (« Plus tard », « Annuler », Échap) passent par la même confirmation : le bouton et le retour
  font toujours la même chose (RU-09, RU-10). Une confirmation ouverte a sa propre entrée : un second « Précédent »
  vaut « Rester ».
- **Entrées orphelines.** Une entrée de l’app qui n’est plus celle d’un écran ouvert (laissée par une page ou une feuille
  d’avant un rechargement, ou par deux écrans fermés dans le même tour) est sautée : au démarrage, puis après chaque
  retour, l’app recule encore d’un pas tant qu’elle est sur une telle entrée. Règle du code (`retour.ts`) : l’entrée
  courante est soit sans marque de l’app, soit celle du dessus de la pile. Ainsi, après un rechargement avec une feuille
  ouverte, le premier « Précédent » fait ce que faisait le troisième.

### 4.5 Les demandes entre espaces

Un espace peut en ouvrir un autre à un endroit précis (une **demande**) :

| Depuis | Demande | Effet |
|---|---|---|
| Carrefour, ligne « Mon plan » ; état « Repos » | `{ espace: 'Plan', semaine }` | Plan, vue Semaine, semaine du jour |
| Carrefour, « Voir la séance » d’un signal ; états « Pas de cycle » et « Cycle en brouillon » | `{ espace: 'Plan', seanceId }` ou `{ espace: 'Plan' }` | Plan, page de séance (étroit) ou semaine de la séance avec la fiche focalisée (large) ; sinon vue par défaut (U-04 s’il n’y a pas de cycle) |
| Carrefour, état « Cycle terminé », « Préparer le cycle suivant » | `{ espace: 'Plan', preparer: true }` | Plan, U-04 avec « ← Plan » |
| Carrefour (séance manquée), page de séance manquée | `{ espace: 'Progression', renseigner: { seancePlanifieeId } }` | Progression, page U-02 préremplie |
| Lignes « Compléter mon profil » | `{ espace: 'Profil' }` | Profil |

La demande est oubliée dès qu’on choisit un espace par la barre. Une demande ne modifie jamais de donnée.

---

## 5. L’accueil carrefour (U-01, destination « Aujourd’hui »)

Il réunit T-06 (Aujourd’hui) et O-02 (Tableau de bord) de `parcours-et-ecrans.md`. Fichiers : `Aujourdhui.tsx`,
`BlocMonPlan.tsx`, `BlocMaProgression.tsx` ; calculs dans `accueil.outils.ts`. But : **la séance du jour à un toucher**,
et un chemin court vers le plan et la progression.

### 5.1 Contenu, dans cet ordre

Le même ordre à toutes les largeurs.

1. **Signaux** : le signal de douleur ; la pile des contrôles du jour et des avertissements de la séance du jour (C-03) ;
   puis **les signaux d’arrêt de la semaine en cours** qui n’y sont pas déjà (même code et même message : une seule
   fois), chacun avec « Voir la séance ». Ces arrêts de la semaine sont ceux des séances **d’aujourd’hui et à venir**
   (statut « Aujourd’hui » ou « À venir » : ni faites, ni sautées, ni manquées) et ceux de portée semaine (sans séance) ;
   ceux d’une séance passée restent en entier dans la vue Semaine et sur la page de leur séance, et le compte de « Mon
   plan » les inclut. Les arrêts ne se replient jamais ; un avertissement gardé reste replié en une ligne. Si une séance
   gardée était illisible (§ 9.1), l’information « Une séance en cours n’a pas pu être reprise. Tu peux la renseigner
   dans Progression. » suit la pile, jamais repliée (RU-04).
2. **En-tête** : ligne de date (« Jeudi 3 décembre ») et, sous 600 px, l’état de synchronisation (mention) ; « Plan à
   jour au {date} » hors ligne ; mention « Suivre ma séance » ; titre (`h1`) selon l’état (§ 5.2).
3. **La séance** :
   - **en tête, la fiche « Séance pas terminée »**, s’il y a une séance commencée et pas terminée, trop ancienne pour
     être rouverte d’office (R-2, § 9.1) : titre « Séance pas terminée » ; ligne « {nom} · commencée {aujourd’hui | hier
     | lundi 7 déc.} à {18 h 40} » ; ligne chiffrée « {n} étapes faites sur {m} » (solo, en bref) ou « {n} blocs
     notés » (groupe) ; « Terminer et l’enregistrer » (bouton second) ; « La reprendre » (bouton second, absent si la
     séance était aux trois questions, R-3) ; « L’abandonner » (bouton texte), qui ouvre la confirmation « Abandonner
     cette séance ? · Rien ne sera enregistré. · Abandonner (danger) · Rester ». La séance du jour garde son bouton
     principal (RU-01) ;
   - puis, selon l’état (§ 5.2) : la fiche de la séance à son niveau, puis les boutons de mode ; ou les chiffres du
     débrief ; ou une phrase et l’action de l’état. Sous 1 024 px, la fiche montre au plus **4 lignes** d’étapes ou de
     parties, puis le repli « Voir les {n} autres étapes » (ou « parties ») avec leur durée. La recommandation d’une
     séance simple n’est jamais coupée ;
   - enfin, dans tous les états où elle paraît, l’information « Lundi, ta séance n’a pas eu lieu. Rien à rattraper : la
     suite du plan t’attend. » (H13 ; rien pour une séance remplacée), avec le bouton discret « Je l’ai faite : la renseigner » (U-02 prérempli).
4. **Forme du jour** : la ligne « Forme du jour » (« À renseigner » ou « 2 voyants au rouge »), dans tous les états.
5. **Invitation à créer un compte** (s’il n’y a pas de compte ; « × » la masque jusqu’à la fermeture de l’app), texte du
   § 5.4.
6. **« Mon plan »** (`h2`) : mention « Semaine 6 sur 12 · Phase 2 · doigts » ; la bande des 7 jours « Cette semaine » ;
   s’il y en a, le compte de la semaine (`phraseCompte`, le même que la vue Semaine : « 3 avertissements cette
   semaine »), avec l’icône brique s’il compte un signal d’arrêt, ambre sinon ; ligne-bouton « Ouvrir la semaine »
   (chevron). Sur large, la bande des 7 jours devient la liste « Cette semaine » (jour, nom, statut) et s’ajoutent : la
   frise du cycle (une case ouvre sa semaine) ; « Avertissements ouverts » (3 lignes au plus, arrêts en premier et
   hors limite, ligne « Ton profil ne dit pas encore… », S-03 regroupés) ; « Objectifs de la phase ». Sans plan en
   cours, le bloc se réduit à la ligne de la colonne « Mon plan » du § 5.2 et à « Ouvrir mon plan » (états « Cycle en
   brouillon » et « Cycle à venir »), ou n’apparaît pas (autres états).
7. **« Ma progression »** (`h2`) : mention « Cette semaine : {f} séances · charge {c} », avec ou sans plan (H13 : pas de
   ratio sur le prévu) ; ligne-bouton « Voir ma progression ». Sur large s’ajoutent les 3
   dernières séances (lignes vers leur débrief). Prévu, phase 6 : « Derniers tests » (D-24).

**Premier écran.** À 390 × 844, séance de 9 étapes, sans signal : en-tête, fiche (4 lignes et le repli), les deux
boutons de mode. Sans signal, à 390 × 844 et à 1280 × 800, le bouton du mode habituel est visible sans défiler **même
avec l’invitation, une séance pas faite et le bandeau « Nouvelle version disponible »**. La fiche « Séance pas terminée »
ne repousse pas la séance du jour sous la ligne de flottaison à 390 plus que d’un bloc. Avec des signaux, ils passent
d’abord : c’est voulu. Pourquoi cet ordre : placées en tête, l’invitation et la séance pas faite poussaient le bouton de la
séance du jour sous la barre du bas ; et les arrêts d’une séance passée, qui ne peut plus se faire, le repoussaient de
plusieurs écrans sans aider à rien.

**Disposition** : sous 600 px, une colonne dans l’ordre ci-dessus. De 600 à 1 023 px, une colonne de 720 px ; « Mon
plan » et « Ma progression » côte à côte. Sur large, grille de 12 colonnes : à gauche (7 colonnes) les blocs 1 à 5, à
droite (5 colonnes) les blocs 6 et 7 ; même ordre de lecture.

### 5.2 États

L’état se calcule (fonction pure `etatAccueil`) à partir des cycles, du plan en cours, des séances faites, de la date du
jour et de l’état de la synchronisation ; rien n’est stocké. Ordre de décision : (1) un cycle validé couvre aujourd’hui
(`cycleEnCours`) → séance à faire, séance faite ou repos (`vueDuJour`) ; (2) sinon, aucun cycle et la synchronisation
tourne → plan en cours de réception ; (3) sinon, le cycle montré (`cycleAMontrer`) : aucun → pas de cycle ; brouillon →
cycle en brouillon ; validé et pas commencé → cycle à venir ; validé et fini → cycle terminé.

| État | Titre | Bloc de la séance | Action principale | Autres actions | « Mon plan » |
|---|---|---|---|---|---|
| **Séance à faire** | nom de la séance | fiche de la séance à son niveau | le **mode habituel** (« Je grimpe seul » ou « Je grimpe en groupe ») : **un toucher** lance la séance | l’autre mode (second) | résumé de la semaine |
| **Séance faite** | « Séance faite » | nom, chiffres du débrief (sans étapes ni blocs : minutes et effort seulement, jamais « 0/0 ») | « Revoir le débrief » | — | idem |
| **Repos** (ou séance sautée) | « Repos » | « Séance sautée. » si c’est le cas ; « Prochaine séance : jeudi, technique. » (sans séance à venir : « Aucune autre séance prévue dans ce cycle. ») | « Voir la semaine » (→ Plan, semaine du jour) | « Faire une séance quand même » (discret) | idem |
| **Cycle en brouillon** | « Ton cycle est en brouillon » | « Valide-le pour que tes séances apparaissent ici chaque jour. » | « Finir mon cycle » (→ Plan) | « Faire une séance libre » (second, mode habituel) | « Brouillon · {nom} » |
| **Cycle à venir** | « Ton cycle commence le {date} » | « En attendant, fais une séance libre. » | « Faire une séance libre » (mode habituel) | l’autre mode (second) | « Début le {date} » |
| **Cycle terminé** | « Ton cycle est fini » | « Il s’est terminé le {date}. » | « Voir ma progression » | « Préparer le cycle suivant » (second, → Plan, U-04) | — |
| **Pas de cycle** | « Pas encore de plan » | « Prépare ton cycle ici : l’app peut te le proposer. En attendant, fais une séance libre. » | « Préparer mon cycle » (→ Plan, U-04) | « Faire une séance libre » (second, mode habituel) | — |
| **Plan en cours de réception** | « Ton plan arrive… » | « Ton plan est en cours de réception. En attendant, tu peux faire une séance libre. » | « Faire une séance libre » | l’autre mode (second) | — |

Pourquoi « Préparer mon cycle » en action principale sans plan : on prépare son plan sur tous les appareils, et c’est ce
qui donne sa valeur à l’app ; la séance libre reste à un toucher, en bouton second.

### 5.3 Premier lancement

Bienvenue (T-01), profil en 3 pages (T-05), mises en garde (T-15), puis le carrefour dans l’état **Pas de cycle**.
Une annotation au trait de topo, une seule, pointe « Préparer mon cycle » : « Commence par ton cycle : l’app peut te le
proposer. » Elle s’affiche tant qu’aucun cycle n’existe (calculé : aucun indicateur stocké).

### 5.4 Textes

| Situation | Texte |
|---|---|
| Invitation à créer un compte | Crée ton compte pour retrouver ton plan sur tous tes appareils |
| Pas de cycle | Pas encore de plan · Prépare ton cycle ici : l’app peut te le proposer. En attendant, fais une séance libre. · Préparer mon cycle |
| Cycle en brouillon | Ton cycle est en brouillon · Valide-le pour que tes séances apparaissent ici chaque jour. · Finir mon cycle |
| Cycle à venir | Ton cycle commence le {date} · En attendant, fais une séance libre. |
| Cycle terminé | Ton cycle est fini · Il s’est terminé le {date}. · Voir ma progression |
| Repos sans séance à venir | Aucune autre séance prévue dans ce cycle. |
| Séance sans mode disponible (ne devrait pas arriver, D-27) | Cette séance n’a pas encore d’étapes. Complète-la dans ton plan, ou fais une séance libre. |
| Séance pas faite (statut `manquee`) | {Jour}, ta séance n’a pas eu lieu. Rien à rattraper : la suite du plan t’attend. · Je l’ai faite : la renseigner (H13 ; une séance remplacée n’affiche rien ici) |
| Séance pas terminée (R-2) | Séance pas terminée · {nom} · commencée {quand} · Terminer et l’enregistrer · La reprendre · L’abandonner |
| Abandonner une séance pas terminée | Abandonner cette séance ? · Rien ne sera enregistré. · Abandonner · Rester |
| Séance gardée illisible | Une séance en cours n’a pas pu être reprise. Tu peux la renseigner dans Progression. |
| Annotation du premier lancement | Commence par ton cycle : l’app peut te le proposer. |

### 5.5 Ce que le carrefour ne fait pas

Il ne modifie rien du plan, ne cache aucun signal, ne montre aucun bouton désactivé : ni « Demander un brouillon à
l’assistant » ni « Reprendre un cycle précédent » tant qu’ils n’existent pas.

---

## 6. Tableau des écrans

« Visible d’emblée » et « Replié » valent sous 1 024 px ; sur large, les replis sont ouverts. Les identifiants T-xx et
O-xx restent valables comme références de contenu (`parcours-et-ecrans.md`).

| Écran | Espace | Structure étroite | Structure large | Visible d’emblée (étroit) | Replié (étroit) | Remarque |
|---|---|---|---|---|---|---|
| **T-01** Bienvenue | avant le profil | page | fiche de 480 px centrée | titre, 2 phrases, « Recevoir mon code de connexion », « Continuer sans compte » | — | Texte : « Prépare ton plan, suis tes séances et ta progression, partout où tu ouvres l’app, même sans réseau. Tes séances restent à toi. » |
| **T-02, T-03** E-mail, code | Compte | pages | idem, 480 px | tout | — | = O-01 |
| **T-04** Reprise (compte) | Compte | page | idem | tout | — | — |
| **T-05** Profil au premier lancement | avant le carrefour | 3 pages courtes | idem | une page | — | Aucun champ de plus (H2) |
| **T-06** Aujourd’hui | Aujourd’hui | U-01, § 5 | U-01 large | § 5.1 | étapes au-delà de 4 ; « Pourquoi ? » | = U-01, avec O-02 |
| **T-07** Programme | Plan | vue Semaine en liste (§ 7.6) et page de séance U-03 | vue Semaine (O-05) | voir O-05 | voir O-05 | = vue Semaine, avec O-05 |
| **T-08, T-09, T-10, T-16** Séances | Faire | colonne de 480 px | colonne de 480 px centrée | tout ; « Stop, ça fait mal » en haut | — | Reprise après fermeture : § 9.1 |
| **T-11** Trois questions | Faire (fin) ; U-02 | prend la date de la séance pour une douleur précisée ; à partir de 600 px, colonne de 720 px et effort sur une ligne de 10 | titre et effort sur toute la largeur, peau et douleur côte à côte, « Enregistrer et voir le débrief » centré dessous (13/12) | les 3 questions | — | Réutilisé par U-02 |
| **T-12** Débrief | Faire ; Progression | une séance sans étapes ni blocs n’affiche jamais « 0/0 » ; « Enregistrée sur cet appareil » ; à partir de 600 px, colonne de 720 px | deux colonnes (13/12) : la séance à gauche (chiffres clés, objectifs, étapes, blocs), « Ta semaine », « La suite » et « Terminer » à droite, qui reste à l’écran | chiffres clés, signal de douleur | — | — |
| **T-13** Bilans | Progression | § 8.1 | § 8.1 | titre, résumé de la semaine, « Renseigner une séance », 4 dernières semaines | semaines plus anciennes (« Voir les {n} semaines précédentes ») | = Progression, avec O-11 |
| **T-14** Profil | Profil | § 10 | sommaire à gauche, sections à droite | titre, résumé du profil, douleurs déclarées | Mon profil, Règles, Entraîneur virtuel, Compte, À savoir et données | = Profil, avec O-12 |
| **T-15** Mises en garde | transverse | page | idem | tout | — | — |
| **U-01** Accueil carrefour | Aujourd’hui | § 5 | § 5.1 | § 5.1 | § 5.1 | T-06 et O-02 |
| **U-02** Renseigner une séance | Progression | page en 2 temps (§ 8.2) | idem, colonne de 640 px | temps 1 : séance, date, mode, durée | — | — |
| **U-03** Page de séance du plan | Plan | page (§ 7.7) | pas de page : les mêmes actions au pied de la fiche éditable de la semaine | statut, nom, avertissements de la séance, contenu (4 lignes), actions | lignes au-delà de 4 ; version en groupe | — |
| **U-04** Comment préparer ton cycle | Plan | 2 fiches de choix (§ 7.1) | idem, côte à côte | les deux chemins | — | Tient lieu d’état vide du Plan |
| **U-05** Ajouter un exercice | Plan | feuille (§ 7.9) | rail de la vue Semaine | recherche, filtres rapides, compteur, liste | — | Même contenu que le rail |
| **O-01** Connexion | Compte | = T-01 à T-03 | fiche de 480 px | — | — | — |
| **O-02** Tableau de bord | Aujourd’hui | — | — | — | — | N’existe plus : c’est U-01 |
| **O-03** Vue « Cycle » | Plan | § 7.4 | O-03 | § 7.4 | Réglages du cycle ; phases autres que celle en cours | Libellé « Cycle » |
| **O-04** Vue Phase | Plan | 4 sections de semaine (§ 7.5) | tableau 4 × 7, plus « Ouvrir la séance » | choix de la phase, semaine en cours (ou 1) | les 3 autres semaines | « Retirer » (jamais « Vider »), mêmes mots partout |
| **O-05** Vue Semaine | Plan | liste de 7 jours (§ 7.6) | rail et fiches éditables, actions de séance au pied de chaque fiche (§ 7.7) | en-tête, bande, navigation, arrêts, 7 jours | avertissements (sauf arrêts) | Tient lieu de T-07 |
| **O-05, fiche de séance** | Plan | **éditeur en page** (§ 7.8) | fiche éditable en place | en-tête, SOLO / GROUPE, avertissements, contenu, « Ajouter un exercice » | Niveau de détail ; Réglages de la séance | — |
| **O-06** « Exercices » | Plan | page, liste à 1 colonne (2 de 600 à 1 023 px), filtres en feuille (§ 7.10) | O-06, avec « ← Plan » | titre, recherche, « Filtres ({n}) », filtres actifs, compteur, « Créer un exercice », liste | filtres (dans la feuille) | Page du Plan, pas une destination |
| **O-07** Fiche d’exercice | Plan | panneau plein écran, « Ajouter au plan » collé en bas | panneau de 560 px | étiquettes, nom, consigne, réglages, prérequis, contre-indications et arrêt | source, progression, réglage estimé | — |
| **O-08** Exercice perso | Plan | page, formulaire en une colonne (§ 7.10) | 2 colonnes | les champs dans l’ordre, questions de sécurité | référence de livre ; aperçu de la fiche | — |
| **O-09** Objectifs d’une phase | Plan | feuille | fenêtre | tout | — | — |
| **O-10** Panneau de l’assistant (« Entraîneur virtuel ») | Plan | page plein écran | panneau de 404 px | § 13 | § 13 | Fait (D-23) ; à toutes les largeurs |
| **O-11** Bilans | Progression | — | — | — | — | = Progression, avec T-13 |
| **O-12** Profil et réglages | Profil | § 10 | sommaire | — | — | = Profil, avec T-14 |
| **O-13** Nouveau cycle | Plan | fenêtre plein écran (§ 7.2) | fenêtre de 560 px | les champs dans l’ordre F6 | — | Ouvert depuis U-04 |

---

## 7. Préparer : le plan à toutes les largeurs

### 7.1 Deux chemins, plus un réservé (U-04)

Quand il n’y a pas de cycle, ou après « Nouveau cycle », l’espace Plan montre (même contenu à toutes les largeurs) :

- « ← Plan » s’il y a déjà un cycle ;
- titre « Ton cycle de 12 semaines », phrase « Trois phases de 4 semaines. Choisis comment le préparer. » ;
- **« Avec l’entraîneur »** (fiche-bouton principale) : « L’app te propose un cycle d’après ton profil et les règles
  d’entraînement. Tu le retouches ensuite. » → O-13, action principale « Proposer un plan », « Commencer vide » en second ;
- **« Sur mesure »** (fiche-bouton seconde) : « Tu composes ton cycle toi-même, avec la banque d’exercices et les tiens. »
  → O-13, action principale « Commencer vide », « Proposer un plan » en second ;
- bouton discret « Parcourir les exercices » (page Exercices).

**« Importer un plan »**, prévu en phase 5 : une troisième fiche, sous les deux autres (§ 12). D’ici là, elle n’est pas
affichée, même désactivée : un bouton qui ne fait rien encombre l’écran (H2), et Topo interdit un bouton désactivé sans
raison utile.

Fait (D-23) : « Avec l’entraîneur » ouvre l’entraîneur virtuel (§ 13) ; le générateur reste derrière « Proposer un
plan », toujours disponible sans clé et hors ligne.

### 7.2 Nouveau cycle (O-13)

(H18, 13/12) **Un parcours en écrans successifs**, une question par écran, dans la même fenêtre (plein écran sous 600 px,
560 px au-dessus). En tête : « Annuler » à la première étape, « ← Précédent » ensuite, et « Étape n sur 5 ». Le retour du
système fait comme « Précédent ». Chaque étape finit par « Continuer » (action principale).
1. **Quand commences-tu ?** « Lundi prochain » (présélectionné), « Le lundi suivant », « Une autre date » (champ date, un lundi).
2. **Combien de séances par semaine ?** 2 à 5, celui du profil présélectionné.
3. **Comment veux-tu organiser ton cycle ?** (H15, PHI-03) deux choix encre, « Linéaire, une qualité après l’autre » et
   « Accent tournant », chacun avec sa ligne d’exemple ; le linéaire est présélectionné au premier cycle (aucun cycle
   validé avant), l’accent tournant ensuite, avec la ligne « pourquoi » de la présélection ; jamais imposé. Placée avant la
   poutre et les phases : elle décide des phases proposées et du texte de l’étape suivante.
4. **De la poutre dans ton cycle ?** (H11) Oui ou non ; le texte dit pourquoi, autrement en linéaire (rien n’y est
   entretenu : sans poutre, la phase de force passe par la traction et le gainage).
5. **Tes trois phases** : les accents proposés (F6, A.2, A.1 bis) se lisent en liste ; « Changer les phases » ouvre les trois menus.
6. **Ton cycle** (récapitulatif) : Dates, Séances, Organisation, Poutre, Phases, Nom, chacun en une ligne avec « Changer ». Dates, Séances, Organisation, Poutre et
   Phases ramènent à leur étape (« Revenir au récapitulatif ») ; Nom s'ouvre sur place, proposé d'après la saison du début
   (« Cycle d’hiver 2026 »). Le niveau ne se choisit plus ici (H21) : le cycle prend celui que proposent ses accents (F6),
   et la vue Cycle le montre comme « Pendant les séances : pas à pas, avec le chrono » ou « en bref, par parties ». Puis le rappel des jours et des lieux avec « Modifier dans ton profil », l'annotation du bilan
   de départ, et les actions : l'action principale selon le chemin (« Proposer mon plan » ou « Commencer vide », § 7.1),
   l'autre en second.

### 7.3 Le cycle montré et l’en-tête commun

**Le cycle montré** (fonction pure `cycleDuPlan`) : le cycle choisi dans cette visite s’il existe encore ; sinon le
**cycle en cours** (`cycleEnCours` : validé, couvre aujourd’hui) ; sinon le cycle le plus récemment modifié
(`cycleAMontrer`). Pourquoi : un brouillon du cycle suivant ne doit pas cacher, dans le Plan, la semaine qu’on est en
train de faire. Après « Proposer un plan » ou « Commencer vide », le nouveau cycle devient le cycle choisi.

**En-tête commun aux trois vues** (dans cet ordre) : le titre de la vue (« BROUILLON » s’il y a lieu) ; s’il existe un
autre cycle utile que la frise ne montre pas (dates qui se chevauchent, plus de 8 semaines d’écart), une ligne
« Tu prépares aussi « {nom} » (brouillon) · Ouvrir » ou « Cycle en cours : « {nom} » · Ouvrir », suivie de
« · Mes cycles » dès qu’il existe au moins trois cycles (O-14, M-3 : chaque cycle reste atteignable) ; la **frise du
plan** (H25) ; le choix de vue **« Cycle · Phase · Semaine »** (choix encre). « Exercices » et « Entraîneur » (seconds) sont à
côté du choix de vue sur large, en bas de page à l’étroit.

**La frise** (`Frise`, fonctions pures dans `frise.outils.ts`) montre le cycle choisi et, s’ils ne le chevauchent pas,
jusqu’à deux cycles avant et deux après. Toucher un numéro ouvre la vue Semaine, une phase la vue Phase. Toucher un
jour ouvre la fenêtre de sa séance dans la vue Cycle (§ 7.4), ou sa semaine dans les deux autres. Toucher un autre cycle en
fait le cycle montré. Au clavier : une seule case reçoit la tabulation, les flèches vont d’un jour ou d’une semaine à l’autre.

Quand le plan change sur un autre appareil pendant l’édition, la vue Semaine le dit : « Ce plan a changé sur un autre
appareil. · Voir la nouvelle version » (O-05).

### 7.4 Vue Cycle (O-03)

(H25, 26/12) **La frise d’abord, le reste à la demande**, à toutes les largeurs :
1. titre « Semaine {n} sur 12 » (le nom du cycle s’il ne couvre pas aujourd’hui), « BROUILLON », et « Légende » ;
2. la frise, la légende (un bouton par famille de séances, qui la montre seule), le choix de vue ;
3. **étroit** : la carte « Séance du jour » ou « Prochaine séance », qui ouvre la fenêtre. **Large** : la fenêtre est un panneau à
   droite, qui montre d’abord cette même séance ;
4. « Valider le cycle » (action principale, si brouillon) ; le **résumé des avertissements** (ci-dessous) ;
5. **repliés** : « Réglages du cycle » (nom, dates, séances par semaine, organisation, guidage, objectifs, « Mes cycles · {n}
   cycles » avec « Voir » (O-14), « Nouveau cycle ») et les trois phases, chacune avec sa ligne (« Phase 1 · doigts · 12 séances · faite »)
   et son compte d’avertissements (`phraseCompte`, RU-05). Dans une phase : accent (lu, avec « Changer »), 4 lignes de semaine avec
   leur résumé, leur repère et son nombre, « Ouvrir la semaine {n} » ; le type et la réduction d’une semaine se règlent à la demande.

**La fenêtre d’une séance** (`ApercuSeance` ; feuille à l’étroit, RU-10) : date ; « Séance précédente » et « Séance suivante » ; qualité et
dureté ; nom ; statut, durée, exercices ; profil ; signaux d’arrêt et avertissements en entier ; « Faire cette séance
maintenant » (action principale, le jour même seulement) ; « Voir la séance » (U-03 ou sa fiche), puis selon le statut
« Déplacer », « Annuler le saut », « Revoir le débrief », « Je l’ai faite : la renseigner » ; « Au programme » replié. Un jour de repos dit
« Repos » et mène à sa semaine. Sauter et modifier une séance se font depuis « Voir la séance ».

**« Déplacer »** ferme la fenêtre et entoure sur la frise les jours possibles (`joursPossibles` : la même semaine) ; les mêmes jours sont
dessous en boutons de 48 px, avec « Laisser où elle est ». Une fois déplacée, la fenêtre se rouvre avec le message et les avertissements.

**Le résumé des avertissements, aux deux largeurs** :
- la ligne chiffrée (`phraseCompte` : « 104 signaux d’arrêt »), avec l’icône **brique** (`arret`) dès
  qu’elle compte un signal d’arrêt, l’icône ambre sinon ;
- s’il y a un signal d’arrêt : la phrase « Les signaux d’arrêt se lisent en entier dans leur semaine et sur leur
  séance. » suivie du bouton en ligne « Ouvrir la semaine {n} », où {n} est la première semaine qui en porte un, à
  partir de la semaine en cours (avant le début : à partir de la semaine 1 ; s’il n’y en a plus à partir de la semaine
  en cours : la première du cycle) ;
- les avertissements de portée plan ;
- le repli « À savoir » avec son compte : « Ton profil ne dit pas encore… » et les informations de portée plan (une
  information n’alerte pas ; elle n’est pas dans la ligne chiffrée).

Aucun signal d’arrêt en entier dans cette vue (RU-04, H8).
**Premier écran à 390** (RU-03) : l’en-tête (celui de la vue et l’en-tête commun, frise comprise), la séance du jour, le résumé
des avertissements, « À savoir », « Réglages du cycle » : 5 blocs.

### 7.5 Vue Phase (O-04)

**Étroit** : pas de tableau. Choix de la phase (1, 2, 3) ; en-tête (phase, accent, dates) ; action principale « Ajouter
une séance » ; « Recopier la semaine 1 sur les semaines 2 et 3 » (second) ; puis **4 sections de semaine**, la semaine en
cours ouverte (sinon la semaine 1), les autres repliées avec leur ligne « S5 · 3 séances · 2 dures · allégée ». Une
semaine ouverte montre :
- sa barre de charge ;
- une ligne par séance (jour, nom, étiquette de dureté, repère ambre et nombre s’il y a des avertissements) avec un
  bouton « … » qui ouvre une feuille d’actions : « Ouvrir la séance », « Déplacer », « Copier », « Retirer la séance » ;
- une ligne « Repos : mar, jeu, sam, dim » ;
- sous elle, la ligne « Ajouter une séance : » suivie d’un bouton second par jour libre d’aujourd’hui ou après, libellé
  « mar. 8 » (jour court et date), nommé pour le lecteur d’écran « Ajouter une séance, mardi de la semaine 2 » (le nom du
  « + » de la case sur large) ; un toucher pose une séance vide ce jour-là, avec le message « Séance ajoutée : mardi de
  la semaine 2. » ; sans jour libre à venir, la ligne n’apparaît pas. C’est le « + » de chaque case de la structure
  large (RU-07 : mêmes fonctions, même nombre de touchers) ;
- « Coller ici » quand une séance est copiée (feuille : jours libres de cette semaine) ;
- « Ouvrir la semaine {n} ».

« Déplacer » ouvre le choix de la semaine puis du jour (cases libres seulement), en feuille.
**Large** : tableau 4 × 7 (O-04), avec les mêmes mots : le menu de case dit « Retirer », et le nom d’une séance ouvre la
séance (vue Semaine, fiche focalisée). Le « + » d’une case libre et « Ajouter une séance » de son menu ne sont proposés
que sur une case d’aujourd’hui ou à venir (sur une case passée : pas de « + », l’entrée du menu est inactive comme sur
une case prise).

**« Ajouter une séance »** (action principale, aux deux largeurs) pose une séance vide sur la **première case libre
d’aujourd’hui ou après**, dans l’ordre semaine 1 lundi, mardi… ; s’il n’y en a plus, le bouton est inactif avec sa
phrase : « Phase passée : on n’y ajoute plus de séance. » si le dimanche de la semaine 4 est passé, sinon « Toutes les
cases restantes de la phase sont prises. ».

« Copier », « Coller ici », « Déplacer », « Recopier la semaine 1 » et le glisser-déposer ne sont pas concernés : ils
travaillent sur des séances déjà posées. Pourquoi jamais sur un jour passé : une séance posée sur un jour passé serait
aussitôt « Pas faite », ne se déplacerait ni ne se sauterait plus (A3-6) et ferait dire au carrefour « Lundi, ta séance
n’a pas eu lieu » ; une séance faite sans l’app se renseigne (U-02).

### 7.6 Vue Semaine (O-05) en liste de jours

**Étroit, dans l’ordre** (détail : `refonte-semaine.md` § 3, décision H21) :
1. En-tête : mention « {cycle} · Phase {n} · {accent} » (et BROUILLON) ; titre « Semaine {n} sur {nbSemaines} » ; dates et
   type de semaine ; trois chiffres : séances, durée au total, faites (« 1/3 »). Pas d’action principale sur cette vue.
2. En-tête commun avec la frise (§ 7.3) ; « Semaine précédente » et « Semaine suivante » (seconds, 48 px).
3. Signaux d’arrêt de la semaine, en entier.
4. Repli « Avertissements de la semaine », avec le compte en résumé (`phraseCompte` : « 1 signal d’arrêt, 3 avertissements
   dont 1 gardé ») : la ligne de profil incomplet, puis une ligne par avertissement (titre et « Voir la séance », qui ouvre
   U-03), S-03 regroupés comme sur large. Les arrêts y sont comptés, et restent affichés en entier au point 3.
5. **Les jours** (nom et date au-dessus ; aujourd’hui en résine). Une séance à venir ou du jour : une carte qui ouvre U-03
   (étiquettes qualité et dureté, repère d’avertissements, nom, « 1 h 45 · 4 exercices », profil d’intensité). Une séance
   faite, sautée, pas faite ou remplacée : une ligne avec son statut (`ETIQUETTES_STATUT`, jamais caché). Un jour de repos,
   aujourd’hui ou à venir : « Repos » et un « + » qui ouvre la feuille « Ajouter une séance type » / « Séance vide ». Un
   jour de repos passé : « Repos » seulement.
6. « Lire le profil » : la légende du profil.

Pas de rail de bibliothèque, pas de glisser : on ajoute un exercice depuis la séance (§ 7.9).
**Large** : rail et fiches éditables (O-05), plus les actions de séance du § 7.7 au pied de chaque fiche ; un jour de
repos passé n’y montre pas non plus « Ajouter une séance type » ni « Séance vide ».

**Ajouter une séance** se fait jour par jour : le « + » d’un jour libre (étroit) ou ses boutons « Ajouter une séance type »
et « Séance vide » (large), jamais sur un jour passé (§ 7.5). L’ancienne action principale « Ajouter une séance » de
l’en-tête a disparu (H21) : elle posait la séance sur un jour que l’on ne choisissait pas. L’en-tête large montre les mêmes
trois chiffres ; chaque fiche, « {durée} · {n} exercices » et le profil.

### 7.7 Page de séance du plan (U-03) et actions de séance

**Étroit, visible d’emblée** (détail : `refonte-semaine.md` § 4, décision H21) : « ← Semaine {n} » ; mention « Jeudi 3 déc. ·
{statut} » ; titre (nom) ; étiquettes qualité et dureté ; si la séance est faite, sautée, pas faite ou remplacée, sa marque
et la phrase de son statut (« La modifier ne change pas la séance enregistrée. », « Elle ne compte plus dans les
avertissements de la semaine. », « Rien à rattraper : la suite du plan t’attend. », « Remplacée par ta séance libre de
{jour}. ») ; les avertissements de la séance, avec les mêmes composants que la fiche de la structure large (arrêts en
entier ; avertissements avec leur titre, « Pourquoi ? », correction, « Je garde ce choix ») ; le résumé (durée, exercices,
effort prévu, profil) ; « Au programme », les parties et leurs exercices (un exercice ouvre sa fiche) ; « Pendant la
séance : … » avec « Changer » ; les actions.
**Replié** : « Version en groupe : {n} objectifs ».

Actions, les mêmes à toutes les largeurs (composant `ActionsSeance`, fonction pure `actionsDeSeance`) :

| Statut | Action principale (page étroite) | Autres actions |
|---|---|---|
| Aujourd’hui, à venir | « Faire cette séance maintenant » (mode habituel ; l’autre mode en second, « La faire seul » ou « La faire en groupe ») | « Modifier la séance » (page étroite seulement), « Déplacer » (jours restants de la semaine à partir d’aujourd’hui, C-05 ; feuille ; absent s’il n’en reste aucun), « Sauter cette séance » (confirmation) |
| Sautée, jour pas passé | — | « Annuler le saut », « Modifier la séance » |
| Faite | « Revoir le débrief » | « Modifier la séance » (sa phrase : « La modifier ne change pas la séance enregistrée. ») |
| Pas faite (statut `manquee`) ou remplacée | — | « Je l’ai faite : la renseigner » (U-02 prérempli), « Modifier la séance ». Jamais « Déplacer » ni « Sauter » (A3-6) |
| Passée et sautée | — | « Modifier la séance » |
| Séance d’un cycle en brouillon (tout statut) | — | « Modifier la séance » (page étroite), et « Revoir le débrief » si une séance faite la cite ; à la place des autres actions, la phrase « Cycle en brouillon : valide-le dans la vue Cycle pour faire cette séance. » |

Une séance de brouillon ne propose jamais « Faire cette séance maintenant », « La faire seul », « La faire en groupe »,
« Déplacer », « Sauter cette séance », « Annuler le saut » ni « Je l’ai faite : la renseigner » : un brouillon n’apparaît
jamais dans une séance (§ 7.12) et U-02 ne propose que les séances du cycle en cours. Sur sa page, l’étiquette
« Brouillon » sous le titre, avant la phrase du statut (RU-04, comme l’en-tête de la vue Semaine). Son statut calculé
(« Pas faite », « À venir »…) est celui qu’elle aura une fois le cycle validé.

Sur **large**, ces actions s’ajoutent au pied de chaque fiche éditable de la vue Semaine, en boutons seconds (l’action
principale de la vue Semaine reste « Ajouter une séance ») ; « Modifier la séance » n’y existe pas, la fiche est déjà
éditable ; « Annuler le saut » y existe. Après une action : « Séance déplacée à jeudi 4. », « Séance sautée. » ou « Saut
annulé. » (`role="status"`), puis « Ce changement sera aussi visible sur tes autres appareils. » seulement si l’appareil
est lié à un compte.

**Avant de commencer.** « Faire cette séance maintenant », « La faire seul » et « La faire en groupe », sur la page de
séance comme au pied d’une fiche, passent par les **mêmes contrôles du jour que le carrefour** (C-03 : le signal de
douleur, J-01 à J-07, S-04 à S-06 par `verifierJour`), calculés pour la séance lancée **comme si elle était faite
aujourd’hui**, quelle que soit sa date prévue (une séance de jeudi lancée mercredi est vérifiée avec la forme, les
douleurs et la dernière séance maximale de mercredi), avec l’heure du toucher.
- Rien à dire : la séance se lance au premier toucher.
- Sinon, une **feuille « Avant de commencer »** s’ouvre (§ 4.3 : feuille du bas sous 600 px, fenêtre centrée au-dessus) :
  le nom de la séance ; le signal de douleur (« Douleur déclarée : doigts. Ménage cette zone et arrête-toi dès que ça
  fait mal. », rubalise brique) ; puis les contrôles dans l’ordre du carrefour (arrêts, avertissements, informations ; un
  même code avec le même message une seule fois), chacun avec son titre, sa suite et son « Pourquoi ? » (source), comme
  au carrefour, sans bouton de correction ; au pied, toujours visibles, « Pas maintenant » (second) et **« Commencer la
  séance »** (action principale), qui lance la séance demandée, dans le mode demandé.
- Rien n’est bloqué ni désactivé ; la croix, Échap, le fond et le retour du système valent « Pas maintenant » (rien n’est
  lancé, la page ou la fiche reste).

Pourquoi une feuille plutôt que les contrôles sur la page : ils parlent du jour, pas de la séance (sur la page d’une
séance à venir, ils seraient faux ou trompeurs) ; ils sont lus au moment où ils servent, juste avant l’effort ; et la
feuille est la même aux deux largeurs (sur large, il n’y a pas de page U-03). Au carrefour, la pile est déjà au-dessus des
boutons de la séance du jour : pas de feuille.

### 7.8 Éditeur de séance (fiche de O-05) en page

**Étroit** : « ← {jour} » ; l’en-tête de la fiche (nom modifiable, dureté, durée), la bascule SOLO | GROUPE ; les
avertissements de la séance ; le contenu au niveau choisi (étapes, chacune avec un bouton « … » qui ouvre une feuille :
« Voir la fiche », « Remplacer », « Monter », « Descendre », « Retirer » ; ou l’éditeur des grandes lignes ou de la
recommandation) ; action principale « Ajouter un exercice » (U-05). **Replié** : « Pendant la séance : {guidage} » ;
« Réglages de la séance ». Sur GROUPE : échauffement commun, objectifs, « Ajouter un objectif ». Toute modification
s’enregistre tout de suite, comme sur large ; pas de bouton « Enregistrer ».
**Large** : la fiche reste en place dans la semaine (même composant `FicheSeance`).

### 7.9 Ajouter un exercice (U-05) et Remplacer

Feuille (fenêtre centrée à partir de 600 px) avec le contenu du rail : recherche, filtres rapides, « Seulement ceux qui me
conviennent », compteur, fiches. « Ajouter » pose l’exercice à la fin de **cette** séance (version solo ; si la séance a un
mini-bloc de groupe, une question « Dans la version seul / Dans le mini-bloc ») ; « Voir la fiche » ferme la feuille et
ouvre la fiche O-07, dont « Ajouter au plan » fait la même chose. « Remplacer » ouvre la même feuille, titrée « Remplacer
« {étape} » par… ». Une fiche dont les prérequis ne sont pas remplis reste ajoutable (avertir sans bloquer).

### 7.10 Exercices, fiche, exercice perso (O-06, O-07, O-08)

- **Exercices** (étroit) : « ← Plan » ; titre « Les exercices » ; recherche (visible) ; « Filtres ({n}) » (second) qui ouvre
  une feuille avec tous les groupes de filtres et « Voir les {n} exercices » ; filtres actifs en boutons à retirer ;
  compteur ; action principale « Créer un exercice » sous le titre (liste longue, RU-01) ; liste à une colonne (deux de 600
  à 1 023 px) ; l’état des filtres reste dans l’adresse.
- **Fiche d’exercice** : le panneau O-07, plein écran sous 1 024 px ; « Ajouter au plan » collé en bas quand il existe.
- **Exercice perso** (étroit) : page, formulaire seul, dans l’ordre de O-08 ; les questions de sécurité jamais repliées
  (RU-04) ; « Référence de livre (facultatif) » repliée ; « Voir l’aperçu de la fiche » replié à la fin ; action principale
  « Créer l’exercice » à la fin.

### 7.11 Le glisser-déposer reste un plus

Sur large, le glisser-déposer de D-17 s’ajoute aux boutons ; au doigt, la page doit pouvoir défiler en partant d’une
étiquette de la vue Phase (RU-06). Sous 1 024 px, il n’existe pas : chaque geste a son bouton.

### 7.12 Brouillon et validation

Un cycle en brouillon se voit et se modifie dans le Plan, sur tous les appareils ; il n’apparaît jamais dans Aujourd’hui
ni dans une séance, ce qui vaut aussi pour sa page de séance et le pied de ses fiches dans le Plan (§ 7.7 : une séance de
brouillon ne se lance pas). La confirmation de « Valider le cycle » dit, mot pour mot : « Tes séances apparaîtront chaque
jour dans Aujourd’hui. Tu pourras encore modifier le cycle. »

### 7.13 Vue par défaut et demandes

En ouvrant le Plan : la vue **Cycle**, à toutes les largeurs (H25) : la frise dit où on en est, la séance du jour est à un
toucher. Phase et Semaine s’ouvrent ensuite sur la semaine du jour (fonction pure `semaineParDefaut` : la première avant le début,
la dernière après la fin). Sans cycle, U-04.
Une demande (§ 4.5) l’emporte : semaine demandée, ou séance demandée (page U-03 sous 1 024 px ; semaine de la séance avec
sa fiche focalisée sur large). Après « Proposer un plan », la vue Cycle s’ouvre avec le bandeau du générateur.

### 7.14 Une seule façon d’écrire le plan

Toutes les écritures du Plan, y compris « Déplacer », « Sauter cette séance » et « Annuler le saut » de U-03, passent par la
file d’écriture du Plan (`Plan.tsx` : la modification s’affiche tout de suite, puis s’enregistre, et est retentée en cas
d’échec). Les règles de C-05 (jours possibles, pas de rattrapage) sont des fonctions pures de `src/donnees/plan.ts`,
partagées par l’écran et par `deplacerSeance`, `sauterSeance` et `annulerSaut`.

---

## 8. Suivre : renseigner une séance et voir sa progression

### 8.1 Progression (T-13 et O-11)

Visible d’emblée : titre « Progression » ; résumé « Cette semaine : {f} séances · charge {c} », avec ou sans plan en
cours, et dessous, si {r} vaut 2 ou plus, « {r} semaines d’affilée avec au moins une séance » (H13) ; action principale **« Renseigner une séance »**
(sous le résumé : liste longue, RU-01) ; les séances des 4 dernières semaines, groupées par semaine avec la charge en tête
de groupe. Plus bas, s’il y en a : « Voir les {n} semaines précédentes » (« Voir la semaine précédente » s’il n’en reste
qu’une ; bouton second, qui les ajoute à la suite). Les séances sont rangées **par date de séance**, puis par heure
d’enregistrement ; chaque ligne montre la date de la séance (pas celle de l’enregistrement) et « seul », « en groupe » ou
« libre ». Toucher une ligne ouvre le débrief. Large : même écran, colonne de 640 px.

Comptes : « faites » = séances réalisées non supprimées dont la date est dans la semaine en cours (lundi à dimanche),
avec ou sans plan ; « charge » = somme des charges des séances faites (`chargeSeance`) ; {r} = nombre de semaines
consécutives (lundi à dimanche) qui ont au moins une séance réalisée, avec ou sans plan, en comptant la semaine en
cours si elle en a une, sinon en partant de la semaine précédente (une semaine commencée ne casse rien). Calculé, jamais
stocké (R-8). Aucun écran ne dit qu’une série s’est arrêtée.

**Pourquoi (H13)** : l’app optimise la régularité, pas l’obéissance au plan. Un ratio « faites sur prévues » fait d’une
sortie imprévue ou d’une séance en groupe un échec ; le nombre de séances et la régularité montrent ce qui a été fait.

**Statut « Remplacée » (H13)** : une séance du plan non faite et non sautée, dont le jour est passé, est « Remplacée »
s’il existe une séance réalisée hors plan (sans `seancePlanifieeId`), non supprimée, datée du même jour ou du lendemain.
Une séance hors plan ne remplace qu’une séance : la plus ancienne qui remplit la condition. Calculé par `statutSeance`
(R-8). Phrase : « Remplacée par ta séance libre de {jour}. » Elle ne compte pas dans les quotas (la séance hors plan y
compte déjà, H5) et le carrefour ne la signale pas.

### 8.2 Renseigner une séance après coup (U-02)

Pour une séance faite sans l’app (oubli, téléphone resté au vestiaire, séance chez soi notée le soir). Page de l’espace
Progression, « ← Progression », en deux temps.

**Temps 1 : « Quelle séance ? »** (titre `h1` « Renseigner une séance », aide « Pour une séance faite sans l’app. Elle
compte dans ton plan et ta charge comme les autres. »)

| Champ | Choix | Valeur par défaut | Règle |
|---|---|---|---|
| Séance | les séances du cycle en cours, **non faites**, des 7 derniers jours et d’aujourd’hui (manquées, d’aujourd’hui, sautées), de la plus récente à la plus ancienne, puis **« Une séance hors plan »** | la séance demandée (U-03, carrefour) ; sinon celle d’aujourd’hui si elle est à faire ; sinon la plus récente manquée ; sinon « Une séance hors plan » | Une séance faite n’est jamais proposée (pas de doublon). |
| Date | les 7 derniers jours et aujourd’hui (choix, jamais le futur) | la date prévue de la séance choisie (hors plan : aujourd’hui) | Faire lundi la séance de lundi, ou mardi celle de lundi : c’est un fait, pas un rattrapage ; le plan ne bouge pas (A3-6). |
| Seul ou en groupe | choix encre | le mode habituel du profil ; « Seul » si la séance n’a pas de version groupe | Hors plan : les deux. |
| Durée | minutes, champ numérique (`inputmode="numeric"`) | la durée prévue de la version choisie ; hors plan : vide | 5 à 300 min ; sinon « Entre 5 et 300 minutes. » sous le champ, focus dessus. |
| Nom (hors plan seulement) | texte court, facultatif | « Séance libre » | 60 caractères au plus. |

Action principale « Continuer ».

**Temps 2 : les trois questions** (T-11, même écran, mêmes mots) : effort de 1 à 10, état de la peau, douleur ; « Oui » à
la douleur propose « Préciser la douleur (facultatif) », datée du **jour de la séance**. Action principale « Enregistrer et
voir le débrief ».

**Ce qui est enregistré** : une `SeanceRealisee` ordinaire, **aucun champ propre** à U-02 : `date` choisie, `mode`, `nom`
(celui de la version choisie, ou celui saisi), `dureeMin`, les trois réponses, `etapes: []`, `objectifs: []`, `blocs: []`,
`salleId` du profil. Pour une séance du plan : `seancePlanifieeId`, `qualite` et les **marqueurs** de la version choisie,
calculés comme au lancement (`marqueursVersionPlanifiee`) : la séance compte dans les quotas et la règle des 48 h, par
prudence comme si elle avait été faite en entier (H5) ; `durete` de la version. Hors plan : `mode: 'libre'` seul,
`'groupe'` en groupe (comme une séance libre lancée dans l’app), pas de marqueurs, `durete: 'dure'` si l’effort est de 7
ou plus, sinon `'legere'` (B17 : 7 est l’effort d’une séance dure). Ensuite, comme une séance faite dans l’app : mises en
garde si douleur, puis débrief. La séance prévue devient « Faite » partout (statut calculé).

**Limite connue, acceptée par prudence** : la règle des 48 h compte à partir de l’heure d’enregistrement (`creeLe`, lu
par le moteur comme fin de séance) ; pour une séance renseignée le lendemain, elle peut avertir un jour de trop, jamais un
jour trop tôt.

**Quitter** : « ← Progression » pendant une saisie ouvre « Abandonner cette saisie ? · Rien ne sera enregistré. ·
Abandonner · Rester ».

### 8.3 Entrées vers U-02

Progression (« Renseigner une séance ») ; page de séance manquée (« Je l’ai faite : la renseigner ») ; information « Séance
de lundi pas faite » du carrefour (même bouton). Pas d’entrée dans la barre. « Pendant » la séance, c’est Faire (§ 9) ;
« chez soi » le soir, c’est U-02, hors plan ou sur la séance du jour. Une séance commencée dans l’app et interrompue se
termine plutôt depuis la fiche « Séance pas terminée » du carrefour (§ 9.1).

### 8.4 Ce que Suivre n’a pas

Prévu, phase 6 : les courbes, les tests repères et la comparaison des phases (D-24, § 13). Pas de filtre « Toutes / Solo
/ Groupe » (H2 : moins à la fois).

---

## 9. Faire

Le déroulé est celui de `parcours-et-ecrans.md` (T-08 à T-12, T-16 : moteur, chrono, séance solo, en groupe, en bref,
mini-bloc, trois questions, débrief, « Stop, ça fait mal », rappel du bloc). La séance **se lance à toutes les
largeurs**, depuis le carrefour (séance du jour, séance libre) et depuis le Plan (« Faire cette séance maintenant »).
Depuis le Plan, elle passe par « Avant de commencer » quand un contrôle du jour est à lire (§ 7.7) : les contrôles du
jour sont vus avant l’effort, quel que soit le chemin, sans jamais empêcher de lancer.

Sur large, l’écran de séance garde sa colonne de 480 px, son fond de phase couvre toute la fenêtre, et la barre du haut
disparaît pendant la séance, comme la barre du bas sur téléphone. Le retour du système pendant une séance ouvre « Quitter
la séance ? » (RU-09). « Stop, ça fait mal » fait **64 px** de haut, aussi quand il est collé en haut des séances solo, en
groupe et en bref (RU-02 : 64 px pour les actions de séance) ; dans le chrono, 76 px.

### 9.1 Reprendre une séance interrompue (H10)

Si l’app se ferme pendant une séance (veille longue, appel, appareil photo, mise à jour, rechargement), la séance n’est
pas perdue : elle est gardée sur l’appareil à chaque changement et au passage en arrière-plan, puis reprise. Sans cela,
la seule parade serait de la renseigner après coup (U-02).

**R-1. Interruption courte** (moins de 3 h depuis le dernier geste dans la séance, et le même jour qu’au début) : l’app
rouvre la séance directement. Même écran, même étape, mêmes blocs notés, mêmes parties cochées. En tête, une annotation
sépia (pas un avertissement) : « Séance reprise là où tu l’avais laissée. » (`role="status"`, elle disparaît au premier
geste). Aucune question, aucun bouton en plus.

**R-2. Interruption longue** (3 h ou plus), ou séance commencée un autre jour (une séance commencée à 23 h 50 n’est pas
rouverte à 0 h 10 : sa date serait fausse) : l’app ne la rouvre pas d’elle-même. Au carrefour, la fiche « Séance pas
terminée » se place en tête du bloc de la séance, sous les signaux, au-dessus de la séance du jour (§ 5.1, bloc 3) :
« Terminer et l’enregistrer » passe aux trois questions avec ce qui a été fait, durée arrêtée au dernier geste ; « La
reprendre » rouvre la séance comme en R-1 ; « L’abandonner » demande confirmation (« Abandonner cette séance ? »).

**R-3. La séance était aux trois questions** (séance finie, réponses pas encore enregistrées) : même règle de 3 h ; R-1
rouvre les trois questions (réponses à redonner : elles ne sont pas gardées) ; R-2 propose « Terminer et l’enregistrer »
(mêmes trois questions) et « L’abandonner », pas « La reprendre ».

**R-4. « Stop, ça fait mal » avait été touché** (mises en garde ouvertes par-dessus la séance) : la reprise rouvre **les
mises en garde après douleur**, pas la séance. Un signal de douleur n’est jamais perdu par une fermeture.

**R-5. Lancer une autre séance alors qu’une séance n’est pas terminée** (cas R-2), depuis le carrefour ou le Plan :
confirmation « Une séance n’est pas terminée » · « {nom}, commencée {quand}. La lancer quand même ? L’autre sera
abandonnée. » · « Lancer quand même » · « Rester ». « Rester » ne lance rien. Avertir sans bloquer.

**R-6. « Quitter la séance » confirmé** : la séance gardée est effacée (la fenêtre dit « Elle ne sera pas
enregistrée. »).

**Le temps et la date** :
- à la reprise, le temps où l’app était fermée compte **jusqu’à 15 min** (une veille, un appel) ; au-delà, l’excédent
  est retiré de la durée ;
- la séance enregistrée est datée du **jour de son début**, pas du jour de l’enregistrement : une séance de la veille
  terminée le matin ne fausse ni la règle des 48 h ni les quotas.

**Ce qui n’est pas repris** :
- un chrono d’intervalles en cours : à la reprise, l’étape est « en cours », chrono fermé, et on le relance. Pourquoi :
  des suspensions « faites » pendant que l’app était fermée n’ont pas été faites ; reprendre un chrono au milieu, sans
  signaux, serait trompeur. Un chrono libre (séance en bref) se recalcule, lui, à l’heure réelle ;
- les minuteurs de repos, le compteur d’essais d’une étape « essais », la couleur et le nombre d’essais en cours de
  saisie dans « Noter un bloc », les fiches dépliées : rien de cela n’entre dans la séance enregistrée.

**Où et combien** : une seule séance en cours à la fois, gardée sur l’appareil où elle se joue, jamais synchronisée ni
exportée : pas de reprise sur un autre appareil. Elle est effacée après l’enregistrement des trois questions, et quand
« Quitter la séance », « L’abandonner » ou R-5 sont confirmés. Une écriture qui échoue ne dérange pas la séance : rien ne
s’affiche, l’écriture suivante réessaie. Une séance gardée illisible est effacée, et le carrefour le dit (§ 5.1, bloc 1).
Deux onglets ouverts : la dernière écriture gagne (cas rare, accepté).

**Retour et contrôles** : une séance rouverte se comporte comme une séance lancée (le retour du système ouvre « Quitter la
séance ? », § 4.4) ; « Avant de commencer » (§ 7.7) ne se rejoue pas : il a été vu au lancement.

Détail technique (ce qui est gardé, fonctions pures) : `docs/architecture-v2.md` § 3.4 ; tâches REP-01 à REP-04, faites : `docs/archives/reprise-seance.md`.

---

## 10. Profil (T-14 et O-12)

Un seul écran, `Profil.tsx`, à toutes les largeurs, avec **tous** les champs, dont les jours disponibles, les lieux
d’entraînement, le repère de traction et la date des prérequis ; ces quatre-là restent absents du premier lancement
(T-05, H2). Sections, dans cet ordre partout : **Mon profil** (le formulaire : toi, où et quand tu t’entraînes,
prérequis), **Douleurs déclarées**, **Règles** (semaine allégée), **Entraîneur virtuel** (clé, modèle), **Compte**, **À
savoir et données**.
- Sous 1 024 px : titre « Profil » ; une ligne de résumé (« Arthur · bloc 7A · 4 séances par semaine ») ; les sections dans
  l’ordre ci-dessus : « Mon profil » replié (résumé « 3 champs à compléter »), puis **Douleurs déclarées, toujours ouverte**
  (RU-04 ; visible sans défiler, sous la seule ligne « Mon profil »), puis les autres sections en replis avec leur résumé
  (« Compte : arthur@… ») ; une seule action principale, « Enregistrer le profil », à la fin du formulaire ouvert.
- Large : sommaire à gauche, toutes les sections ouvertes (O-12), Douleurs déclarées à leur place après Mon profil.
- Textes : « Mémoriser la clé sur cet appareil » ; « Clé enregistrée sur cet appareil. » ; « La clé sera effacée de cet
  appareil. L’entraîneur ne marchera plus tant que tu n’en auras pas remis une. » ; l’aide de la section Entraîneur
  virtuel : « Ta clé reste sur cet appareil : saisis-la sur chaque
  appareil où tu prépares ton plan. L’entraîneur s’ouvre avec le bouton « Entraîneur » du Plan. » ; sans compte : « Tu n’as pas de compte. Ton plan et tes séances restent sur cet
  appareil. » ; écran Compte : « Avec un compte, tes séances et ton plan se retrouvent sur tous tes appareils. Sans
  compte, tout reste sur cet appareil. »

---

## 11. Cohérence UX/UI entre les largeurs

### 11.1 Mêmes mots

Lexique ; toute tâche reprend ces mots tels quels, à toutes les largeurs.

| Objet | Mot à l’écran |
|---|---|
| Destinations | Aujourd’hui · Plan · Progression · Profil |
| Blocs du carrefour | Suivre ma séance · Mon plan · Ma progression |
| Vues du plan | Cycle · Phase · Semaine ; page « Exercices » |
| Chemins de préparation | Avec l’entraîneur · Sur mesure · (phase 5) Importer un plan |
| Lancer | Je grimpe seul · Je grimpe en groupe (séance du jour) ; Faire cette séance maintenant · La faire seul · La faire en groupe (depuis le plan) ; Faire une séance libre |
| Ajuster | Déplacer · Sauter cette séance · Annuler le saut · Modifier la séance · Retirer la séance · Copier · Coller ici |
| Suivre | Renseigner une séance · Je l’ai faite : la renseigner · Revoir le débrief · Voir ma progression |
| Reprendre | Séance pas terminée · Terminer et l’enregistrer · La reprendre · L’abandonner |
| Statuts | Faite · Sautée · Pas faite · Remplacée · Aujourd’hui · À venir (`ETIQUETTES_STATUT`, une seule source ; « Pas faite » est le statut `manquee`, H13). Mots à ne pas employer pour une séance : « manquée », « ratée », « échec », « en retard » |
| Organisation du cycle | Organisation · Linéaire, une qualité après l’autre · Accent tournant (réglage de la vue Cycle, étape de « Nouveau cycle ») |
| Préparer | Préparer mon cycle · Finir mon cycle · Proposer un plan · Commencer vide · Valider le cycle · Nouveau cycle · Ajouter une séance · Ajouter une séance type · Séance vide · Ajouter un exercice · Créer un exercice |
| L’assistant | l’entraîneur ; « Entraîneur virtuel » (titre du panneau et section du Profil) |
| Appareils | « cet appareil », « tes autres appareils », « tous tes appareils » ; jamais « sur ordinateur » ni « depuis ton téléphone » pour dire où faire quelque chose |

### 11.2 Mêmes composants

Les deux structures emploient les mêmes composants : `Avertissement`, `AvertissementDuMoteur`, `FicheSeance`,
`BoutonMode`, `ContenuFiche`, `Frise`, `Confirmation`, `PanneauLateral`, `RailBibliotheque`, et quatre composants
communs à la mise en page par usage : `Repli` (un bouton `aria-expanded` et sa zone ; section ouverte sur large),
`Feuille` (feuille du bas ou fenêtre centrée selon la largeur), `EnTetePage` (« ← {origine} » et titre focalisé) et
`ActionsSeance` (les actions d’une séance du plan selon son statut). Un écran ne garde deux versions que pour la
**disposition** (par exemple la vue Phase : tableau sur large, sections sur étroit), jamais pour les données, les règles
ou les textes : les deux versions appellent les mêmes fonctions pures.

### 11.3 Même ordre

L’ordre des blocs d’un écran est le même à toutes les largeurs ; sur large, deux colonnes se lisent de gauche à droite
dans cet ordre (carrefour : blocs 1 à 5 à gauche, 6 et 7 à droite).

### 11.4 Mêmes états

Chargement, vide, erreur, hors ligne : même texte et même forme aux trois largeurs (RU-15, RU-16).

### 11.5 Exceptions admises

Liste fermée de RU-07 : glisser-déposer sur large ; aperçu du plan et de la progression dans le carrefour sur large ;
pas de page U-03 sur large ; sommaire du Profil sur large. Toute autre différence est un défaut.

---

## 12. Importer un plan (prévu, phase 5)

H1 le prévoit avec la phase 5. Ce qui est fixé :
- **Place** : la troisième fiche de U-04, « Importer un plan », sous « Avec l’entraîneur » et « Sur mesure » ; rien
  d’autre (pas d’entrée dans la barre, pas de bouton désactivé avant la phase 5).
- **Principe** : un plan importé devient un **cycle brouillon**, vérifié par le moteur comme un plan fait à la main, avec
  ses avertissements en direct ; il n’est jamais validé sans l’utilisateur (« Valider le cycle ») et n’apparaît dans
  Aujourd’hui qu’une fois validé.
- **À spécifier au cadrage de la phase 5** : le format accepté (le format de l’app, `docs/format-seance.md`, étendu au
  cycle ; ou un plan écrit par un entraîneur, lu par l’entraîneur virtuel qui en propose un brouillon élément par
  élément, C-07) ; le traitement d’un exercice inconnu de la banque (exercice perso proposé, jamais créé sans accord) ;
  le niveau de détail (comme F6 : proposé, jamais imposé).
- **Règles** : rien n’est écrit tant que l’utilisateur n’a pas gardé ; la banque et les règles de sécurité s’appliquent
  comme au générateur ; aucune clé ni donnée de santé ne quitte l’appareil pour un import.

---

## 13. Phases 5 et 6 : l’entraîneur et les bilans (prévu)

- **D-23, panneau de l’assistant (O-10, « Entraîneur virtuel »)**, fait : proposé à **toutes les largeurs**.
  Entrées : « Avec l’entraîneur » dans le Plan (U-04) et bouton second « Entraîneur » dans l’en-tête commun du Plan
  (§ 7.3) ; jamais dans la barre. Large : panneau de 404 px à droite, le plan visible à côté. Sous 1 024 px : **page
  plein écran** ; le survol qui surligne la case visée devient un bouton « Voir dans le plan » par élément (il ferme la
  page et ouvre la semaine sur la séance, contour résine). Par défaut, l’entraîneur passe par le **copier-coller** avec
  le compte Claude de chacun (H23, `assistant-ia.md` D.11) : rien à payer, pas besoin du réseau dans l’app ; avec une
  clé (option), coût estimé et « CLÉ ENREGISTRÉE ICI » jamais repliés (RU-04). Fichier : `src/ecrans/plan/Assistant.tsx`.
- **C-06, clé et appel** (option depuis H23), fait : la clé reste sur l’appareil où elle est saisie, jamais synchronisée ni
  exportée ; on la saisit sur chaque appareil où l’on veut l’entraîneur (section « Entraîneur virtuel » du Profil,
  `src/ecrans/ProfilSections.tsx`). L’entraîneur est proposé à toutes les largeurs, désactivé hors ligne avec la raison.
  Le guide `docs/cle-api.md` dira de « la coller dans Profil → Entraîneur virtuel, sur chaque appareil où tu prépares ton
  plan ».
- **E-11 à E-15, C-07** : fonctions pures, sans écran ; rien ne dépend de la largeur.
- **D-24, bilans**, prévu en phase 6 : dans l’espace **Progression**, à toutes les largeurs, vues « Séances · Qualités ·
  Phases » (même ordre partout ; « Séances » par défaut, c’est l’écran du § 8.1) ; sous 1 024 px, un graphique à la fois
  (choix de la qualité) au lieu de 5 côte à côte, et le tableau des phases en lignes ; « Saisir un test repère » est
  l’action principale de la vue Qualités, « Renseigner une séance » celle de la vue Séances. Fichiers :
  `src/ecrans/Progression.tsx` et des fichiers voisins.
- **Critère de fin de phase 5** : sur un vrai téléphone, l’entraîneur s’ouvre en page plein écran ; une demande copiée,
  collée dans Claude, puis sa réponse recollée, donne un brouillon à trier, même si l’app s’est fermée entre-temps.

---

## 14. Ce qui est commun à tout, et ce qui en découle

**Communs à toutes les largeurs, indépendants de la mise en page** : le moteur de séance et le chrono ; le moteur de
vérification (règles S, W, J, P ; aucun texte ne nomme un appareil) ; le générateur et la banque d’exercices ; les
catalogues ; le **modèle de données** (`architecture-v2.md` § 3 : aucun champ propre à la mise en page, rien de
calculable stocké) ; la synchronisation (« la dernière modification gagne », document par document) et les comptes ; la
sécurité (avertir sans bloquer, signaux d’arrêt visibles, valeurs prudentes, aucun diagnostic) ; les niveaux de détail
(R-9) ; la règle « pas de rattrapage » (A3-6) et celle de « Déplacer » dans la semaine (C-05) ; l’identité Topo ; la mise
en page des écrans de séance ; le premier lancement.

**Ce qui en découle** :
- Tout appareil écrit le plan et le journal. La règle de conflit est la même partout ; deux changements faits hors ligne
  sur la même séance, depuis deux appareils, peuvent en perdre un : risque accepté, car rare, visible (« Ce plan a changé
  sur un autre appareil ») et réparable.
- Sans compte, tout se fait sur un seul appareil, sans transfert par fichier.
- Les calculs d’avertissements du plan entier tournent aussi sur le téléphone (Plan et carrefour) : à surveiller pendant
  la semaine réelle (aucune attente visible après un changement).

---

## 15. Organisation du code (pour les tâches)

- **Une mise en page** : `src/miseEnPage/MiseEnPage.tsx` (barre, bandeaux, contenu de l’espace). `App.tsx` garde l’espace
  ouvert (`espace`), la demande en cours (`demande`, § 4.5), la vue de séance (`vue`) et la séance en cours (§ 9.1).
- **Navigation** : `src/miseEnPage/navigation.ts` (`ESPACES`, types `Espace` et `Demande`) ; `src/miseEnPage/espaceAdresse.ts`
  (lecture et écriture de `#espace=…`, lecture de l’ancien `#rubrique=…`) ; `src/miseEnPage/retour.ts` (retour du
  système) ; `src/composants/BarreNavigation.tsx`.
- **Largeur** : `useEcranLarge()` (1 024 px) décide de la structure, dans l’écran qui a deux dispositions. Le seuil de
  600 px n’existe qu’en CSS.
- **Composants communs** : `src/composants/Repli.tsx`, `Feuille.tsx`, `EnTetePage.tsx` ; `ContenuFiche` accepte une
  limite de lignes.
- **Écrans** : le Plan dans `src/ecrans/plan/` (`SemaineEtroite.tsx`, `PageSeance.tsx`, `ActionsSeance.tsx`,
  `CommentPreparer.tsx`, `AvantDeCommencer.tsx`…) ; la page Exercices dans `src/ecrans/exercices/` ; le carrefour dans
  `src/ecrans/Aujourdhui.tsx` ; la séance en cours dans `src/donnees/seanceEnCours.ts`. Aucun nom de fichier, de dossier
  ou de fonction ne parle de « bureau » ou de « téléphone ».
- **CSS** : `src/index.css` garde le thème (variables) et les composants Topo, dont les composants communs. Le CSS propre
  à un écran ou à une zone va dans un fichier de `src/styles/` (par exemple `src/styles/accueil.css`), importé par le
  composant principal de cette zone (R-10). `main.tsx` importe `index.css` avant `App` : le CSS d’une zone vient après le
  thème et peut le préciser. Pourquoi : des tâches parallèles travaillent sur des écrans différents sans toucher le même
  fichier, et un fichier par zone se lit mieux qu’un seul long fichier. Seulement les variables de `index.css`, aucune
  couleur en dur.
- **Tests** : les règles de ce document qui se calculent (état du carrefour, cycle montré, vue par défaut, actions selon le
  statut, choix de U-02, adresse, retour, reprise d’une séance) sont des fonctions pures testées ; les composants ont des
  tests de rendu statique (`renderToStaticMarkup`, comme `composants.test.tsx`) ; les règles d’UX se vérifient au
  navigateur (§ 2.1).

---

## 16. Tâches

Phase **4 bis** de `docs/archives/backlog-v2-historique.md`, faite : PIV-01 à PIV-14 (vagues 4b.1 à 4b.6), les corrections de l’audit de fin
de phase (vague 4b.7, AUD4B-01 à AUD4B-07) et la reprise d’une séance interrompue (vague 4b.8, REP-01 à REP-04). Reste
la « Fin de phase 4 bis » : la semaine réelle d’Arthur sur le téléphone seul. État tâche par tâche : `README.md`.

---

## 17. Sources consultées (30/11 et 01/12/2026)

- Vercel, *Web Interface Guidelines* (`command.md`) : focus visible et jamais caché par un élément collant ; formulaires
  (type, `inputmode`, `autocomplete`, erreurs en ligne, collage jamais bloqué, alerte avant de quitter une saisie) ;
  `touch-action: manipulation` ; défilement contenu dans les feuilles ; gestes doublés d’un toucher et du clavier ; zones
  sûres ; pas de défilement horizontal ; l’adresse suit l’état. Écart assumé : la navigation reste en boutons (pas de lien
  ouvrable dans un nouvel onglet), faute de routeur (décision de l’architecture, § 6).
  https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
- Apple, *Human Interface Guidelines* : *Tab bars* (barre visible sauf sous une vue modale ; onglets jamais désactivés ni
  cachés, dire pourquoi une section est vide ; libellés d’un mot ; barre près du haut sur iPadOS ; cinq onglets au plus
  pour garder la continuité entre tailles) ; *Sheets* (une feuille à la fois ; plein écran pour les tâches longues ;
  fenêtre centrée sur iPad ; confirmer si des changements ne sont pas enregistrés) ; *Disclosure controls* (l’essentiel
  toujours visible ; libellé qui dit ce qui est montré).
  https://developer.apple.com/design/human-interface-guidelines/tab-bars ·
  https://developer.apple.com/design/human-interface-guidelines/sheets ·
  https://developer.apple.com/design/human-interface-guidelines/disclosure-controls
- Android et Material 3 : *Window size classes* (compact sous 600 dp, moyen de 600 à 839 dp ; ne pas choisir par type
  d’appareil ; la classe change à la rotation) ; *Layout and navigation patterns* (barre de 3 à 5 destinations ; en
  largeur moyenne, rail ou éléments de navigation horizontaux ; pas de barre du bas en grand) ; taille des cibles
  (48 × 48 dp, 8 dp d’écart). Écart assumé : de 600 à 1 023 px, la structure reste à une colonne (le constructeur ne
  tient pas), seule la barre monte.
  https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes ·
  https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns ·
  https://support.google.com/accessibility/android/answer/7101858
- W3C, WCAG 2.2, critère 2.5.8 (taille minimale de cible, 24 × 24 px, exception d’un contrôle équivalent).
- Nielsen Norman Group, *Progressive Disclosure* : montrer d’abord ce dont la plupart ont besoin ; deux niveaux au plus ;
  un déclencheur visible dont on devine l’effet. https://www.nngroup.com/articles/progressive-disclosure/
- Maximiliano Firtman, *iOS PWA Compatibility* : le membre `orientation` du manifeste n’est pas pris en charge par iOS et
  iPadOS. https://firt.dev/notes/pwa-ios/

---

## 18. Écarts relevés avec le code (07/12)

La spécification est gardée ; le code diverge sans qu’une décision l’explique.

Aucun écart ouvert au 08/12 (H13 codée par MOT-01 le 08/12 : « Pas faite », « Remplacée », résumé sans ratio et régularité) (les signaux d’arrêt des séances passées de la semaine sont montrés en entier dans « Avertissements ouverts » depuis le 08/12).
