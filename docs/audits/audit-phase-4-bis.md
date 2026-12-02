# Audit de fin de phase 4 bis — « Get me to 9a » (organisation par usage)

1er décembre 2026 · Auditeur indépendant (Opus, effort élevé) · Copie auditée : `/home/claude/wt/AUDIT-4BIS` (branche
`tache/AUDIT-4BIS`, à jour avec `main` au commit `e50cf53`, « README : PIV-14 faite, phase 4 bis codée »). Aucun fichier de
code n'a été modifié.

Référence : `docs/specs/design/organisation-par-usage.md` (« OU »), règles RU-01 à RU-18, et la liste « Fin de phase 4 bis »
de `docs/backlog-v2.md` (points 1 à 6). Scripts, captures et résultats : `/home/claude/audits/phase-4-bis/`. Les scripts et
leurs résultats sont copiés en `.txt` dans `docs/audits/preuves-phase-4-bis/` (sans les images).

## Verdict

**Prêt pour la semaine réelle sur le téléphone seul : oui, avec réserves.**

Tout se fait au téléphone, hors ligne compris, et rien ne met la sécurité en défaut sur le chemin normal (Aujourd'hui) :
- le parcours complet à 390 px au toucher passe sans erreur : profil, « Préparer mon cycle », « Avec l'entraîneur »,
  « Proposer un plan », « Valider le cycle », séance du jour à un toucher, « Précédent » pendant la séance (« Quitter la
  séance ? », séance intacte), trois questions, débrief, Progression, « Renseigner une séance » ;
- hors ligne, sur la version construite : une séance créée dans le plan, la séance du jour faite, une séance manquée
  renseignée après coup, tout retrouvé après rechargement ;
- déplacer, sauter et annuler le saut marchent à 390 et à 1280 avec les mêmes mots ;
- aucun signal d'arrêt n'est replié ni caché ; « Stop, ça fait mal », « À respecter » et le rappel du bloc sont là aux
  cinq largeurs ; aucun avertissement ne désactive un bouton ;
- aucun champ nouveau dans le modèle ; une séance renseignée après coup porte les marqueurs de sa version, compte une
  fois et n'est plus proposée ; « dernière modification gagne » tient sur le cas nouveau (deux appareils qui modifient le
  contenu de la même séance hors ligne) ;
- `tsc`, 30 lancers de la suite de tests (1 475 tests), `build` et `lint` passent.

Réserves, toutes avec une parade simple pour la semaine (voir la fin du rapport) :
- **I-1.** Avec une douleur déclarée, la vue Cycle étroite aligne 104 signaux d'arrêt en entier ; sur large, une ligne.
- **I-2.** « Ajouter une séance », action principale des vues Semaine et Phase, pose la séance sur un jour déjà passé :
  elle est aussitôt « Manquée », ne se déplace plus, et Aujourd'hui annonce « Séance de lundi pas faite ».
- **I-3.** Une séance lancée depuis le Plan (page de séance ou fiche) ne montre pas les contrôles du jour (J-05
  « consulte », signal « Douleur déclarée ») ; ils ne sont que sur Aujourd'hui.
- **I-4.** Le retour du système n'est pas pris sur la Forme du jour, « Préciser la douleur », les objectifs d'une phase et
  « Valider le cycle ? » : il quitte l'app (Android, navigateur). Sur un iPhone avec l'app installée, il n'y a pas de bouton
  retour : le risque est faible pour Arthur.

| Gravité | Nombre |
|---|---|
| Bloquant | 0 |
| Important | 4 |
| Mineur | 11 |

Sur les 8 points notés par le gérant : 6 sont confirmés (M-1 à M-6 ; la vue Phase étroite rejoint aussi I-2), le test
instable n'a pas été reproduit (M-8), et les zones sûres n'ont pas pu être vérifiées sur un vrai iPhone (en émulation,
elles sont respectées).

## Commandes lancées

- `npm ci` : réussi. `npm audit` : 6 vulnérabilités dans les outils de développement (5 modérées, 1 critique :
  `cross-spawn`) ; `npm audit --omit=dev` : 0 (M-11).
- `npx tsc -b` : 0 erreur.
- `npm run test` : 81 fichiers, **1 475 tests, tous passent**, à chacun des 30 lancers (détail en M-8).
- `npm run build` : réussi (PWA, 15 fichiers précachés ; l'avis de Vite sur le fichier de 1,1 Mo revient, sans effet
  hors ligne).
- `npm run lint` : 0 erreur, 1 avertissement connu (`src/chrono/useRepos.ts:19`).
- Serveurs de l'audit : `vite` sur 5420 (modules de l'app appelés depuis la page pour préparer les données),
  `vite preview` sur 5421 (version construite, service worker), `vite` sur 5422 avec une configuration Supabase fictive
  (pour voir l'invitation à créer un compte). Les trois ont été arrêtés à la fin.
- Navigateur : Chromium (Playwright 1.x, `/opt/npm-tools`), fuseau Europe/Paris, **horloge fixée** par `page.clock` :
  mardi 1er, mercredi 2 ou jeudi 3 décembre 2026 à 9 h selon le cas, mardi 8 et jeudi 10 décembre pour les parcours par
  l'interface. Chaque script dit son heure en tête. WebKit n'est pas installé : aucun moteur Safari n'a été essayé.
- Données : profil « Arthur » (bloc 7A, solo, prérequis remplis) et cycle « Hiver » généré par `genererCycle` (3 séances :
  mardi, jeudi, samedi ; niveau détaillé ou simple), validé ou brouillon ; douleur aux doigts déclarée le 13 ou le
  30 novembre pour les essais de sécurité. Le parcours `parcours-390.mjs` et `hors-ligne.mjs` passent **seulement par
  l'interface**.

---

## Constats importants

### I-1. Vue Cycle étroite : avec une douleur déclarée, 104 signaux d'arrêt en entier avant le reste de la vue

- **Écran et largeur** : Plan, vue Cycle (O-03), à 360, 390 et 768 px.
- **Reproduire** : déclarer une douleur aux doigts (sans signe d'alerte), ouvrir Plan → « Cycle ».
- **Attendu** : OU § 7.4 met le résumé des avertissements dans le premier écran, « une ligne chiffrée ; les arrêts en
  entier ». Mais RU-07 (« même app à toutes les largeurs ») et H2 (« moins d'informations à la fois sur téléphone »)
  demandent une vue lisible, et sur large la même vue montre une seule ligne.
- **Observé** : sous 1 024 px, la ligne « 104 signaux d'arrêt, 9 informations » est suivie des **104 signaux en entier**,
  chacun avec « Semaine n · Ouvrir la semaine n » (S-04 et S-06 sur toutes les séances de doigts et de bloc des 12
  semaines). La bande des 12 semaines, les réglages et les phases viennent après : de l'ordre de 15 000 à 20 000 px de
  rubalise (estimation : 104 signaux de 150 à 220 px). À 1024 et 1280 px, la même vue n'en montre aucun en entier :
  seulement la ligne chiffrée.
- **Preuve** : `securite.mjs` → `resultat-securite.txt` (« Plan · Cycle : arrêts visibles 104 » à 360, 390 et 768 ;
  « arrêts visibles 0 » à 1024 et 1280) ; captures `securite-390-Plan_Cycle.png` et `securite-1280-Plan_Cycle.png`.
- **Risque** : aucun pour la sécurité (on montre plus, pas moins), mais la vue Cycle devient inutilisable au téléphone
  tant qu'une douleur est ouverte, et la répétition use la confiance dans les signaux d'arrêt.
- **Correction proposée** : dans la vue d'ensemble (Cycle), un signal d'arrêt par sujet et par semaine, avec le nombre de
  séances touchées et « Ouvrir la semaine » ; les arrêts restent en entier dans la semaine et sur la page de séance
  (amender OU § 7.4 et RU-04 en ce sens, puis le code de `VueCycle.tsx`).

### I-2. « Ajouter une séance » pose la séance sur un jour déjà passé

- **Écran et largeur** : Plan, vue Semaine et vue Phase, toutes largeurs (action principale, en résine).
- **Reproduire** : un mardi, Plan → Semaine → « Ajouter une séance » (ou vue Phase → « Ajouter une séance »).
- **Attendu** : OU § 7.6 et § 7.5 disent « premier jour libre ». La règle « pas de rattrapage » (A3-6) et C-05 (« jours
  restants de la semaine à partir d'aujourd'hui ») montrent l'intention : on ne prévoit pas une séance dans le passé.
- **Observé** :
  - mardi 8 déc., vue Semaine à 390 : la séance vide est posée le **lundi 7** ; elle est aussitôt « Manquée » ;
    Aujourd'hui affiche ensuite « Séance de lundi pas faite. Elle n'est pas rattrapée : on continue le plan. » ;
  - jeudi 3 déc., vue Phase à 390 **et** à 1280 : la séance est posée le **lundi 30 novembre** ;
  - une séance manquée n'a plus « Déplacer » ni « Sauter » sur sa page ; il faut l'ouvrir, « Modifier la séance »,
    « Retirer la séance » ;
  - la vue Semaine large suit la même règle (`VueSemaine.tsx:193`, `premierLibre` sans comparaison à aujourd'hui).
- **Preuve** : `parcours-390.mjs` → `resultat-parcours-390.txt`, dernière étape (« nouvelle séance : 2026-12-07 » ;
  « carrefour ensuite : … Séance de lundi pas faite ») ; `constats-connus.mjs` → `resultat-constats-connus.txt`, cas 3.
  Code : `SemaineEtroite.tsx:84`, `VuePhase.outils.ts:29` (`premiereCaseLibre`).
- **Risque** : c'est le gros bouton de la vue Semaine qu'Arthur utilisera pour « Préparer au téléphone ». La séance
  ajoutée fausse « faites sur prévues » et le message du carrefour.
- **Correction proposée** : premier jour libre **à partir d'aujourd'hui** (dans la semaine affichée, ou la semaine
  suivante si tout est passé) ; bouton absent ou phrase d'explication si aucun jour ne reste (OU § 7.5 et § 7.6 à préciser).

### I-3. Lancer une séance depuis le Plan saute les contrôles du jour

- **Écran et largeur** : page de séance U-03 (390) et fiche de la vue Semaine (1280).
- **Reproduire** : douleur aux doigts déclarée il y a 20 jours ; Plan → séance du jour → « Faire cette séance
  maintenant ».
- **Attendu** : « Fin de phase 4 bis », point 3 : « une séance lancée depuis l'ordinateur passe par les mêmes contrôles
  du jour » ; `CLAUDE.md` : « afficher les signaux d'arrêt ». OU § 9 : la séance se lance aussi depuis le plan.
- **Observé** : Aujourd'hui montre J-05 « Ta douleur (doigts) dure depuis 20 jours. Consulte… » et « Douleur déclarée :
  doigts ». La page de séance (390) et la vue Semaine (1280) ne montrent **ni l'un ni l'autre** ; seuls S-04 et S-06 de la
  séance y sont. Rien d'autre ne s'affiche entre le toucher et la séance. Le chemin passant par Aujourd'hui est conforme
  aux cinq largeurs (la séance lancée depuis Aujourd'hui sur l'ordinateur voit la même pile qu'au téléphone).
- **Preuve** : `securite-j05.mjs` → `resultat-securite-j05.txt` ; `securite.mjs` → `resultat-securite.txt`, dernière
  ligne de chaque largeur.
- **Risque** : faible au quotidien (Aujourd'hui est le premier écran et montre l'arrêt), réel si Arthur prend l'habitude
  de lancer depuis le Plan. J-01 à J-04 (forme du jour, 48 h du jour) manquent de la même façon.
- **Correction proposée** : sur la page de séance et au pied de la fiche, quand la séance est celle d'aujourd'hui, la même
  pile que le carrefour (`controlesDuJour`), ou une fenêtre « Avant de commencer » avec les arrêts du jour.

### I-4. Retour du système : quatre écrans quittent l'app, un ferme une saisie sans confirmation

- **Écran et largeur** : 390 px au toucher (le comportement ne dépend pas de la largeur).
- **Reproduire** : ouvrir l'app « à froid » (l'historique commence par une autre page), ouvrir l'écran, puis
  « Précédent » (bouton Android, navigateur).
- **Attendu** : RU-09 : « Le retour du système … ferme la page, la feuille ou le panneau ouvert » ; RU-10 : une saisie non
  enregistrée demande confirmation.
- **Observé** (`retour-systeme.mjs`) :
  - **l'app est quittée** depuis la Forme du jour (avec une réponse cochée), « Préciser la douleur » (depuis Profil), la
    fenêtre des objectifs d'une phase (O-09) et la confirmation « Valider le cycle ? » ;
  - la fenêtre « Nouveau cycle » (O-13), avec un nom saisi : « Précédent » ferme la fenêtre **et** U-04, sans
    confirmation ; la saisie est perdue ;
  - bien pris : page de séance, feuille « Déplacer », éditeur, « Ajouter un exercice », Exercices, fiche d'exercice,
    exercice perso (« Quitter sans créer l'exercice ? »), U-04, U-02 (« Abandonner cette saisie ? »), mises en garde, et
    pendant une séance (« Quitter la séance ? », séance intacte, second « Précédent » = « Rester »).
- **Preuve** : `resultat-retour-systeme.txt`. Code : seuls `Feuille`, `EnTetePage`, `PanneauLateral`, `App`,
  `Progression` et `RenseignerSeance` appellent `useRetourSysteme` ; `FormeDuJour.tsx`, `DeclarerDouleur.tsx`,
  `Confirmation.tsx`, la fenêtre des objectifs de `VueCycle.tsx` et `NouveauCycle.tsx` ne le font pas.
- **Risque** : sur Android ou dans un navigateur, une forme du jour ou une déclaration de douleur en cours est perdue. Sur
  l'iPhone d'Arthur, app installée, il n'y a pas de bouton retour : risque faible pour la semaine.
- **Correction proposée** : `useRetourSysteme` dans `FormeDuJour`, `DeclarerDouleur`, `Confirmation` (retour = « Rester »)
  et les deux fenêtres de `VueCycle` ; dans `NouveauCycle`, retour = « Annuler » avec confirmation si un champ a changé.

---

## Constats mineurs

### M-1. RU-03 : plus de 5 blocs dans le premier écran (vue Cycle, U-02, Nouveau cycle) — noté par le gérant, confirmé

- **Où** : vue Cycle à 360, 390, 768 (6 blocs) ; U-02 temps 1 à 360 (6), 390 et 768 (7), « Continuer » sous le pli à 390 ;
  fenêtre Nouveau cycle à 360 et 390 (6), 768 (7).
- **Reproduire et preuve** : `releves.mjs` → `resultat-releves.txt` (blocs comptés comme enfants directs du contenu dans
  le premier écran, barre exclue, signaux d'arrêt exclus ; la liste des blocs à 390 est écrite sous chaque ligne). Vue
  Cycle à 390 : en-tête et « Ouvrir la semaine en cours » ‖ choix de vue et « Exercices » ‖ « 9 informations » ‖ bande des
  12 semaines ‖ « Réglages du cycle » ‖ « Phase 1 · doigts · 12 séances · en cours ».
- **Attendu** : RU-03, 5 blocs au plus. Mais OU § 7.4 (Cycle), § 8.2 (U-02, quatre champs « visibles d'emblée ») et le § 6
  (O-13 : « les champs dans l'ordre F6 ») demandent eux-mêmes plus de 5 éléments : la spécification se contredit.
- **Correction proposée** : Opus tranche (dans un formulaire, un groupe de champs = un bloc ; dans la vue Cycle, la ligne
  « autre cycle » et le choix de vue forment l'en-tête). Sinon, dans la vue Cycle, la bande des 12 semaines sous la phase.

### M-2. Vue Phase étroite : pas de « + » par jour — noté par le gérant, confirmé

- **Où** : vue Phase à 390 (0 bouton par case libre) contre 16 « Ajouter une séance, {jour} de la semaine n » à 1280.
- **Attendu** : RU-07, mêmes fonctions ; la liste fermée du § 11.5 ne prévoit pas cet écart. OU § 7.5 le dessine pourtant
  (« Ajouter une séance (premier jour libre) » seulement).
- **Observé** : en étroit, pour un jour précis, il faut « Ouvrir la semaine n » puis « Séance vide » ou « Ajouter une
  séance type » sur la ligne du jour, ou ajouter puis « Déplacer ». Aggravé par I-2.
- **Preuve** : `resultat-constats-connus.txt`, cas 3 ; `resultat-releves.txt`, partie RU-07 (« O-04 Plan · Phase »).
- **Correction proposée** : sur la ligne « Repos : mar, jeu, sam, dim » d'une semaine ouverte, un bouton par jour libre,
  ou « Ajouter une séance » qui ouvre une feuille « Quel jour ? » (jours libres à partir d'aujourd'hui).

### M-3. Deux brouillons : le plus ancien n'est plus atteignable — noté par le gérant, confirmé

- **Reproduire** : créer deux cycles brouillons (A puis B), avec ou sans cycle validé en cours.
- **Observé** : sans cycle en cours, le Plan montre B et aucune ligne « autre cycle » ; avec un cycle en cours, la ligne
  alterne entre le cycle en cours et B. **A n'est jamais atteint**, et aucun écran ne permet de supprimer ou d'abandonner un
  cycle.
- **Attendu** : OU § 7.3 ne prévoit qu'un « autre cycle utile » ; le cas de trois cycles n'est pas traité.
- **Preuve** : `resultat-constats-connus.txt`, cas 1, et sa note ; `Plan.outils.ts:190` (`cycleDuPlan`).
- **Correction proposée** : une liste « Mes cycles » (dans « Réglages du cycle ») avec « Ouvrir » et « Supprimer le
  brouillon » ; à décider par Opus.

### M-4. Cycle brouillon : la séance se lance, se saute et se déplace ; « BROUILLON » absent de sa page — noté par le gérant, confirmé

- **Reproduire** : cycle brouillon qui couvre aujourd'hui ; Plan → séance du jour → page de séance.
- **Observé** : « Faire cette séance maintenant », « Sauter cette séance » et « Déplacer » sont proposés. La séance se fait
  et s'enregistre liée au brouillon, avec ses marqueurs (`maximale`, `bloc_limite`). La page de la séance n'affiche pas
  « BROUILLON » (l'en-tête de la vue Semaine, si).
- **Attendu** : OU § 7.12 : un brouillon « n'apparaît jamais dans Aujourd'hui ni dans une séance » ; RU-04 : « BROUILLON »
  jamais caché.
- **Preuve** : `resultat-constats-connus.txt`, cas 2.
- **Risque** : faible (la séance compte dans les 48 h et les quotas, ce qui est prudent), mais le brouillon semble en vigueur.
- **Correction proposée** : `actionsDeSeance` reçoit l'état du cycle ; pour un brouillon, seulement « Modifier la
  séance », et la mention « Brouillon » sous le titre de la page.

### M-5. Carrefour : le bouton de la séance du jour frôle la ligne de flottaison — noté par le gérant, confirmé sous condition

- **Observé** :
  - sans l'invitation à créer un compte, à 1280 × 800 : bouton entre 554 et 630 px (mardi), 635 et 710 px (jeudi, avec
    « Séance de mardi pas faite ») : visible ;
  - avec l'invitation (version en ligne configurée avec Supabase, appareil sans compte) : jeudi à 1280 × 800, bouton de
    715 à 790 px, **10 px de marge** ; avec le bandeau « Nouvelle version disponible » (48 px), il passe sous la ligne ;
  - au téléphone, 390 × 844, jeudi avec l'invitation : bouton de 728 à 804 px, **sous la barre du bas** qui commence à
    778 px. OU § 5.1 demande qu'il soit visible sans défiler (cas sans signal) ;
  - avec des signaux d'arrêt, il descend beaucoup plus bas ; c'est voulu (OU § 5.1), voir M-7.
- **Preuve** : `resultat-constats-connus.txt`, cas 4 ; `carrefour-comptes.mjs` → `resultat-carrefour-comptes.txt`.
- **Correction proposée** : sous 1 024 px, l'information « Séance de … pas faite » sous les boutons de mode ; l'invitation
  à créer un compte en bas du carrefour plutôt qu'en tête.

### M-6. Rechargement avec une feuille ouverte : deux « Précédent » sans effet — noté par le gérant, confirmé

- **Reproduire** : 390 px, Plan → page de séance → « Déplacer » (feuille) → recharger la page → « Précédent ».
- **Observé** : après le rechargement, l'app revient sur la vue Semaine ; les deux premiers « Précédent » ne font rien
  (ils consomment les entrées d'historique de la page et de la feuille d'avant le rechargement), le troisième quitte
  l'espace. Sans rechargement, un « Précédent » ferme la feuille, le second la page (témoin).
- **Preuve** : `resultat-constats-connus.txt`, cas 5.
- **Correction proposée** : au démarrage, si `history.state` porte une marque `getMeTo9a`, `history.go(-n)` jusqu'à
  l'entrée de base, ou un `replaceState` qui efface la marque (`src/miseEnPage/retour.ts`).

### M-7. Carrefour : les arrêts de la semaine reprennent ceux d'une séance déjà passée

- **Reproduire** : jeudi 3 déc., douleur aux doigts déclarée lundi, séance du mardi manquée.
- **Observé** : 8 signaux d'arrêt en entier en tête du carrefour, dont **3 sur la séance du mardi**, qui ne peut plus se
  faire (« Échauffement des doigts », « Suspensions max lestées (López) » ×2, avec « Voir la séance »). À 390, le bouton de
  la séance du jour est à 2 372 px (près de trois écrans plus bas) ; à 1280, à 2 079 px.
- **Attendu** : OU § 5.1, point 2 : « les signaux d'arrêt de la semaine en cours qui n'y sont pas déjà ». Le texte ne
  précise pas « à venir » ; H2 demande moins à la fois.
- **Preuve** : `carrefour-signaux.mjs` → `resultat-carrefour-signaux.txt`.
- **Correction proposée** : ne garder que les séances d'aujourd'hui et à venir (statut `aujourdhui` ou `a_venir`) dans
  `arretsHorsPile` ; préciser OU § 5.1.

### M-8. Le test instable n'a pas été reproduit — noté par le gérant

- **Fait** : 30 lancers complets, tous à 1 475 tests réussis :
  - 9 lancers à la suite ;
  - 4 fuseaux (`TZ` : Kiritimati, Pago Pago, UTC, Los Angeles) ;
  - 9 lancers sous charge (3 suites en parallèle, 3 fois) ;
  - 8 heures de départ près des bascules (minuit, passage de dimanche à lundi, 31 décembre, heure d'été), par une
    configuration Vitest **hors du dépôt** qui fixe l'horloge au départ.
- **Piste** : en faisant avancer l'horloge par paliers de 20 ms, trois tests échouent à n'importe quelle heure :
  - `formes.test.ts` (« deux enregistrements le même jour… le second gagne ») ;
  - `plan.test.ts` (« deplacerSeance > change la date seulement… ») ;
  - `synchro.test.ts` (« laisse « à envoyer » un document modifié pendant l'envoi »).
  Ils supposent que `Date.now()` a avancé pendant un `setTimeout(5)` (`modifieLe` strictement plus grand). Ils ne
  dépendent pas de l'heure du jour mais de la finesse de l'horloge. C'est la cause la plus probable du lancer raté, sans
  preuve.
- **Preuve** : `resultat-tests-instables.txt`.
- **Correction proposée** : injecter l'horloge (`vi.setSystemTime` avant et après l'écriture) au lieu d'attendre 5 ms.

### M-9. Texte de la confirmation « Valider le cycle »

- **Observé** : « Tes séances apparaîtront chaque jour dans Aujourd'hui. Tu pourras encore **le modifier**. » ;
  OU § 7.12 : « … Tu pourras encore **modifier le cycle**. »
- **Preuve** : `resultat-parcours-390.txt`, étape « Valider le cycle ». **Correction** : reprendre le texte du § 7.12.

### M-10. « Stop, ça fait mal » fait 48 px de haut sur les écrans de séance

- **Observé** : 48 px sur la séance solo, en groupe et en bref, aux cinq largeurs ; 76 px dans le chrono. RU-02 demande
  64 px pour les actions de séance. C'était déjà le cas avant la phase 4 bis (`index.css:252`, `.stop-seance`) et OU § 14
  ne change pas la mise en page des séances.
- **Preuve** : `resultat-seance-largeurs.txt` (« stop » : « hauteur=48 ») ; `resultat-chrono-fond.txt` (76 px).
- **Correction proposée** : `min-height: 64px` sur `.stop-seance`, à confirmer par Opus.

### M-11. Vulnérabilités dans les outils de développement

- `npm audit` : 1 critique (`cross-spawn`, sous Windows seulement) et 5 modérées (`glob`, `minimatch`, `terser`,
  `workbox-build`, `vite-plugin-pwa`), toutes dans les outils. `npm audit --omit=dev` : 0. Rien n'arrive sur le téléphone.
- **Preuve** : `npm-audit.txt`. **Correction proposée** : `npm audit fix` (sans `--force`) dans une tâche à part.

### Hors périmètre (pas compté)

Une séance en cours est perdue si l'app est rechargée ou fermée par le système (aucun brouillon de séance n'est gardé) :
`recharge-seance.mjs` → `resultat-recharge-seance.txt`. C'était déjà le cas avant la phase 4 bis. « Renseigner une
séance » (U-02) sert désormais de rattrapage : voir les parades.

---

## Points 1 à 6 de « Fin de phase 4 bis »

### 1. Règles d'UX sur chaque écran du § 6, à 360, 390, 768, 1024 et 1280 — conforme avec des écarts (I-1, I-4, M-1, M-2, M-5, M-6, M-10)

Relevé du § 2.1 (script mot pour mot, `lib.mjs`, `RELEVE_2_1`) sur une trentaine d'écrans ou d'états, aux cinq
largeurs (les états « repos », « brouillon », « à venir » et « terminé » du carrefour à 390 et 1280 seulement) :
- T-01 et T-05 ; T-08, T-09, T-10, T-16 ; T-11, T-12, T-13, T-14, T-15 ;
- U-01 (séance à faire, faite, repos, brouillon, à venir, terminé, pas de cycle), U-02 (deux temps), U-03, U-04, U-05 ;
- O-03, O-04, O-05 et sa fiche, O-06 et sa feuille de filtres, O-07, O-08, O-09, O-13 ;
- la feuille « Déplacer ».

Preuves : `resultat-releves.txt`, `resultat-seance-largeurs.txt`, `resultat-ru-divers.txt`, `resultat-complements.txt`.

| Règle | Résultat |
|---|---|
| RU-01 | Une action principale au plus sur chaque écran. Les « 2 » relevés sur les filtres, les objectifs et Nouveau cycle viennent du protocole, qui compte aussi la page derrière la fenêtre ; dans la fenêtre, une seule. |
| RU-02 | `ciblesTropPetites` vide partout, aux cinq largeurs. Écart : « Stop, ça fait mal » (M-10). |
| RU-03 | Replis : 4 au plus (≤ 7). Blocs : M-1. Carrefour à 390, séance de 5 étapes : 4 lignes puis « Voir l'autre étape · 20 min ». |
| RU-04 | Aucun signal d'arrêt dans un repli fermé ni caché, sur aucun écran ni aucune largeur (`resultat-securite.txt`). « BROUILLON » : M-4. Vue Cycle : I-1. |
| RU-05 | Chaque repli fermé porte son résumé chiffré (« Réglages du cycle 3 séances par semaine · niveau détaillé », « Semaine 2 3 séances · 2 dures », « Mon profil 3 champs à compléter », « Version en groupe 1 objectif »…). |
| RU-06 | 0 élément glissable sous 1 024 px (Semaine, Phase) ; sur large, les étiquettes de la vue Phase gardent `touch-action: auto` au doigt (`plan-phase.css`, pointeur grossier). |
| RU-07 | Voir le point 2. |
| RU-08 | Mêmes 4 entrées, même ordre, `aria-current="page"` sur la bonne ; barre en bas à 360 et 390 (entrées de 64 px), en haut à 768, 1024 et 1280 (48 px) ; changer d'espace ne crée pas d'entrée d'historique ; barre absente pendant la séance aux cinq largeurs. |
| RU-09 | Page de séance, feuilles, panneau, séance : conformes. Écarts : I-4, M-6. |
| RU-10 | Feuille « Déplacer » : collée en bas à 390 (390 × 326), fenêtre centrée de 560 px à 768 et 1280 ; focus sur son titre ; Échap la ferme et rend le focus à « Déplacer » ; `overscroll-behavior: contain`. Nouveau cycle : plein écran à 390. |
| RU-11 | `champsSous16px` = 0 partout ; vue Cycle replis ouverts : 18 champs à 16 px. **Pas vérifié sur iPhone.** |
| RU-12 | `debordement` faux sur tous les relevés, aux cinq largeurs. |
| RU-13 | En émulation seulement (voir « Ce qui n'a pas pu être vérifié ») : conforme. |
| RU-14 | Au clavier à 1280 : contour de 3 px sur les 15 premiers arrêts d'Aujourd'hui ; focus au titre à l'ouverture d'une feuille, retour au déclencheur. VoiceOver non essayé. |
| RU-15 | Progression vide : même phrase et même action à 390 et 1280. |
| RU-16 | Voir le point 6. |
| RU-17 | Seules `transform`, `opacity` et `box-shadow` (appui des boutons) sont animées ; aucun `transition: all` ; `prefers-reduced-motion` coupe tout (`css-statique.txt`). |
| RU-18 | Revue des captures : arrêt en brique (rubalise, repère de la vue Phase), avertissement ambre, action résine. Revue visuelle partielle. |

### 2. Cohérence (RU-07, § 11) — conforme sauf I-1 et M-2

Listes d'actions relevées à 390 (replis ouverts) et à 1280, puis comparées (`resultat-releves.txt`, partie RU-07 ;
`resultat-diff-ru07.txt` sans le rail des exercices) :
- **Identiques** : carrefour dans les états séance, faite, repos, brouillon, à venir et terminé (sur large, en plus, les
  cases de la bande des 12 semaines : exception (b)), feuille
  « Déplacer », fiche d'exercice, objectifs, U-04, Nouveau cycle, Progression, U-02 (deux temps), mises en garde.
- **Écarts admis par le § 11.5** :
  - rail et glisser sur large ;
  - aperçu du plan dans le carrefour large (bande des 12 semaines, dernières séances) ;
  - pas de page U-03 sur large : ses actions sont au pied de chaque fiche (« Faire cette séance maintenant », « La faire
    en groupe », « Déplacer », « Sauter cette séance », « Je l'ai faite : la renseigner ») ;
  - sommaire du Profil.
- **Différences de forme seulement** : filtres des Exercices en feuille sous 1 024 px ; lignes de repli du Profil ;
  « Retour : … ».
- **Écarts non admis** : I-1 (arrêts de la vue Cycle) et M-2 (« + » par jour dans la vue Phase).
- **Remarque** : le menu d'une étape s'appelle « Actions pour « … » » en étroit et « Menu de l'étape, … » sur large (nom
  pour le lecteur d'écran seulement).
- **Mots du § 11.1** : aucun ancien mot affiché (« Vider », « 12 semaines », « Tableau de bord », « Bilans »,
  « Programme », « Assistant », « Crée ton premier cycle » : `lexique.txt`) ; les libellés relevés sont ceux du lexique
  aux deux largeurs. Seul écart de texte : M-9.

### 3. Sécurité — conforme sauf I-3

- **Aucun signal d'arrêt replié ni caché**, à aucune largeur (douleur aux doigts déclarée depuis 20 jours) :
  - carrefour : 6 arrêts visibles, dont J-05 et « Douleur déclarée » ;
  - Semaine : 8 en étroit, 6 sur large ;
  - page de séance et éditeur : 2 ;
  - « cachés » = 0 partout ;
  - vue Phase : un repère brique avec son nombre, et « 8 signaux d'arrêt » dans le résumé de chaque semaine.
  Preuve : `resultat-securite.txt`, captures `securite-*.png`.
- **« Stop, ça fait mal »** en haut des séances solo, en groupe (mini-bloc compris) et en bref, et dans le chrono, aux
  cinq largeurs ; **rappel du bloc** en tête des séances de bloc limite (détaillée, simple, en groupe) aux cinq largeurs ;
  **« À respecter »** dans la séance en bref aux cinq largeurs (`resultat-seance-largeurs.txt`). En émulation iPhone, le
  « Stop » collant ne passe jamais sous l'encoche quand la séance défile (`resultat-zones-stop-defile.txt`).
- **Séance lancée sur grand écran depuis Aujourd'hui** : mêmes contrôles du jour qu'au téléphone (même écran, même
  pile). **Depuis le Plan, à toutes les largeurs : non** (I-3).
- **Aucun bouton désactivé par un avertissement** : les seuls boutons désactivés relevés sont « Semaine précédente » en
  semaine 1 et « Ajouter une séance » quand la semaine est pleine (avec sa phrase).
- Le fond du chrono couvre toute la fenêtre à 768 et 1280, en préparation comme en effort (captures `chrono-*.png`),
  avec « Stop » de 76 px.

### 4. Données — conforme

- **Aucun champ nouveau** : depuis PIV-01, `modele.ts` ne change que deux commentaires ; `base.ts` ajoute un paramètre
  `date` facultatif à `enregistrerSeance` (U-02), sans champ stocké nouveau.
- **U-02** :
  - la séance manquée de mardi, renseignée hors ligne le jeudi, porte `date` 2026-12-08, `seancePlanifieeId`, les
    marqueurs de la version (`poutre`, `maximale`, `bloc_limite`), `durete: dure` et `creeLe` = l'heure de
    l'enregistrement (H5) ;
  - elle compte une fois (« 2 séances faites sur 4 prévues », une seule réalisée par séance prévue) ;
  - elle n'est plus proposée ensuite (seule reste « Une séance hors plan ») ;
  - la séance du jour faite dans l'app n'est pas proposée non plus ;
  - hors plan, effort 5 : `mode: libre`, `durete: legere`, sans marqueurs.
  Preuves : `resultat-hors-ligne.txt`, `resultat-parcours-390.txt`.
- **Une seule façon d'écrire le plan (§ 7.14)** : toutes les écritures passent par la file de `Plan.tsx` (`sauver`), sauf
  la création d'un cycle (écrite d'un bloc, retirée en entier en cas d'échec). `deplacerSeance`, `sauterSeance` et
  `annulerSaut` de `plan.ts` ne sont plus appelées que par les tests (`ecritures-plan.txt`).
- **« Dernière modification gagne », cas nouveau** : le téléphone ajoute une étape, l'iPad renomme la même séance et la
  passe en légère, tous deux hors ligne. Après synchronisation, la version la plus récente gagne **en entier**, identique
  sur les deux appareils et sur le serveur, dans les deux ordres ; aucun mélange (`deux-appareils-contenu.mjs` →
  `resultat-deux-appareils-contenu.txt`, vrai code `synchroniser` et `serveurMemoire`). L'autre changement est perdu,
  comme prévu (OU § 14).

### 5. Textes et noms — conforme

`grep -rniE "ordinateur|téléphone|telephone|bureau" src` ne trouve que des faits techniques (mise en veille, mémoire de
l'app installée, possibilités de l'appareil, couleur de la barre du système) et le texte de Bienvenue prévu par le § 6.
`grep -rn "R-6" src` ne trouve rien. Aucun fichier ni dossier « bureau » ou « telephone ». Dans le fichier construit, le
seul texte qui nomme un appareil est celui de Bienvenue (`grep-piv14.txt`). L'organisation du § 15 est en place
(`organisation-code.txt`) : seules PIV-01, PIV-04, PIV-14 et deux corrections du gérant ont touché `src/index.css`.

### 6. Hors ligne et retour du système — hors ligne conforme ; retour du système : aucune séance perdue, mais I-4 et M-6

- **Hors ligne** (version construite, service worker actif, réseau coupé puis page rechargée) : l'app s'ouvre ; une
  séance vide créée dans le plan (`aEnvoyer: 1`) ; la séance du jour faite, avec « Précédent » au milieu (« Quitter la
  séance ? » puis « Rester ») ; la séance manquée renseignée ; tout est là après un nouveau rechargement, avec « Faite »
  dans la semaine (`resultat-hors-ligne.txt`). Sans compte, l'envoi au retour du réseau n'est pas vérifiable (comme à la
  phase 4).
- **Retour du système pendant une séance** : « Quitter la séance ? », la séance reste intacte (même étape) ; un second
  « Précédent » vaut « Rester » ; les trois questions ne se quittent pas ; le débrief revient au carrefour (« Séance
  faite »). **Aucune séance perdue** par le retour (`resultat-parcours-390.txt`, `resultat-hors-ligne.txt`). Ailleurs :
  I-4 et M-6.

---

## Ce qui n'a pas pu être vérifié, et pourquoi

- **Un vrai iPhone** (ni l'auditeur ni le gérant n'en ont eu) :
  - zones sûres de l'app installée (RU-13) : vérifiées seulement en émulation Chromium
    (`Emulation.setSafeAreaInsetsOverride`, encoche 47 px, indicateur 34 px). Rien sous l'encoche ni sous l'indicateur à
    390 × 844, 844 × 390 et 768 × 1024, sur Aujourd'hui, une séance et une feuille (`resultat-zones-sures.txt`) ; « Stop »
    collant hors de l'encoche pendant le défilement. `viewport-fit=cover` est présent et les barres, feuilles, panneaux et
    écrans utilisent `env(safe-area-inset-*)` (`css-statique.txt`). Ce n'est pas Safari : le rendu réel de l'encoche, de
    la barre d'état et de l'indicateur reste à voir ;
  - agrandissement de Safari au toucher d'un champ (RU-11) : seule la taille calculée (16 px partout) est vérifiée ;
  - VoiceOver (RU-14), vibrations, écran allumé, mode avion réel.
- **Safari / WebKit** : non installé dans l'environnement ; tout a tourné dans Chromium.
- **Android réel** : le bouton retour est imité par `history.back()`.
- **Synchronisation réelle** : pas de compte ni de projet Supabase utilisable ; le cas nouveau de conflit est rejoué avec
  le vrai code et un serveur en mémoire.
- **Lenteur** des calculs d'avertissements sur le téléphone (OU § 14, « à surveiller ») : pas mesurable sans l'appareil.
- **La cause du test instable** : non reproduit en 30 lancers (M-8).
- **Le vrai cycle d'Arthur** : inconnu de l'auditeur ; tous les essais partent d'un cycle généré.
- **Clavier seul à 1280 sur tout le Plan** et **RU-18** : seulement en partie (15 arrêts du clavier sur Aujourd'hui,
  feuille « Déplacer » ; revue visuelle des captures).

Remarque sur la consigne : « ce qui ne change pas » est au § 14 de `organisation-par-usage.md`, pas au § 15 (qui porte sur
l'organisation du code) ; les deux ont été vérifiés.

## Parades pour la semaine d'Arthur

1. **Lancer chaque séance depuis Aujourd'hui** (le bouton « Je grimpe seul » ou « Je grimpe en groupe »), pas depuis le
   Plan : c'est là que s'affichent les contrôles du jour et les signaux d'arrêt (I-3).
2. **Pour ajouter une séance, utiliser « Séance vide » ou « Ajouter une séance type » sur la ligne du jour voulu** dans
   la vue Semaine, pas le gros bouton « Ajouter une séance » (I-2). Si c'est fait par erreur : ouvrir la séance →
   « Modifier la séance » → « Retirer la séance ».
3. **Douleur déclarée pour l'essai : la marquer résolue aussitôt**, et ne pas ouvrir la vue Cycle tant qu'une douleur est
   ouverte : passer par la vue Semaine (I-1).
4. Sur l'iPhone, l'app installée n'a pas de bouton retour. Dans un navigateur ou sur Android, **fermer la Forme du jour,
   « Préciser la douleur », les objectifs et les fenêtres par leurs boutons** (« ← », croix, « Rester »), pas par le
   retour du système (I-4).
5. **Ne pas créer de second cycle brouillon pendant la semaine**, et ne pas lancer une séance d'un brouillon (M-3, M-4).
6. **Pendant une séance, garder l'app au premier plan.** Si elle se ferme ou se recharge, la séance est perdue : la
   renseigner ensuite par Progression → « Renseigner une séance », elle comptera comme faite.
7. Avant de commencer, comme prévu : « Nouvelle version disponible · Mettre à jour », puis Profil → « Sauvegarder mes
   données ».
