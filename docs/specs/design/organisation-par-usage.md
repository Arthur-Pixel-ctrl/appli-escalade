# Organisation par usage : tout sur tous les appareils

État au 26/12/2026 (refonte autour de la frise). Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Ce document **fait foi** pour la navigation, la mise en page selon la largeur, la place de chaque écran et les règles
d’UX (RU-01 à RU-18). Il met en œuvre les décisions H1 à H4, H8 et H10 d’Arthur. Le style est celui de `DESIGN.md`
(identité « Topo »). Le contenu de chaque écran est décrit dans `parcours-et-ecrans.md` (T-xx, O-xx), sauf ce que ce
document précise ; la page Plan, sa frise et ses fenêtres sont décrites dans `refonte-frise.md`, qui fait foi pour elles ; les écrans propres à cette organisation portent un identifiant **U-xx** (« usage »). Tâches : § 16.

---

## 0. En bref

- **Trois destinations, les mêmes partout** : Plan (la frise, la séance du jour, préparer), Progression (suivre), Profil.
  L’app s’ouvre sur Plan. Une séance (faire) prend tout l’écran ; elle se lance depuis Plan.
- **Tout se fait partout** : on lance une séance sur l’ordinateur ; on construit son plan sur le téléphone.
- **La largeur ne décide que de la mise en page** : sous 1 024 px, une colonne, des replis, des pages et des feuilles ;
  au-dessus, plusieurs colonnes, des fiches éditables et des panneaux. La barre est en bas sous 600 px, en haut au-dessus.
- **Moins à la fois sur téléphone** (H2) : l’essentiel et l’action principale d’abord ; le reste replié, avec ses
  nombres. Les conseils du moteur tiennent dans une ligne « À savoir » (RU-04).
- **Écrans propres à cette organisation** : U-01 page Plan, U-02 renseigner une séance, U-03 page de séance du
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
| **Faire** | « Qu’est-ce que je fais maintenant ? » | Suivre sa séance : chrono, repos, étapes, blocs notés, trois questions, débrief | T-08, T-09, T-10, T-16, T-11, T-12 |
| **Suivre** | « Où j’en suis ? » | Renseigner ses séances : pendant (c’est Faire), après coup ou chez soi (U-02) ; voir sa progression | U-02, Progression (§ 8.1), T-12 |
| **Préparer** | « Qu’est-ce que je vais faire ? » | Construire son plan **avec l’entraîneur** (« Proposer un plan » ; l’entraîneur virtuel en phase 5) ou **sur mesure** (banque, exercices perso, phases) ; importer un plan en fichier (prévu, phase 5) | U-04, O-13, O-03, O-04, O-05, U-03, U-05, O-06, O-07, O-08, O-09, O-10 (phase 5) |

Deux lieux transverses : **Profil** (toi, douleurs déclarées, règles, entraîneur virtuel, compte, données) et la page **Plan**
(U-01), où la frise et la séance du jour ouvrent les trois intentions.

### 1.2 La largeur ne décide que de la mise en page (H1)

Mêmes fonctions, mêmes données, mêmes mots et même ordre à toutes les largeurs. La largeur change seulement : la
**disposition** (une colonne ou plusieurs), la **densité** (replié ou ouvert d’emblée) et la **forme d’un conteneur**
(page, feuille du bas, fenêtre centrée, panneau latéral). Règle RU-07 et section 11.

### 1.3 Lisibilité sur téléphone (H2)

Moins d’informations à la fois sur petit écran : le premier écran montre l’essentiel et l’action principale ; le reste
est **replié** derrière une ligne qui dit ce qu’elle cache, avec ses nombres (divulgation progressive). Ce qui touche à la
sécurité pendant l’effort ne se replie jamais (RU-04).

### 1.4 Ordre de travail (H3, H9)

La phase 4 bis est faite : le carrefour, le plan en version étroite, les corrections de son audit et la reprise d’une
séance interrompue. Suivent, dans l’ordre :

1. la **semaine réelle d’Arthur sur le téléphone seul** (H9), qui reprend les vérifications prévues pour la semaine
   réelle de la fin de phase 4 ;
2. la **phase 5** : l’entraîneur virtuel (l’assistant), avec l’import d’un plan en fichier (§ 12 et § 13) ;
3. la **phase 6** : les bilans en courbes (§ 13).

### 1.5 Les mots à l’écran

« Faire », « Suivre » et « Préparer » sont des mots de conception : ils ne s’affichent pas. À l’écran, préparer et lancer
sa séance se font dans **Plan**, suivre dans **Progression**. « Aujourd’hui » n’est plus une destination depuis le 26/12 :
c’est la case entourée de la frise et la « Séance du jour », dessous.

L’assistant s’appelle à l’écran **« l’entraîneur »** (« Avec l’entraîneur », « Entraîneur virtuel »), le mot d’Arthur
(H1). Dans le code et les spécifications, il reste « l’assistant » (`src/assistant/`, O-10, D-23). On dit « l’app » pour le
générateur de plan, et « exercices » pour la banque.

---

## 2. Règles d’UX vérifiables

Tailles de vérification : **390 × 844** (téléphone), **768 × 1024** (iPad portrait), **1280 × 800** (ordinateur) ;
en plus **360 × 740** et **1024 × 768** pour le défilement horizontal et les seuils. « Premier écran » = ce qui est
visible sans défiler, barre comprise.

| N° | Règle | Comment vérifier | D’où elle vient |
|---|---|---|---|
| **RU-01** | **Une action principale** (résine) par écran, au plus. Elle est dans le flux, juste après ce qu’elle concerne (la fiche de la séance du jour, le résumé de la semaine, le titre d’une liste longue), **à la même place relative à toutes les largeurs**. Sur un écran de séance ou un formulaire, elle est à la fin. Jamais dans la barre, jamais collée en bas de l’écran par-dessus le contenu. | Protocole § 2.1, compte `principales` : 0 ou 1, à 390 et à 1280. | `DESIGN.md` § 9 ; `parcours-et-ecrans.md` principe 2 |
| **RU-02** | **Cibles de 48 × 48 px** au moins, **64 px** pour les actions de séance, **8 px** au moins entre deux cibles voisines. Trois exceptions : la frise du plan (H25 : cases, numéros de semaine et phases, 22 px de large au moins), parce que des boutons de 48 px font la même chose : la carte de la prochaine séance, « Séance précédente » et « Séance suivante » dans la fenêtre, les flèches des fenêtres de semaine et de phase, les phases dans la fenêtre du cycle, les jours de « Déplacer » ; les carrés d’une séance (H42), 48 px de haut mais 38 px de large au moins, à 6 px l’un de l’autre, parce que chaque nom, dessous, fait la même chose en 48 px ; un bouton en ligne dans une phrase (`bouton-en-ligne`, par exemple « Compléter mon profil »), 24 px de haut au moins. | Protocole § 2.1, liste `ciblesTropPetites` vide à 390. | Google : 48 × 48 dp et 8 dp d’écart ; Apple : 44 × 44 pt ; WCAG 2.2, critère 2.5.8 (24 px ; exceptions d’un contrôle équivalent et d’une cible dans une phrase) |
| **RU-03** | **Divulgation progressive** sous 1 024 px : au plus **5 blocs** dans le premier écran ; au plus **7 replis** par écran. Un bloc = un enfant direct du contenu : en-tête, fiche, groupe de boutons, ligne ; sur Plan, l’en-tête, la frise et sa légende forment **un seul bloc**, comme « ← {origine} », la mention et le titre d’une page. Un repli a un libellé qui dit ce qu’il montre (« Réglages du cycle », « Voir les 5 autres étapes »). **Un seul niveau** : pas de repli dans un repli ; le « Pourquoi ? » d’un avertissement est le seul second niveau admis. À 1 024 px et plus, les replis sont des sections ouvertes, sans bouton. **Formulaire** (U-02 temps 1, O-13, O-08, « Mon profil » ouvert) : la limite de 5 blocs ne s’applique pas ; les champs restent dans l’ordre, chacun avec son libellé, le facultatif replié (RU-11), l’action principale à la fin, sous le pli s’il le faut (RU-01) ; le premier écran montre le titre et le premier champ. Pourquoi : un formulaire coupé en écrans pour tenir la règle serait plus long à remplir, pas plus lisible. **Exception (H18, 13/12)** : « Nouveau cycle » (O-13) est un parcours en écrans successifs, une question par écran, parce que chaque réponse y est déjà proposée : on confirme plus qu'on ne remplit. **Un réglage déjà choisi** (fenêtre du cycle, récapitulatif de O-13) se lit comme une information, « Changer » à côté ; ses choix s'ouvrent dessous. Ce n'est pas un repli au sens de cette règle : il peut se trouver dans un repli. | À 390 : compter les blocs du premier écran ; protocole § 2.1, compte `replis`. | Apple, *Disclosure controls* (l’essentiel visible, libellé descriptif) ; Nielsen Norman Group, *Progressive disclosure* (deux niveaux au plus, déclencheur dont on devine l’effet) |
| **RU-04** | **Jamais replié, jamais caché** : dans Profil, la liste des douleurs déclarées ouvertes ; le statut d’une séance (faite, sautée, pas faite, remplacée) ; « Brouillon » sur un cycle non validé ; les rappels de sécurité d’une séance (« À respecter », rappel du bloc) ; le coût estimé avant une demande à l’entraîneur avec une clé ; toute phrase qui dit qu’une donnée n’est pas enregistrée ou pas envoyée ; les questions de sécurité d’un exercice perso. **Les conseils du moteur, signaux d’arrêt compris, sont dans une seule ligne fermée, « À savoir · {n} points »**, sur la page d’une séance et chez l’entraîneur (H28) : signaux d’arrêt en premier, sans doublon, sans code interne. Aucun panneau, aucun compte, aucun repère rouge sur la frise ni avant de commencer. Les surfaces rouges ne restent que dans « Mises en garde », la déclaration d’une douleur et les erreurs. | À 390, avec une douleur déclarée : aucune surface rouge hors de ces endroits; aucun bouton « Stop, ça fait mal » (H35). | Arthur, 26/12 (H28) : ces panneaux « ne font que prendre de la place » |
| **RU-05** | **Un repli ne cache pas de compte** : fermé, il montre les nombres utiles (« 3 avertissements », « 5 autres étapes · 45 min », « 2 objectifs »). Un avertissement résumé reste compté partout. | À 390 : chaque repli fermé a un résumé chiffré quand son contenu se compte. | `parcours-et-ecrans.md` § 4 |
| **RU-06** | **Rien ne dépend du survol ni du glisser.** « Déplacer » et « Copier » se font en touchant un jour de la frise, à toutes les largeurs. Dans l’éditeur de séance, glisser est un raccourci (H40, § 7.11) : « + » et « Remplacer » font la même chose, au toucher comme au clavier. Seule exception : changer l’ordre se fait en glissant ou, au clavier, avec les flèches gauche et droite sur un carré ; les boutons « Plus tôt » et « Plus tard » sont retirés (H44). Chaque infobulle a son équivalent visible au toucher. Sur large au doigt (iPad en paysage), la page défile même quand le doigt part d’une fiche ou d’une étiquette. | Chaque parcours du plan au toucher seul à 390, puis au clavier seul à 1280. | Vercel, *Touch & Interaction* (gestes doublés d’un toucher et du clavier) ; Apple, *Accessibility* |
| **RU-07** | **Même app à toutes les largeurs** : mêmes fonctions, mêmes libellés, même ordre des blocs. Seuls changent la disposition, la densité et la forme d’un conteneur. Une seule exception admise : sur large, le sommaire du Profil. | Pour chaque écran : lister les actions à 390 et à 1280 ; les deux listes sont identiques, aux exceptions près. | H1 ; Android, *Window size classes* (choisir la mise en page par la largeur, jamais par le type d’appareil) ; Apple, *Tab bars* (mêmes onglets d’une taille à l’autre) |
| **RU-08** | **Navigation** : 3 destinations (Plan, Progression, Profil), même ordre, mêmes noms, mêmes icônes. Barre en bas sous 600 px (icône au-dessus du nom), en haut à partir de 600 px (marque, destinations, état de synchronisation). La destination active porte `aria-current="page"`. La barre reste visible partout, sauf pendant le parcours d’une séance (séance, trois questions, mises en garde, débrief), sur les écrans du compte et sous une fenêtre ou un panneau modal. Aucune destination désactivée ni cachée : un espace vide dit pourquoi. | À 390, 768 et 1280 : mêmes 3 entrées, dans cet ordre. | Apple, *Tab bars* (barre visible, onglets jamais désactivés ni cachés, libellés d’un mot, barre en haut sur iPad) ; Android, *Layout and navigation patterns* (barre de 3 à 5 destinations ; en largeur moyenne, éléments de navigation horizontaux) |
| **RU-09** | **Retour** : toute page ouverte depuis un écran a, en haut à gauche, « ← {lieu d’origine} » (48 px). Le retour du système (bouton Android, bouton « Précédent » du navigateur) ferme **tout ce qui s’ouvre par-dessus un écran** : page, feuille, panneau, mais aussi la Forme du jour, « Préciser la douleur », chaque fenêtre (une `Confirmation` : retour = « Rester ») et « Nouveau cycle » ; une saisie non enregistrée demande d’abord confirmation (§ 4.4). Pendant une séance, il ouvre « Quitter la séance ? » au lieu de quitter. Changer d’espace par la barre ne crée pas d’entrée d’historique. Après un rechargement, aucun « Précédent » n’est sans effet. | Navigateur à 1280 et émulation Android : « Précédent » sur une page de séance du plan, sur une feuille, sur la Forme du jour, sur « Préciser la douleur », sur une fenêtre de confirmation, sur « Nouveau cycle », puis pendant une séance ; après un rechargement avec une feuille ouverte. | Vercel, *Navigation & State* (l’adresse suit l’état) ; Android (le retour remonte d’un niveau) |
| **RU-10** | **Feuille, page ou fenêtre** : une petite tâche liée à l’écran (choisir un jour, ajouter un exercice, filtres, séance type, objectifs, menu « … ») s’ouvre en **feuille du bas** sous 600 px, en **fenêtre centrée** de 560 px au-dessus ; les fenêtres de la frise (jour, semaine, phase, cycle, points à travailler, mes cycles, légende) et celles de la carte des exercices sont accrochées à droite (440 px) à partir de 1 024 px, pour laisser voir la frise ; une tâche longue (page de séance, modifier une séance, exercice perso, renseigner une séance) en **page** ; un parcours de création (nouveau cycle) en **fenêtre plein écran** sous 600 px. **Une seule feuille à la fois** : une feuille qui en appelle une autre se ferme d’abord. Une feuille se ferme par sa croix, Échap ou le fond ; si elle contient une saisie non enregistrée, une fenêtre de confirmation le demande. Le défilement d’une feuille ne fait pas défiler la page dessous. | Ouvrir chaque feuille à 390 et à 768 : forme attendue, focus sur son titre, retour du focus à la fermeture. | Apple, *Sheets* (une feuille à la fois, plein écran pour les tâches longues, fenêtre centrée sur iPad, confirmation si des changements ne sont pas enregistrés) ; Vercel (`overscroll-behavior: contain` dans les feuilles) |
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
| **Moyen** | 600 à 1 023 px | iPad en portrait (744 à 834 px), téléphone en paysage, fenêtre réduite | **Structure étroite** aussi, dans une colonne de **720 px** au plus ; grilles à 2 colonnes là où elles aident (exercices) ; feuilles en fenêtres centrées. Barre **en haut**. | Le constructeur large (rail de 312 px et fiches éditables côte à côte) ne tient pas sous 1 024 px. Barre en haut : comme sur iPadOS (barre près du haut de l’écran) et comme Android en largeur moyenne (éléments de navigation horizontaux) ; un iPad garde ainsi sa barre au même endroit quand on le tourne. |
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

### 4.1 Les trois destinations

| Ordre | Libellé | Icône (`Icone`) | Ce qu’on y trouve | Action principale |
|---|---|---|---|---|
| 1 | **Plan** | `programme` (calendrier) | La frise, la séance du jour, la semaine ; page de séance ; page **Exercices** (la banque) ; entraîneur | Selon l’état (`refonte-frise.md` § 3) |
| 2 | **Progression** | `bilans` (courbe) | La même frise avec la charge de chaque semaine, étendue à tout l’historique et à la suite (H46), séances faites, « Renseigner une séance », graphiques des tests et des blocs | « Renseigner une séance » |
| 3 | **Profil** | `profil` | Toi, douleurs déclarées, règles, entraîneur virtuel, compte, données | « Enregistrer le profil » (section ouverte) |

- **Une seule page au lieu d’« Aujourd’hui » et « Plan »** (H26) : les deux montraient la même séance et le même
  calendrier. Proposé par Claude, confirmé par Arthur le 26/12.
- **Faire** n’est pas une destination : une séance prend tout l’écran (pas de barre) et se quitte par « Quitter »
  (fenêtre de confirmation) ou par « Terminer la séance ».
- **Exercices**, **Mes tests** (H34) et **Entraîneur** s’ouvrent depuis Plan, sous la semaine. La banque sert à construire le plan (H4).

### 4.2 La barre

Un seul composant (`BarreNavigation`) à toutes les largeurs :
- un lien d’évitement « Aller au contenu », premier élément focalisable ;
- sous 600 px : barre **en bas**, 3 entrées de 64 px, icône au-dessus du nom (`DESIGN.md`, « Onglets ») ; l’état de
  synchronisation est dans la ligne de date de Plan ;
- à partir de 600 px : barre **en haut** de 64 px : marque « Get me to 9a », les 3 entrées (icône à côté du nom, 48 px),
  l’état de synchronisation à droite (mention, ou « PAS DE COMPTE ») ;
- la marque (dès 740 px, 48 px au moins) et l’entrée « Plan » ramènent à l’accueil (H45) : la page Plan sur le cycle du jour,
  sans rien d’ouvert dessus, en haut ;
- quitter par la barre une page avec une saisie non enregistrée demande d’abord « Abandonner cette saisie ? »
  (`saisieEnCours.ts`) ;
- l’entrée active : nom en gras et trait résine (en haut de l’entrée en bas d’écran, souligné en haut d’écran),
  `aria-current="page"`.

Les bandeaux « Hors ligne… » (encre) et « Nouvelle version disponible » (résine) se placent sous la barre du haut, ou en
haut du contenu sous 600 px, à toutes les largeurs ; jamais pendant une séance.

### 4.3 Pages, feuilles, fenêtres, panneaux

| Conteneur | Étroit (moins de 600 px) | Moyen | Large | Exemples |
|---|---|---|---|---|
| **Page** | remplace le contenu de l’espace, barre visible, « ← {origine} » en haut | idem | idem, ou contenu en place quand la structure large le montre déjà | U-03 page de séance, éditeur de séance, U-02 renseigner une séance, page Exercices, O-08 exercice perso |
| **Feuille** (`Feuille`) | collée en bas, 85 % de la hauteur au plus, titre et croix en haut | fenêtre centrée de 560 px | fenêtre centrée de 560 px | choisir un jour, séance type, ajouter un exercice, filtres, séance libre, forme du jour, menu « … » ; les fenêtres de la frise, accrochées à droite (440 px) sur large |
| **Panneau latéral** (`PanneauLateral`) | plein écran | plein écran | 560 px à droite | O-07 fiche d’exercice ; O-10 entraîneur virtuel (404 px, phase 5) |
| **Fenêtre plein écran** | plein écran | fenêtre centrée de 560 px | fenêtre centrée de 560 px | O-13 nouveau cycle |
| **Fenêtre de confirmation** (`Confirmation`) | centrée | centrée | centrée | « Sauter cette séance ? », « Quitter la séance ? », « Abandonner cette séance ? », « Une séance n’est pas terminée » (§ 9.1) |

### 4.4 L’adresse et le retour

- L’espace ouvert est gardé dans l’adresse, à toutes les largeurs : `#espace=Plan`. Une ancienne adresse `#rubrique=…`
  est encore lue : Tableau de bord → Plan, Plan → Plan, Bibliothèque → Plan, Bilans → Progression, Profil →
  Profil ; `#espace=Aujourd’hui` ouvre Plan. Les filtres de la page Exercices restent dans le « ? ».
- Changer d’espace ne crée pas d’entrée d’historique (`replaceState`). Ouvrir une page, une feuille, un panneau ou une
  séance en crée une, pour que le retour du système la referme (RU-09).
- **Ce que fait le retour, écran par écran** (en plus des pages, feuilles et panneaux, qu’il ferme) :

  | Écran ouvert | Retour du système |
  |---|---|
  | Fenêtre `Confirmation` (toutes : « Valider le cycle ? », « Sauter cette séance ? », « Retirer la séance ? »…) | « Rester » (la fenêtre se ferme, l’écran dessous reste) |
  | « Guider les séances : … ? » (fenêtre du cycle) | « Rester » |
  | Une fenêtre de la frise | la ferme ; le focus revient à la case touchée |
  | « Déplacer » ou « Copier », sur la frise | annule ; la séance reste où elle est |
  | Forme du jour | comme « Plus tard » ; si une réponse a changé, d’abord « Abandonner cette saisie ? · Rien ne sera enregistré. · Abandonner · Rester » |
  | « Préciser la douleur » | comme « Annuler » ; si un choix est fait, la même confirmation ; après l’enregistrement, comme « Continuer » |
  | « Nouveau cycle » (O-13) | comme « Annuler » ; si un champ a changé, d’abord « Abandonner les changements ? · Ce que tu as saisi ici ne sera pas enregistré. · Abandonner · Rester » (mots de `Feuille`) ; rien pendant l’enregistrement |
  | « Séance libre » | la ferme : rien n’est lancé |
  | « Bloc {couleur} » (H32) | la ferme : rien n’est noté ni modifié |
  | Fenêtre d’un test (H34) | la ferme ; ce qui était tapé est gardé tant que la page est ouverte. Pendant le chrono : l’arrête, la fenêtre reste |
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

Un espace peut en ouvrir un autre à un endroit précis (une **demande**, `navigation.ts`) :

| Depuis | Demande | Effet |
|---|---|---|
| Plan, une séance pas faite | `{ espace: 'Progression', renseigner: { seancePlanifieeId } }` | U-02 prérempli avec cette séance, même d’un cycle ancien |
| Plan, un jour de repos passé (7 jours au plus) | `{ espace: 'Progression', renseigner: { date } }` | U-02 sur une séance libre, à cette date |
| Lignes « Compléter mon profil » | `{ espace: 'Profil' }` | Profil |

Une demande sert **une seule fois** : elle est oubliée dès qu’elle a ouvert son écran, sinon le formulaire se rouvrirait au
retour du débrief. Elle ne modifie jamais de donnée.

---

## 5. La page Plan (U-01)

Elle remplace l’accueil carrefour et les vues Cycle, Phase et Semaine. **`refonte-frise.md` fait foi** : contenu et ordre de
la page (§ 3), ce qui s’ouvre quand on touche la frise, états de la séance du jour, séance libre.

Fichiers : `src/ecrans/plan/Plan.tsx` (la page), `usePlan.ts` (lecture et écriture), `Fenetre*.tsx` (une fenêtre par type,
une seule ouverte à la fois : `fenetres.ts`), `src/ecrans/SeanceDuJour.tsx`, `CetteSemaine.tsx`, `FenetreSeanceLibre.tsx`.

L’état de la séance du jour se calcule (`etatAccueil`, `accueil.outils.ts`) à partir des cycles, du plan en cours, des
séances faites, de la date du jour et de la synchronisation ; rien n’est stocké. La date du jour est la même partout
(`useAujourdhui`) : elle change à minuit et au retour dans l’app.

**Séance pas terminée** (§ 9.1) : sa fiche est au-dessus de la séance du jour. Ses textes, et ceux d’une séance pas faite :

| Situation | Texte |
|---|---|
| Séance pas terminée (R-2) | Séance pas terminée · {nom} · commencée {quand} · Terminer et l’enregistrer · La reprendre · L’abandonner |
| Abandonner une séance pas terminée | Abandonner cette séance ? · Rien ne sera enregistré. · Abandonner · Rester |
| Séance gardée illisible | Une séance en cours n’a pas pu être reprise. Tu peux la renseigner dans Progression. |
| Séance pas faite (statut `manquee`) | {Jour}, ta séance n’a pas eu lieu. Rien à rattraper : la suite du plan t’attend. · Je l’ai faite : la renseigner (H13) |
| Invitation à créer un compte | Crée ton compte pour retrouver ton plan sur tous tes appareils |

---

## 6. Tableau des écrans

« Visible d’emblée » et « Replié » valent sous 1 024 px ; sur large, les replis sont ouverts. Les identifiants T-xx et
O-xx restent valables comme références de contenu (`parcours-et-ecrans.md`).

| Écran | Espace | Structure étroite | Structure large | Visible d’emblée (étroit) | Replié (étroit) | Remarque |
|---|---|---|---|---|---|---|
| **T-01** Bienvenue | avant le profil | page | fiche de 480 px centrée | titre, 2 phrases, « Recevoir mon code de connexion », « Continuer sans compte » | — | Texte : « Prépare ton plan, suis tes séances et ta progression, partout où tu ouvres l’app, même sans réseau. Tes séances restent à toi. » |
| **T-02, T-03** E-mail, code | Compte | pages | idem, 480 px | tout | — | = O-01 |
| **T-04** Reprise (compte) | Compte | page | idem | tout | — | — |
| **T-05** Profil au premier lancement | avant Plan | 3 pages courtes | idem | une page | — | Aucun champ de plus (H2) |
| **T-06** Aujourd’hui | Plan | — | — | — | — | N’existe plus : la séance du jour est sur la page Plan (U-01) |
| **T-07** Programme | Plan | — | — | — | — | N’existe plus : c’est U-01 et la page de séance U-03 |
| **T-08, T-09, T-10, T-16** Séances | Faire | colonne de 480 px | colonne de 480 px centrée | tout | — | Reprise après fermeture : § 9.1 |
| **T-11** Trois questions | Faire (fin) ; U-02 | prend la date de la séance pour une douleur précisée ; à partir de 600 px, colonne de 720 px et effort sur une ligne de 10 | titre et effort sur toute la largeur, peau et douleur côte à côte, « Enregistrer et voir le débrief » centré dessous (13/12) | les 3 questions | — | Réutilisé par U-02 |
| **T-12** Débrief | Faire ; Progression | une séance sans étapes ni blocs n’affiche jamais « 0/0 » ; « Enregistrée sur cet appareil » ; à partir de 600 px, colonne de 720 px | deux colonnes (13/12) : la séance à gauche (chiffres clés, objectifs, étapes, blocs), « Ta semaine », « La suite » et « Terminer » à droite, qui reste à l’écran | chiffres clés, signal de douleur | — | — |
| **T-13** Bilans | Progression | § 8.1 | § 8.1 | titre, résumé de la semaine, « Renseigner une séance », tests, blocs | séances faites (repliées, H47), puis semaines plus anciennes (« Voir les {n} semaines précédentes ») | = Progression, avec O-11 |
| **T-14** Profil | Profil | § 10 | sommaire à gauche, sections à droite | titre, résumé du profil, douleurs déclarées | Mon profil, Règles, Entraîneur virtuel, Compte, À savoir et données | = Profil, avec O-12 |
| **T-15** Mises en garde | transverse | page | idem | tout | — | — |
| **U-01** Page Plan | Plan | une colonne | la frise sur toute la largeur, puis 7 et 5 colonnes | `refonte-frise.md` § 3 | étapes au-delà de 4 | Tient lieu de T-06, T-07, O-02 à O-05 |
| **U-02** Renseigner une séance | Progression | page en 2 temps (§ 8.2) | idem, colonne de 640 px | temps 1 : séance, date, mode, durée | — | — |
| **U-03** Page de séance du plan | Plan | page (§ 7.7) | idem | statut, nom, résumé, « Au programme », actions | « À savoir » ; version en groupe | — |
| **U-04** Comment préparer ton cycle | Plan | 2 fiches de choix (§ 7.1) | idem, côte à côte | les deux chemins | — | Tient lieu d’état vide du Plan |
| **U-05** Ajouter un exercice | Plan | feuille (§ 7.9) | idem | la page Exercices : carte, recherche, filtres, noms | — | = O-06, à droite de la séance sur large (H41) |
| **O-01** Connexion | Compte | = T-01 à T-03 | fiche de 480 px | — | — | — |
| **O-02** Tableau de bord | Plan | — | — | — | — | N’existe plus : c’est U-01 |
| **O-03** Cycle | Plan | fenêtre du cycle | idem, accrochée à droite | dates, phases, réglages, « Valider le cycle » | — | `FenetreCycle` |
| **O-04** Phase | Plan | fenêtre de la phase | idem | la méthode, les 4 semaines et leur charge, accent, recopier | — | `FenetrePhase` |
| **O-05** Semaine | Plan | fenêtre de la semaine | idem | dates, chiffres, les 7 jours, « Régler la semaine » | — | `FenetreSemaine` |
| **O-05, fiche de séance** | Plan | **éditeur en page** (§ 7.8) | idem | en-tête, SOLO / GROUPE, contenu, « Ajouter un exercice » | Niveau de détail ; Réglages de la séance | — |
| **O-06** « Exercices » | Plan | page : la carte, les filtres, puis des noms (§ 7.10) | idem, les noms à droite de la carte | titre, « Chercher », compte, carte, filtres, noms, « Créer un exercice » | types, durées, tests et légende (fenêtres) | Page du Plan, pas une destination |
| **O-07** Fiche d’exercice | Plan | panneau plein écran depuis une séance, feuille du bas depuis la carte ; l’action d’ajout collée en bas | panneau de 560 px (440 px depuis la carte) | étiquettes, nom, consigne, réglages, prérequis, contre-indications et arrêt | source, progression, réglage estimé | — |
| **O-08** Exercice perso | Plan | page, formulaire en une colonne (§ 7.10) | 2 colonnes | les champs dans l’ordre, questions de sécurité | référence de livre ; aperçu de la fiche | — |
| **O-09** Points à travailler | Plan | fenêtre | idem | tout | — | Deux au plus, pour tout le cycle (H20) |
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
- **« Sur mesure »** (fiche-bouton principale) : « Tu réponds à quelques questions, puis l’app te propose un plan d’après ton
  profil. Tu peux aussi partir d’un cycle vide. » → O-13, action principale « Proposer un plan », « Commencer vide » en second ;
- **« Avec l’entraîneur »** (fiche-bouton seconde) : « Tu échanges avec Claude : l’app prépare ta demande, puis lit sa
  réponse. Tu gardes ce qui te convient. » → l’entraîneur virtuel (§ 13) ;
- bouton discret « Parcourir les exercices » (page Exercices).

**« Importer un plan »**, prévu en phase 5 : une troisième fiche, sous les deux autres (§ 12). D’ici là, elle n’est pas
affichée, même désactivée : un bouton qui ne fait rien encombre l’écran (H2), et Topo interdit un bouton désactivé sans
raison utile.

« Proposer un plan » marche toujours sans clé et hors ligne ; il passe en premier parce que c’est le chemin le plus court
vers un plan (26/12).

### 7.2 Nouveau cycle (O-13)

(H18, 13/12) **Un parcours en écrans successifs**, une question par écran, dans la même fenêtre (plein écran sous 600 px,
560 px au-dessus). En tête : « Annuler » à la première étape, « ← Précédent » ensuite, et « Étape n sur 6 ». Le retour du
système fait comme « Précédent ». Chaque étape finit par « Continuer » (action principale).
1. **Quand commences-tu ?** « Lundi prochain » (présélectionné), « Le lundi suivant », « Une autre date » (champ date, un lundi).
2. **Quels jours fais-tu tes séances, en général ?** (H36) les sept jours à cocher, 2 à 5 ; présélection : les jours du
   profil, sinon un jour sur deux. Dessous : le nombre de séances, le jour et la date de la première, et « Rien n’est figé :
   tu pourras déplacer tes séances semaine par semaine ».
3. **Commencer par tes tests physiques ?** (H39) « Oui, à ma première séance » (présélectionné, sauf si des tests de moins de
   28 jours servent déjà de départ) ou « Non, pas maintenant ».
4. **Comment veux-tu organiser ton cycle ?** (H15, PHI-03) deux choix encre, « Linéaire, une qualité après l’autre » et
   « Accent tournant », chacun avec sa ligne d’exemple ; le linéaire est présélectionné au premier cycle (aucun cycle
   validé avant), l’accent tournant ensuite, avec la ligne « pourquoi » de la présélection ; jamais imposé. Placée avant la
   poutre et les phases : elle décide des phases proposées et du texte de l’étape suivante.
5. **De la poutre dans ton cycle ?** (H11) Oui ou non ; le texte dit pourquoi, autrement en linéaire (rien n’y est
   entretenu : sans poutre, la phase de force passe par la traction et le gainage).
6. **Tes trois phases** : les accents proposés (F6, A.2, A.1 bis) se lisent en liste ; « Changer les phases » ouvre les trois menus.
7. **Ton cycle** (récapitulatif) : Dates, Séances (les jours et la première date), Tests physiques, Organisation, Poutre, Phases,
   Nom, chacun en une ligne avec « Changer ». Tous sauf Nom ramènent à leur étape (« Revenir au récapitulatif ») ; Nom s'ouvre sur place, proposé d'après la saison du début
   (« Cycle d’hiver 2026 »). Le niveau ne se choisit plus ici (H21) : le cycle prend celui que proposent ses accents (F6),
   et la fenêtre du cycle le montre comme « Pendant les séances : pas à pas, avec le chrono » ou « en bref, par parties ». Puis le rappel des lieux avec « Modifier dans ton profil »,
   et les actions : « Proposer un plan » (principale), « Choisir mes séances moi-même » en second (H38, § 7.12).

### 7.3 Le cycle montré

Le cycle choisi dans cette visite (touché sur la frise ou dans « Mes cycles ») s’il existe encore ; sinon le cycle en cours ;
sinon un cycle validé à venir, s’il a été préparé après un cycle fini ; sinon le dernier modifié. La frise montre tous les cycles proches, chacun avec
sa couleur. La semaine et la séance du jour restent celles du cycle en cours, même quand on regarde un autre cycle.

### 7.4 à 7.6 Cycle, phase, semaine

Ce ne sont plus des vues mais des fenêtres, ouvertes en touchant la frise : `refonte-frise.md` § 3. Les nombres, les
règles et les textes viennent des mêmes fonctions pures qu’avant (`VuePhase.outils.ts`, `VueSemaine.outils.ts`,
`semaine.outils.ts`).

### 7.7 Page de séance du plan (U-03) et actions de séance

La même page à toutes les largeurs : « ← Plan » ; mention « Jeudi 3 déc. · {statut} » ; titre (nom) ; étiquettes qualité et
dureté ; si la séance est faite, sautée, pas faite ou remplacée, sa marque et la phrase de son statut ; le résumé (durée,
exercices, effort prévu, un carré par exercice, H42) ; « Au programme », un exercice par ligne avec sa case, son détail et sa durée
(un exercice ouvre sa fiche ; « Effort principal » est écrit) ;
« Pendant la séance : … » avec « Changer » ; les actions. **Replié** : « À savoir · {n} points » (les conseils du moteur ; le
jour même s’y ajoutent les contrôles du jour, `verifierJour` : forme, 48 h, douleurs) et « Version en groupe ».

Actions (composant `ActionsSeance`, fonction pure `actionsDeSeance`) :

| Statut | Action principale | Autres actions |
|---|---|---|
| Aujourd’hui | « Commencer la séance » | « Remplacer par une séance libre », « Modifier la séance », « Déplacer », « Copier », « Sauter cette séance » (confirmation) |
| À venir | « Faire cette séance maintenant » | les mêmes, sans la séance libre |
| Sautée, jour pas passé | — | « Annuler le saut », « Modifier la séance », « Copier » |
| Faite | « Revoir le débrief » | « Modifier la séance » (« La modifier ne change pas la séance enregistrée. »), « Copier » |
| Remplacée aujourd’hui | — | « Faire quand même la séance prévue », « Déplacer », « Sauter cette séance », « Modifier la séance » |
| Pas faite, ou remplacée un jour passé | — | « Je l’ai faite : la renseigner », « Modifier la séance », « Copier ». Jamais « Déplacer » ni « Sauter » (A3-6) |
| D’un cycle en brouillon | — | « Modifier », « Déplacer », « Copier », et « Revoir le débrief » si une séance faite la cite. Une séance de brouillon ne se lance pas (§ 7.12) |

**Déplacer et Copier** se font sur la frise : la page revient au calendrier, les jours possibles sont entourés, et les mêmes
jours sont dessous en boutons de 48 px. « Déplacer » va d’aujourd’hui à la fin de la phase de la séance ; « Copier » à tout
jour restant du cycle. Annuler rend le focus à la case de la séance.

**Lancer** : au premier toucher, sans étape avant (H28). La feuille « Avant de commencer » n’existe plus.

### 7.8 Éditeur de séance (fiche de O-05) en page

(H40, 27/12) **Les exercices d’abord, les réglages après.** Dans l’ordre : dureté, durée, nom modifiable, bascule SOLO | GROUPE ;
la rangée de carrés (H42, `RangeeSeance.tsx`), un par étape puis « + » ; les actions du carré touché (« Voir la fiche », « Remplacer »,
« Retirer ») ; le dernier geste en une phrase, avec « Annuler » ; les noms, avec leurs étiquettes et leur
durée, qui se touchent comme les carrés ; l’action principale ; puis, repliés, « Pendant la séance :
{guidage} », « Réglages de la séance » et, pour une séance menée en bref, « Résumé de la séance ». Sur GROUPE : échauffement
commun, objectifs, mini-bloc. Tout s’enregistre au fur et à mesure, et la page le dit.
**Large** : la page Exercices (§ 7.10) est ouverte à droite de la séance (H41) : la même carte, la même recherche, les mêmes
filtres, les mêmes listes ; elle reste à l’écran et défile seule. Une case de la carte ou un nom se glisse dans la séance, à la
place voulue (§ 7.11) ; « + » l’ajoute à la fin ; toucher une case ou un nom ouvre la fiche, avec « Ajouter à ma séance ». Un type
ou une durée s’ouvre dans la liste, pas dans une fenêtre qui couvrirait la séance. « Remplacer » change le titre du panneau, montre
d’abord quatre exercices proches (même type, durée voisine), estompe les autres types sur la carte, et « Ajouter » devient « Choisir » ;
toucher un autre carré change celui qu’on remplace. Une croix le ferme ; « Ajouter un exercice » ou « + » le rouvre.
Action principale : « Terminé », panneau ouvert.
**Étroit** : action principale « Ajouter un exercice » (U-05), en feuille.

### 7.9 Ajouter un exercice (U-05) et Remplacer

Sous 1 024 px, feuille (fenêtre centrée à partir de 600 px) avec la page Exercices (§ 7.10, H41) ; au-dessus, panneau de droite (§ 7.8). La feuille reste ouverte pour en ajouter plusieurs et dit ce qui vient d’être ajouté ; « Terminé » la ferme (H40).
« Ajouter » pose l’exercice à la fin de **cette** séance (version solo ; si la séance a un
mini-bloc de groupe, une question « Dans la version seul / Dans le mini-bloc ») ; toucher un exercice
ouvre sa fiche O-07 par-dessus, dont « Ajouter à ma séance » fait la même chose et ramène à la feuille. « Remplacer » ouvre la même feuille, titrée « Remplacer
« {étape} » par… ». Une fiche dont les prérequis ne sont pas remplis reste ajoutable (avertir sans bloquer).

### 7.10 Exercices, fiche, exercice perso (O-06, O-07, O-08)

- **Exercices** (H31) : « ← Plan » ; titre « Les exercices » et « Chercher » ; le compte (« 80 exercices · 65 pour toi · 9 déjà
  faits ») ; la **carte** (`DESIGN.md` § 5) ; « Légende » ; les filtres d’un toucher avec leur nombre (Pour toi, Jamais fait, un
  seul lieu ou matériel à la fois, En groupe, Les miens) ; puis des noms : les exercices des prochaines séances, ou ceux du
  filtre, ou tous. En bas, trois boutons seconds : « Voir les {n} par leur nom », « Tests ({n}) », « Créer un exercice ».
  À partir de 1 024 px, les noms sont à droite de la carte. Filtres et recherche restent dans l’adresse.
- **Mes tests** (H34) : « ← Plan », titre, « Légende » ; où en est le bilan (« Bilan en cours · 2 faits sur 9 ») ; le tableau,
  trois bilans au plus (celui d’avant, celui en cours, le prochain) ; action principale « Continuer : {test} », puis
  « Terminer mon bilan » quand tout est fait ou passé. Une case ouvre la fenêtre du test, un mois ouvre le résumé du bilan,
  d’où l’on termine. Le résultat d’avant est proposé, jamais écrit d’office ; un résultat noté se corrige ou s’efface
  (« Annuler » le remet). Pas de « Stop, ça fait mal » (H34, H35). Ensuite, « Tests hors bilan » :
  jamais un test d’effort maximal, qui compte comme une séance dure. À partir de 1 024 px, cette liste passe à droite.
- **Toucher la carte** ouvre une fenêtre : un type (sa phrase, ses exercices), une durée, ou un exercice.
- **Fiche d’exercice** : le panneau O-07, plein écran sous 1 024 px depuis une séance. Depuis la carte, une feuille du bas (la
  case ouverte reste visible au-dessus), avec « 15 sur 80 », ‹ ›, et « Ajouter à une séance » : on choisit une séance à venir,
  la fiche confirme et propose « Annuler ». Ce qui manque et une douleur déclarée se lisent sans rien déplier ; l’exercice
  reste ajoutable (avertir sans bloquer).
- **Exercice perso** (étroit) : page, formulaire seul, dans l’ordre de O-08 ; les questions de sécurité jamais repliées
  (RU-04) ; « Référence de livre (facultatif) » repliée ; « Voir l’aperçu de la fiche » replié à la fin ; action principale
  « Créer l’exercice » à la fin.

### 7.11 Le glisser-déposer

Sur la frise, il n’existe plus depuis le 26/12 : « Déplacer » et « Copier » font la même chose, à toutes les largeurs (RU-06).
Il existe **dans l’éditeur de séance** (H40, `src/composants/useGlisser.ts`) : une case ou un nom de la page Exercices vers la séance, ou
une étape à une autre place. Lâché au cœur d’un carré, l’exercice le remplace, et le carré visé se cerne de résine ; entre deux carrés, ou
dans la liste des noms, il s’ajoute (H42). L’étape prise passe à 40 %, son nom suit le pointeur, un trait résine de 4 px montre où
elle se posera, une séance vide se teinte en `--accent-doux`. Une fois posée, l’étape se teinte un
instant. Échap annule ; près des bords, la page défile. Au doigt (H43), un appui long d’un tiers de seconde prend un carré, un nom ou
un exercice du panneau, et le nom tenu se lit au-dessus du doigt ; un geste plus court fait défiler la page. Un carré se prend aussi
tout de suite, de côté. Au clavier, les flèches gauche et droite déplacent le carré qui a le focus (H44).

### 7.12 Brouillon et validation

Un cycle en brouillon se voit et se modifie dans Plan, sur tous les appareils ; ses séances ne sont jamais « la séance du
jour » et ne se lancent pas. Tant qu’il n’est pas validé, « Valider le cycle » est en tête de la page Plan et de la fenêtre
du cycle, à côté de « Séance par séance » (H37). S’il n’a encore aucune séance, « Séance par séance » passe en principal.

**Séance par séance** (H38), en page : une semaine à la fois, les sept jours en liste ; les jours habituels encore libres
disent « Choisir une séance ». Toucher un jour ouvre une feuille : les séances types, « Séance vide, à composer moi-même » ; sur une
séance déjà posée, « Modifier ses exercices », « Choisir une autre séance », « Retirer la séance ». « Répéter sur les semaines
2 à 4 » remplit la suite de la phase, sans toucher un jour pris ; la semaine allégée reçoit des séances allégées. Chaque geste
s’annule. Action principale : « Semaine suivante », puis « Voir mon cycle ».

### 7.13 À l’ouverture

La page Plan, frise calée sur aujourd’hui. Sans cycle : « Pas encore de plan » et « Préparer mon cycle » (U-04). Après
« Proposer un plan » ou « Commencer vide » : le haut de la page, avec le bandeau « Plan proposé : 36 séances. Relis-le, puis
valide-le. »

### 7.14 Une seule façon d’écrire le plan

Toutes les écritures du plan passent par une file (`fileEcritures.ts`), qui vit hors des écrans : la modification s’affiche
tout de suite, puis s’enregistre ; un seul enregistrement à la fois, la dernière valeur de chaque document gagne ; en cas
d’échec, elle est retentée, même après un changement d’onglet, et une phrase le dit. Le plan n’est relu que quand la file est
vide (ou bloquée, et alors les changements en attente sont rejoués par-dessus). Pourquoi : avant le 26/12, plusieurs
enregistrements en parallèle pouvaient remettre une ancienne date sur une séance qu’on venait de déplacer.

Les jours possibles et l’absence de rattrapage (C-05, A3-6) sont des fonctions pures de `src/donnees/plan.ts`.

---

## 8. Suivre : renseigner une séance et voir sa progression

### 8.1 Progression (T-13 et O-11)

Visible d’emblée : titre « Progression » ; la frise avec une barre de charge par semaine et ce que « charge » veut dire
(`refonte-frise.md` § 4) ; résumé « Cette semaine : {f} séances · charge {c} », avec ou sans plan en
cours, et dessous, si {r} vaut 2 ou plus, « {r} semaines d’affilée avec au moins une séance » (H13) ; action principale **« Renseigner une séance »**
(sous le résumé, RU-01) ; les graphiques « Tes tests » et « Tes blocs » (H46) ; puis « Tes séances », **repliée à toutes les
largeurs** avec leur nombre (H47). Ouverte : les séances des 4 dernières semaines, groupées par semaine avec la charge en tête
de groupe. Plus bas, s’il y en a : « Voir les {n} semaines précédentes » (« Voir la semaine précédente » s’il n’en reste
qu’une ; bouton second, qui les ajoute à la suite). Les séances sont rangées **par date de séance**, puis par heure
d’enregistrement ; chaque ligne montre la date de la séance (pas celle de l’enregistrement) et « seul » ou
« en groupe ». Toucher une ligne ouvre le débrief. À partir de 1 024 px : la frise sur toute la largeur, puis
deux colonnes égales, les tests à droite, le résumé, les blocs et la liste repliée à gauche.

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
compte déjà, H5) et la page Plan ne la signale pas.

### 8.2 Renseigner une séance après coup (U-02)

Pour une séance faite sans l’app (oubli, téléphone resté au vestiaire, séance chez soi notée le soir). Page de l’espace
Progression, « ← Progression », en deux temps.

**Temps 1 : « Quelle séance ? »** (titre `h1` « Renseigner une séance », aide « Pour une séance faite sans l’app. Elle
compte dans ton plan et ta charge comme les autres. »)

| Champ | Choix | Valeur par défaut | Règle |
|---|---|---|---|
| Séance | les séances du cycle en cours, **non faites**, des 7 derniers jours et d’aujourd’hui (manquées, d’aujourd’hui, sautées), de la plus récente à la plus ancienne, puis **« Une séance libre »** | la séance demandée (Plan) ; sinon celle d’aujourd’hui si elle est à faire ; sinon la plus récente manquée ; sinon « Une séance libre » | Une séance faite n’est jamais proposée (pas de doublon). |
| Date | les 7 derniers jours et aujourd’hui (choix, jamais le futur) | la date prévue de la séance choisie (hors plan : aujourd’hui) | Faire lundi la séance de lundi, ou mardi celle de lundi : c’est un fait, pas un rattrapage ; le plan ne bouge pas (A3-6). |
| Seul ou en groupe | choix encre | le mode habituel du profil ; « Seul » si la séance n’a pas de version groupe | Hors plan : les deux. |
| Durée | minutes, champ numérique (`inputmode="numeric"`) | la durée prévue de la version choisie ; hors plan : vide | 5 à 300 min ; sinon « Entre 5 et 300 minutes. » sous le champ, focus dessus. |
| Nom (hors plan seulement) | texte court, facultatif | « Séance libre » | 60 caractères au plus. |
| Blocs (hors plan seulement) | la carte des blocs (H32), facultative | vide | Seul comme en groupe ; mêmes gestes que pendant une séance. |

Action principale « Continuer ».

**Temps 2 : les trois questions** (T-11, même écran, mêmes mots) : effort de 1 à 10, état de la peau, douleur ; « Oui » à
la douleur propose « Préciser la douleur (facultatif) », datée du **jour de la séance**. Action principale « Enregistrer et
voir le débrief ».

**Ce qui est enregistré** : une `SeanceRealisee` ordinaire, **aucun champ propre** à U-02 : `date` choisie, `mode`, `nom`
(celui de la version choisie, ou celui saisi), `dureeMin`, les trois réponses, `etapes: []`, `objectifs: []`, `blocs` (ceux de la carte hors plan, sinon `[]`),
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

Progression (« Renseigner une séance », ou une case passée pas faite) ; dans Plan, une séance pas faite (« Je l’ai faite : la
renseigner ») ou un jour de repos des 7 derniers jours (« Tu as grimpé ce jour-là ? »). Une séance du plan se renseigne comme
elle était prévue, sans demander « seul ou en groupe » ; la question n’est posée que pour une séance libre. Une séance
commencée dans l’app et interrompue se termine plutôt depuis « Séance pas terminée » (§ 9.1).

### 8.4 Ce que Suivre n’a pas

Les graphiques des tests et des blocs sont faits (H46). Prévu, phase 6 : la comparaison des phases (D-24, § 13). Pas de filtre « Toutes / Solo
/ Groupe » (H2 : moins à la fois).

---

## 9. Faire

Le déroulé est celui de `parcours-et-ecrans.md` (T-08 à T-12, T-16 : moteur, chrono, séance solo, en groupe, en bref,
mini-bloc, trois questions, débrief, rappel du bloc). La séance **se lance à toutes les
largeurs**, depuis Plan (séance du jour, séance libre, « Faire cette séance maintenant »).
Depuis le Plan, elle passe par « Avant de commencer » quand un contrôle du jour est à lire (§ 7.7) : les contrôles du
jour sont vus avant l’effort, quel que soit le chemin, sans jamais empêcher de lancer.

Sur large, l’écran de séance garde sa colonne de 480 px, son fond de phase couvre toute la fenêtre, et la barre du haut
disparaît pendant la séance, comme la barre du bas sur téléphone. Le retour du système pendant une séance ouvre « Quitter
la séance ? » (RU-09). Aucun bouton de douleur pendant la séance : elle se
déclare aux trois questions de fin, et « oui » ouvre « Mises en garde » avant le débrief (H35).

### 9.1 Reprendre une séance interrompue (H10)

Si l’app se ferme pendant une séance (veille longue, appel, appareil photo, mise à jour, rechargement), la séance n’est
pas perdue : elle est gardée sur l’appareil à chaque changement et au passage en arrière-plan, puis reprise. Sans cela,
la seule parade serait de la renseigner après coup (U-02).

**R-1. Interruption courte** (moins de 3 h depuis le dernier geste dans la séance, et le même jour qu’au début) : l’app
rouvre la séance directement. Même écran, même étape, mêmes blocs notés, mêmes parties cochées. En tête, une annotation
sépia (pas un avertissement) : « Séance reprise là où tu l’avais laissée. » (`role="status"`, elle disparaît au premier
geste). Aucune question, aucun bouton en plus.

**R-2. Interruption longue** (3 h ou plus), ou séance commencée un autre jour (une séance commencée à 23 h 50 n’est pas
rouverte à 0 h 10 : sa date serait fausse) : l’app ne la rouvre pas d’elle-même. Sur la page Plan, la fiche « Séance pas
terminée » se place en tête du bloc de la séance, sous les signaux, au-dessus de la séance du jour (§ 5.1, bloc 3) :
« Terminer et l’enregistrer » passe aux trois questions avec ce qui a été fait, durée arrêtée au dernier geste ; « La
reprendre » rouvre la séance comme en R-1 ; « L’abandonner » demande confirmation (« Abandonner cette séance ? »).

**R-3. La séance était aux trois questions** (séance finie, réponses pas encore enregistrées) : même règle de 3 h ; R-1
rouvre les trois questions (réponses à redonner : elles ne sont pas gardées) ; R-2 propose « Terminer et l’enregistrer »
(mêmes trois questions) et « L’abandonner », pas « La reprendre ».

**R-4.** Retirée avec le bouton « Stop, ça fait mal » (H35).

**R-5. Lancer une autre séance alors qu’une séance n’est pas terminée** (cas R-2), depuis Plan :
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
s’affiche, l’écriture suivante réessaie. Une séance gardée illisible est effacée, et la page Plan le dit (§ 5).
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
| Destinations | Plan · Progression · Profil |
| Page Plan | Séance du jour · Cette semaine · Exercices · Mes tests · Entraîneur · Réglages du cycle |
| Chemins de préparation | Sur mesure · Avec l’entraîneur · (phase 5) Importer un plan |
| Lancer | Commencer la séance (du jour) · Remplacer par une séance libre · Faire quand même la séance prévue · Faire cette séance maintenant (un autre jour) · Faire une séance libre |
| Conseils | À savoir (une seule ligne, fermée). Mots à ne pas employer à l’écran : « signal d’arrêt », « avertissement » |
| Points | Points à travailler (jamais « objectifs du cycle » ; « objectif » ne désigne que l’objectif écrit du cycle et ceux d’une séance en groupe) |
| Ajuster | Déplacer · Sauter cette séance · Annuler le saut · Modifier la séance · Retirer la séance · Copier |
| Suivre | Renseigner une séance · Je l’ai faite : la renseigner · Revoir le débrief · Voir ma progression |
| Reprendre | Séance pas terminée · Terminer et l’enregistrer · La reprendre · L’abandonner |
| Statuts | Faite · Sautée · Pas faite · Remplacée · Aujourd’hui · À venir (`ETIQUETTES_STATUT`, une seule source ; « Pas faite » est le statut `manquee`, H13). Mots à ne pas employer pour une séance : « manquée », « ratée », « échec », « en retard » |
| Organisation du cycle | Organisation · Linéaire, une qualité après l’autre · Accent tournant (réglage de la fenêtre du cycle, étape de « Nouveau cycle ») |
| Préparer | Préparer mon cycle · Proposer un plan · Choisir mes séances moi-même · Séance par séance · Valider le cycle · Nouveau cycle · Ajouter une séance · Ajouter une séance type · Ajouter une séance vide · Ajouter un exercice · Créer un exercice |
| L’assistant | l’entraîneur ; « Entraîneur virtuel » (titre du panneau et section du Profil) |
| Appareils | « cet appareil », « tes autres appareils », « tous tes appareils » ; jamais « sur ordinateur » ni « depuis ton téléphone » pour dire où faire quelque chose |

### 11.2 Mêmes composants

Les deux structures emploient les mêmes composants : `Avertissement`, `FicheSeance`,
`BoutonMode`, `ContenuFiche`, `Frise`, `Confirmation`, `PanneauLateral`, `RailBibliotheque`, et quatre composants
communs à la mise en page par usage : `Repli` (un bouton `aria-expanded` et sa zone ; section ouverte sur large),
`Feuille` (feuille du bas ou fenêtre centrée selon la largeur), `EnTetePage` (« ← {origine} » et titre focalisé) et
`ActionsSeance` (les actions d’une séance du plan selon son statut). Depuis le 26/12, aucun écran du Plan n’a deux versions :
seule la disposition change, en CSS.

### 11.3 Même ordre

L’ordre des blocs d’un écran est le même à toutes les largeurs ; sur large, deux colonnes se lisent de gauche à droite
dans cet ordre (Plan : la séance du jour à gauche, « Cette semaine » et les outils à droite).

### 11.4 Mêmes états

Chargement, vide, erreur, hors ligne : même texte et même forme aux trois largeurs (RU-15, RU-16).

### 11.5 Exceptions admises

Une seule (RU-07) : le sommaire du Profil sur large. Toute autre différence est un défaut.

---

## 12. Importer un plan (prévu, phase 5)

H1 le prévoit avec la phase 5. Ce qui est fixé :
- **Place** : la troisième fiche de U-04, « Importer un plan », sous « Avec l’entraîneur » et « Sur mesure » ; rien
  d’autre (pas d’entrée dans la barre, pas de bouton désactivé avant la phase 5).
- **Principe** : un plan importé devient un **cycle brouillon**, vérifié par le moteur comme un plan fait à la main, avec
  ses avertissements en direct ; il n’est jamais validé sans l’utilisateur (« Valider le cycle ») et n’devient
  la séance du jour qu’une fois validé.
- **À spécifier au cadrage de la phase 5** : le format accepté (le format de l’app, `docs/format-seance.md`, étendu au
  cycle ; ou un plan écrit par un entraîneur, lu par l’entraîneur virtuel qui en propose un brouillon élément par
  élément, C-07) ; le traitement d’un exercice inconnu de la banque (exercice perso proposé, jamais créé sans accord) ;
  le niveau de détail (comme F6 : proposé, jamais imposé).
- **Règles** : rien n’est écrit tant que l’utilisateur n’a pas gardé ; la banque et les règles de sécurité s’appliquent
  comme au générateur ; aucune clé ni donnée de santé ne quitte l’appareil pour un import.

---

## 13. Phases 5 et 6 : l’entraîneur et les bilans (prévu)

- **D-23, panneau de l’assistant (O-10, « Entraîneur virtuel »)**, fait : proposé à **toutes les largeurs**.
  Entrées : « Avec l’entraîneur » dans le Plan (U-04) et bouton second « Entraîneur » sous « Cette semaine » ; jamais dans la barre. Large : panneau de 404 px à droite, le plan visible à côté. Sous 1 024 px : **page
  plein écran** ; « Voir dans le plan » ferme la page et ouvre la fenêtre visée sur la frise. Par défaut, l’entraîneur passe par le **copier-coller** avec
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
sécurité (avertir sans bloquer, la douleur demandée à la fin de chaque séance, valeurs prudentes, aucun diagnostic) ; les niveaux de détail
(R-9) ; la règle « pas de rattrapage » (A3-6) et celle de « Déplacer » dans la phase (C-05) ; l’identité Topo ; la mise
en page des écrans de séance ; le premier lancement.

**Ce qui en découle** :
- Tout appareil écrit le plan et le journal. La règle de conflit est la même partout ; deux changements faits hors ligne
  sur la même séance, depuis deux appareils, peuvent en perdre un : risque accepté, car rare et réparable.
- Sans compte, tout se fait sur un seul appareil, sans transfert par fichier.
- Les calculs d’avertissements du plan entier tournent aussi sur le téléphone (page Plan) : à surveiller pendant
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
- **Écrans** : le Plan dans `src/ecrans/plan/` (`Plan.tsx`, `usePlan.ts`, `Fenetre*.tsx`,
  `PageSeance.tsx`, `ActionsSeance.tsx`, `CommentPreparer.tsx`…) ; la page Exercices dans `src/ecrans/exercices/` ; la séance du jour dans
  `src/ecrans/SeanceDuJour.tsx` ; la séance en cours dans `src/donnees/seanceEnCours.ts`. Aucun nom de fichier, de dossier
  ou de fonction ne parle de « bureau » ou de « téléphone ».
- **CSS** : `src/index.css` garde le thème (variables) et les composants Topo, dont les composants communs. Le CSS propre
  à un écran ou à une zone va dans un fichier de `src/styles/` (par exemple `src/styles/plan.css`), importé par le
  composant principal de cette zone (R-10). `main.tsx` importe `index.css` avant `App` : le CSS d’une zone vient après le
  thème et peut le préciser. Pourquoi : des tâches parallèles travaillent sur des écrans différents sans toucher le même
  fichier, et un fichier par zone se lit mieux qu’un seul long fichier. Seulement les variables de `index.css`, aucune
  couleur en dur.
- **Tests** : les règles de ce document qui se calculent (état de la séance du jour, cycle montré, actions selon le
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

## 18. Écarts relevés avec le code (26/12)

Aucun écart ouvert connu. `parcours-et-ecrans.md` décrit encore le contenu des anciens écrans T-06, T-07 et O-02 à O-05 : ce
document et `refonte-frise.md` l’emportent.
