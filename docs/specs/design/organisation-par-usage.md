# Organisation par usage : tout sur tous les appareils

30 novembre 2026 (terminé le 1er décembre) · Concepteur (Opus, effort extra-élevé), tâche CADRAGE-PIVOT · Statut : à relire
par le gérant. Met en œuvre les décisions **H1 à H3** d'Arthur (`docs/decisions-phase-1.md`, section H).

Ce document **fait foi** pour la navigation, la mise en page selon la largeur, la place de chaque écran et les règles
d'UX (RU-01 à RU-18). Le style reste celui de `DESIGN.md` (identité « Topo »). Le contenu de chaque écran reste décrit
dans `parcours-et-ecrans.md` (T-xx, O-xx), sauf ce que ce document change ; les écrans nouveaux portent un identifiant
**U-xx** (« usage »). Les tâches de code sont dans `docs/backlog-v2.md`, phase **4 bis** (PIV-01 à PIV-14).

> **Consolidation du 02/12, audit de fin de phase 4 bis** (`docs/audits/audit-phase-4-bis.md` : prêt pour la semaine
> réelle avec réserves ; 0 bloquant, 4 importants, 11 mineurs). Amendements marqués « (consolidation 02/12, audit phase
> 4 bis) » : **RU-03** (compter les blocs d'un en-tête et d'un formulaire : la spécification se contredisait, M-1) ;
> **RU-04** (signaux d'arrêt regroupés dans une vue d'ensemble de plusieurs semaines, I-1) ; **RU-09** et **§ 4.4**
> (retour du système sur les saisies et les fenêtres, entrées d'historique orphelines après un rechargement, I-4 et M-6) ;
> **§ 4.3** ; **§ 5.1** (ordre du carrefour, arrêts des seules séances à venir, M-5 et M-7) ; **§ 7.4** (I-1) ; **§ 7.5** et
> **§ 7.6** (« Ajouter une séance » à partir d'aujourd'hui, un bouton par jour libre dans la vue Phase étroite, I-2 et
> M-2) ; **§ 7.7** (« Avant de commencer » quand on lance depuis le Plan, séance d'un cycle en brouillon, I-3 et M-4) ;
> **§ 7.12** (M-4, M-9) ; **§ 9** (I-3, M-10) ; **§ 16**. Tâches : vague **4b.7** de `docs/backlog-v2.md` (AUD4B-01 à
> AUD4B-07, Sonnet). Reportés, avec leur raison : M-3 (plusieurs brouillons) et la reprise d'une séance interrompue
> (fonctions nouvelles), M-11 (outils de développement) ; voir la vague 4b.7.

---

## 0. En bref

- **Quatre destinations, les mêmes partout** : Aujourd'hui (l'accueil carrefour), Plan (préparer), Progression (suivre),
  Profil. Une séance (faire) prend tout l'écran ; elle se lance depuis Aujourd'hui ou depuis le Plan.
- **Tout se fait partout** : on lance une séance sur l'ordinateur ; on construit son plan sur le téléphone.
- **La largeur ne décide que de la mise en page** : sous 1 024 px, une colonne, des replis, des pages et des feuilles ;
  au-dessus, plusieurs colonnes, des fiches éditables et des panneaux. La barre est en bas sous 600 px, en haut au-dessus.
- **Moins à la fois sur téléphone** (H2) : l'essentiel et l'action principale d'abord ; le reste replié, avec ses
  nombres. Rien de ce qui touche à la sécurité n'est replié.
- **Écrans nouveaux** : U-01 accueil carrefour, U-02 renseigner une séance, U-03 page de séance du plan, U-04 deux
  chemins pour préparer un cycle, U-05 ajouter un exercice.
- **Rien ne change** dans le moteur de séance, le moteur de vérification, la banque, le modèle de données, la
  synchronisation et les règles de sécurité (§ 14).

---

## 1. Principes

### 1.1 Trois intentions, aucun appareil imposé (H1)

L'app ne se découpe plus par appareil (« l'ordinateur organise, le téléphone exécute ») mais par **ce que la
personne veut faire maintenant**. Tout se fait sur le téléphone, l'iPad et l'ordinateur.

| Intention | La question qu'on se pose | Ce qu'on y fait | Écrans |
|---|---|---|---|
| **Faire** | « Qu'est-ce que je fais maintenant ? » | Suivre sa séance : chrono, repos, étapes, blocs notés, « Stop, ça fait mal », trois questions, débrief | T-08, T-09, T-10, T-16, T-11, T-12 |
| **Suivre** | « Où j'en suis ? » | Renseigner ses séances : pendant (c'est Faire), après coup ou chez soi (U-02) ; voir sa progression | U-02, Progression (T-13 et O-11 fusionnés), T-12 |
| **Préparer** | « Qu'est-ce que je vais faire ? » | Construire son plan **avec l'entraîneur** (aujourd'hui « Proposer un plan », en phase 5 l'entraîneur virtuel) ou **sur mesure** (banque, exercices perso, phases) ; plus tard, importer un plan en fichier | U-04, O-13, O-03, O-04, O-05, U-03, U-05, O-06, O-07, O-08, O-09, O-10 (phase 5) |

Deux lieux transverses : **Profil** (toi, douleurs déclarées, règles, entraîneur virtuel, compte, données) et l'**accueil
carrefour** (U-01), qui ouvre les trois intentions.

### 1.2 La largeur ne décide que de la mise en page (H1)

Mêmes fonctions, mêmes données, mêmes mots et même ordre à toutes les largeurs. La largeur change seulement : la
**disposition** (une colonne ou plusieurs), la **densité** (replié ou ouvert d'emblée) et la **forme d'un conteneur**
(page, feuille du bas, fenêtre centrée, panneau latéral). Règle RU-07 et section 11.

### 1.3 Lisibilité sur téléphone (H2)

Moins d'informations à la fois sur petit écran : le premier écran montre l'essentiel et l'action principale ; le reste
est **replié** derrière une ligne qui dit ce qu'elle cache, avec ses nombres (divulgation progressive). Ce qui touche à la
sécurité ne se replie jamais (RU-04).

### 1.4 Ordre de travail (H3)

1. Tri des fichiers (TRI-1, fait le 30/11).
2. Ce cadrage.
3. **Phase 4 bis** : le carrefour et la version étroite du plan, en 6 vagues (PIV-01 à PIV-14, `docs/backlog-v2.md`).
4. **Semaine réelle d'Arthur sur le téléphone seul**, après l'audit de fin de phase 4 bis. Elle remplace la semaine
   réelle de la fin de phase 4 et en reprend les vérifications.
5. Phase 5 : l'entraîneur virtuel (l'assistant), avec l'import d'un plan en fichier (§ 12 et § 13).

### 1.5 Les mots à l'écran

« Faire », « Suivre » et « Préparer » sont des mots de conception : ils ne s'affichent pas. À l'écran :

| Conception | Destination de la barre | Bloc du carrefour |
|---|---|---|
| Accueil carrefour | **Aujourd'hui** | — |
| Faire | (pas de destination : une séance prend tout l'écran) | « Suivre ma séance » |
| Préparer | **Plan** | « Mon plan » |
| Suivre | **Progression** | « Ma progression » |
| Profil | **Profil** | — |

Pourquoi « Aujourd'hui » et pas « Accueil » : un nom de destination dit ce qu'il contient, en un mot si possible
(Apple, *Tab bars*), et ce carrefour montre d'abord la séance du jour. Pourquoi garder « Suivre ma séance » au
carrefour : ce sont les mots d'Arthur (H1), et ils désignent bien la séance qu'on suit ; la destination « Progression »
évite la confusion avec ce « suivre ».

L'assistant s'appelle à l'écran **« l'entraîneur »** (« Avec l'entraîneur », « Entraîneur virtuel ») : c'est le mot
d'Arthur (H1). Dans le code et les spécifications, il reste « l'assistant » (`src/assistant/`, O-10, D-23).

---

## 2. Règles d'UX vérifiables

Tailles de vérification : **390 × 844** (téléphone), **768 × 1024** (iPad portrait), **1280 × 800** (ordinateur) ;
en plus **360 × 740** et **1024 × 768** pour le défilement horizontal et les seuils. « Premier écran » = ce qui est
visible sans défiler, barre comprise.

| N° | Règle | Comment vérifier | D'où elle vient |
|---|---|---|---|
| **RU-01** | **Une action principale** (résine) par écran, au plus. Elle est dans le flux, juste après ce qu'elle concerne (la fiche de la séance du jour, le résumé de la semaine, le titre d'une liste longue), **à la même place relative à toutes les largeurs**. Sur un écran de séance ou un formulaire, elle est à la fin (comme aujourd'hui). Jamais dans la barre, jamais collée en bas de l'écran par-dessus le contenu. | Protocole § 2.1, compte `principales` : 0 ou 1, à 390 et à 1280. | `DESIGN.md` § 9 ; `parcours-et-ecrans.md` principe 2 (amendé le 30/11) |
| **RU-02** | **Cibles de 48 × 48 px** au moins, **64 px** pour les actions de séance, **8 px** au moins entre deux cibles voisines. Deux exceptions : les cases de la bande des 12 semaines (24 px de large au moins, 48 px de haut), parce que « Semaine précédente » et « Semaine suivante » (48 px) font la même chose ; un bouton en ligne dans une phrase (`bouton-en-ligne`, par exemple « Compléter mon profil »), 24 px de haut au moins. | Protocole § 2.1, liste `ciblesTropPetites` vide à 390. | Google : 48 × 48 dp et 8 dp d'écart ; Apple : 44 × 44 pt ; WCAG 2.2, critère 2.5.8 (24 px ; exceptions d'un contrôle équivalent et d'une cible dans une phrase) |
| **RU-03** | **Divulgation progressive** sous 1 024 px : au plus **5 blocs** dans le premier écran (un bloc = un enfant direct du contenu : en-tête, fiche, groupe de boutons, ligne ; les signaux d'arrêt ne comptent pas) ; au plus **7 replis** par écran. Un repli a un libellé qui dit ce qu'il montre (« Réglages du cycle », « Voir les 5 autres étapes »). **Un seul niveau** : pas de repli dans un repli ; le « Pourquoi ? » d'un avertissement est le seul second niveau admis. À 1 024 px et plus, les replis sont des sections ouvertes, sans bouton. (consolidation 02/12, audit phase 4 bis, M-1) **Compter les blocs** : l'en-tête d'une vue du Plan et l'en-tête commun du Plan qui le suit (§ 7.3 : ligne « autre cycle », choix de vue, « Exercices ») forment **un seul bloc**, comme « ← {origine} », la mention et le titre d'une page. **Formulaire** (U-02 temps 1, O-13, O-08, « Mon profil » ouvert) : la limite de 5 blocs ne s'applique pas ; les champs restent dans l'ordre, chacun avec son libellé, le facultatif replié (RU-03, RU-11), l'action principale à la fin, sous le pli s'il le faut (RU-01) ; le premier écran montre le titre et le premier champ. Pourquoi : § 7.4, § 8.2 et § 7.2 demandaient eux-mêmes plus de 5 éléments ; un formulaire coupé en écrans pour tenir la règle serait plus long à remplir, pas plus lisible. | À 390 : compter les blocs du premier écran ; protocole § 2.1, compte `replis`. | Apple, *Disclosure controls* (l'essentiel visible, libellé descriptif) ; Nielsen Norman Group, *Progressive disclosure* (deux niveaux au plus, déclencheur dont on devine l'effet) |
| **RU-04** | **Jamais replié, jamais caché** : un signal d'arrêt (rubalise brique) ; « Stop, ça fait mal » ; le signal de douleur et la liste des douleurs déclarées ouvertes ; le statut d'une séance (faite, sautée, manquée) ; « BROUILLON » sur un cycle non validé ; les rappels de sécurité d'une séance (« À respecter », rappel du bloc) ; le coût estimé avant une demande à l'entraîneur (phase 5) ; toute phrase qui dit qu'une donnée n'est pas enregistrée ou pas envoyée ; les questions de sécurité d'un exercice perso. Un **avertissement ambre** peut être résumé et compté dans une vue d'ensemble (semaine, carrefour) s'il est ouvert en entier là où il est le plus précis (page de séance, fiche) ; là, son titre reste visible et seuls son « Pourquoi ? » et sa suite se replient (ou « Je garde ce choix », qui le réduit à une ligne). (consolidation 02/12, audit phase 4 bis, I-1) **Vue d'ensemble de plusieurs semaines** (vues Cycle et Phase, aux deux largeurs) : les signaux d'arrêt du plan y sont **regroupés**, ni répétés ni repliés : leur nombre en brique dans la ligne chiffrée et dans le résumé de chaque repli qui en contient (RU-05), un repère brique avec son nombre sur chaque semaine concernée, et « Ouvrir la semaine {n} ». Chacun reste **en entier** là où il se lit pour agir : sa semaine (vue Semaine), la page ou la fiche de sa séance, le carrefour (séances d'aujourd'hui et à venir de la semaine, § 5.1) et « Avant de commencer » (§ 7.7). Pourquoi : avec une douleur déclarée, un cycle de 12 semaines en porte une centaine (104 dans l'audit, pour 11 messages différents, tous des S-04) ; répétés en entier, ils rendaient la vue Cycle inutilisable au téléphone (15 000 à 20 000 px) et usent la confiance dans les signaux. Les seuls signaux d'arrêt du plan viennent des douleurs déclarées (S-04, S-05, S-06), dont le signal reste en tête du carrefour. | Revue de chaque écran à 390 : aucun de ces éléments dans un repli fermé ; dans une vue d'ensemble, chaque signal d'arrêt compté et repéré sur sa semaine. | `CLAUDE.md` (signaux d'arrêt visibles) ; C-03 (pile jamais limitée) ; `parcours-et-ecrans.md` § 4 (ouvert au niveau le plus précis, résumé ailleurs) |
| **RU-05** | **Un repli ne cache pas de compte** : fermé, il montre les nombres utiles (« 3 avertissements », « 5 autres étapes · 45 min », « 2 objectifs »). Un avertissement résumé reste compté partout. | À 390 : chaque repli fermé a un résumé chiffré quand son contenu se compte. | `parcours-et-ecrans.md` § 4 |
| **RU-06** | **Rien ne dépend du survol ni du glisser.** Chaque glisser-déposer a son bouton (« Ajouter à… », « Monter », « Descendre », « Déplacer », « Copier », « Coller ») ; sous 1 024 px, pas de glisser du tout. Chaque infobulle a son équivalent visible au toucher. Sur large au doigt (iPad en paysage), la page défile même quand le doigt part d'une fiche ou d'une étiquette. | Chaque parcours du plan au toucher seul à 390, puis au clavier seul à 1280. | Vercel, *Touch & Interaction* (gestes doublés d'un toucher et du clavier) ; Apple, *Accessibility* |
| **RU-07** | **Même app à toutes les largeurs** : mêmes fonctions, mêmes libellés, même ordre des blocs. Seuls changent la disposition, la densité et la forme d'un conteneur. Exceptions admises, liste fermée : (a) sur large, le glisser-déposer en plus des boutons ; (b) sur large, le carrefour montre un aperçu du plan et de la progression (mêmes données, aucune action en plus) ; (c) sur large, la page de séance U-03 n'existe pas : ses actions sont au pied de la fiche dans la semaine, et « Modifier la séance » n'y existe pas (la fiche est déjà éditable) ; (d) sur large, le sommaire du Profil. | Pour chaque écran : lister les actions à 390 et à 1280 ; les deux listes sont identiques, aux exceptions près. | H1 ; Android, *Window size classes* (choisir la mise en page par la largeur, jamais par le type d'appareil) ; Apple, *Tab bars* (mêmes onglets d'une taille à l'autre) |
| **RU-08** | **Navigation** : 4 destinations (Aujourd'hui, Plan, Progression, Profil), même ordre, mêmes noms, mêmes icônes. Barre en bas sous 600 px (icône au-dessus du nom), en haut à partir de 600 px (marque, destinations, état de synchronisation). La destination active porte `aria-current="page"`. La barre reste visible partout, sauf pendant le parcours d'une séance (séance, trois questions, mises en garde, débrief), sur les écrans du compte et sous une fenêtre ou un panneau modal. Aucune destination désactivée ni cachée : un espace vide dit pourquoi. | À 390, 768 et 1280 : mêmes 4 entrées, dans cet ordre. | Apple, *Tab bars* (barre visible, onglets jamais désactivés ni cachés, libellés d'un mot, barre en haut sur iPad) ; Android, *Layout and navigation patterns* (barre de 3 à 5 destinations ; en largeur moyenne, éléments de navigation horizontaux) |
| **RU-09** | **Retour** : toute page ouverte depuis un écran a, en haut à gauche, « ← {lieu d'origine} » (48 px). Le retour du système (bouton Android, bouton « Précédent » du navigateur) ferme la page, la feuille ou le panneau ouvert ; pendant une séance, il ouvre « Quitter la séance ? » au lieu de quitter. Changer d'espace par la barre ne crée pas d'entrée d'historique. (consolidation 02/12, audit phase 4 bis, I-4 et M-6) **Tout ce qui s'ouvre par-dessus un écran** prend le retour : pages, feuilles, panneaux, mais aussi la Forme du jour, « Préciser la douleur », chaque fenêtre (une `Confirmation` : retour = « Rester ») et « Nouveau cycle » ; une saisie non enregistrée demande d'abord confirmation (§ 4.4). Après un rechargement, aucun « Précédent » n'est sans effet. | Navigateur à 1280 et émulation Android : « Précédent » sur une page de séance du plan, sur une feuille, puis pendant une séance ; (consolidation 02/12) sur la Forme du jour, « Préciser la douleur », une fenêtre de confirmation, « Nouveau cycle » ; après un rechargement avec une feuille ouverte. | Vercel, *Navigation & State* (l'adresse suit l'état) ; Android (le retour remonte d'un niveau) |
| **RU-10** | **Feuille, page ou fenêtre** : une petite tâche liée à l'écran (choisir un jour, ajouter un exercice, filtres, séance type, objectifs, menu « … ») s'ouvre en **feuille du bas** sous 600 px, en **fenêtre centrée** de 560 px au-dessus ; une tâche longue (page de séance, modifier une séance, exercice perso, renseigner une séance) en **page** ; un parcours de création (nouveau cycle) en **fenêtre plein écran** sous 600 px. **Une seule feuille à la fois** : une feuille qui en appelle une autre se ferme d'abord. Une feuille se ferme par sa croix, Échap ou le fond ; si elle contient une saisie non enregistrée, une fenêtre de confirmation le demande. Le défilement d'une feuille ne fait pas défiler la page dessous. | Ouvrir chaque feuille à 390 et à 768 : forme attendue, focus sur son titre, retour du focus à la fermeture. | Apple, *Sheets* (une feuille à la fois, plein écran pour les tâches longues, fenêtre centrée sur iPad, confirmation si des changements ne sont pas enregistrés) ; Vercel (`overscroll-behavior: contain` dans les feuilles) |
| **RU-11** | **Champs** : libellé visible, `type`, `inputmode` et `autocomplete` justes ; police de **16 px au moins** dans `input`, `select` et `textarea` (sinon Safari agrandit la page au toucher) ; message d'erreur sous le champ et focus sur la première erreur ; collage jamais bloqué ; zoom jamais bloqué. Constat : `.semaine-type select` (vue Cycle) est en 15 px. | Protocole § 2.1, compte `champsSous16px` : 0. Sur iPhone : toucher chaque champ, la page ne s'agrandit pas. | Vercel, *Forms* ; `DESIGN.md` § 8 |
| **RU-12** | **Aucun défilement horizontal de la page** à 360, 390, 768, 1024 et 1280 px. Les textes longs se coupent (`min-width: 0`, `overflow-wrap: anywhere`) ; un paragraphe ne dépasse pas 65 caractères de large. | Protocole § 2.1, `debordement` faux à chaque largeur. | Vercel, *Content Handling* et *Safe Areas & Layout* |
| **RU-13** | **Zones sûres** : `env(safe-area-inset-*)` respecté en haut et en bas (barre du bas au-dessus de l'indicateur d'accueil de l'iPhone, barre du haut sous l'encoche). | iPhone avec l'app installée : rien sous l'encoche ni sous l'indicateur. | Vercel, *Safe Areas & Layout* |
| **RU-14** | **Focus** visible partout ; à l'ouverture d'une page, d'une feuille ou d'un panneau, le focus va sur son titre ; à la fermeture, il revient à l'élément qui l'a ouvert (ou à sa ligne recréée) ; une barre collante ne cache jamais l'élément focalisé. | Clavier seul à 1280 ; VoiceOver à 390. | Vercel, *Focus States* |
| **RU-15** | **États communs identiques** aux trois largeurs : chargement (silhouettes après 400 ms), vide (une phrase qui dit pourquoi, et l'action), erreur (ce qui s'est passé, si quelque chose est perdu, quoi faire). | Couper la base ou vider le plan, regarder à 390 et à 1280. | `parcours-et-ecrans.md` § 0 |
| **RU-16** | **Hors ligne** : Faire, Suivre et Préparer marchent entièrement sans réseau. Seuls la connexion et l'entraîneur virtuel (phase 5) demandent le réseau, et le disent. | Mode avion : créer une séance dans le plan, la faire, la renseigner après coup. | `parcours-et-ecrans.md` principe 5 |
| **RU-17** | **Mouvement** : seulement `transform` et `opacity`, jamais `transition: all` ; `prefers-reduced-motion` respecté. | Lecture du CSS ; réglage « Réduire les animations ». | `DESIGN.md` § 7 ; Vercel, *Animation* |
| **RU-18** | **Une couleur par rôle** (Topo) à toutes les largeurs : résine pour l'action, ambre pour avertir, brique pour arrêter, sépia pour annoter ; les couleurs de prises seulement dans une pastille. | Revue visuelle. | `DESIGN.md` § 2 |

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
| **Étroit** | moins de 600 px | téléphones en portrait (360 à 430 px) | **Structure étroite** : une colonne de **480 px** au plus ; replis fermés d'emblée (RU-03) ; pages pour les tâches longues ; feuilles du bas. Barre **en bas**. | 600 px est la limite « compacte » d'Android, qui couvre les téléphones en portrait. |
| **Moyen** | 600 à 1 023 px | iPad en portrait (744 à 834 px), téléphone en paysage, fenêtre réduite | **Structure étroite** aussi, dans une colonne de **720 px** au plus ; grilles à 2 colonnes là où elles aident (blocs du carrefour, exercices) ; feuilles en fenêtres centrées. Barre **en haut**. | Le constructeur de l'ordinateur (rail de 312 px et fiches éditables côte à côte) ne tient pas sous 1 024 px. Barre en haut : comme sur iPadOS (barre près du haut de l'écran) et comme Android en largeur moyenne (éléments de navigation horizontaux) ; un iPad garde ainsi sa barre au même endroit quand on le tourne. |
| **Large** | 1 024 px et plus | iPad en paysage (1 133 à 1 376 px), grand iPad en portrait, ordinateur | **Structure large** : barre en haut, conteneur de 1 280 px, plusieurs colonnes, fiches de séance éditables dans la semaine, panneaux latéraux ; replis ouverts. | Seuil existant (`useEcranLarge`, D-10), validé par Arthur en phase 3. |

Les écrans de **séance** (T-08, T-09, T-10, T-16, T-11, T-12) gardent la colonne de 480 px centrée à toutes les largeurs
(`DESIGN.md` § 8) ; on les lit à deux mètres. Le fond de phase du chrono couvre toute la fenêtre, pas seulement la
colonne (constat : il ne couvrait que la colonne ; corrigé par PIV-04).

Décisions liées :
- **Deux seuils, deux outils.** La structure (étroite ou large) se décide par `useEcranLarge()` (1 024 px), seul seuil
  connu du JavaScript. Le seuil de 600 px n'existe qu'en CSS (place de la barre, largeur de colonne, grilles, forme des
  feuilles) : aucune logique ne dépend du « moyen ».
- Le passage d'une largeur à l'autre (rotation, fenêtre redimensionnée) garde l'espace ouvert ; une page ouverte sous
  1 024 px se referme au passage en large si la structure large n'a pas de page équivalente (U-03 : la fiche se montre
  dans la semaine).
- **Le manifeste garde `orientation: 'portrait'`.** Safari (iPhone, iPad) ne lit pas ce réglage : l'iPad tourne déjà.
  Sur Android, il évite qu'un téléphone posé au sol pendant une séance bascule en paysage. Toutes les fonctions existent en
  portrait (structures étroite et large). Le brouillon prévoyait `any` : abandonné pour cette raison.

---

## 4. Navigation

### 4.1 Les quatre destinations

| Ordre | Libellé | Icône (`Icone`) | Ce qu'on y trouve | Action principale |
|---|---|---|---|---|
| 1 | **Aujourd'hui** | `aujourdhui` (soleil) | Le carrefour U-01 | Selon l'état (§ 5.2) |
| 2 | **Plan** | `programme` (calendrier) | Préparer : vues Cycle, Phase, Semaine ; page de séance ; page **Exercices** (la banque) | Selon la vue (§ 7) |
| 3 | **Progression** | `bilans` (courbe) | Suivre : séances faites, résumé de la semaine, « Renseigner une séance » ; courbes en phase 6 | « Renseigner une séance » |
| 4 | **Profil** | `profil` | Toi, douleurs déclarées, règles, entraîneur virtuel, compte, données | « Enregistrer le profil » (section ouverte) |

- **Faire** n'est pas une destination : une séance prend tout l'écran (pas de barre) et se quitte par « Quitter »
  (fenêtre de confirmation) ou par « Terminer la séance ».
- **Exercices** (l'ancienne rubrique « Bibliothèque ») est une page de l'espace **Plan** : bouton second « Exercices »
  (icône `bibliotheque`) dans l'en-tête du Plan, à toutes les largeurs, et feuille « Ajouter un exercice » depuis une
  séance. Pourquoi pas une 5e destination : la banque sert à construire le plan ; cinq entrées dont deux noms longs
  (« Aujourd'hui », « Progression ») ne tiennent pas lisiblement à 360 px.
- L'**entraîneur virtuel** (phase 5) n'est pas un bouton de la barre : il vit dans le Plan, derrière « Avec
  l'entraîneur » (§ 13). Le bouton « Assistant » désactivé de la barre de l'ordinateur disparaît.

### 4.2 La barre

Un seul composant (`BarreNavigation`, PIV-04) à toutes les largeurs :
- un lien d'évitement « Aller au contenu », premier élément focalisable ;
- sous 600 px : barre **en bas**, 4 entrées de 64 px, icône au-dessus du nom (`DESIGN.md`, « Onglets ») ; l'état de
  synchronisation est dans la ligne de date d'Aujourd'hui (comme aujourd'hui) ;
- à partir de 600 px : barre **en haut** de 64 px : marque « Get me to 9a », les 4 entrées (icône à côté du nom, 48 px),
  l'état de synchronisation à droite (mention, ou « PAS DE COMPTE ») ;
- l'entrée active : nom en gras et trait résine (en haut de l'entrée en bas d'écran, souligné en haut d'écran),
  `aria-current="page"`.

Les bandeaux « Hors ligne… » (encre) et « Nouvelle version disponible » (résine) se placent sous la barre du haut, ou en
haut du contenu sous 600 px, à toutes les largeurs ; jamais pendant une séance.

### 4.3 Pages, feuilles, fenêtres, panneaux

| Conteneur | Étroit (moins de 600 px) | Moyen | Large | Exemples |
|---|---|---|---|---|
| **Page** | remplace le contenu de l'espace, barre visible, « ← {origine} » en haut | idem | idem, ou contenu en place quand la structure large le montre déjà | U-03 page de séance, éditeur de séance, U-02 renseigner une séance, page Exercices, O-08 exercice perso |
| **Feuille** (`Feuille`) | collée en bas, 85 % de la hauteur au plus, titre et croix en haut | fenêtre centrée de 560 px | fenêtre centrée de 560 px | choisir un jour, séance type, ajouter un exercice, filtres, objectifs d'une phase, menu « … » |
| **Panneau latéral** (`PanneauLateral`) | plein écran | plein écran | 560 px à droite | O-07 fiche d'exercice ; O-10 entraîneur virtuel (404 px, phase 5) |
| **Fenêtre plein écran** | plein écran | fenêtre centrée de 560 px | fenêtre centrée de 560 px | O-13 nouveau cycle |
| **Fenêtre de confirmation** (`Confirmation`) | centrée | centrée | centrée | « Sauter cette séance ? », « Quitter la séance ? » |

(consolidation 02/12, audit phase 4 bis, I-3) Une feuille de plus : **« Avant de commencer »** (§ 7.7), ouverte quand on lance
une séance depuis le Plan et qu'un contrôle du jour est à lire.

### 4.4 L'adresse et le retour

- L'espace ouvert est gardé dans l'adresse, à toutes les largeurs : `#espace=Plan`. Une ancienne adresse `#rubrique=…`
  est encore lue : Tableau de bord → Aujourd'hui, Plan → Plan, Bibliothèque → Plan, Bilans → Progression, Profil →
  Profil. Les filtres de la page Exercices restent dans le « ? » (inchangé).
- Changer d'espace ne crée pas d'entrée d'historique (`replaceState`). Ouvrir une page, une feuille, un panneau ou une
  séance en crée une, pour que le retour du système la referme (RU-09, PIV-08).
- (consolidation 02/12, audit phase 4 bis, I-4) **Ce que fait le retour, écran par écran**, en plus de PIV-08 :

  | Écran ouvert | Retour du système |
  |---|---|
  | Fenêtre `Confirmation` (toutes : « Valider le cycle ? », « Sauter cette séance ? », « Retirer la séance ? »…) | « Rester » (la fenêtre se ferme, l'écran dessous reste) |
  | « Passer le cycle en … ? » (vue Cycle) | « Rester » |
  | Objectifs d'une phase (O-09) | « Annuler » (comme son bouton et Échap) |
  | Forme du jour | comme « Plus tard » ; si une réponse a changé, d'abord « Abandonner cette saisie ? · Rien ne sera enregistré. · Abandonner · Rester » |
  | « Préciser la douleur » | comme « Annuler » ; si un choix est fait, la même confirmation ; après l'enregistrement, comme « Continuer » |
  | « Nouveau cycle » (O-13) | comme « Annuler » ; si un champ a changé, d'abord « Abandonner les changements ? · Ce que tu as saisi ici ne sera pas enregistré. · Abandonner · Rester » (mots de `Feuille`) ; rien pendant l'enregistrement |

  Les boutons de sortie (« Plus tard », « Annuler », Échap) passent par la même confirmation : le bouton et le retour
  font toujours la même chose (RU-09, RU-10). Une confirmation ouverte a sa propre entrée : un second « Précédent »
  vaut « Rester ».
- (consolidation 02/12, audit phase 4 bis, M-6) **Entrées orphelines.** Une entrée de l'app qui n'est plus celle d'un
  écran ouvert (laissée par une page ou une feuille d'avant un rechargement, ou par deux écrans fermés dans le même
  tour) est sautée : au démarrage, puis après chaque retour, l'app recule encore d'un pas tant qu'elle est sur une telle
  entrée. Règle du code (`retour.ts`) : l'entrée courante est soit sans marque de l'app, soit celle du dessus de la pile.
  Ainsi, après un rechargement avec une feuille ouverte, le premier « Précédent » fait ce que faisait le troisième.

### 4.5 Les demandes entre espaces

Un espace peut en ouvrir un autre à un endroit précis (une **demande**) :

| Depuis | Demande | Effet |
|---|---|---|
| Carrefour, ligne « Mon plan » ; état « Repos » | `{ espace: 'Plan', semaine }` | Plan, vue Semaine, semaine du jour |
| Carrefour, « Voir la séance » d'un signal ; états « Pas de cycle » et « Cycle en brouillon » | `{ espace: 'Plan', seanceId }` ou `{ espace: 'Plan' }` | Plan, page de séance (étroit) ou semaine de la séance avec la fiche focalisée (large) ; sinon vue par défaut (U-04 s'il n'y a pas de cycle) |
| Carrefour, état « Cycle terminé », « Préparer le cycle suivant » | `{ espace: 'Plan', preparer: true }` | Plan, U-04 avec « ← Plan » |
| Carrefour (séance manquée), page de séance manquée | `{ espace: 'Progression', renseigner: { seancePlanifieeId } }` | Progression, page U-02 préremplie |
| Lignes « Compléter mon profil » | `{ espace: 'Profil' }` | Profil |

La demande est oubliée dès qu'on choisit un espace par la barre. Une demande ne modifie jamais de donnée.

---

## 5. L'accueil carrefour (U-01, destination « Aujourd'hui »)

Fusion de T-06 (Aujourd'hui du téléphone) et de O-02 (Tableau de bord de l'ordinateur). Fichier : `Aujourdhui.tsx`.
But : **la séance du jour à un toucher**, et un chemin court vers le plan et la progression.

### 5.1 Contenu, dans cet ordre

1. **Invitation à créer un compte** (s'il n'y a pas de compte ; masquable comme aujourd'hui), texte du § 5.4.
2. **Signaux** : le signal de douleur ; la pile des contrôles du jour et des avertissements de la séance du jour (C-03,
   inchangée) ; puis **les signaux d'arrêt de la semaine en cours** qui n'y sont pas déjà (même code et même message :
   une seule fois), chacun avec « Voir la séance ». Les arrêts ne se replient jamais ; un avertissement gardé reste replié
   en une ligne, comme aujourd'hui.
3. **En-tête** : ligne de date (« Jeudi 3 décembre ») et, sous 600 px, l'état de synchronisation (mention) ; « Plan à
   jour au {date} » hors ligne ; mention « Suivre ma séance » ; titre (`h1`) selon l'état (§ 5.2).
4. **La séance** (selon l'état) : la fiche à son niveau, puis les boutons de mode ; ou les chiffres du débrief ; ou une
   phrase. Sous 1 024 px, la fiche montre au plus **4 lignes** d'étapes ou de parties, puis le repli « Voir les {n}
   autres étapes » (ou « parties ») avec leur durée. La recommandation d'une séance simple n'est jamais coupée.
   L'information « Séance de lundi pas faite. Elle n'est pas rattrapée : on continue le plan. » garde sa place, avec le
   bouton discret « Je l'ai faite : la renseigner » (U-02 prérempli).
5. **Forme du jour** : la ligne actuelle (« À renseigner » ou « 2 voyants au rouge »), dans tous les états.
6. **« Mon plan »** (`h2`) : mention « Semaine 6 sur 12 · Phase 2 · doigts » ; la bande des 7 jours « Cette semaine » ;
   s'il y en a, « {n} avertissements cette semaine » (icône ambre, le compte de la vue Semaine) ; ligne-bouton « Ouvrir la
   semaine » (chevron). Sur large, la bande des 7 jours devient la liste « Cette semaine » (jour, nom, statut) et
   s'ajoutent : la bande des 12 semaines (une case ouvre sa semaine) ; « Avertissements ouverts » (3 lignes au plus, arrêts
   en premier et hors limite, ligne « Ton profil ne dit pas encore… », S-03 regroupés, comme O-02) ; « Objectifs de la
   phase ». Sans plan en cours, le bloc se réduit à la ligne de la colonne « Mon plan » du § 5.2 et à « Ouvrir mon plan »
   (états « Cycle en brouillon » et « Cycle à venir »), ou n'apparaît pas (autres états).
7. **« Ma progression »** (`h2`) : mention « Cette semaine : {f} séances faites sur {p} prévues · charge {c} » (sans plan :
   « Cette semaine : {f} séances · charge {c} ») ; ligne-bouton « Voir ma progression ». Sur large s'ajoutent les 3
   dernières séances (lignes vers leur débrief). « Derniers tests » n'apparaît qu'avec la phase 6 (D-24).

Premier écran à 390 × 844, séance de 9 étapes, sans signal : en-tête, fiche (4 lignes et le repli), les deux boutons de
mode ; le bouton principal est visible sans défiler. Avec des signaux, ils passent d'abord : c'est voulu.

(consolidation 02/12, audit phase 4 bis, M-5 et M-7) **Ordre corrigé**, le même à toutes les largeurs :
1. **Signaux** (point 2 ci-dessus), avec cette précision : les signaux d'arrêt de la semaine ajoutés à la pile sont ceux
   des séances **d'aujourd'hui et à venir** (statut « Aujourd'hui » ou « À venir » : ni faites, ni sautées, ni manquées)
   et ceux de portée semaine (sans séance). Pourquoi (M-7) : un jeudi, les arrêts de la séance manquée du mardi, qui ne
   peut plus se faire, poussaient la séance du jour près de trois écrans plus bas. Ils restent en entier dans la vue
   Semaine et sur la page de leur séance ; le compte de « Mon plan » ne change pas (celui de la vue Semaine).
2. **En-tête** (point 3).
3. **La séance** (point 4) : la fiche puis les boutons de mode (ou l'action de l'état), **puis** l'information
   « Séance de lundi pas faite… » et « Je l'ai faite : la renseigner », dans tous les états où elle paraît.
4. **Forme du jour** (point 5).
5. **Invitation à créer un compte** (point 1, masquable comme avant).
6. **« Mon plan »** ; 7. **« Ma progression »** (inchangés).

Pourquoi (M-5) : en tête, l'invitation et la séance manquée poussaient le bouton de la séance du jour sous la barre du
bas à 390 × 844 (jeudi : bouton de 728 à 804 px, barre à 778 px), et à 10 px de la flottaison à 1280 × 800. Critère :
sans signal, à 390 × 844 et à 1280 × 800, le bouton du mode habituel est visible sans défiler **même avec l'invitation,
une séance manquée et le bandeau « Nouvelle version disponible »**. Sur large, la colonne de gauche reprend les blocs 1 à
5 dans cet ordre.

Disposition : sous 600 px, une colonne dans l'ordre ci-dessus. De 600 à 1 023 px, une colonne de 720 px ; « Mon plan » et
« Ma progression » côte à côte. Sur large, grille de 12 colonnes : à gauche (7 colonnes) les blocs 1 à 5, à droite (5
colonnes) les blocs 6 et 7 ; même ordre de lecture.

### 5.2 États

L'état se calcule (fonction pure `etatAccueil`, PIV-02) à partir des cycles, du plan en cours, des séances faites, de la
date du jour et de l'état de la synchronisation ; rien n'est stocké. Ordre de décision : (1) un cycle validé couvre
aujourd'hui (`cycleEnCours`) → séance à faire, séance faite ou repos (`vueDuJour`) ; (2) sinon, aucun cycle et la
synchronisation tourne → plan en cours de réception ; (3) sinon, le cycle montré (`cycleAMontrer`) : aucun → pas de cycle ;
brouillon → cycle en brouillon ; validé et pas commencé → cycle à venir ; validé et fini → cycle terminé.

| État | Titre | Bloc de la séance | Action principale | Autres actions | « Mon plan » |
|---|---|---|---|---|---|
| **Séance à faire** | nom de la séance | fiche de la séance à son niveau | le **mode habituel** (« Je grimpe seul » ou « Je grimpe en groupe ») : **un toucher** lance la séance | l'autre mode (second) | résumé de la semaine |
| **Séance faite** | « Séance faite » | nom, chiffres du débrief (sans étapes ni blocs : minutes et effort seulement, jamais « 0/0 ») | « Revoir le débrief » | — | idem |
| **Repos** (ou séance sautée) | « Repos » | « Séance sautée. » si c'est le cas ; « Prochaine séance : jeudi, technique. » | « Voir la semaine » (→ Plan, semaine du jour) | « Faire une séance quand même » (discret) | idem |
| **Cycle en brouillon** | « Ton cycle est en brouillon » | « Valide-le pour que tes séances apparaissent ici chaque jour. » | « Finir mon cycle » (→ Plan) | « Faire une séance libre » (second, mode habituel) | « Brouillon · {nom} » |
| **Cycle à venir** | « Ton cycle commence le {date} » | « En attendant, fais une séance libre. » | « Faire une séance libre » (mode habituel) | l'autre mode (second) | « Début le {date} » |
| **Cycle terminé** | « Ton cycle est fini » | « Il s'est terminé le {date}. » | « Voir ma progression » | « Préparer le cycle suivant » (second, → Plan, U-04) | — |
| **Pas de cycle** | « Pas encore de plan » | « Prépare ton cycle ici : l'app peut te le proposer. En attendant, fais une séance libre. » | « Préparer mon cycle » (→ Plan, U-04) | « Faire une séance libre » (second, mode habituel) | — |
| **Plan en cours de réception** | « Ton plan arrive… » | « Ton plan est en cours de réception. En attendant, tu peux faire une séance libre. » | « Faire une séance libre » | l'autre mode (second) | — |

Pourquoi « Préparer mon cycle » en action principale sans plan : le téléphone sait maintenant préparer un plan, et c'est
ce qui donne sa valeur à l'app ; la séance libre reste à un toucher, en bouton second.

### 5.3 Premier lancement

Bienvenue (T-01), profil en 3 pages (T-05), mises en garde (T-15), puis le carrefour dans l'état **Pas de cycle**.
Une annotation au trait de topo, une seule, pointe « Préparer mon cycle » : « Commence par ton cycle : l'app peut te le
proposer. » Elle s'affiche tant qu'aucun cycle n'existe (calculé : aucun indicateur stocké).

### 5.4 Textes

| Situation | Texte |
|---|---|
| Invitation à créer un compte | Crée ton compte pour retrouver ton plan sur tous tes appareils |
| Pas de cycle | Pas encore de plan · Prépare ton cycle ici : l'app peut te le proposer. En attendant, fais une séance libre. · Préparer mon cycle |
| Cycle en brouillon | Ton cycle est en brouillon · Valide-le pour que tes séances apparaissent ici chaque jour. · Finir mon cycle |
| Cycle à venir | Ton cycle commence le {date} · En attendant, fais une séance libre. |
| Cycle terminé | Ton cycle est fini · Il s'est terminé le {date}. · Voir ma progression |
| Séance sans mode disponible (ne devrait plus arriver depuis D-27) | Cette séance n'a pas encore d'étapes. Complète-la dans ton plan, ou fais une séance libre. |
| Séance manquée | Séance de {jour} pas faite. Elle n'est pas rattrapée : on continue le plan. · Je l'ai faite : la renseigner |
| Annotation du premier lancement | Commence par ton cycle : l'app peut te le proposer. |

### 5.5 Ce que le carrefour ne fait pas

Il ne modifie rien du plan, ne cache aucun signal, ne montre aucun bouton désactivé (« Demander un brouillon à
l'assistant » et « Reprendre un cycle précédent » de O-02 disparaissent jusqu'à ce qu'ils existent). L'ancien écran O-02
disparaît (`TableauDeBord.tsx` supprimé ; ses fonctions pures restent dans `TableauDeBord.outils.ts`).

---

## 6. Tableau des écrans

« Visible d'emblée » et « Replié » valent sous 1 024 px ; sur large, les replis sont ouverts. Les identifiants T-xx et
O-xx restent valables comme références de contenu.

| Écran | Espace | Structure étroite | Structure large | Visible d'emblée (étroit) | Replié (étroit) | Sort |
|---|---|---|---|---|---|---|
| **T-01** Bienvenue | avant le profil | inchangé, texte nouveau (PIV-14) | fiche de 480 px centrée | titre, 2 phrases, « Recevoir mon code de connexion », « Continuer sans compte » | — | Texte : « Prépare ton plan, suis tes séances et ta progression, sur ton téléphone comme sur ton ordinateur, même sans réseau. Tes séances restent à toi. » |
| **T-02, T-03** E-mail, code | Compte | inchangés | idem, 480 px | tout | — | = O-01 |
| **T-04** Reprise | Compte | inchangé | idem | tout | — | — |
| **T-05** Profil au premier lancement | avant le carrefour | 3 pages courtes, inchangées | idem | une page | — | Aucun champ ajouté (H2) |
| **T-06** Aujourd'hui | Aujourd'hui | U-01, § 5 | U-01 large | § 5.1 | étapes au-delà de 4 ; « Pourquoi ? » | **Fusionné avec O-02** → U-01 |
| **T-07** Programme | Plan | remplacé par la vue Semaine en liste (§ 7.6) et la page de séance U-03 | vue Semaine (O-05) | voir O-05 | voir O-05 | **Fusionné avec O-05** ; `Programme.tsx` supprimé (PIV-06) |
| **T-08, T-09, T-10, T-16** Séances | Faire | inchangées | **désormais proposées** : colonne de 480 px centrée | tout ; « Stop, ça fait mal » en haut | — | — |
| **T-11** Trois questions | Faire (fin) ; U-02 | inchangé ; prend la date de la séance pour une douleur précisée | idem | les 3 questions | — | Réutilisé par U-02 |
| **T-12** Débrief | Faire ; Progression | sans étapes ni blocs, pas de « 0/0 » (PIV-03) ; « Enregistrée sur cet appareil » | idem, colonne de 640 px | chiffres clés, signal de douleur | — | — |
| **T-13** Bilans (téléphone) | Progression | § 8.1 | § 8.1 | titre, résumé de la semaine, « Renseigner une séance », 4 dernières semaines | semaines plus anciennes (« Voir les {n} semaines précédentes ») | **Fusionné avec O-11** → « Progression » |
| **T-14** Profil (téléphone) | Profil | § 10 | sommaire à gauche, sections à droite | titre, résumé du profil, douleurs déclarées | Mon profil, Règles, Entraîneur virtuel, Compte, À savoir et données | **Fusionné avec O-12** |
| **T-15** Mises en garde | transverse | inchangé | idem | tout | — | — |
| **U-01** Accueil carrefour | Aujourd'hui | § 5 | § 5.1 | § 5.1 | § 5.1 | nouveau (T-06 + O-02) |
| **U-02** Renseigner une séance | Progression | page en 2 temps (§ 8.2) | idem, colonne de 640 px | temps 1 : séance, date, mode, durée | — | nouveau |
| **U-03** Page de séance du plan | Plan | page (§ 7.7) | pas de page : les mêmes actions au pied de la fiche éditable de la semaine | statut, nom, avertissements de la séance, contenu (4 lignes), actions | lignes au-delà de 4 ; version en groupe | nouveau (aperçu de T-07 étendu) |
| **U-04** Comment préparer ton cycle | Plan | 2 fiches de choix (§ 7.1) | idem, côte à côte | les deux chemins | — | nouveau ; remplace l'état vide de O-03 et les 3 fiches de départ de O-02 |
| **U-05** Ajouter un exercice | Plan | feuille (§ 7.9) | rail de la vue Semaine (inchangé) | recherche, filtres rapides, compteur, liste | — | nouveau sous 1 024 px ; même contenu que le rail |
| **O-01** Connexion | Compte | = T-01 à T-03 | fiche de 480 px | — | — | — |
| **O-02** Tableau de bord | Aujourd'hui | — | — | — | — | **Supprimé, fusionné dans U-01** |
| **O-03** Vue 12 semaines, devenue « Cycle » | Plan | § 7.4 | inchangée | § 7.4 | Réglages du cycle ; phases autres que celle en cours | Libellé « Cycle » au lieu de « 12 semaines » |
| **O-04** Vue phase | Plan | 4 sections de semaine (§ 7.5) | tableau 4 × 7, inchangé, plus « Ouvrir la séance » | choix de la phase, semaine en cours (ou 1) | les 3 autres semaines | « Vider » devient « Retirer » (mêmes mots partout) |
| **O-05** Vue semaine | Plan | liste de 7 jours (§ 7.6) | rail + fiches éditables, inchangé, plus les actions de séance au pied de chaque fiche (§ 7.7) | en-tête, bande, navigation, arrêts, 7 jours | avertissements (sauf arrêts) | **Fusionnée avec T-07** |
| **O-05, fiche de séance** | Plan | **éditeur en page** (§ 7.8) | fiche éditable en place | en-tête, SOLO / GROUPE, avertissements, contenu, « Ajouter un exercice » | Niveau de détail ; Réglages de la séance | — |
| **O-06** Bibliothèque, devenue « Exercices » | Plan | page, liste à 1 colonne (2 de 600 à 1 023 px), filtres en feuille (§ 7.10) | inchangée, avec « ← Plan » | titre, recherche, « Filtres ({n}) », filtres actifs, compteur, « Créer un exercice », liste | filtres (dans la feuille) | Plus une destination : page du Plan |
| **O-07** Fiche d'exercice | Plan | panneau plein écran, « Ajouter au plan » collé en bas | panneau de 560 px | étiquettes, nom, consigne, réglages, prérequis, contre-indications et arrêt | source, progression, réglage estimé | — |
| **O-08** Exercice perso | Plan | page, formulaire en une colonne (§ 7.10) | 2 colonnes, inchangé | les champs dans l'ordre, questions de sécurité | référence de livre ; aperçu de la fiche | — |
| **O-09** Objectifs d'une phase | Plan | feuille | fenêtre | tout | — | — |
| **O-10** Panneau de l'assistant (« Entraîneur virtuel ») | Plan | page plein écran (phase 5) | panneau de 404 px | § 13 | § 13 | Plus réservé à l'ordinateur |
| **O-11** Bilans (ordinateur) | Progression | — | — | — | — | **Fusionné avec T-13** |
| **O-12** Profil et réglages | Profil | § 10 | inchangé (sommaire) | — | — | **Fusionné avec T-14** |
| **O-13** Nouveau cycle | Plan | fenêtre plein écran (§ 7.2) | fenêtre de 560 px | les champs dans l'ordre F6 | — | Ouvert depuis U-04 |

---

## 7. Préparer : le plan à toutes les largeurs

### 7.1 Deux chemins, plus un réservé (U-04)

Quand il n'y a pas de cycle, ou après « Nouveau cycle », l'espace Plan montre (même contenu à toutes les largeurs) :

- « ← Plan » s'il y a déjà un cycle ;
- titre « Ton cycle de 12 semaines », phrase « Trois phases de 4 semaines. Choisis comment le préparer. » ;
- **« Avec l'entraîneur »** (fiche-bouton principale) : « L'app te propose un cycle d'après ton profil et les règles
  d'entraînement. Tu le retouches ensuite. » → O-13, action principale « Proposer un plan », « Commencer vide » en second ;
- **« Sur mesure »** (fiche-bouton seconde) : « Tu composes ton cycle toi-même, avec la banque d'exercices et les tiens. »
  → O-13, action principale « Commencer vide », « Proposer un plan » en second ;
- bouton discret « Parcourir les exercices » (page Exercices).

La place de **« Importer un plan »** est une troisième fiche, sous les deux autres (§ 12). Elle n'existe pas avant la
phase 5 : elle n'est pas affichée, même désactivée (un bouton qui ne fait rien encombre l'écran, H2, et Topo interdit un
bouton désactivé sans raison utile).

En phase 5, « Avec l'entraîneur » ouvre l'entraîneur virtuel (§ 13) ; le générateur reste derrière « Proposer un plan »,
toujours disponible sans clé et hors ligne.

### 7.2 Nouveau cycle (O-13)

Contenu et ordre inchangés (décision F6 : le niveau après les accents). Sous 600 px : fenêtre **plein écran**, qui
défile ; le rappel des jours et des lieux tient sur une ligne chacun, avec « Modifier dans ton profil » ; les actions sont à
la fin : l'action principale selon le chemin (§ 7.1), l'autre en second, « Annuler » en discret.

### 7.3 Le cycle montré et l'en-tête commun

**Le cycle montré** (fonction pure `cycleDuPlan`, PIV-05) : le cycle choisi dans cette visite s'il existe encore ; sinon le
**cycle en cours** (`cycleEnCours` : validé, couvre aujourd'hui) ; sinon le cycle le plus récemment modifié
(`cycleAMontrer`). Pourquoi : jusqu'ici, l'ordinateur montrait le dernier cycle modifié et le téléphone le cycle en cours ;
un brouillon du cycle suivant cachait donc, dans le Plan, la semaine qu'on est en train de faire. Après « Proposer un plan »
ou « Commencer vide », le nouveau cycle devient le cycle choisi.

**En-tête commun aux trois vues** (dans cet ordre) : mention du cycle (nom, « BROUILLON » s'il y a lieu) ; s'il existe un
autre cycle utile (le cycle en cours, ou le dernier cycle modifié, quand ce n'est pas celui montré), une ligne
« Tu prépares aussi « {nom} » (brouillon) · Ouvrir » ou « Cycle en cours : « {nom} » · Ouvrir » ; le choix de vue
**« Cycle · Phase · Semaine »** (choix encre ; l'ancien libellé « 12 semaines » devient « Cycle ») ; le bouton second
« Exercices ». La ligne « Ce plan a changé sur un autre appareil. · Voir la nouvelle version » remplace « Ce plan a changé
sur ton téléphone. ».

### 7.4 Vue Cycle (O-03)

**Étroit, visible d'emblée** : nom du cycle (lecture) et « BROUILLON » ; dates (mention) ; « Niveau : Grandes lignes »
(mention) ; « Valider le cycle » (second, si brouillon) ; action principale « Ouvrir la semaine en cours » (ou « Ouvrir la
semaine 1 ») ; le résumé des avertissements (une ligne chiffrée ; les arrêts en entier ; la ligne « Ton profil ne dit pas
encore… ») ; la bande des 12 semaines ; la **phase en cours** ouverte (ou la phase 1 avant le début).
**Replié** : « Réglages du cycle » (résumé « {n} séances par semaine · niveau {niveau} » ; dedans : nom modifiable, séances
par semaine, niveau, objectif du cycle, « Nouveau cycle ») ; les deux autres phases, chacune avec sa ligne « Phase 1 ·
doigts · 12 séances · faite ». Dans une phase ouverte : accent, objectifs (« Choisir un objectif » en feuille), 4 lignes
de semaine avec leur résumé et « Ouvrir la semaine {n} » ; le type et la réduction d'une semaine restent dans sa ligne
(liste de choix en 16 px, RU-11).
**Large** : inchangée (3 colonnes à partir de 1 200 px).

(consolidation 02/12, audit phase 4 bis, I-1) **Le résumé des avertissements, aux deux largeurs** (il remplace « les
arrêts en entier » ci-dessus) :
- la ligne chiffrée (`phraseCompte`, inchangée : « 104 signaux d'arrêt, 9 informations »), avec l'icône **brique**
  (`arret`) dès qu'elle compte un signal d'arrêt, l'icône ambre sinon ;
- s'il y a un signal d'arrêt : la phrase « Les signaux d'arrêt se lisent en entier dans leur semaine et sur leur
  séance. » suivie du bouton en ligne « Ouvrir la semaine {n} », où {n} est la première semaine qui en porte un, à
  partir de la semaine en cours (avant le début : à partir de la semaine 1 ; s'il n'y en a plus à partir de la semaine
  en cours : la première du cycle) ;
- la ligne « Ton profil ne dit pas encore… » et les avertissements de portée plan, inchangés.

Aucun signal d'arrêt en entier dans cette vue (RU-04 amendée). Sous 1 024 px, une **phase repliée** dit son compte dans
son résumé, comme une semaine repliée de la vue Phase (RU-05) : titre « Phase 2 · puissance · 12 séances · à venir »,
résumé « 36 signaux d'arrêt, 3 informations » (`phraseCompte` des entrées de la phase, s'il y a au moins un arrêt ou un
avertissement). Dans une phase ouverte, comme sur large, chaque semaine garde son repère brique et son nombre.
**Premier écran à 390** (RU-03 amendée) : l'en-tête (celui de la vue et l'en-tête commun), le résumé des avertissements,
la bande des 12 semaines, « Réglages du cycle », la phase en cours : 5 blocs.

### 7.5 Vue Phase (O-04)

**Étroit** : pas de tableau. Choix de la phase (1, 2, 3) ; en-tête (phase, accent, dates) ; action principale « Ajouter
une séance » (premier jour libre de la phase, comme sur large) ; « Recopier la semaine 1 sur les semaines 2 et 3 »
(second) ; puis **4 sections de semaine**, la semaine en cours ouverte (sinon la semaine 1), les autres repliées avec leur
ligne « S5 · 3 séances · 2 dures · allégée ». Une semaine ouverte montre : sa barre de charge ; une ligne par séance (jour,
nom, étiquette de dureté, repère ambre et nombre s'il y a des avertissements) avec un bouton « … » qui ouvre une feuille
d'actions : « Ouvrir la séance », « Déplacer », « Copier », « Retirer la séance » ; une ligne « Repos : mar, jeu, sam,
dim » ; « Coller ici » quand une séance est copiée (feuille : jours libres de cette semaine) ; « Ouvrir la semaine {n} ».
« Déplacer » ouvre le choix existant (semaine puis jour, cases libres seulement), en feuille.
**Large** : inchangée, avec les mêmes mots : le menu de case dit « Retirer » au lieu de « Vider », et le nom d'une séance
ouvre la séance (vue Semaine, fiche focalisée).

(consolidation 02/12, audit phase 4 bis, I-2 et M-2) **Ajouter une séance, à partir d'aujourd'hui**, aux deux largeurs :
- « Ajouter une séance » (action principale) pose une séance vide sur la **première case libre d'aujourd'hui ou après**,
  dans l'ordre semaine 1 lundi, mardi… ; s'il n'y en a plus, le bouton est inactif avec sa phrase : « Phase passée : on
  n'y ajoute plus de séance. » si le dimanche de la semaine 4 est passé, sinon « Toutes les cases restantes de la phase
  sont prises. » (ces phrases remplacent « Toutes les cases de la phase sont prises. ») ;
- **étroit** : dans une semaine ouverte, sous « Repos : … », la ligne « Ajouter une séance : » suivie d'un bouton second
  par jour libre d'aujourd'hui ou après, libellé « mar. 8 » (jour court et date), nommé pour le lecteur d'écran
  « Ajouter une séance, mardi de la semaine 2 » (le nom du « + » de la case sur large) ; un toucher pose une séance vide
  ce jour-là, avec le message « Séance ajoutée : mardi de la semaine 2. » ; sans jour libre à venir, la ligne n'apparaît
  pas. C'est le « + » de chaque case de la structure large (RU-07 : mêmes fonctions, même nombre de touchers) ;
- **large** : le « + » d'une case libre et « Ajouter une séance » de son menu ne sont proposés que sur une case
  d'aujourd'hui ou à venir (sur une case passée : pas de « + », l'entrée du menu est inactive comme sur une case prise).

Ne changent pas : « Copier », « Coller ici », « Déplacer » et « Recopier la semaine 1 » (ils travaillent sur des séances
déjà posées) ; le glisser-déposer. Pourquoi : une séance posée sur un jour passé est aussitôt « Manquée », ne se déplace
ni ne se saute plus (A3-6), fausse « faites sur prévues » et fait dire au carrefour « Séance de lundi pas faite » ; une
séance faite sans l'app se renseigne (U-02).

### 7.6 Vue Semaine (O-05) en liste de jours

**Étroit, dans l'ordre** :
1. En-tête : titre « Semaine 6 · 30 nov. au 6 déc. » ; mention « Phase 2 · doigts » ; résumé « 3 séances · 2 dures » et
   l'étiquette ALLÉGÉE s'il y a lieu ; action principale « Ajouter une séance » (premier jour libre, comme sur large).
2. Bande des 12 semaines ; « Semaine précédente » et « Semaine suivante » (seconds, 48 px).
3. Signaux d'arrêt de la semaine, en entier.
4. Repli « Avertissements de la semaine », avec le compte en résumé (`phraseCompte` : « 1 signal d'arrêt, 3 avertissements
   dont 1 gardé ») : la ligne de profil incomplet, puis une ligne par avertissement (titre et « Voir la séance », qui ouvre
   U-03), S-03 regroupés comme sur large. Les arrêts y sont comptés, mais restent aussi affichés en entier au point 3.
5. **7 lignes de jour** (jour et date à gauche ; aujourd'hui marqué en résine). Un jour avec séance : un bouton par
   séance, nom en gras puis « Séance dure · 1 h 30 · À venir » (mots de `ETIQUETTES_STATUT`), repère ambre et nombre s'il
   y a des avertissements ; il ouvre U-03. Un jour de repos : « Repos » et les deux boutons texte de la structure large,
   « Ajouter une séance type » (feuille) et « Séance vide ».

Pas de rail de bibliothèque, pas de glisser : on ajoute un exercice depuis la séance (§ 7.9).
**Large** : inchangée, plus les actions de séance du § 7.7 au pied de chaque fiche.

(consolidation 02/12, audit phase 4 bis, I-2) **Ajouter une séance, à partir d'aujourd'hui**, aux deux largeurs :
- « Ajouter une séance » (action principale, point 1) pose une séance vide sur le **premier jour libre d'aujourd'hui ou
  après** de la semaine ouverte ; s'il n'y en a pas, le bouton est inactif avec sa phrase : « Semaine passée : on n'y
  ajoute plus de séance. » si son dimanche est passé, sinon « Tous les jours restants de la semaine ont une séance. »
  (elles remplacent « Tous les jours de la semaine ont une séance. ») ;
- un **jour de repos passé** ne montre que « Repos » : ni « Ajouter une séance type » ni « Séance vide » (point 5, et
  les mêmes boutons des jours de la structure large) ; aujourd'hui et les jours à venir les gardent.

Le rail de la structure large (glisser une fiche sur un jour, « Ajouter à… ») ne change pas dans cette correction : il
sert surtout à compléter une séance existante ; l'aligner est noté pour plus tard. Pourquoi : voir § 7.5.

### 7.7 Page de séance du plan (U-03) et actions de séance

**Étroit, visible d'emblée** : « ← Semaine {n} » ; mention « Jeudi 3 déc. · {statut} » ; titre (nom) ; la marque et la
phrase du statut si faite, sautée ou manquée (mots de AUD4-04) ; les avertissements de la séance, avec les mêmes
composants que la fiche de l'ordinateur (arrêts en entier ; avertissements avec leur titre, « Pourquoi ? », correction,
« Je garde ce choix ») ; la fiche à son niveau (4 lignes, puis « Voir les {n} autres étapes ») ; les actions.
**Replié** : « Version en groupe : {n} objectifs ».

Actions, les mêmes à toutes les largeurs (composant `ActionsSeance`, PIV-06) :

| Statut | Action principale (page étroite) | Autres actions |
|---|---|---|
| Aujourd'hui, à venir | « Faire cette séance maintenant » (mode habituel ; l'autre mode en second, « La faire seul » ou « La faire en groupe ») | « Modifier la séance » (page étroite seulement), « Déplacer » (jours restants de la semaine à partir d'aujourd'hui, C-05 ; feuille), « Sauter cette séance » (confirmation) |
| Sautée, jour pas passé | — | « Annuler le saut », « Modifier la séance » |
| Faite | « Revoir le débrief » | « Modifier la séance » (sa phrase : « La modifier ne change pas la séance enregistrée. ») |
| Manquée | — | « Je l'ai faite : la renseigner » (U-02 prérempli), « Modifier la séance ». Jamais « Déplacer » ni « Sauter » (A3-6) |
| Passée et sautée | — | « Modifier la séance » |

Sur **large**, ces actions s'ajoutent au pied de chaque fiche éditable de la vue Semaine, en boutons seconds (l'action
principale de la vue Semaine reste « Ajouter une séance ») ; « Modifier la séance » n'y existe pas, la fiche est déjà
éditable ; « Annuler le saut » y existe désormais (B11 caduc). Après une action : « Séance déplacée à jeudi 4. »,
« Séance sautée. » ou « Saut annulé. » (`role="status"`), puis « Ce changement sera aussi visible sur tes autres
appareils. » seulement si l'appareil est lié à un compte.

(consolidation 02/12, audit phase 4 bis, M-4) **Séance d'un cycle en brouillon** (ligne de plus au tableau, toutes
largeurs) : action principale : aucune ; autres actions : « Modifier la séance » seulement (page étroite), et « Revoir le
débrief » si une séance faite la cite. Jamais « Faire cette séance maintenant », « La faire seul », « La faire en
groupe », « Déplacer », « Sauter cette séance », « Annuler le saut » ni « Je l'ai faite : la renseigner » : un brouillon
n'apparaît jamais dans une séance (§ 7.12) et U-02 ne propose que les séances du cycle en cours. À la place des actions,
la phrase « Cycle en brouillon : valide-le dans la vue Cycle pour faire cette séance. » ; sur la page, l'étiquette
« Brouillon » sous le titre, avant la phrase du statut (RU-04, comme l'en-tête de la vue Semaine). Le statut calculé
(« Manquée », « À venir »…) ne change pas : c'est celui que la séance aura une fois le cycle validé.

(consolidation 02/12, audit phase 4 bis, I-3) **Avant de commencer.** « Faire cette séance maintenant », « La faire
seul » et « La faire en groupe », sur la page de séance comme au pied d'une fiche, passent par les **mêmes contrôles du
jour que le carrefour** (C-03 : le signal de douleur, J-01 à J-07, S-04 à S-06 par `verifierJour`), calculés pour la
séance lancée **comme si elle était faite aujourd'hui**, quelle que soit sa date prévue (une séance de jeudi lancée
mercredi est vérifiée avec la forme, les douleurs et la dernière séance maximale de mercredi), avec l'heure du toucher.
- Rien à dire : la séance se lance au premier toucher, comme avant.
- Sinon, une **feuille « Avant de commencer »** s'ouvre (§ 4.3 : feuille du bas sous 600 px, fenêtre centrée au-dessus) :
  le signal de douleur (« Douleur déclarée : doigts. Ménage cette zone et arrête-toi dès que ça fait mal. », rubalise
  brique), puis les contrôles dans l'ordre du carrefour (arrêts, avertissements, informations ; un même code avec le
  même message une seule fois), chacun avec son titre, sa suite et son « Pourquoi ? » (source), comme au carrefour, sans
  bouton de correction ; au pied, toujours visibles, « Pas maintenant » (second) et **« Commencer la séance »** (action
  principale), qui lance la séance demandée, dans le mode demandé.
- Rien n'est bloqué ni désactivé ; la croix, Échap, le fond et le retour du système valent « Pas maintenant » (rien n'est
  lancé, la page ou la fiche reste).

Pourquoi une feuille plutôt que les contrôles sur la page : ils parlent du jour, pas de la séance (sur la page d'une
séance à venir, ils seraient faux ou trompeurs) ; ils sont lus au moment où ils servent, juste avant l'effort ; et la
feuille est la même aux deux largeurs (sur large, il n'y a pas de page U-03). Le carrefour ne change pas : sa pile est
déjà au-dessus des boutons de la séance du jour.

### 7.8 Éditeur de séance (fiche de O-05) en page

**Étroit** : « ← {jour} » ; l'en-tête de la fiche (nom modifiable, dureté, durée), la bascule SOLO | GROUPE ; les
avertissements de la séance ; le contenu au niveau choisi (étapes, chacune avec un bouton « … » qui ouvre une feuille :
« Voir la fiche », « Remplacer », « Monter », « Descendre », « Retirer » ; ou l'éditeur des grandes lignes ou de la
recommandation) ; action principale « Ajouter un exercice » (U-05). **Replié** : « Niveau de détail : {niveau} » ;
« Réglages de la séance ». Sur GROUPE : échauffement commun, objectifs, « Ajouter un objectif ». Toute modification
s'enregistre tout de suite, comme sur large ; pas de bouton « Enregistrer ».
**Large** : la fiche reste en place dans la semaine (même composant `FicheSeance`).

### 7.9 Ajouter un exercice (U-05) et Remplacer

Feuille (fenêtre centrée à partir de 600 px) avec le contenu du rail : recherche, filtres rapides, « Seulement ceux qui me
conviennent », compteur, fiches. « Ajouter » pose l'exercice à la fin de **cette** séance (version solo ; si la séance a un
mini-bloc de groupe, une question « Dans la version seul / Dans le mini-bloc ») ; « Voir la fiche » ferme la feuille et
ouvre la fiche O-07, dont « Ajouter au plan » fait la même chose. « Remplacer » ouvre la même feuille, titrée « Remplacer
« {étape} » par… ». Une fiche dont les prérequis ne sont pas remplis reste ajoutable (avertir sans bloquer).

### 7.10 Exercices, fiche, exercice perso (O-06, O-07, O-08)

- **Exercices** (étroit) : « ← Plan » ; titre « Les exercices » ; recherche (visible) ; « Filtres ({n}) » (second) qui ouvre
  une feuille avec tous les groupes de filtres et « Voir les {n} exercices » ; filtres actifs en boutons à retirer ;
  compteur ; action principale « Créer un exercice » sous le titre (liste longue, RU-01) ; liste à une colonne (deux de 600
  à 1 023 px) ; l'état des filtres reste dans l'adresse.
- **Fiche d'exercice** : le panneau existant, plein écran sous 1 024 px ; « Ajouter au plan » collé en bas quand il existe.
- **Exercice perso** (étroit) : page, formulaire seul, dans l'ordre actuel ; les questions de sécurité jamais repliées
  (RU-04) ; « Référence de livre (facultatif) » repliée ; « Voir l'aperçu de la fiche » replié à la fin ; action principale
  « Créer l'exercice » à la fin.

### 7.11 Le glisser-déposer reste un plus

Sur large, rien ne change (D-17), sauf qu'au doigt la page doit pouvoir défiler en partant d'une étiquette de la vue
Phase (RU-06). Sous 1 024 px, il n'existe pas : chaque geste a déjà son bouton.

### 7.12 Brouillon et validation

Un cycle en brouillon se voit et se modifie dans le Plan, sur tous les appareils ; il n'apparaît jamais dans Aujourd'hui
ni dans une séance (inchangé). La confirmation de « Valider le cycle » dit désormais : « Tes séances apparaîtront chaque
jour dans Aujourd'hui. Tu pourras encore modifier le cycle. »

(consolidation 02/12, audit phase 4 bis) Mise en œuvre : « ni dans une séance » vaut aussi pour la page de séance et le
pied de fiche du Plan (§ 7.7, séance d'un cycle en brouillon, M-4 : une séance de brouillon se lançait et s'enregistrait
liée au brouillon). Le texte de la confirmation est celui ci-dessus, mot pour mot (M-9 : le code disait « Tu pourras
encore le modifier. »).

### 7.13 Vue par défaut et demandes

En ouvrant le Plan : la vue **Semaine** de la semaine du jour si le cycle montré couvre la date du jour (validé ou
brouillon) ; sinon la vue **Cycle** ; sans cycle, U-04. Même règle à toutes les largeurs (fonction pure `vueParDefaut`,
PIV-05). Une demande (§ 4.5) l'emporte : semaine demandée, ou séance demandée (page U-03 sous 1 024 px ; semaine de la
séance avec sa fiche focalisée sur large). Après « Proposer un plan », la vue Cycle s'ouvre avec le bandeau du générateur
(inchangé).

### 7.14 Une seule façon d'écrire le plan

Toutes les écritures du Plan, y compris « Déplacer », « Sauter cette séance » et « Annuler le saut » de U-03, passent par la
file d'écriture du Plan (`Plan.tsx` : la modification s'affiche tout de suite, puis s'enregistre, et est retentée en cas
d'échec). Les règles de C-05 (jours possibles, pas de rattrapage) deviennent des fonctions pures de `src/donnees/plan.ts`,
partagées par l'écran et par `deplacerSeance`, `sauterSeance` et `annulerSaut`.

---

## 8. Suivre : renseigner une séance et voir sa progression

### 8.1 Progression (fusion de T-13 et O-11)

Visible d'emblée : titre « Progression » ; résumé « Cette semaine : {f} séances faites sur {p} prévues · charge {c} »
(sans plan en cours : « Cette semaine : {f} séances · charge {c} ») ; action principale **« Renseigner une séance »**
(sous le résumé : liste longue, RU-01) ; les séances des 4 dernières semaines, groupées par semaine avec la charge en tête de
groupe (liste actuelle). Plus bas, s'il y en a : « Voir les {n} semaines précédentes » (bouton second, qui les ajoute à la
suite). Les séances sont rangées **par date de séance**, puis par heure d'enregistrement ; chaque ligne montre la date de la
séance (pas celle de l'enregistrement) et « seul », « en groupe » ou « libre ». Toucher une ligne ouvre le débrief. Large :
même écran, colonne de 640 px.

Comptes : « faites » = séances réalisées non supprimées dont la date est dans la semaine en cours (lundi à dimanche),
avec ou sans plan ; « prévues » = séances du cycle en cours de la même semaine, non sautées ; « charge » = somme des charges
des séances faites (`chargeSeance`, inchangée).

### 8.2 Renseigner une séance après coup (U-02)

Pour une séance faite sans l'app (oubli, téléphone resté au vestiaire, séance chez soi notée le soir). Page de l'espace
Progression, « ← Progression », en deux temps.

**Temps 1 : « Quelle séance ? »** (titre `h1` « Renseigner une séance », aide « Pour une séance faite sans l'app. Elle
compte dans ton plan et ta charge comme les autres. »)

| Champ | Choix | Valeur par défaut | Règle |
|---|---|---|---|
| Séance | les séances du cycle en cours, **non faites**, des 7 derniers jours et d'aujourd'hui (manquées, d'aujourd'hui, sautées), de la plus récente à la plus ancienne, puis **« Une séance hors plan »** | la séance demandée (U-03, carrefour) ; sinon celle d'aujourd'hui si elle est à faire ; sinon la plus récente manquée ; sinon « Une séance hors plan » | Une séance faite n'est jamais proposée (pas de doublon). |
| Date | les 7 derniers jours et aujourd'hui (choix, jamais le futur) | la date prévue de la séance choisie (hors plan : aujourd'hui) | Faire lundi la séance de lundi, ou mardi celle de lundi : c'est un fait, pas un rattrapage ; le plan ne bouge pas (A3-6). |
| Seul ou en groupe | choix encre | le mode habituel du profil ; « Seul » si la séance n'a pas de version groupe | Hors plan : les deux. |
| Durée | minutes, champ numérique (`inputmode="numeric"`) | la durée prévue de la version choisie ; hors plan : vide | 5 à 300 min ; sinon « Entre 5 et 300 minutes. » sous le champ, focus dessus. |
| Nom (hors plan seulement) | texte court, facultatif | « Séance libre » | 60 caractères au plus. |

Action principale « Continuer ».

**Temps 2 : les trois questions** (T-11, même écran, mêmes mots) : effort de 1 à 10, état de la peau, douleur ; « Oui » à
la douleur propose « Préciser la douleur (facultatif) », datée du **jour de la séance**. Action principale « Enregistrer et
voir le débrief » (libellé actuel).

**Ce qui est enregistré** : une `SeanceRealisee` ordinaire, **aucun champ nouveau** : `date` choisie, `mode`, `nom`
(celui de la version choisie, ou celui saisi), `dureeMin`, les trois réponses, `etapes: []`, `objectifs: []`, `blocs: []`,
`salleId` du profil. Pour une séance du plan : `seancePlanifieeId`, `qualite` et les **marqueurs** de la version choisie,
calculés comme au lancement (`marqueursVersionPlanifiee`) : la séance compte dans les quotas et la règle des 48 h, par
prudence comme si elle avait été faite en entier ; `durete` de la version. Hors plan : `mode: 'libre'` seul, `'groupe'` en
groupe (comme une séance libre lancée dans l'app), pas de marqueurs, `durete: 'dure'` si l'effort est de 7 ou plus, sinon
`'legere'` (B17 : 7 est l'effort d'une séance dure). Ensuite, comme une séance faite dans l'app : mises en garde si
douleur, puis débrief. La séance prévue devient « Faite » partout (statut calculé).

**Limite connue, acceptée par prudence** : la règle des 48 h compte à partir de l'heure d'enregistrement (`creeLe`, lu
par le moteur comme fin de séance) ; pour une séance renseignée le lendemain, elle peut avertir un jour de trop, jamais un
jour trop tôt. Le moteur ne change pas.

**Quitter** : « ← Progression » pendant une saisie ouvre « Abandonner cette saisie ? · Rien ne sera enregistré. ·
Abandonner · Rester ».

### 8.3 Entrées vers U-02

Progression (« Renseigner une séance ») ; page de séance manquée (« Je l'ai faite : la renseigner ») ; information « Séance
de lundi pas faite » du carrefour (même bouton). Pas d'entrée dans la barre. « Pendant » la séance, c'est Faire (§ 9) ;
« chez soi » le soir, c'est U-02, hors plan ou sur la séance du jour.

### 8.4 Ce que Suivre n'a pas encore

Les courbes, les tests repères et la comparaison des phases arrivent en phase 6 (D-24, § 13). Aucun filtre « Toutes / Solo
/ Groupe » dans cette phase (H2 : moins à la fois ; T-13 le prévoyait, il n'a jamais été fait).

---

## 9. Faire

Rien ne change dans le déroulé (moteur, chrono, séance solo, en groupe, en bref, mini-bloc, trois questions, débrief,
« Stop, ça fait mal », rappel du bloc). Ce qui change : la séance **se lance à toutes les largeurs**, depuis le carrefour
(séance du jour, séance libre) et depuis le plan (« Faire cette séance maintenant »). Sur large, l'écran de séance garde sa
colonne de 480 px, son fond de phase couvre toute la fenêtre, et la barre du haut disparaît pendant la séance, comme la
barre du bas sur téléphone. Le retour du système pendant une séance ouvre « Quitter la séance ? » (RU-09).

(consolidation 02/12, audit phase 4 bis) Depuis le plan, la séance passe par « Avant de commencer » quand un contrôle
du jour est à lire (§ 7.7, I-3) : les contrôles du jour sont vus avant l'effort, quel que soit le chemin, sans jamais
empêcher de lancer. « Stop, ça fait mal » fait **64 px** de haut, aussi quand il est collé en haut des séances solo, en
groupe et en bref (RU-02 : 64 px pour les actions de séance ; il en faisait 48, M-10) ; dans le chrono, 76 px
(inchangé).

---

## 10. Profil (fusion de T-14 et O-12)

Un seul écran, `Profil.tsx`, à toutes les largeurs, avec **tous** les champs : ceux qui n'existaient que sur l'ordinateur
(jours disponibles, lieux d'entraînement, repère de traction, date des prérequis) apparaissent aussi sous 1 024 px ; ils
restent absents du premier lancement (T-05, H2). Sections, dans cet ordre partout : **Mon profil** (le formulaire : toi, où
et quand tu t'entraînes, prérequis), **Douleurs déclarées**, **Règles** (semaine allégée), **Entraîneur virtuel** (clé,
modèle), **Compte**, **À savoir et données**.
- Sous 1 024 px : titre « Profil » ; une ligne de résumé (« Arthur · bloc 7A · 4 séances par semaine ») ; les sections dans
  l'ordre ci-dessus : « Mon profil » replié (résumé « 3 champs à compléter »), puis **Douleurs déclarées, toujours ouverte**
  (RU-04 ; visible sans défiler, sous la seule ligne « Mon profil »), puis les autres sections en replis avec leur résumé
  (« Compte : arthur@… ») ; une seule action principale, « Enregistrer le profil », à la fin
  du formulaire ouvert.
- Large : sommaire à gauche, toutes les sections ouvertes (O-12, inchangé), Douleurs déclarées à leur place après Mon
  profil.
- Textes : « Mémoriser la clé sur cet appareil » ; « Clé enregistrée sur cet appareil. » ; « La clé sera effacée de cet
  appareil. L'entraîneur ne marchera plus tant que tu n'en auras pas remis une. » ; l'aide « L'assistant ne fonctionne que
  sur ordinateur. » devient « L'entraîneur virtuel arrive dans une prochaine version. Ta clé reste sur cet appareil : saisis-la
  sur chaque appareil où tu prépares ton plan. » ; sans compte : « Tu n'as pas de compte. Ton plan et tes séances restent sur
  cet appareil. » ; écran Compte : « Avec un compte, tes séances et ton plan se retrouvent sur tous tes appareils. Sans
  compte, tout reste sur cet appareil. »

---

## 11. Cohérence UX/UI entre les largeurs

### 11.1 Mêmes mots

Lexique ; toute tâche reprend ces mots tels quels, à toutes les largeurs.

| Objet | Mot à l'écran |
|---|---|
| Destinations | Aujourd'hui · Plan · Progression · Profil |
| Blocs du carrefour | Suivre ma séance · Mon plan · Ma progression |
| Vues du plan | Cycle · Phase · Semaine ; page « Exercices » |
| Chemins de préparation | Avec l'entraîneur · Sur mesure · (phase 5) Importer un plan |
| Lancer | Je grimpe seul · Je grimpe en groupe (séance du jour) ; Faire cette séance maintenant · La faire seul · La faire en groupe (depuis le plan) ; Faire une séance libre |
| Ajuster | Déplacer · Sauter cette séance · Annuler le saut · Modifier la séance · Retirer la séance · Copier · Coller ici |
| Suivre | Renseigner une séance · Je l'ai faite : la renseigner · Revoir le débrief · Voir ma progression |
| Statuts | Faite · Sautée · Manquée · Aujourd'hui · À venir (`ETIQUETTES_STATUT`, une seule source) |
| Préparer | Préparer mon cycle · Finir mon cycle · Proposer un plan · Commencer vide · Valider le cycle · Nouveau cycle · Ajouter une séance · Ajouter une séance type · Séance vide · Ajouter un exercice · Créer un exercice |
| L'assistant | l'entraîneur ; « Entraîneur virtuel » (titre du panneau et section du Profil) |
| Appareils | « cet appareil », « tes autres appareils », « tous tes appareils » ; jamais « sur ordinateur » ni « depuis ton téléphone » pour dire où faire quelque chose |

### 11.2 Mêmes composants

Les deux structures emploient les mêmes composants : `Avertissement`, `AvertissementDuMoteur`, `FicheSeance`,
`BoutonMode`, `ContenuFiche`, `BandeSemaines`, `Confirmation`, `PanneauLateral`, `RailBibliotheque` ; et quatre
composants nouveaux : `Repli` (un bouton `aria-expanded` et sa zone ; section ouverte sur large), `Feuille` (feuille du
bas ou fenêtre centrée selon la largeur), `EnTetePage` (« ← {origine} » et titre focalisé) et `ActionsSeance` (les actions
d'une séance du plan selon son statut). Un écran ne garde deux versions que pour la **disposition** (par exemple la vue
Phase : tableau sur large, sections sur étroit), jamais pour les données, les règles ou les textes : les deux versions
appellent les mêmes fonctions pures.

### 11.3 Même ordre

L'ordre des blocs d'un écran est le même à toutes les largeurs ; sur large, deux colonnes se lisent de gauche à droite
dans cet ordre (carrefour : blocs 1 à 5 à gauche, 6 et 7 à droite).

### 11.4 Mêmes états

Chargement, vide, erreur, hors ligne : même texte et même forme aux trois largeurs (RU-15, RU-16).

### 11.5 Exceptions admises

Liste fermée de RU-07 : glisser-déposer sur large ; aperçu du plan et de la progression dans le carrefour sur large ;
pas de page U-03 sur large ; sommaire du Profil sur large. Toute autre différence est un défaut.

---

## 12. Importer un plan (place réservée)

H1 et H3 (point 5) le prévoient « plus tard », avec la phase 5. Ce que ce cadrage fixe dès maintenant :
- **Place** : la troisième fiche de U-04, « Importer un plan », sous « Avec l'entraîneur » et « Sur mesure » ; rien
  d'autre (pas d'entrée dans la barre, pas de bouton désactivé avant la phase 5).
- **Principe** : un plan importé devient un **cycle brouillon**, vérifié par le moteur comme un plan fait à la main, avec
  ses avertissements en direct ; il n'est jamais validé sans l'utilisateur (« Valider le cycle ») et n'apparaît dans
  Aujourd'hui qu'une fois validé.
- **Ce qui reste à spécifier au cadrage de la phase 5** : le format accepté (le format de l'app, `docs/format-seance.md`,
  étendu au cycle ; ou un plan écrit par un entraîneur, lu par l'entraîneur virtuel qui en propose un brouillon élément par
  élément, C-07) ; le traitement d'un exercice inconnu de la banque (exercice perso proposé, jamais créé sans accord) ;
  le niveau de détail (comme F6 : proposé, jamais imposé).
- **Ce qui ne change pas** : rien n'est écrit tant que l'utilisateur n'a pas gardé ; la banque et les règles de sécurité
  s'appliquent comme au générateur ; aucune clé ni donnée de santé ne quitte l'appareil pour un import.

---

## 13. Phases 5 et 6 : ce que deviennent D-23, D-24, C-06 et l'entraîneur

- **D-23, panneau de l'assistant (O-10, « Entraîneur virtuel »)** : proposé à **toutes les largeurs** (B7 caduc). Entrée :
  « Avec l'entraîneur » dans le Plan (U-04, et bouton second « Entraîneur » dans l'en-tête commun du Plan, § 7.3) ; plus dans
  la barre. Large : panneau de 404 px à droite, le plan visible à côté (inchangé). Sous 1 024 px : **page plein écran** ;
  le survol qui surligne la case visée devient un bouton « Voir dans le plan » par élément (il ferme la page et ouvre la
  semaine sur la séance, contour résine). Coût estimé et « CLÉ SUR CET APPAREIL » jamais repliés (RU-04). Fichiers :
  `src/ecrans/plan/Assistant.tsx` au lieu de `src/ecrans/bureau/Assistant.tsx` ; pas de `BarreBureau.tsx` (supprimé par
  PIV-04).
- **C-06, clé et appel** : la clé reste sur l'appareil où elle est saisie, jamais synchronisée ni exportée (inchangé) ; on la
  saisit sur chaque appareil où l'on veut l'entraîneur. Le critère « l'assistant n'est proposé que dans la mise en page
  ordinateur » devient « proposé à toutes les largeurs, désactivé hors ligne avec la raison ». La section de la clé est dans
  `src/ecrans/ProfilSections.tsx` (PIV-13). `docs/cle-api.md` : « la coller dans Profil → Entraîneur virtuel, sur chaque
  appareil où tu prépares ton plan ».
- **E-11 à E-15, C-07** : inchangées (fonctions pures, sans écran).
- **D-24, Bilans** (phase 6, pas l'assistant) : devient l'espace **Progression**, à toutes les largeurs : vues « Séances ·
  Qualités · Phases » (même ordre partout ; « Séances » par défaut, c'est l'écran du § 8.1) ; sous 1 024 px, un graphique à
  la fois (choix de la qualité) au lieu de 5 côte à côte, et le tableau des phases en lignes ; « Saisir un test repère »
  est l'action principale de la vue Qualités, « Renseigner une séance » celle de la vue Séances. Fichiers :
  `src/ecrans/Progression.tsx` et des fichiers voisins au lieu de `src/ecrans/bureau/Bilans.tsx` ; pas de
  `MiseEnPageBureau.tsx`.
- **Fin de phase 5** : « Sur un vrai téléphone : rien de l'assistant n'y apparaît » devient « l'entraîneur s'ouvre en
  page plein écran, avec le coût affiché avant l'envoi ».

---

## 14. Ce qui devient caduc, ce qui ne change pas

**Caduc** (amendements datés « (pivot 30/11, H1) » dans les documents) :
- la décision du 17/11 « L'ordinateur sert à organiser, le téléphone à exécuter » (`plan-v2.md` § 1) ;
- **B7** (assistant sur ordinateur seulement), **B11** (petits ajustements seulement sur téléphone), **B12** (aucune séance
  sur ordinateur) ; dans **F5**, seulement « sur ordinateur » : le niveau par défaut du cycle, modifiable séance par séance,
  reste ;
- la règle **R-6** du backlog et ses rappels ; la dernière phrase de R-9 (« Le niveau se change sur ordinateur
  seulement ») ;
- le principe 1 de `parcours-et-ecrans.md` (« une seule app, deux usages »), sa table de navigation et le paragraphe B12 ;
  le principe 2 pour la place de l'action principale ; l'architecture § 6 (tableau des fonctions par appareil) ;
- les cas C1 à C3 de la recette de phase 2 (jamais faite) ;
- les textes affichés et les commentaires du code qui renvoient à un appareil, et les noms de fichiers « bureau » et
  « téléphone » (PIV-14) ;
- `DESIGN.md` § 8 : la colonne de 560 px de la tablette (720 px) et la barre du bas jusqu'à 1 023 px (en haut dès 600 px).

**Ne change pas** : le moteur de séance et le chrono ; le moteur de vérification (règles S, W, J, P ; aucun avertissement
ajouté ni retiré ; seul le texte de P-15 perd « Ton téléphone ») ; le générateur et la banque d'exercices ; les catalogues ;
le **modèle de données** (`architecture-v2.md` § 3 : aucun champ nouveau, rien de calculable stocké) ; la synchronisation
(« la dernière modification gagne », document par document) et les comptes ; la sécurité (avertir sans bloquer, signaux
d'arrêt visibles, valeurs prudentes, aucun diagnostic) ; les niveaux de détail (R-9 hors sa dernière phrase) ; la règle
« pas de rattrapage » (A3-6) et celle de « Déplacer » dans la semaine (C-05) ; l'identité Topo ; la mise en page des écrans
de séance ; le premier lancement.

**Ce qui bouge un peu** :
- Le partage « le téléphone écrit le journal, l'ordinateur le plan » (architecture § 2.5) n'est plus une règle : tout
  appareil écrit le plan et le journal. La règle de conflit ne change pas ; le risque de perdre l'un de deux changements
  faits hors ligne sur la même séance grandit un peu (deux appareils peuvent maintenant en modifier le contenu) ; il reste
  accepté : rare, visible (« Ce plan a changé sur un autre appareil »), réparable.
- Sans compte, c'est plus simple : tout se fait sur un seul appareil, sans transfert par fichier.
- Les calculs d'avertissements du plan entier tournent aussi sur le téléphone (Plan et carrefour) : à surveiller pendant la
  semaine réelle (aucune attente visible après un changement).

---

## 15. Organisation du code (pour les tâches)

- **Une mise en page** : `src/miseEnPage/MiseEnPage.tsx` (barre, bandeaux, contenu de l'espace) remplace
  `MiseEnPageTelephone.tsx` et `MiseEnPageBureau.tsx`. `App.tsx` garde l'espace ouvert (`espace`), la demande en cours
  (`demande`, § 4.5) et la vue de séance (`vue`), comme aujourd'hui.
- **Navigation** : `src/miseEnPage/navigation.ts` (`ESPACES`, types `Espace` et `Demande`) ; `src/miseEnPage/espaceAdresse.ts`
  (lecture et écriture de `#espace=…`, lecture de l'ancien `#rubrique=…`) ; `src/composants/BarreNavigation.tsx`.
- **Largeur** : `useEcranLarge()` (1 024 px) décide de la structure, dans l'écran qui a deux dispositions (et dans
  `MiseEnPage` pendant la transition). Le seuil de 600 px n'existe qu'en CSS.
- **Composants communs** (PIV-01) : `src/composants/Repli.tsx`, `Feuille.tsx`, `EnTetePage.tsx` ; `ContenuFiche` accepte
  une limite de lignes.
- **Fichiers nouveaux du Plan** : dans `src/ecrans/plan/` dès leur création (`SemaineEtroite.tsx`, `PageSeance.tsx`,
  `ActionsSeance.tsx`, `CommentPreparer.tsx`…). PIV-14 y range ensuite les écrans de `src/ecrans/bureau/`, et range la page
  Exercices dans `src/ecrans/exercices/`.
- **CSS** : `src/index.css` garde le thème (variables) et les composants Topo, dont les composants communs nouveaux. Le CSS
  propre à un écran ou à une zone va dans un fichier de `src/styles/` (par exemple `src/styles/accueil.css`), importé par le
  composant principal de cette zone. `main.tsx` importe `index.css` avant `App` (PIV-01) : le CSS d'une zone vient après le
  thème et peut le préciser. Pourquoi : plusieurs tâches d'une même vague peuvent ainsi travailler sur des écrans différents
  sans toucher le même fichier ; et un fichier par zone se lit mieux qu'un seul fichier de 760 lignes. Règles inchangées :
  seulement les variables de `index.css`, aucune couleur en dur. Seules PIV-01, PIV-04 et PIV-14 touchent `src/index.css`.
- **Tests** : les règles de ce document qui se calculent (état du carrefour, cycle montré, vue par défaut, actions selon le
  statut, choix de U-02, adresse) sont des fonctions pures testées ; les composants nouveaux ont des tests de rendu
  statique (`renderToStaticMarkup`, comme `composants.test.tsx`) ; les règles d'UX se vérifient au navigateur (§ 2.1).

---

## 16. Tâches

Phase **4 bis** de `docs/backlog-v2.md` : 14 tâches (PIV-01 à PIV-14, toutes pour Sonnet) en 6 vagues, puis « Fin de phase
4 bis » (audit, puis la semaine réelle d'Arthur sur le téléphone seul).

| Vague | Tâches (en parallèle) | Ce qu'on voit après la vague |
|---|---|---|
| 4b.1 | PIV-01 composants communs · PIV-02 état du carrefour (fonctions pures) · PIV-03 Progression et U-02 | « Renseigner une séance » marche ; rien d'autre ne bouge |
| 4b.2 | PIV-04 navigation unifiée · PIV-05 coquille du Plan | une seule barre (en bas sous 600 px, en haut au-dessus) ; Exercices dans le Plan ; sur large, le Plan s'ouvre sur la semaine du jour |
| 4b.3 | PIV-06 semaine en liste, page de séance, actions · PIV-07 carrefour · PIV-08 retour du système | le téléphone prépare et ajuste sa semaine ; l'ordinateur lance une séance |
| 4b.4 | PIV-09 vue Phase étroite · PIV-10 vue Cycle étroite · PIV-11 Exercices en étroit | tout le Plan en étroit, sauf l'éditeur de séance |
| 4b.5 | PIV-12 éditeur en page et U-05 · PIV-13 Profil unifié | tout se fait au téléphone |
| 4b.6 | PIV-14 textes, commentaires et noms | plus aucun renvoi à un appareil |
| 4b.7 (consolidation 02/12, audit phase 4 bis) | AUD4B-01 à AUD4B-07, trois au plus à la fois, sans fichier commun | les quatre constats importants et neuf des onze mineurs traités (M-1 par la règle seule) ; la semaine réelle peut commencer |

---

## 17. Sources consultées (30/11 et 01/12/2026)

- Vercel, *Web Interface Guidelines* (`command.md`, lu le 01/12) : focus visible et jamais caché par un élément collant ;
  formulaires (type, `inputmode`, `autocomplete`, erreurs en ligne, collage jamais bloqué, alerte avant de quitter une saisie) ;
  `touch-action: manipulation` ; défilement contenu dans les feuilles ; gestes doublés d'un toucher et du clavier ; zones
  sûres ; pas de défilement horizontal ; l'adresse suit l'état. Écart assumé : la navigation reste en boutons (pas de lien
  ouvrable dans un nouvel onglet), faute de routeur (décision de l'architecture, § 6).
  https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
- Apple, *Human Interface Guidelines* (pages lues le 01/12) : *Tab bars* (barre visible sauf sous une vue modale ; onglets
  jamais désactivés ni cachés, dire pourquoi une section est vide ; libellés d'un mot ; barre près du haut sur iPadOS ; cinq
  onglets au plus pour garder la continuité entre tailles) ; *Sheets* (une feuille à la fois ; plein écran pour les tâches
  longues ; fenêtre centrée sur iPad ; confirmer si des changements ne sont pas enregistrés) ; *Disclosure controls*
  (l'essentiel toujours visible ; libellé qui dit ce qui est montré).
  https://developer.apple.com/design/human-interface-guidelines/tab-bars ·
  https://developer.apple.com/design/human-interface-guidelines/sheets ·
  https://developer.apple.com/design/human-interface-guidelines/disclosure-controls
- Android et Material 3 (pages lues le 01/12) : *Window size classes* (compact sous 600 dp, moyen de 600 à 839 dp ; ne pas
  choisir par type d'appareil ; la classe change à la rotation) ; *Layout and navigation patterns* (barre de 3 à 5
  destinations ; en largeur moyenne, rail ou éléments de navigation horizontaux ; pas de barre du bas en grand) ; taille des
  cibles (48 × 48 dp, 8 dp d'écart). Écart assumé : de 600 à 1 023 px, la structure reste à une colonne (le constructeur ne
  tient pas), seule la barre monte.
  https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes ·
  https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns ·
  https://support.google.com/accessibility/android/answer/7101858
- W3C, WCAG 2.2, critère 2.5.8 (taille minimale de cible, 24 × 24 px, exception d'un contrôle équivalent).
- Nielsen Norman Group, *Progressive Disclosure* (lu le 01/12) : montrer d'abord ce dont la plupart ont besoin ; deux
  niveaux au plus ; un déclencheur visible dont on devine l'effet. https://www.nngroup.com/articles/progressive-disclosure/
- Maximiliano Firtman, *iOS PWA Compatibility* (lu le 01/12) : le membre `orientation` du manifeste n'est pas pris en
  charge par iOS et iPadOS. https://firt.dev/notes/pwa-ios/
