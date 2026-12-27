# Parcours et écrans

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Ce document dit ce que chaque écran fait et montre : parcours, contenu, états, textes. Il ne décide ni de la navigation
ni de la mise en page : `docs/specs/design/organisation-par-usage.md` **fait foi** pour les quatre destinations, la
mise en page selon la largeur, la place de chaque écran (son tableau § 6), l’accueil carrefour (§ 5), le plan à toutes
les largeurs (§ 7), la Progression et « Renseigner une séance » (§ 8), la reprise d’une séance interrompue (§ 9.1), le
Profil (§ 10), le lexique (§ 11.1) et les règles d’UX RU-01 à RU-18. Là où il décrit un écran, ce document y renvoie et
ne garde que ce qui n’est écrit qu’ici. Le style vient de `DESIGN.md` (identité « Topo ») ; les règles de planification
et les textes des règles, de `docs/specs/entrainement/` ; le modèle de données, de `docs/architecture-v2.md` § 3.

**Conventions.** Les identifiants `T-xx` et `O-xx` viennent d’un premier découpage ; ce sont des références de contenu,
sans lien avec un appareil : chaque écran existe à toutes les largeurs. Les écrans propres à l’organisation par usage
portent un identifiant `U-xx` (`organisation-par-usage.md` § 6). Pour chaque écran : **But**, **Contenu**, **Action
principale** (une seule, en résine), **Autres actions**, **États**, **Accessibilité**. Tous les textes sont au
tutoiement, en phrases courtes, sans point d’exclamation ni emoji ; aucun texte affiché ne nomme un appareil pour dire
où faire quelque chose (`organisation-par-usage.md` § 11.1).

---

## 0. Principes

1. **Une seule app, toutes les largeurs.** Même adresse, mêmes données, mêmes fonctions : tout se fait à toutes les
   largeurs, et la largeur ne décide que de la disposition (structure étroite sous 1 024 px, large au-dessus ;
   `organisation-par-usage.md` § 1 et § 3).
2. **Un écran, une action principale.** Elle est en résine, dans le flux, juste après ce qu’elle concerne, à la même
   place relative à toutes les largeurs ; à la fin d’un écran de séance ou d’un formulaire (RU-01).
3. **Avertir sans bloquer.** Les avertissements de sécurité apparaissent en direct, avec leur raison et leur source,
   et proposent une correction en un clic quand elle existe. Aucun n’empêche d’enregistrer.
4. **L’assistant propose, l’utilisateur décide.** Rien de ce que propose l’assistant (le générateur aujourd’hui,
   l’entraîneur virtuel en phase 5) ne change le plan tant que l’utilisateur ne l’a pas gardé ; pour l’entraîneur,
   élément par élément.
5. **Hors ligne d’abord.** Faire, Suivre et Préparer marchent sans réseau ; l’envoi se fait au retour du réseau (RU-16).
6. **Gros doigts, magnésie.** Cibles de 48 px minimum, 64 px pour les actions de séance, rien d’important dans les coins.

### Navigation

Quatre destinations, les mêmes à toutes les largeurs : **Aujourd’hui** (accueil carrefour U-01), **Plan**,
**Progression**, **Profil** ; une séance prend tout l’écran, sans barre. Barre, pages, feuilles, panneaux, adresse et
retour du système : `organisation-par-usage.md` § 4.

### États communs à tous les écrans

| État | Comportement |
|---|---|
| **Chargement** | Rien pendant 400 ms, puis des silhouettes grises à la forme du contenu (fiches, lignes). Jamais de rond qui tourne. |
| **Hors ligne** | Bandeau encre : « Hors ligne. Tout est gardé sur cet appareil, l’envoi se fera au retour du réseau. » Les actions qui exigent le réseau (connexion ; l’entraîneur virtuel, phase 5) sont désactivées avec la raison écrite dessous. |
| **Synchronisation** | Mention en chasse fixe : « À JOUR », « ENVOI EN COURS… », « 1 CHANGEMENT EN ATTENTE », « 3 CHANGEMENTS EN ATTENTE » ; « PAS DE COMPTE » sans compte. Place : `organisation-par-usage.md` § 4.2. Un toucher ouvre le détail (dernière synchronisation, heure). |
| **Erreur de chargement** | Ce qui s’est passé, si des données sont perdues (« Tes séances ne sont pas effacées »), quoi faire, un bouton « Réessayer ». |
| **Mise à jour disponible** | Bandeau résine « Nouvelle version disponible » (place : `organisation-par-usage.md` § 4.2), jamais pendant une séance. |
| **Fenêtre de confirmation** | Remplace `window.confirm` et `window.alert` (voir `DESIGN.md`). |

---

## 1. Parcours clés

### P1. Premier lancement
1. **T-01 Bienvenue** : deux phrases, « Recevoir mon code de connexion » ou « Continuer sans compte ».
2. **T-02 E-mail** : champ e-mail, « Recevoir mon code de connexion ».
3. **T-03 Code envoyé** : l’utilisateur lit le code à 6 chiffres dans sa messagerie et le saisit dans l’app, qui se
   connecte.
4. Si le compte est vide : **T-05 Profil** en 3 pages, puis **T-15 Mises en garde**, une fois.
5. **Accueil carrefour U-01**, état « Pas de cycle » : « Préparer mon cycle » (principal) et « Faire une séance libre »
   (`organisation-par-usage.md` § 5.2 et § 5.3).

### P2. Reprise des données d’un appareil déjà utilisé
1. L’app fonctionne comme avant ; le carrefour invite : « Crée ton compte pour retrouver ton plan sur tous tes
   appareils » (`organisation-par-usage.md` § 5.1, bloc 5).
2. **T-02 → T-03** comme en P1.
3. Au retour connecté : **T-04 Reprise** affiche ce qui a été trouvé sur l’appareil (« 14 séances, ton profil »).
   Action principale : « Ajouter à mon compte ».
4. Confirmation : « 14 séances ajoutées. Elles restent aussi sur cet appareil. » → Aujourd’hui.

Rien n’est jamais effacé de l’appareil pendant la reprise.

### P3. Construire un cycle sur mesure
1. Plan sans cycle : **U-04** « Comment préparer ton cycle » (`organisation-par-usage.md` § 7.1), chemin « Sur mesure ».
2. **O-13 Nouveau cycle** : date, séances par semaine, accents proposés, puis **niveau de détail** proposé selon les
   accents ; « Commencer vide » (ou « Proposer un plan » : le générateur remplit les 12 semaines en brouillon, à
   retoucher ensuite).
3. **O-03 Vue Cycle** : séances par semaine (2 à 5), accent de chaque phase, jusqu’à 2 objectifs pour tout le cycle (H20), réglage de
   la semaine allégée.
4. **O-04 Vue Phase** : poser des séances sur les jours de la semaine 1 ; « Recopier la semaine 1 sur les semaines 2
   et 3 ».
5. **O-05 Vue Semaine** : ajouter des exercices de la banque dans chaque séance (« Ajouter un exercice », U-05 ; sur
   large, aussi en glissant depuis le rail), régler la version solo et la version groupe. Les avertissements
   apparaissent en direct.
6. « Valider le cycle » : les séances apparaissent chaque jour dans Aujourd’hui (`organisation-par-usage.md` § 7.12).

Le plan est enregistré au fil de l’eau ; il arrive sur les autres appareils du compte à la synchronisation suivante.

### P4. Construire ou ajuster avec l’entraîneur virtuel (fait, D-23)
« Avec l’entraîneur » de U-04 ouvre l’entraîneur virtuel ; le générateur (« Proposer un plan », sans clé et hors ligne)
reste dans « Sur mesure ». Le parcours :
1. « Avec l’entraîneur » (U-04) ou le bouton « Entraîneur » de l’en-tête du Plan ouvre **O-10** : panneau à droite sur
   large, le plan reste visible ; page plein écran sous 1 024 px (`organisation-par-usage.md` § 13).
2. L’utilisateur écrit sa demande ou choisit une demande toute faite (« Brouillon de cycle », « Brouillon de cette
   phase », « Ajuster cette semaine »).
3. L’assistant répond par un **brouillon** : une liste d’éléments (ajouter, retirer, déplacer, remplacer, régler),
   chacun avec sa raison et ses sources. Survoler un élément (ou « Voir dans le plan » sous 1 024 px) montre la case
   concernée du plan.
4. Pour chaque élément : **Garder** (appliqué tout de suite au plan, annulable), **Modifier** (l’élément s’ouvre dans
   le plan pour être changé à la main, puis il est gardé), **Rejeter** (barré, annulable).
5. Les règles de sécurité s’appliquent au résultat comme à une modification manuelle : un avertissement s’affiche
   dans l’élément concerné et dans le plan.

### P5. Une séance réelle à la salle (souvent hors ligne)
1. **U-01 Aujourd’hui** affiche la séance du jour, sa fiche et les deux boutons « Je grimpe seul » et « Je grimpe en
   groupe » (le mode habituel est l’action principale). Depuis le Plan, « Faire cette séance maintenant » passe par
   « Avant de commencer » quand un contrôle du jour est à lire (`organisation-par-usage.md` § 7.7).
2. **T-08 Séance solo**, **T-09 Séance en groupe** ou **T-16 Séance en bref** ; **T-10 Chrono** au besoin. Aucun bouton de
   douleur pendant la séance (H35).
3. **T-11 Trois questions** (la douleur se déclare ici ; « oui » ouvre les mises en garde, T-15) puis **T-12 Débrief**. La séance réalisée est rattachée à la séance prévue ; elle part au
   compte au retour du réseau.
4. Si l’app se ferme pendant la séance, elle se reprend (`organisation-par-usage.md` § 9.1).

### P6. Faire le point en fin de phase (prévu, phase 6)
Dans l’espace Progression, à toutes les largeurs (D-24, `organisation-par-usage.md` § 13).
1. Semaine 4 : le carrefour rappelle les tests repères de la phase.
2. **O-11 Bilans** : courbes par qualité, comparaison avec la phase précédente, séances faites et prévues.
3. Retour au plan pour ajuster la phase suivante, à la main ou avec l’entraîneur.

---

## 2. Écrans T-xx : compte, premier lancement, séance, suivi, profil

Place et forme de chaque écran selon la largeur : tableau du § 6 de `organisation-par-usage.md`.

### T-01 Bienvenue
- **But** : dire en deux phrases ce que fait l’app et lancer la connexion.
- **Contenu** : surtitre « Get me to 9a », titre `affiche` « Ton carnet d’entraînement », deux phrases (« Prépare ton
  plan, suis tes séances et ta progression, partout où tu ouvres l’app, même sans réseau. Tes séances
  restent à toi. »), une annotation au trait de topo.
- **Action principale** : « Recevoir mon code de connexion ».
- **Autres actions** : bouton discret « Continuer sans compte » (B3) ; l’app reste alors sur l’appareil, et Profil
  rappelle l’intérêt du compte.
- **États** : hors ligne → bouton principal désactivé, phrase « La connexion demande du réseau. Tu peux commencer sans
  compte et te connecter plus tard. » ; version sans comptes → l’app ouvre directement T-05.

### T-02 Saisie de l’e-mail
- **But** : obtenir l’adresse où envoyer le code (code, jamais lien : B1).
- **Contenu** : titre « Ton e-mail », champ `type="email"`, `autocomplete="email"`, `spellcheck=false`, aide « On t’envoie
  un code à 6 chiffres. Pas de mot de passe. »
- **Action principale** : « Recevoir mon code de connexion ». Reste active ; pendant l’envoi : « Envoi… ».
- **États** : e-mail mal écrit → message sous le champ « Vérifie l’adresse : il manque le @. » et focus sur le champ ;
  échec réseau → « Le code n’est pas parti. Vérifie le réseau, puis réessaie. » ; adresse absente de la liste d’invités
  (B2) → « Cette adresse n’est pas sur la liste d’invités. Demande à Arthur de l’ajouter. »

### T-03 Code envoyé
- **But** : faire saisir le code reçu.
- **Contenu** : titre « Regarde ta boîte mail », l’adresse en chasse fixe, champ code (`inputMode="numeric"`,
  `autocomplete="one-time-code"`), « Saisis le code reçu. Il est valable 1 h. », aide « Rien reçu ? Regarde dans les
  indésirables. »
- **Action principale** : « Me connecter » ; bouton second « Renvoyer le code » (actif après 60 s, avec le décompte
  affiché) ; discret « Changer d’adresse ».
- **États** : code faux ou expiré → message sous le champ (« Ce code est faux ou n’est plus valable. Vérifie-le, ou
  demande un nouveau code. ») et « Renvoyer le code ».

### T-04 Reprise des données
- **But** : rattacher au compte ce qui existe déjà sur l’appareil, sans rien perdre.
- **Contenu** : titre « On a trouvé tes séances » ; carte « Sur cet appareil » (nombre de séances, dates de la première
  et de la dernière, profil oui ou non) ; phrase « Ce que ton compte contient déjà arrivera aussi ici. Rien n’est effacé
  de cet appareil. » Si l’appareil et le compte ont chacun un profil : écran « Deux profils différents », choix « Garder
  celui de cet appareil » ou « Garder celui du compte » (choix encre, par défaut le plus récent, date affichée).
- **Action principale** : « Ajouter à mon compte ».
- **Autres actions** : discret « Plus tard » (les données restent sur l’appareil, la question revient dans Profil).
- **États** : envoi en cours → « Envoi en cours… » (pas de jauge « n sur N » : l’avancement n’est pas connu,
  `architecture-v2.md` § 3.7) ; erreur → « La reprise s’est arrêtée. Rien n’est perdu : réessaie quand le réseau
  revient. » ; hors ligne → bouton désactivé avec la raison (« Il faut du réseau pour envoyer tes données. »).
- **Accessibilité** : le message final est annoncé (`role="status"`).

### T-05 Profil au premier lancement
- **But** : remplir le profil qui sert aux prérequis et aux règles.
- **Contenu** : le formulaire découpé en **trois pages courtes** avec un repère « 1 sur 3 » : (1) toi : prénom,
  discipline, niveaux, années de pratique, salle ; (2) ton expérience : poutre, tractions strictes, test de 15 s sur
  25 mm (« Je ne sais pas » possible), majorité, grimpe en tête ; (3) ton état : « Une douleur en ce moment ? », séances
  par semaine, en groupe ou non, poids (facultatif). Les jours disponibles, les lieux, le repère de traction et la date
  des prérequis n’y sont pas (H2 ; ils sont dans Profil).
- **Action principale** : « Continuer », puis « Enregistrer mon profil » à la dernière page.
- **Règle prudente** : « Je ne sais pas » compte comme « non » pour les prérequis, et l’aide le dit.
- **Douleur** : « Une douleur en ce moment ? » (zones, plusieurs possibles, rien de coché par défaut) n’existe qu’ici.
  À « Continuer », chaque zone cochée devient une douleur déclarée, datée du jour, sans signe d’alerte (niveau
  réduction) ; elle apparaît ensuite dans Profil, d’où on la marque résolue. Aide sous la question : « Ne touche rien si
  tout va bien. Une zone cochée devient une douleur déclarée aujourd’hui : l’app te prévient quand un exercice la
  sollicite. Tu la marqueras comme résolue dans Profil. » Les mises en garde suivent (on y lit les signes d’alerte).
  Pourquoi ici : un nouveau venu qui a mal doit être protégé dès sa première séance.
- **États** : champ obligatoire vide → message sous le champ, focus dessus ; hors ligne → enregistrement sur
  l’appareil, envoi plus tard ; douleur non enregistrée → « Ta douleur n’a pas été enregistrée. Réessaie. », le
  formulaire reste rempli.

### T-06 Aujourd’hui
Remplacé, avec O-02, par l’**accueil carrefour U-01** : contenu et ordre, états, premier lancement, textes, premier écran
et disposition sont dans `organisation-par-usage.md` § 5. Ce qui n’est décrit qu’ici :
- **Fiche de la séance**, selon le niveau affiché : étapes numérotées avec leur durée (détaillé), parties avec leur
  durée (grandes lignes), recommandation en grand (simple) ; étiquette de dureté (facile, moyenne, dure), durée.
- **Boutons de mode** : « Je grimpe seul », sous-titre selon le niveau : « Séance guidée, chrono intégré » (détaillé),
  « Grandes lignes, chrono libre », « Recommandation, chrono libre » (simple) ; « Je grimpe en groupe », sous-titre
  « 2 objectifs, 1 h 30 ». Le **mode habituel** du profil est le bouton principal, l’autre est second.
- **Signal de douleur** (rubalise brique, en tête) : il lit les douleurs déclarées encore ouvertes, y compris une
  douleur reprise d’un ancien profil. Titre « Douleur déclarée : {zones}. », texte « Ménage cette zone et arrête-toi dès
  que ça fait mal. », et « Voir les mises en garde ». Un **signe d’alerte** ouvert donne à la place « Signe d’alerte
  déclaré : {zones}. » et « Pas de séance dure avant d’avoir consulté un médecin ou un kiné qui connaît l’escalade. »
  (phrase de S-05). Le signal ne dit jamais que des exercices sont retirés : le moteur avertit, il ne modifie pas le
  plan.
- **Contrôles du jour** (C-03) : une seule pile au-dessus de la fiche, sous le signal de douleur, avec les
  avertissements de la semaine qui concernent aujourd’hui : signaux d’arrêt, puis avertissements, puis informations ;
  jamais limitée, un arrêt jamais replié ; message du moteur tel quel (première phrase en gras). Les jours sans séance à
  faire (repos, séance faite, pas de plan), les signaux d’arrêt du jour restent affichés. Une douleur déclarée depuis
  14 jours ou plus déclenche J-05 (signal d’arrêt « Ta douleur ({zone}) dure depuis {n} jours. Consulte un médecin ou
  un kiné qui connaît l’escalade. »), y compris pour une douleur reprise d’un ancien profil : voulu, par prudence.
- **Forme du jour** (B10) : ligne présente dans tous les états, repos et pas de plan compris (le contrôle du sommeil
  demande trois matins de suite) : « À renseigner », ou le résumé « Aucun voyant au rouge », « 1 voyant au rouge »,
  « 2 voyants au rouge ». Elle ouvre l’écran de la forme du jour (5 questions de 1 à 5, heures de sommeil facultatives,
  « Enregistrer », « Plus tard »), à la place du contenu de l’espace. La ligne « Assiette du jour » est prévue en
  phase 7.

### T-07 Programme
Remplacé, avec O-05, par la **vue Semaine** en liste de jours et la **page de séance U-03** (`organisation-par-usage.md`
§ 7.6 et § 7.7 : contenu, actions selon le statut, « Déplacer », « Sauter cette séance », « Annuler le saut », textes
après une action). Ce qui n’est décrit qu’ici (C-05) :
- « Déplacer » propose les jours restants de la même semaine, à partir d’aujourd’hui ; un jour qui a déjà une séance
  reste possible (les avertissements le disent). Jamais pour une séance manquée (pas de rattrapage, A3-6), sautée ou
  passée.
- Les avertissements de la semaine qui concernent la séance, y compris le W-01 porté par sa voisine, s’affichent sur sa
  page, avant et après un déplacement.

### T-08 Séance solo
- **But** : dérouler les étapes, une à la fois.
- **Contenu** : séance prise dans le plan ; fiche ouverte pour l’étape en cours avec bord résine, repères carrés, jauge
  d’étapes encre, résine et hachures ; lien « Voir la fiche » sur chaque étape (ouvre la fiche de l’exercice en
  lecture) ; référence « livre, page » pour un exercice personnel ; avant
  une séance de bloc limite, le rappel de sécurité du bloc en tête (fiche `technique-rappel-securite-bloc`, décision F2,
  point 11).
- **Actions** : « Passer l’étape » et « Terminer la séance » en boutons seconds ; « Terminer la séance » devient
  principal quand tout est traité. « Quitter » ouvre la fenêtre de confirmation (« Quitter la séance ? Elle ne sera pas
  enregistrée. » / « Quitter » / « Rester ») ; confirmé, la séance gardée pour la reprise est effacée.
- **Durée enregistrée** : le temps depuis l’ouverture de l’écran (après une fermeture de l’app : `organisation-par-usage.md`
  § 9.1).
- **États** : étape d’une fiche « à vérifier » (fiche écartée de la génération, `exclureDeLaGeneration`, S-02) →
  avertissement ambre dans l’étape ; un réglage estimé (`aVerifier`, voir O-07) n’affiche rien pendant la séance ; une
  séance vide n’est jamais proposée.

### T-09 Séance en groupe
- **But** : noter les blocs et suivre les objectifs du jour.
- **Contenu** : objectifs pris dans la version groupe de la séance prévue ; « Tes blocs » : la carte des blocs et sa
  fenêtre, comme en séance libre (`refonte-frise.md` § 3, « L’écran d’une séance libre ») ; « Terminer la séance », puis
  confirmation si aucun bloc n’est noté. Avant une séance de bloc limite, le
  rappel de sécurité du bloc en tête, comme en solo.
- **Mini-bloc** : quand la version groupe en a un, il se joue comme une séance guidée (T-08) avant le groupe (« Passer
  au groupe ») ou après ; on peut le passer ; ses étapes apparaissent dans le débrief.
- **États** : salle sans couleurs définies → choix de couleurs générique (les 6 habituelles) et lien vers Profil.

### T-10 Chrono
- **But** : suivre l’effort sans lire, à deux mètres.
- **Contenu** : trois fonds (préparation encre, effort craie, repos résine) ; `theme-color` de la barre du navigateur à
  la couleur du moment (préparation, effort, repos) ; chiffres posés dans des cases de largeur fixe ; jauge des séries
  en haut ; pause : rubalise ambre en
  haut, mot « En pause », « Reprendre » principal, « Quitter l’exercice » discret.
- **Écran « prêt »** (avant démarrage) : fond magnésie, titre de l’exercice, détail, réglages en chasse fixe
  (« 9 échelles · 3-6-9 s · créneau 45 s »), action principale « Démarrer » (72 px).
- **Écran « terminé »** : fond magnésie, « Terminé », « Toutes les séries sont faites. », « Continuer ».
- **Accessibilité** : le compte à rebours n’est pas annoncé chaque seconde (`aria-live="off"`) ; les changements de
  temps (préparation, effort, repos) sont annoncés une fois (« Effort, 7 secondes ») dans une zone
  `aria-live="assertive"` invisible.

### T-11 Trois questions
- **Contenu** : effort de 1 à 10, état de la peau, douleur ; sélection en encre pleine ; « Enregistrer et voir le
  débrief » désactivé tant que les trois réponses manquent, avec la phrase dessous « Réponds aux trois questions pour
  continuer. » Pas de champ de durée (elle vient de l’écran de séance).
- **Préciser la douleur** : après « Oui » à la douleur, bouton second « Préciser la douleur (facultatif) », qui ouvre en
  place l’écran « Préciser la douleur » : zone (une, obligatoire), puis « As-tu un de ces signes ? » avec les 8 signaux
  d’arrêt des mises en garde en cases à cocher, mot pour mot ; aucun champ de texte. Au moins un signe → signal d’arrêt
  « Arrête la séance et consulte un médecin ou un kiné qui connaît l’escalade. » ; aucun → avertissement « Allège
  pendant 1 à 2 semaines » avec la conduite des mises en garde. « Continuer » revient aux trois questions, réponses
  gardées. La douleur est datée du jour de la séance (U-02 compris). Le même écran sert à « Déclarer une douleur »
  depuis Profil (T-14).
- **États** : échec d’enregistrement → message dans l’écran : « La séance n’a pas pu être enregistrée. Tes réponses
  sont gardées : réessaie. » avec « Réessayer ».
- Réutilisé par U-02, temps 2 (`organisation-par-usage.md` § 8.2).

### T-12 Débrief (H49)
Règle : ne dire que ce qui sert, et rien quand il n’y a rien à dire. Dans l’ordre :
- **En tête** : jour, seul ou en groupe, durée ; le **nom de la séance** en titre ; « Enregistrée · envoi au retour du
  réseau » seulement tant qu’elle n’est pas partie. Si une douleur est signalée, « Mises en garde » passe juste après.
- **Ce qui ressort** (`faitsMarquants`) : deux phrases au plus, sur les blocs de la même salle. Une première couleur
  enchaînée ou flashée, un record en une séance, plus que d’habitude (six dernières séances, à partir de trois). Jamais
  « moins que d’habitude ». Les exercices tiennent en une phrase : seuls ceux qui n’ont pas été faits sont nommés.
- **Objectifs** (en groupe), puis **Tes blocs** : la carte en lecture (H32), aux couleurs de la salle de la séance.
- **Effort** : dix cases, un repère « prévu » pour une séance du plan ; un écart de deux points se dit en mots.
- **Pour la prochaine fois** : un seul conseil (`conseilPourLaSuite`), le premier qui s’applique : peau abîmée, séance bien
  plus dure que prévu, bloc qui résiste à cinq essais, bloc le plus dur à retenter, tout enchaîné. Aucun après une douleur.
  Dessous, « À retenir » : un mot facultatif, gardé tout seul, relu sur la fiche de la séance du jour.
- **La suite** : la prochaine séance ; le repos s’il change quelque chose ; le repas, le jour même d’une séance dure.
  Seulement pour la dernière séance faite, pendant deux jours.
- **Action principale** : « Terminer », ou « Fermer » pour un débrief rouvert.

### T-13 Bilans
Remplacé, avec O-11, par l’espace **Progression** (`organisation-par-usage.md` § 8.1 : séances rangées par
date de séance, sans filtre). Ce qui n’est décrit qu’ici :
- **États** : vide → « Aucune séance enregistrée pour l’instant. Tes séances et tes progrès
  s’afficheront ici. » ; erreur de lecture → message, avec « Réessayer ».

### T-14 Profil
Remplacé, avec O-12, par un seul **Profil** à toutes les largeurs (`organisation-par-usage.md` § 10 : sections, ordre,
replis, textes de l’entraîneur virtuel et du compte). Contenu des sections : O-12. Ce qui n’est décrit qu’ici :
- **Douleurs déclarées** (`id="section-douleurs"`), juste après « Mon profil », jamais repliée : c’est la seule façon de
  dire « j’ai mal » en dehors du premier lancement et des trois questions. Sous le titre : « Tant qu’elle n’est pas
  marquée comme résolue, une douleur déclarée compte dans les avertissements de ton plan et du jour. » Une ligne par
  douleur ouverte, « Coude · depuis le 12 novembre », avec « Marquer comme résolue » (fenêtre de confirmation « Douleur
  résolue ? » / « Les règles n’en tiendront plus compte à partir d’aujourd’hui. ») ; sous une douleur reprise d’un
  ancien profil : « Reprise de ton ancien profil, sans date : datée du jour où tu as créé ton profil, par prudence. » ;
  « Aucune douleur déclarée. » s’il n’y en a pas ; « Déclarer une douleur » ouvre l’écran « Préciser la douleur »
  (T-11). Ni gravité, ni nom de lésion, ni niveau affichés.
- **États** : sans compte, section Compte : « Tu n’as pas de compte. Ton plan et tes séances restent sur cet
  appareil. » avec « Recevoir mon code de connexion » ; modification non enregistrée en quittant l’espace → fenêtre de
  confirmation.

### T-15 Mises en garde
- Deux listes : signaux d’arrêt (rubalise brique, « Arrête la séance et consulte ») et avertissements (rubalise ambre,
  « Allège pendant 1 à 2 semaines »). Ouvertes après un « oui » à la question de la douleur (T-11), par « Voir les mises en garde » et depuis
  Profil.

### T-16 Séance en bref (niveaux simple et grandes lignes)
- **But** : faire une séance décrite en une ligne ou en quelques parties, avec un chrono libre, sans perdre le suivi.
- **Contenu** : nom ; mention « Doigts · dure · 1 h 30 » ; **chrono libre** (temps écoulé en chiffres de 72 px,
  « Démarrer » / « Pause » / « Reprendre » en boutons seconds) ; *simple* : la recommandation en `affiche` ; *grandes
  lignes* : les parties en lignes (titre, durée, exercice principal, consigne), chacune avec « Fait » et « Passé »
  (64 px), et « Voir la fiche » pour l’exercice principal, qui déplie sous la partie sa consigne (et ses éléments pour
  une liste), sans écran nouveau ; « Lancer un repos » (minuteur, 3 min par défaut, choix de 1 à 5 min).
- **Rappels de sécurité** (séance dure), jamais repliés : fiche en encre « À respecter » : « Échauffe-toi 20 à 30 min,
  de plus en plus dur, avant tout effort maximal. » ; « Entre deux efforts maximaux : 3 à 5 min de repos. » ; « Arrête
  l’effort maximal quand deux essais de suite sont nettement moins bons que le meilleur. » ; avant une séance de bloc
  limite, le rappel de sécurité du bloc, comme en T-08 et T-09.
- **Douleur** : elle se déclare aux trois questions de fin (H35). Le signal d’arrêt d’une douleur déclarée se lit en haut d’Aujourd’hui, avant de lancer.
- **Action principale** : « Terminer la séance » (la seule en résine) → T-11 Trois questions → T-12 Débrief.
- **Autres actions** : « Quitter » (fenêtre de confirmation, comme T-08).
- **Durée enregistrée** : le temps du chrono libre ; s’il n’a jamais été démarré, le temps depuis l’ouverture de
  l’écran, comme en T-08.
- **États** : rien à résumer → « Séance {qualité}, {dureté} : grimpe à ton idée. » ; hors ligne → tout marche.
- **Accessibilité** : le temps écoulé n’est pas annoncé chaque seconde ; chaque partie est une ligne avec deux boutons
  libellés (« Échauffement fait »).

---

## 3. Écrans O-xx : préparer, exercices, entraîneur, bilans

Ce paragraphe et les écrans qui suivent décrivent la structure large (1 024 px et plus) ; la structure étroite de
chaque écran est au § 7 de `organisation-par-usage.md`. Mise en page commune sur large : barre du haut
(`organisation-par-usage.md` § 4.2), contenu dans un conteneur de 1 280 px au plus, marges de 32 px. Prévu, phase 5 :
quand le panneau de l’entraîneur est ouvert, il occupe 404 px à droite et le contenu se resserre ; en dessous de
1 280 px, il passe **par-dessus** le contenu (avec un voile) au lieu de le pousser.

### O-01 Connexion
- Même parcours que T-01 à T-03, dans une fiche centrée de 480 px. Après connexion : T-04 s’il y a des données sur
  l’appareil, sinon Aujourd’hui.

### O-02 Tableau de bord
N’existe plus : fusionné, avec T-06, dans l’accueil carrefour U-01. Son contenu est le bloc « Mon plan » sur large
(`organisation-par-usage.md` § 5.1, bloc 6 : liste « Cette semaine », frise du cycle, « Avertissements
ouverts », « Objectifs de la phase ») ; ses états « aucun cycle » et « cycle terminé » sont ceux du carrefour (§ 5.2).

### O-03 Vue Cycle
Libellé à l’écran : « Cycle ». En-tête commun, cycle montré, étroit, résumé des avertissements et premier écran :
`organisation-par-usage.md` § 7.3 et § 7.4.
- **But** : poser la structure du cycle.
- **Contenu (large)** :
  - réglages du cycle : nom (modifiable en place), dates (date de début, un lundi ; fin calculée), séances par semaine
    (2 à 5), niveau, objectif du cycle, « Nouveau cycle » ;
  - trois **colonnes de phases** à partir de 1 200 px. Chaque phase : titre « Phase 1 », **accent** (les cinq
    qualités ou la technique, B13), **objectifs** (deux au plus, voir ci-dessous), 4 lignes de semaines avec le nombre
    de séances, la dureté (petites étiquettes) et une barre de charge ; la 4e semaine porte « ALLÉGÉE » et un réglage
    d’allègement (« Réduction de la charge », choix encre parmi les valeurs des règles, par défaut la plus prudente) ;
  - chaque semaine est cliquable (ouvre O-05) ;
  - étiquette « BROUILLON » tant que le cycle n’est pas validé, et bouton second « Valider le cycle » (confirmation :
    « Valider le cycle ? » · « Tes séances apparaîtront chaque jour dans Aujourd’hui. Tu pourras encore modifier le
    cycle. ») ;
  - « Niveau : Grandes lignes » (choix encre Simple / Grandes lignes / Détaillé) ; changer ouvre la fenêtre « Passer le
    cycle en {niveau} ? » : « Les séances suivront ce niveau. Rien n’est effacé. {n} séances gardent leur propre
    niveau. », action « Changer le niveau », « Rester », lien « Les passer aussi en {niveau} ».
- **À travailler pendant le cycle** (H20, 13/12) : dans l’en-tête du cycle, « Ajouter un point à travailler » ouvre O-09 ;
  une fois choisis, ils se lisent en une ligne avec « Changer » ; au plus 2 pour tout le cycle, enregistrés sur chaque
  phase pour le moteur de vérification. Plus de liste par phase.
- **Action principale** : « Ouvrir la semaine en cours » (ou « Ouvrir la semaine 1 » avant le début).
- **Avertissements** : le résumé en tête (`organisation-par-usage.md` § 7.4 : ligne chiffrée, signaux d’arrêt regroupés
  avec « Ouvrir la semaine {n} », H8) ; sous lui, la ligne « Ton profil ne dit pas encore : … » si un S-03 du plan vient
  d’un profil non rempli (§ 4) ; un repère ambre sur la case d’une semaine qui a des avertissements, un repère brique
  avec son nombre sur chaque semaine qui a des signaux d’arrêt. Chaque arrêt reste en entier dans sa semaine (O-05), sur
  sa séance et au carrefour.
- **États** : création → les phases sont vides avec, dans chacune, « Choisis l’accent de la phase » en annotation au
  trait de topo ; erreur d’enregistrement → « Changement pas encore enregistré » · « Nouvel essai dans quelques
  secondes. Tes changements restent à l’écran. »

### O-04 Vue Phase
Libellé à l’écran : « Phase ». Structure étroite, « Ajouter une séance » et jours passés : `organisation-par-usage.md`
§ 7.5.
- **But** : répartir les séances sur les 4 semaines d’une phase.
- **Contenu (large)** : tableau 4 lignes (semaines) × 7 colonnes (jours) ; chaque case contient 0 ou 1 séance sous forme
  d’étiquette compacte (dureté, nom court, durée, icône solo ou groupe) ; ligne de charge à droite de chaque semaine ;
  avertissements en rubalise au-dessus du tableau.
- **Actions** : glisser une séance d’une case à l’autre (même semaine ou autre semaine) ; menu de case « Ajouter une
  séance », « Copier », « Coller », « Retirer » ; le nom d’une séance ouvre la séance (vue Semaine, fiche focalisée) ;
  bouton second « Recopier la semaine 1 sur les semaines 2 et 3 » (la progression des protocoles est appliquée par les
  règles, et le dit).
- **Action principale** : « Ajouter une séance » (première case libre d’aujourd’hui ou après ; ou cliquer sur une case
  vide).
- **Alternative clavier** : chaque étiquette a un bouton « Déplacer » qui ouvre un choix de semaine et de jour.
- **États** : phase vide → chaque case libre d’aujourd’hui ou après affiche « + » au survol, annotation « Commence par
  la semaine 1 ».

### O-05 Vue Semaine (le constructeur)
Structure étroite (liste de jours), page de séance U-03, actions de séance au pied de chaque fiche, éditeur en page et
« Ajouter une séance » : `organisation-par-usage.md` § 7.6 à § 7.9.
- **But** : composer les séances de la semaine, en solo et en groupe.
- **Disposition (large)** : rail « Bibliothèque » à gauche (312 px), colonne « Semaine » au centre ; prévu, phase 5 : le
  panneau de l’entraîneur à droite s’il est ouvert.
- **Rail Bibliothèque** : recherche, filtres rapides (qualité, matériel, durée), interrupteur « Seulement ceux qui me
  conviennent » (prérequis remplis), compteur « 12 protocoles · 9 me conviennent », fiches glissables. Une fiche dont
  les prérequis ne sont pas remplis est en pointillé avec l’étiquette « PRÉREQUIS » ; elle reste glissable (avertir sans
  bloquer).
- **Colonne Semaine** :
  - en-tête commun du Plan (choix de vue « Cycle · Phase · Semaine », « Exercices »), titre de la phase, bande des 12
    semaines ;
  - ligne « Semaine 2 · 10 au 16 nov. », résumé « 3 séances · 2 dures », **action principale « Ajouter une séance »** ;
  - avertissements de la semaine (rubalise ambre) avec « Pourquoi ? » et une correction en un clic quand elle existe ;
    en tête de cette liste, la ligne « Ton profil ne dit pas encore : … » si un S-03 de la semaine vient d’un profil non
    rempli, et les S-03 identiques regroupés en une ligne (§ 4) ;
  - 7 lignes de jours. Jour de repos : bande creuse « Repos », avec « Ajouter une séance type » et « Séance vide »
    (aujourd’hui ou à venir seulement). Jour avec séance : **fiche de séance**.
- **Fiche de séance** :
  - en première ligne, si la séance est **faite**, **sautée**, **pas faite** (statut `manquee`) ou **remplacée** : une
    `mention` avec le mot de `ETIQUETTES_STATUT` (une seule source) : « Faite », « Sautée », « Pas faite » ou « Remplacée » (H13) ; dessous, une phrase en `texte-3` :
    faite : « La modifier ne change pas la séance enregistrée. » ; sautée : « Elle ne compte plus dans les
    avertissements de la semaine. » (c’est pourquoi W-13 peut dire « Cette semaine ne contient rien pour : endurance »
    quand la séance d’endurance est sautée) ; pas faite : « Rien à rattraper : la suite du plan t’attend. » (A3-6) ; remplacée : « Remplacée par ta séance libre de
    {jour}. » (`organisation-par-usage.md` § 8.1).
    Aujourd’hui et à venir : aucune marque (la ligne du jour porte déjà `aujourdhui`). Le statut se calcule
    (`statutSeance`) avec les séances réalisées déjà lues ; tant qu’elles ne sont pas lues, aucune marque (sinon
    « Pas faite » s’afficherait un instant sur une séance faite). Lecteur d’écran : le nom accessible de la fiche devient
    « Séance : {nom}, faite » (« , sautée », « , pas faite », « , remplacée »), et la mention se lit en premier. **Tout reste
    modifiable** (avertir sans bloquer), y compris « Retirer la séance » (sa confirmation dit « Les séances déjà faites
    ne bougent pas. ») ;
  - en-tête : étiquette de dureté, nom (modifiable en place), durée (calculée), **bascule « SOLO | GROUPE »** qui
    choisit la version affichée et éditée ;
  - **niveau** : « Comme le cycle (grandes lignes) / Simple / Grandes lignes / Détaillé ». La version solo s’édite au
    niveau choisi : *simple* = recommandation d’une ligne (120 caractères, compteur), durée, exercice principal
    facultatif (« Choisir dans la bibliothèque ») ; *grandes lignes* = 1 à 5 parties (titre, durée, exercice principal
    facultatif, consigne courte ; « Ajouter une partie », « Monter », « Descendre », « Retirer ») ; *détaillé* = les
    étapes ci-dessous. Une séance qui a des étapes, affichée en simple ou en grandes lignes, montre le résumé calculé
    avec « Modifier le texte » et « Voir les étapes ». Une séance sans étapes passée en détaillé : « Cette séance n’a
    pas encore d’étapes. » avec « Remplir depuis la séance type » ou « Ajouter une étape ». Un avertissement qui vise
    une étape cachée s’affiche en tête de la fiche avec le nom de l’étape (« Étape « … » ») ; pour une séance sans
    étapes (étapes résumées, une par partie qui a un exercice principal), « Partie « {titre de la partie} » » ;
  - **version solo** : étapes numérotées, chacune avec poignée, nom, étiquettes (PRÉREQUIS, RÉGLAGE ESTIMÉ, PERSO),
    durée, menu (« Voir la fiche », « Remplacer », « Monter », « Descendre », « Retirer ») ; zone de dépôt en bas
    « Dépose un protocole ici ». « RÉGLAGE ESTIMÉ » lit le champ `aVerifier` de la fiche (un réglage que la source ne
    confirme pas), en étiquette contour, avec le texte de la fiche en infobulle ; elle ne dit pas que la fiche est
    écartée (vocabulaire : O-07) ;
  - **version groupe** : mini-bloc solo (étapes, joué avant ou après le groupe, T-09), puis objectifs de groupe
    (libellé, cible, ce qu’on compte, essais max par bloc, couleur conseillée facultative en pastille de prise),
    « Ajouter un objectif » ; un objectif peut être « Tiré d’un protocole » pour reprendre ses consignes, ou choisi parmi
    les objectifs types ;
  - pied : « La version groupe n’est pas encore remplie » si c’est le cas (information, pas un blocage), « Copier depuis
    la version solo », puis les actions de séance selon le statut (`organisation-par-usage.md` § 7.7).
- **« Ajouter une séance type »** : chaque ligne d’une variante montre sa recommandation (`recommandationSeanceType`) et
  son nom « {nom de la séance} · {nom lisible de la variante} » (`libelleSeanceType`, par exemple « Suspensions max +
  bloc limite · lestée »), jamais l’identifiant brut (`lestee`, `poutre_entretien`). Même nom dans le message « Séance
  type ajoutée : … ».
- **Glisser-déposer** (large seulement, en plus des boutons) : la fiche saisie monte (ombre flottante, contour résine) ;
  les zones de dépôt valables prennent un fond résine doux et un bord pointillé ; le texte de la zone dit ce qui va se
  passer (« Dépose ici pour ajouter Échelles 3-6-9 à samedi »). Déposer sur un jour vide crée une séance. Échap annule.
- **Alternative clavier et tactile** : sur chaque fiche du rail, bouton « Ajouter à… » (menu : jour, puis séance
  existante ou nouvelle) ; dans une séance, « Monter » et « Descendre ».
- **Avertissements en direct** : recalculés à chaque changement ; affichés à trois endroits : en tête de semaine
  (liste), sur la fiche de séance concernée (icône triangle ambre et nombre dans l’en-tête, la ligne fautive
  surlignée), sur l’étape (étiquette « PRÉREQUIS » ou contre-indication). Chaque avertissement : titre en gras, une
  phrase, « Pourquoi ? » (règle et source), une correction proposée si elle existe, et « Je garde ce choix » qui le
  replie en une ligne (il reste dans la liste et se rouvre). Jamais de blocage d’enregistrement.
- **États** : semaine vide → « Semaine vide. Ajoute une séance type ou une séance vide, puis pose-y des protocoles de la
  bibliothèque. » ; rail sans résultat → « Aucun protocole ne correspond. » avec les filtres actifs à retirer d’un
  clic ; hors ligne → tout reste modifiable, synchronisation plus tard ; plan modifié sur un autre appareil pendant
  l’édition → « Ce plan a changé sur un autre appareil. » avec « Voir la nouvelle version » (règle : la dernière
  modification gagne).

### O-06 Exercices
Page « Exercices » de l’espace Plan, ouverte par le bouton second « Exercices » de l’en-tête du Plan ; ce n’est pas une
destination. Structure étroite : `organisation-par-usage.md` § 7.10.
- **But** : parcourir et filtrer les protocoles de la banque et ses exercices personnels.
- **Contenu (large)** : « ← Plan », titre « Les exercices » ; colonne de filtres à gauche (280 px), grille de fiches
  (3 colonnes à 1 280 px, 2 à 1 024 px).
- **Filtres** (tous combinables, nombre de résultats affiché en direct, état gardé dans l’adresse de la page) :
  - recherche (nom, consigne, auteur) ;
  - **qualité** : doigts, traction et gainage, puissance, résistance, endurance, technique, mental, antagonistes,
    mobilité, échauffement (choix multiple) ;
  - **matériel ou terrain** : poutre, pan, bloc, voie, barre, sol ;
  - **durée** : 10 min max, 20 min max, 40 min max, plus ;
  - **prérequis** : « Tous » / « Seulement ceux qui me conviennent » / « Ceux qui ne me conviennent pas encore » ;
  - **preuve** : étude, avis de coach, synthèse, perso ;
  - **avec d’autres** : « Se prête au groupe » ; « Partenaire nécessaire » ;
  - **origine** : bibliothèque, mes exercices.
- **Fiche de la grille** : étiquette « QUALITÉ · DURÉE », nom, résumé (1 ligne), preuve (étiquette contour), terrain,
  état des prérequis (rien si remplis ; sinon étiquette pointillée « PRÉREQUIS » et le manque en clair, par exemple
  « 10 tractions strictes demandées ») ; si une douleur déclarée est une contre-indication : mini signal d’arrêt
  « Déconseillé : douleur au coude déclarée ».
- **Action principale** : « Créer un exercice » (vers O-08).
- **Autres actions** : une fiche ouvre O-07 (panneau latéral) ; tri (qualité, durée, nom).
- **États** : chargement → 6 silhouettes de fiches ; aucun résultat → « Aucun protocole ne correspond. Retire un
  filtre. » et les filtres actifs à retirer ; « mes exercices » vide → « Tu n’as pas encore d’exercice personnel.
  Ajoute ceux de tes livres avec leur page. » et une annotation.

### O-07 Fiche d’exercice (panneau latéral de 560 px, depuis la page Exercices ou le plan)
- **But** : tout savoir d’un protocole avant de le poser dans le plan.
- **Contenu**, dans cet ordre : étiquettes (qualité, durée, preuve, PERSO si personnel) ; nom (`titre-1`) ; consigne ;
  **réglages** en chasse fixe, traduits en phrase (« 9 échelles de 3, 6 puis 9 s · créneau de 45 s · 6 s entre deux
  suspensions ») ; matériel et terrain ; seul ou en groupe ; partenaire ; **prérequis**, un par ligne avec son état
  pour toi (« Années de pratique : 1 an demandé · toi : 4 ans » ; « Test 15 s sur 25 mm : pas renseigné, compte comme
  non rempli ») ; **contre-indications** (zones) et, si une douleur déclarée y correspond, signal d’arrêt ; **limite
  par semaine** ; **progression** (« Pour progresser ») ; **« Réglage estimé »** s’il existe : section simple, juste
  avant la source, avec le texte `aVerifier` de la fiche, sans rubalise (ce n’est pas un risque : l’ambre est réservé
  aux avertissements, et la plupart des fiches en ont un, signalé par honnêteté) ; **source** (auteur, lien) ; pour un
  exercice personnel, **référence « livre, page »**.
- **Vocabulaire** :
  - **« Réglage estimé »** : champ `aVerifier`. Un réglage (repos, durée, charge, seuil de prérequis…) que la source ne
    confirme pas et que l’app a posé prudemment. La fiche reste proposable par le générateur et l’assistant.
  - **« À vérifier »** et **« À LA MAIN SEULEMENT »** : champ `exclureDeLaGeneration` (ou fiche de test). Une valeur clé
    reste à vérifier : ni le générateur ni l’assistant ne la proposent ; ajoutée à la main, S-02 le dit (« a un réglage
    encore à vérifier »). Seuls ces cas emploient « à vérifier ».
- **Action principale** : « Ajouter au plan » (menu : semaine, jour, séance ; par défaut la semaine affichée) ; ouverte
  depuis « Ajouter un exercice » d’une séance, elle ajoute à cette séance (`organisation-par-usage.md` § 7.9). Sous
  1 024 px, le panneau est plein écran et « Ajouter au plan » collé en bas.
- **Autres actions** : « Essayer le chrono » (second, ouvre le chrono en aperçu) ; pour un exercice personnel :
  « Modifier », « Supprimer » (avec confirmation, et la liste des séances qui l’utilisent).
- **États** : fiche exclue de la génération (ou fiche de test) → étiquette « À LA MAIN SEULEMENT » et la raison ;
  panneau fermé par Échap ou la croix, focus rendu à la fiche d’origine.

### O-08 Créer un exercice personnel
Structure étroite (page, formulaire en une colonne, questions de sécurité jamais repliées) : `organisation-par-usage.md`
§ 7.10.
- **But** : ajouter un exercice à soi, par exemple tiré d’un livre, sans recopier le livre.
- **Disposition (large)** : formulaire à gauche (7 colonnes), aperçu de la fiche en direct à droite (5 colonnes).
- **Champs** :
  1. Nom (obligatoire).
  2. Qualité (choix obligatoire).
  3. Forme : « Chrono », « Liste à cocher », « Essais avec repos » ; les sous-champs suivent la forme (chrono : gabarit,
     effort, repos, répétitions, séries, mot affiché pendant l’effort ; liste : éléments ; essais : repos entre essais).
  4. Consigne (2 phrases conseillées ; compteur de caractères ; aide : « Écris avec tes mots. Ne recopie pas le livre :
     note plutôt sa page. »).
  5. Durée indicative (minutes).
  6. Matériel ou terrain.
  7. **Référence** (facultative) : livre (liste : *Escalade Training : les secrets de la planification*, *Escalade
     Training : 100 exercices spécifiques d’entraînement*, *Guide de l’alimentation du grimpeur*, « Autre ») et page.
  8. **Sécurité**, en questions simples (oui / non / je ne sais pas), dans cet ordre : « Effort maximal des doigts ? »,
     « Sur poutre ? », « Bloc à ta limite ? », « Arqué ou trous ? », « Bidoigts ? », « Sans pieds au pan ? », puis
     « Pour quelles zones est-il déconseillé en cas de douleur ? » (doigts, poignet, coude, épaule, genou, dos).
     **Valeur prudente** : « Je ne sais pas » est traité comme « oui » par les règles, et l’aide le dit ; « Je ne sais
     pas » à « Bidoigts ? » pose donc `bidoigts`. Arqué et bidoigts sont deux questions : réunis, un exercice arqué à
     effort maximal recevait `bidoigts`, d’où un S-18 fort à tort. Correspondances avec les marqueurs : backlog, D-13.
  9. Réglage du chrono : bouton « Essayer le chrono ».
- **Action principale** : « Créer l’exercice ». Il apparaît dans la banque avec l’étiquette « PERSO ».
- **États** : champ obligatoire manquant → message sous le champ, focus sur le premier ; quitter avec des changements →
  confirmation ; réglage de chrono incohérent (0 série) → message sous le champ.

### O-09 Choisir les objectifs d’une phase
Feuille sous 600 px, fenêtre au-dessus ; ouverte depuis la vue Cycle ou la vue Phase.
- **But** : choisir jusqu’à 2 objectifs spécifiques.
- **Contenu** : titre « Objectifs du cycle » (H20) ; liste proposée par les règles selon les accents des phases du cycle et le profil
  (libellé, pourquoi il va avec l’accent, test repère associé) ; un objectif proposé seulement à la main porte
  l’étiquette « À la main seulement » et, s’il y a lieu, l’avertissement « À choisir avec prudence » ; champ « Écrire le
  mien » avec « Ajouter le mien ». Compteur « 1 sur 2 ».
- **Action principale** : « Garder ces objectifs » ; « Annuler » en second.

### O-10 Panneau de l’assistant, « Entraîneur virtuel » (fait, D-23)
Entrées, forme selon la largeur et critère de fin de phase : `organisation-par-usage.md` § 13. Titre à l’écran
« Entraîneur virtuel » ; à l’écran, l’assistant s’appelle « l’entraîneur » (`organisation-par-usage.md` § 1.5) : les
textes ci-dessous disent « l’entraîneur » (alignés à la livraison de D-23).
- **But** : obtenir un brouillon expliqué et sourcé, et le trier élément par élément.
- **Ouverture** : « Avec l’entraîneur » (U-04) ou le bouton second « Entraîneur » de l’en-tête du Plan. Large : panneau
  de 404 px à droite, le plan reste visible et modifiable. Sous 1 024 px : page plein écran. Fermeture : croix ou
  Échap ; la conversation est gardée le temps de la page.
- **Deux façons de joindre l’entraîneur** (H23, `assistant-ia.md` D.11) : **copier-coller** avec son compte Claude
  (par défaut) ou **avec une clé API** (option du Profil). Ce qui suit vaut pour les deux, sauf mention.
- **En-tête** : titre, croix ; avec une clé seulement, mention « CLÉ ENREGISTRÉE ICI » (jamais repliée ; aucun texte ne nomme un appareil).
- **Zone de conversation** :
  - messages de l’utilisateur à droite, fond creux ;
  - réponses de l’assistant à gauche, liseré sépia, étiquette sépia **« BROUILLON »** et compteur « 2 sur 3 traités » ;
  - une phrase de résumé, puis la **liste des éléments**. Chaque élément : ce qui change, en une phrase (« Déplacer
    « Puissance au pan » de vendredi à samedi »), la raison, les numéros de sources ; trois boutons **Garder** (encre
    plein), **Modifier**, **Rejeter** (contours) ;
  - **Garder** applique l’élément au plan tout de suite ; l’élément passe en fond résine doux « GARDÉ » avec
    « Annuler » ;
  - **Modifier** applique l’élément puis ouvre la case concernée du plan en édition (contour résine) ; l’élément passe
    « GARDÉ, MODIFIÉ » ;
  - **Rejeter** barre l’élément, fond creux pointillé, « REJETÉ » avec « Annuler » ;
  - survoler ou focaliser un élément surligne la case concernée du plan (contour pointillé résine) ; sous 1 024 px, un
    bouton « Voir dans le plan » par élément ferme la page et ouvre la semaine sur la séance (contour résine) ;
  - en bas de la réponse : bouton discret « Garder tout ce qui reste » (jamais en principal) ;
  - **sources** : liste numérotée sous la proposition : synthèse théorique du projet (section), protocole de la banque
    (lien vers sa fiche), méthode reconnue (auteur). Un livre n’est jamais la source d’une règle ou d’un chiffre (C) : il
    s’affiche à part, sous « Lecture conseillée », cité par son titre seulement ;
  - **avertissements** : si un élément déclenche une règle de sécurité, la rubalise ambre apparaît **dans l’élément**
    avec le texte de la règle (écrit par les règles, pas par l’assistant) ; l’élément reste gardable ; le même
    avertissement apparaît dans le plan une fois gardé.
- **Niveau d’un brouillon de cycle** (F6) : l’assistant ne choisit pas le niveau. En tête d’une réponse de type cycle,
  au-dessus des éléments : « Niveau du cycle » en trois choix encre, présélection `niveauPropose` sur les accents des
  phases du brouillon, et sa ligne « pourquoi » (comme O-13). Le cycle est créé à ce niveau quand tu gardes son premier
  élément. Pour les autres demandes, mention « Niveau : celui du cycle (grandes lignes) », qui se change dans l’en-tête
  du cycle.
- **Saisie** : champ « Demande un ajustement… » (zone de texte qui grandit, Entrée envoie, Maj+Entrée va à la ligne),
  bouton « Envoyer » ; au-dessus, trois demandes toutes faites en boutons seconds : « Brouillon de cycle », « Brouillon
  de cette phase », « Ajuster cette semaine ».
- **En copier-coller**, « Envoyer » devient **« Copier la demande »** (second), suivi de trois étapes numérotées :
  « 1. Demande copiée » ; « 2. Colle-la dans une nouvelle conversation Claude » avec le lien « Ouvrir Claude »
  (`https://claude.ai/new`) ; « 3. Copie la réponse de Claude (bouton de copie du bloc de code) et colle-la ici » avec
  une zone de texte et « Lire la réponse » (second). La demande en attente survit à la fermeture de l’app ; « Abandonner
  cette demande » (bouton texte) l’efface. Si la réponse a un problème : « La réponse a un problème. Copie ce message de
  correction et colle-le dans la même conversation Claude. » avec « Copier la correction ». La première fois, la phrase
  sur ce que contient la demande (D.11) s’affiche au-dessus du bouton.
- **Coût** (B6), avec une clé seulement, jamais replié : sous le champ de saisie, « Coût estimé : ≈ 0,01 $ avec Haiku (au plus 0,02 $ s’il faut
  une relance) », mis à jour avant chaque envoi ; le modèle (Haiku par défaut, Sonnet en option dans le Profil, B5) est
  nommé.
- **Action principale** : aucune en résine dans le panneau (l’action principale de l’écran reste celle du plan) ;
  « Envoyer » est un bouton second.
- **États** :
  - *pas de clé* (mode clé seulement) : « Pour utiliser l’entraîneur, ajoute ta clé API Claude. Elle reste enregistrée ici. » avec « Ajouter ma clé » (vers la section « Entraîneur virtuel » du Profil) et « Utiliser le
    copier-coller » ;
  - *demande en attente* (copier-coller) : les trois étapes, la zone de collage prête, « Abandonner cette demande » ;
  - *réflexion* : « L’entraîneur prépare un brouillon… » et trois lignes en silhouette ; bouton « Arrêter » ;
  - *clé refusée* : « Ta clé a été refusée. Vérifie-la dans les réglages. » ;
  - *limite ou crédit atteint* : « Ta clé n’a plus de crédit ou a atteint sa limite. Réessaie plus tard ou vérifie ton
    compte Anthropic. » ;
  - *réponse illisible* : « La réponse n’a pas pu être lue. Rien n’a été changé dans ton plan. » avec « Réessayer » ;
  - *hors ligne* (mode clé seulement ; en copier-coller l’app n’a pas besoin du réseau) : champ désactivé, « L’entraîneur a besoin du réseau. Ton plan reste modifiable à la main. » ;
  - *proposition sur un plan qui a changé depuis* : éléments devenus impossibles grisés avec « Ne s’applique plus ».

### O-11 Bilans (en partie fait, H46)
**Fait le 27/12 (H46)**, sur la page Progression elle-même, sans vues séparées : « Tes tests » et « Tes blocs » (`DESIGN.md` § 5).
« Tes tests » remplace la vue « Qualités » ci-dessous. Reste prévue la comparaison des phases.

Dans l’espace **Progression**, à toutes les largeurs (D-24, `organisation-par-usage.md` § 13). Aujourd’hui, la vue
« Séances » est l’écran du § 8.1 de `organisation-par-usage.md`.
- **But** : voir sa progression et comparer les phases.
- **Vues** (choix encre, état dans l’adresse), dans cet ordre partout : « Séances » (par défaut), « Qualités »,
  « Phases ».
  - **Séances** : l’historique (date, nom, mode, durée, effort, charge, prévue ou libre) ; ligne → débrief.
  - **Qualités** : un petit graphique par qualité (doigts, traction et gainage, puissance, résistance, endurance), même
    échelle de temps ; points des tests repères reliés ; séparation verticale à chaque fin de phase ; valeur actuelle en
    `chiffre-cle` au-dessus. Une seule couleur par graphique (encre), la dernière valeur en résine ; jamais un graphique
    à 5 couleurs (il concurrencerait les couleurs de prises). Large : 5 graphiques côte à côte ; sous 1 024 px, un à la
    fois (choix de la qualité). Action principale : « Saisir un test repère » (fenêtre : qualité, test, valeur, date).
  - **Phases** : tableau comparatif (séances prévues, faites, charge totale, charge moyenne par semaine, tests de fin de
    phase, objectifs atteints ou non), une phase par colonne sur large, en lignes sous 1 024 px. Repère de traction
    tracé seulement si le profil en a choisi un (B14).
- **États** : aucun test → « Les courbes apparaissent après tes premiers tests de fin de phase (semaine 4). » avec une
  annotation vers « Saisir un test repère » ; une seule mesure → point seul et « Encore un test pour voir une
  tendance ».
- **Accessibilité** : chaque graphique a un résumé texte (« Doigts : 32 kg en S4, 35 kg en S8, en hausse ») et un
  tableau caché accessible.

### O-12 Profil et réglages
Un seul Profil avec T-14 ; sections, ordre, replis sous 1 024 px et sommaire sur large : `organisation-par-usage.md`
§ 10. Contenu des sections :
1. **Mon profil** : les champs du profil (toi : prénom, discipline, niveaux, années, salle ; où et quand tu t’entraînes ;
   poids, point faible, objectif, facultatifs). « Où tu t’entraînes » (choix multiples encre) : « Salle de bloc »,
   « Salle avec des voies (corde et assureur) », « À la maison (poutre ou barre) » ; aide « Le générateur et l’assistant
   ne te proposent que des exercices faisables là. Rien de coché : salle de bloc. » (`Profil.lieux`). **Prérequis** :
   tractions strictes (nombre), test 15 s sur 25 mm (oui / non / pas fait), 18 ans révolus, grimpe en tête, avec une
   aide par ligne et la date de modification du profil ; repère de traction dans les bilans (B14). **Ta salle** : salle,
   couleurs et fourchettes (pastilles de prise), modifiables.
2. **Douleurs déclarées** : voir T-14.
3. **Règles** : réglage de la semaine allégée.
4. **Entraîneur virtuel** : champ « Clé API Claude » (`type="password"`, « Afficher », `autocomplete="off"`,
   `spellcheck=false`), aide « Elle reste sur cet appareil. Elle n’est jamais envoyée à notre serveur ni synchronisée,
   ni mise dans tes sauvegardes. Chaque demande à l’entraîneur est payée avec ta clé. » ; « Retirer la clé » (discret,
   avec confirmation) ; choix du modèle (Haiku par défaut, Sonnet en option) ; autres textes : § 10 de
   `organisation-par-usage.md`. Prévu, phase 5 (C-06) : état « Vérifiée le 17 nov. » / « Pas encore vérifiée » /
   « Refusée », « Vérifier la clé » (second), lien « Où trouver ma clé ? ».
5. **Compte** : e-mail, état de synchronisation, « Se déconnecter » ; sans compte, le texte de T-14.
6. **À savoir et données** : mises en garde ; sauvegarde en fichier, recharger une sauvegarde ; supprimer mon compte
   (confirmation forte : taper « supprimer ») ; version de l’app.
- **Action principale** : « Enregistrer le profil » à la fin du formulaire ouvert.
- **États** : changements non enregistrés en quittant → confirmation ; enregistrement hors ligne → « Enregistré sur cet
  appareil, envoi au retour du réseau. »

### O-13 Nouveau cycle
Fenêtre plein écran sous 600 px, centrée de 560 px au-dessus (`organisation-par-usage.md` § 7.2).
- **Depuis le 27/12 (H36, H38, H39)**, les étapes et leurs textes sont dans `organisation-par-usage.md` § 7.2 : les jours de séance
  remplacent le nombre de séances, les tests physiques peuvent prendre la première séance, « Choisir mes séances moi-même »
  remplace « Commencer vide ».
- **But** : poser le cadre du cycle et son niveau de détail, puis le remplir avec le générateur ou à la main.
- **Ouverture** : les chemins « Avec l’entraîneur » et « Sur mesure » de U-04 (`organisation-par-usage.md` § 7.1) ;
  « Nouveau cycle » dans les réglages du cycle.
- **Contenu**, dans cet ordre (F6 : le niveau vient après les accents) : nom ; date de début (un lundi ; par défaut le
  lundi suivant) ; séances par semaine (2 à 5, profil par défaut) ; jours (rappel de `joursDisponibles`, « Modifier dans
  ton profil ») ; lieux (rappel, même lien) ; **organisation du cycle** (H15, PHI-03 : étape 3 du parcours, avant la poutre et les phases ; aussi dans les réglages du cycle, « Organisation »), « Comment veux-tu organiser ton cycle ? »,
  deux choix encre, chacun avec sa ligne d’exemple :
  « Linéaire, une qualité après l’autre — Technique, puis force, puis puissance. Simple à suivre. » ;
  « Accent tournant — Une qualité mise en avant par phase, les autres entretenues chaque semaine. » ;
  présélection selon A1b-2, avec sa ligne « pourquoi » (« Premier cycle : le linéaire est le plus simple à suivre. ») ;
  **accents** des 3 phases, proposés selon ton profil et l’organisation choisie (modifiables) ;
  **niveau de détail** en trois choix encre, chacun avec sa ligne d’exemple :
  « Simple — Jeudi · Doigts · dure · 1 h 30 : Bloc limite sur réglettes, 4 essais max. » ;
  « Grandes lignes — Échauffement 30 min · Bloc limite 45 min · Antagonistes 15 min. » ;
  « Détaillé — Chaque étape avec son chrono, ses séries et ses repos. » ;
  sous le choix, la ligne **« pourquoi »** du niveau proposé, par exemple « Une de tes phases travaille les doigts, la
  traction ou la puissance : en Détaillé, le chrono règle les temps d’effort et les repos. » ; aide « Tu pourras changer
  le niveau du cycle ou d’une séance à tout moment. Rien n’est effacé. »
- **Niveau proposé** : un niveau est toujours présélectionné par `niveauPropose(accents)` (`niveaux-de-detail.md`
  § 1.7), jamais imposé, jamais écrit sans avoir été affiché. Détaillé dès qu’une phase travaille les doigts, la
  traction ou la puissance, ou tant qu’un accent manque (ligne : « Les accents de tes phases ne sont pas tous choisis :
  l’app propose le niveau le plus guidé. ») ; Grandes lignes quand toutes les phases visent l’endurance, la résistance
  ou la technique ; Simple jamais présélectionné, toujours proposé. Tant que tu n’as pas touché au niveau, la
  présélection et sa ligne suivent les accents. Dès que tu choisis, ton choix reste ; si les accents changent ensuite et
  que la proposition diffère, la ligne devient « Ton choix. Pour ces accents, l’app propose {Niveau}. »
- **Action principale** : selon le chemin, « Proposer un plan » (le générateur remplit les 12 semaines au niveau
  affiché ; le cycle reste en brouillon) ou « Commencer vide » ; l’autre en second ; « Annuler » en discret.
- **États** : génération → la vue Cycle s’ouvre sur le cycle brouillon, avec le bandeau du générateur, les
  avertissements en direct et, pour chaque manque du générateur, une ligne d’information (« Pas de séance possible le
  jeudi avec ton profil ou tes douleurs : repos. ») ; erreur d’enregistrement → comme O-03 ; quitter avec un champ
  changé → « Abandonner les changements ? » (`organisation-par-usage.md` § 4.4).
- **Accessibilité** : focus piégé, Échap annule, titre lu à l’ouverture ; la ligne « pourquoi » est liée au groupe de
  choix du niveau (`aria-describedby`) et lue quand elle change (`aria-live="polite"`).

---

### O-14 Mes cycles (M-3, spécifié le 13/12)
Fenêtre plein écran sous 600 px, centrée de 560 px au-dessus, comme O-13 (mêmes règles de retour et d’Échap).
- **But** : atteindre chaque cycle, même quand il y en a plus de deux, et se débarrasser d’un brouillon dont on ne veut
  plus (l’entraîneur et l’import en créeront).
- **Ouverture** : dans « Réglages du cycle » de la vue Cycle, ligne lue « Mes cycles · {n} cycles » avec « Voir » ; et,
  dans l’en-tête commun, à la fin de la ligne « autre cycle », « · Mes cycles » dès qu’il existe au moins trois cycles
  (sinon le seul autre cycle est déjà là).
- **Contenu**, titre « Mes cycles », puis quatre groupes, chacun absent s’il est vide, dans cet ordre :
  « En cours » (le cycle en cours) ; « Brouillons » (le plus récemment modifié d’abord) ; « À venir » (validés, qui
  commencent plus tard) ; « Terminés » (validés et finis, ou arrêtés, le plus récent d’abord ; un cycle arrêté porte
  « arrêté le 3 févr. »).
  Une ligne par cycle : nom (lecture), dates « 14 déc. → 7 mars » et organisation (mention), « Affiché » sur le cycle
  montré dans le Plan ; à droite, « Ouvrir » (bouton en ligne) et une croix rouge qui supprime le cycle (H37). Aucune action en résine dans cette fenêtre.
- **Ouvrir** : ferme la fenêtre ; le cycle devient le cycle choisi du Plan (§ 7.3 de `organisation-par-usage.md`), dans
  la vue Cycle. Un cycle terminé ou arrêté s’ouvre comme les autres : il se lit et se modifie, rien n’est verrouillé (`cycleDuPlan` montre un cycle arrêté quand il est choisi, jamais de lui-même).
- **Supprimer un cycle**, validé ou non (H37) : confirmation (R-4, `Confirmation`, `danger`) : titre « Supprimer ce cycle ? »,
  texte « « {nom} » et toutes ses séances prévues disparaîtront. Les séances que tu as déjà faites restent dans ton
  historique. » (aucun texte affiché ne nomme un appareil), actions « Supprimer » et « Garder ». Après la suppression, la fenêtre reste ouverte
  sur la liste à jour ; si c’était le cycle montré, le Plan revient à la règle de `cycleDuPlan`.
- **Données** : la suppression passe par `supprimer()` (suppression douce, synchronisée) pour le cycle, ses phases, ses
  séances planifiées et ses objectifs spécifiques ; les séances réalisées ne sont jamais touchées. Rien de calculable
  n’est stocké : les groupes se recalculent à l’ouverture.
- **États** : un seul cycle → la liste a une ligne, sans « · Mes cycles » dans l’en-tête ; aucun cycle → la ligne
  n’existe pas dans les réglages (il n’y a pas de vue Cycle).

## 4. Les avertissements de sécurité : forme commune

Les règles et leurs textes viennent du moteur de vérification (`docs/specs/entrainement/moteur-verification.md`).
L’affichage est commun :

| Niveau | Forme | Où | Exemple de forme |
|---|---|---|---|
| **Information** | Ligne avec icône « i » encre | Fiche, séance | « La version groupe n’est pas encore remplie. » |
| **Avertissement** | Rubalise ambre, `role="status"` | Semaine, séance, étape, élément de l’entraîneur | Titre : « Deux séances dures à moins de 48 h. » Phrase. « Pourquoi ? ». Correction en un clic. « Je garde ce choix ». |
| **Arrêt** | Rubalise brique, `role="alert"` | Aujourd’hui, « Avant de commencer », semaine, page et fiche de séance, débrief, fiche d’exercice | « Douleur déclarée : coude. » Phrase. « Voir les mises en garde ». |

Règles d’affichage :
- jamais de case à cocher « J’accepte », jamais de bouton désactivé à cause d’un avertissement ;
- un avertissement replié (« Je garde ce choix ») reste compté dans le résumé de la semaine et du carrefour ;
- le texte dit **quoi**, **pourquoi** (en une phrase) et **que faire** ; la source est dans « Pourquoi ? » ;
- un même avertissement n’apparaît qu’une fois par zone (pas de doublon semaine + séance + étape ouvert en même temps :
  il est ouvert au niveau le plus précis, résumé ailleurs) ;
- dans les vues de plusieurs semaines (Cycle, Phase), les signaux d’arrêt sont regroupés : comptés et repérés par
  semaine, en entier là où l’on agit (H8, RU-04).

**Profil non renseigné et S-03 répétés.** Avec un profil peu rempli, une même fiche donne un S-03 dans chaque séance qui
la contient (24 S-03 forts sur 40 avertissements dans un exemple réel) : le message utile, « complète ton profil », se
noie, et on risque de tout garder sans lire. Deux règles d’affichage ; **rien n’est retiré du moteur** : chaque S-03
reste compté (résumés, repères, « dont n gardés ») et reste visible sur son étape, dans la fiche de séance, avec son
« Je garde ce choix ».

1. **Ligne de profil.** Quand au moins un S-03 de la zone porte `nonRenseignes` (B.3 de `moteur-verification.md` :
   prérequis demandés que le profil laisse vides), la zone montre **une** ligne d’information (icône « i » encre,
   jamais ambre), placée **avant** les avertissements de la zone :
   - titre en gras : « Ton profil ne dit pas encore : {liste}. » ; `{liste}` = réunion des `nonRenseignes` des S-03 de la
     zone (gardés compris), sans doublon, dans cet ordre, chacun avec son libellé : `tractionsStrictesMax` « combien de
     tractions strictes tu fais » ; `test15sSur25mm` « si tu tiens 15 s sur une réglette de 25 mm » ; `niveauBloc` « ton
     niveau en bloc » ; `adulte` « si tu as 18 ans ou plus » ; séparés par « , », le dernier par « et » ;
   - suite : « Ce qui n’est pas renseigné compte comme non rempli, par prudence. » ;
   - bouton texte (jamais en résine) : « Compléter mon profil », qui ouvre le Profil ; sans moyen d’y aller, le bouton
     n’est pas affiché et le texte reste.

   Exemple : « **Ton profil ne dit pas encore : combien de tractions strictes tu fais et si tu as 18 ans ou plus.** Ce
   qui n’est pas renseigné compte comme non rempli, par prudence. Compléter mon profil ».
   Zones : la vue Cycle (O-03, sous le résumé en tête, pour tout le plan) ; la vue Semaine (O-05, en tête de la liste des
   avertissements de la semaine ; sous 1 024 px, en tête du repli « Avertissements de la semaine ») ; le carrefour sur
   large (« Avertissements ouverts » du bloc « Mon plan », pour la semaine affichée). Pas dans la fiche de séance (elle
   se répéterait dans chaque fiche), ni dans la vue Phase. La ligne n’est pas un avertissement du moteur : elle n’entre
   dans aucun compte et n’a ni « Pourquoi ? » ni « Je garde ce choix ». Elle disparaît quand le profil est complété.
2. **S-03 identiques regroupés**, dans les deux listes de la semaine : vue Semaine (O-05) et « Avertissements ouverts »
   du carrefour. Un groupe = les S-03 de la liste dont le message est **identique** (même fiche, mêmes manques) et qui
   visent **au moins deux séances différentes**. Il prend la place du premier ; l’ordre des autres lignes ne change pas.
   Les autres codes, et les signaux d’arrêt, ne sont jamais regroupés.
   - Vue Semaine : une ligne résumée, comme les autres lignes de séance : icône avertissement, puis « **Dans {n}
     séances** ({jours}) : {titre} », puis « (gardé) » si tous les S-03 du groupe sont gardés ; bouton « Voir la
     séance » vers la première séance du groupe. `{n}` = nombre de séances distinctes ; `{jours}` = leurs jours, en
     minuscules, dans l’ordre de la semaine, séparés par « , », le dernier par « et » (« mardi, jeudi et samedi ») ;
     `{titre}` = première phrase du message, comme pour les autres lignes.
   - Carrefour : une rubalise ambre, titre = première phrase du message, texte « Dans {n} séances ({jours}). ». Elle
     compte pour **une** ligne dans la limite des lignes affichées (3) ; les signaux d’arrêt restent d’abord et hors
     limite ; la phrase « et {k} autre(s), à voir dans le Plan. » compte les avertissements du moteur non montrés, pas
     les lignes. (Écart du code sur les arrêts : `organisation-par-usage.md` § 18.)
   - Un S-03 seul (une seule séance) reste une ligne ordinaire. Deux S-03 identiques dans une même séance (la même
     fiche à deux étapes) ne forment pas un groupe.

---

## 5. Textes d’interface de référence

Les textes du carrefour sont au § 5.4 de `organisation-par-usage.md`, le lexique commun au § 11.1.

| Situation | Texte |
|---|---|
| Bouton de connexion | Recevoir mon code de connexion |
| Code envoyé | Regarde ta boîte mail. Saisis le code reçu. Il est valable 1 h. |
| Adresse non invitée | Cette adresse n’est pas sur la liste d’invités. Demande à Arthur de l’ajouter. |
| Reprise | On a trouvé tes séances · Ajouter à mon compte |
| Reprise faite | 14 séances ajoutées. Elles restent aussi sur cet appareil. |
| Hors ligne | Hors ligne. Tout est gardé sur cet appareil, l’envoi se fera au retour du réseau. |
| Quitter une séance | Quitter la séance ? Elle ne sera pas enregistrée. · Quitter · Rester |
| Pas de plan | Pas encore de plan · Prépare ton cycle ici : l’app peut te le proposer. En attendant, fais une séance libre. · Préparer mon cycle |
| Entraîneur sans clé (phase 5) | Pour utiliser l’entraîneur, ajoute ta clé API Claude. Elle reste enregistrée ici. |
| Brouillon de l’entraîneur (phase 5) | Rien n’est appliqué tant que tu ne gardes pas. |
| Prérequis non rempli | Prérequis : 10 tractions strictes demandées. Tu peux l’ajouter quand même. |
| Valeur inconnue | Pas renseigné : compte comme non rempli, par prudence. |
| Profil incomplet | Ton profil ne dit pas encore : combien de tractions strictes tu fais et si tu as 18 ans ou plus. Ce qui n’est pas renseigné compte comme non rempli, par prudence. · Compléter mon profil |
| S-03 regroupés | Dans 3 séances (mardi, jeudi et samedi) : « Tractions lestées, force max » demande : 10 tractions strictes (non renseigné) ; 18 ans ou plus. |
| Réglage non confirmé à la source | Étiquette : RÉGLAGE ESTIMÉ. Fiche : section « Réglage estimé » avec le texte de la fiche. |
| Exercice personnel | Écris avec tes mots. Ne recopie pas le livre : note plutôt sa page. |
| Douleur au premier lancement | Une douleur en ce moment ? · Ne touche rien si tout va bien. Une zone cochée devient une douleur déclarée aujourd’hui : l’app te prévient quand un exercice la sollicite. Tu la marqueras comme résolue dans Profil. |
| Douleur non enregistrée au premier lancement | Ta douleur n’a pas été enregistrée. Réessaie. |
| Douleurs déclarées, Profil | Tant qu’elle n’est pas marquée comme résolue, une douleur déclarée compte dans les avertissements de ton plan et du jour. |
| Douleur reprise d’un ancien profil | Reprise de ton ancien profil, sans date : datée du jour où tu as créé ton profil, par prudence. |
| Signal de douleur | Douleur déclarée : {zones}. · Ménage cette zone et arrête-toi dès que ça fait mal. · Voir les mises en garde |
| Signe d’alerte | Signe d’alerte déclaré : {zones}. · Pas de séance dure avant d’avoir consulté un médecin ou un kiné qui connaît l’escalade. |

---

## 6. Besoins de données

Le modèle de données fait foi dans `docs/architecture-v2.md` § 3 ; son § 3.7 confronte chacun des besoins ci-dessous au
modèle (stocké, calculé ou abandonné, avec la raison). « Calculé » = jamais stocké.

### Compte et synchronisation
- Adresse e-mail du compte ; état connecté ou non ; durée de validité du code (1 h, T-03).
- État de synchronisation : à jour, envoi en cours, nombre de changements en attente, date et heure de la dernière
  synchronisation réussie.
- Signal « le plan a changé sur un autre appareil pendant l’édition » ; règle : la dernière modification gagne (O-05).
- Pour la reprise (T-04) : nombre de séances sur l’appareil, date de la première et de la dernière, présence et date
  de modification du profil ; reprise interrompue reprenable sans doublon.

### Profil
- Champs du profil, plus les prérequis : tractions strictes (nombre ou inconnu), test 15 s sur 25 mm (oui, non, pas
  fait), 18 ans révolus (oui, non), grimpe en tête (oui, non) ; date de modification du profil.
- **Mode habituel** : solo ou groupe, tiré de `grimpeSouventEnGroupe` (bouton principal d’Aujourd’hui).
- Jours disponibles, lieux d’entraînement, repère de traction (facultatif).
- Couleurs de la salle modifiables par l’utilisateur (nom, couleur, fourchette de cotation).

### Plan
- Cycle : nom, date de début (fin calculée), séances par semaine visées (2 à 5), brouillon ou validé (terminé :
  calculé), niveau de détail par défaut.
- Phase (3 par cycle) : numéro, accent (qualité ou technique), objectifs (0 à 2 : libellé, test repère associé
  facultatif, origine proposée ou écrite), réglage de la semaine allégée.
- Semaine : numéro 1 à 12, type (allégée : 4e de la phase), dates (calculé).
- Séance prévue : jour, nom, dureté, niveau propre facultatif, **version solo** (étapes : protocole + réglages propres
  éventuels ; ou recommandation d’une ligne ; ou parties : titre, durée, exercice principal, consigne), **version
  groupe** (mini-bloc, objectifs de groupe : libellé, cible, couleur conseillée facultative, essais maximum, protocole
  d’origine facultatif), date du saut éventuel.
- Calculés pour l’affichage : durée estimée, charge prévue de la semaine, nombre de séances dures, statut d’une séance
  prévue (faite, sautée, manquée, aujourd’hui, à venir) à partir des séances réalisées ; niveau affiché, parties et
  recommandation tirées des étapes.
- Lien entre une séance réalisée et la séance prévue (identifiant), et séance « libre » sans lien.
- Avertissements repliés (« Je garde ce choix »), mémorisés sur le cycle.

### Banque et exercices personnels
- Pour chaque protocole : les champs de `types.ts`, plus l’origine (banque ou perso, calculée).
- Exercice personnel : champs d’un protocole, plus référence « livre, page » (titre parmi une liste + « autre »,
  page) ; les réponses aux questions de sécurité sont traduites en marqueurs par les règles.
- Pour chaque protocole et le profil courant (calculé par les règles) : prérequis remplis ou non, **liste des manques**
  en texte clair, contre-indication active ou non, protocole exclu de la génération ou non.
- Liste des séances qui utilisent un exercice personnel (pour la suppression).
- Traduction lisible des réglages de chrono (« 9 échelles de 3, 6 puis 9 s… ») : fonction partagée.

### Règles de sécurité (avertissements)
- Pour chaque avertissement calculé : identifiant de règle, niveau (information, avertissement, arrêt), portée
  (cycle, phase, semaine, séance, étape) et cible précise, titre, phrase d’explication, texte « Pourquoi ? » et source,
  correction proposée facultative (libellé + action applicable), état replié.
- Réglages d’allègement possibles pour la semaine allégée et valeur par défaut prudente.
- Liste des objectifs proposables selon l’accent de la phase et le profil, avec test repère.
- Règle d’une séance manquée (pas de rattrapage, A3-6), affichée sur Aujourd’hui.

### Assistant (phase 5)
- Clé API : présence, état de vérification (vérifiée le…, refusée), stockée **sur l’appareil seulement**.
- Conversation : en mémoire le temps de la page, jamais synchronisée (elle peut contenir des données de santé).
- Proposition : type (cycle, phase, semaine), résumé, liste d’éléments ; élément : type (ajouter, retirer, déplacer,
  remplacer, régler, objectif), cible dans le plan, état avant et après (pour l’aperçu), raison, références de sources,
  avertissements déclenchés (calculés par les règles), statut (en attente, gardé, gardé modifié, rejeté), possibilité
  d’annuler.
- Sources : type (synthèse, protocole, méthode, livre), libellé, lien ou section ; les livres par titre seulement.
- Erreurs distinctes : clé refusée, limite ou crédit, réseau, réponse illisible.
- Coût estimé d’une demande, calculé avant chaque envoi (B6).

### Séances réalisées et bilans
- Séance réalisée : champs de la séance + identifiant de la séance prévue (ou libre) + état d’envoi (sur l’appareil,
  envoyée).
- Séance en cours, gardée sur l’appareil pour la reprise (`organisation-par-usage.md` § 9.1).
- Forme du jour (B10) : questions et réponses, lues par les contrôles du jour.
- Douleurs déclarées : zone, date, signes d’alerte, résolution.
- Tests repères (phase 6) : qualité, nom du test, valeur, unité, date ; phase et semaine calculées d’après la date.
- Calculés : charge par séance et par semaine, séances prévues et faites par phase, objectifs atteints.

---

## 7. Questions pour Arthur

Toutes tranchées ; les décisions en vigueur sont dans `docs/decisions-phase-1.md`.

| Question | Réponse |
|---|---|
| **Q1** Direction « Topo » et couleur d’action pétrole (résine) | Oui (A1) |
| **Q2** Usage sans compte, compte en option | Oui (B3) |
| **Q3** Fond clair ; thème sombre pour le soir | Fond clair ; thème sombre reporté (B8) |
| **Q4** Assistant réservé à l’ordinateur | Non : toutes les largeurs (H1) |
| **Q5** Ligne « Forme du jour » | Gardée et branchée sur les contrôles du jour (B10) |
| **Q6** Coût estimé avant chaque demande | Oui (B6) |
| **Q7** Ajuster le plan sur téléphone | Tout le plan se modifie à toutes les largeurs (H1) |
| **Q8** Nom de l’app | « Get me to 9a » (A2) |
| **Q9** « Bloc » ou « Phase » pour la période de 4 semaines | « Phase » (B9) |

---

## 8. Écarts relevés avec le code (07/12)

La spécification est gardée ; le code diverge sans qu’une décision l’explique.

- **États communs, Synchronisation** : « Un toucher ouvre le détail ». La mention de la barre est un texte, pas un
  bouton (`src/composants/BarreNavigation.tsx`, ligne 68) ; le détail n’est que dans l’écran Compte.
- **T-02** : titre « Ton e-mail » ; le code dit « Ton compte » (`src/ecrans/Compte.tsx`, ligne 134). Adresse mal écrite :
  « Vérifie l’adresse : il manque le @. » ; le code dit « Vérifie l’adresse. » (ligne 145). Échec réseau : « Le code
  n’est pas parti. Vérifie le réseau, puis réessaie. » ; le code dit « Pas de réseau. Réessaie quand tu es connecté à
  internet. » (`src/compte/session.ts`, ligne 31).
- **T-12** : ligne « Séance prévue : Doigts et bloc limite · faite » (nom de la séance) ; le code écrit « Séance
  prévue : {jour}, {nom} · faite » (`src/ecrans/Debrief.tsx`, ligne 106).
- **O-06** : signal compact « Déconseillé : douleur au coude déclarée » ; le code écrit « Déconseillé : douleur
  déclarée (coude) » (`src/donnees/bibliotheque/filtres.ts`, ligne 138 ; `src/regles/banque.ts`, ligne 92).
- **O-12, Ta salle** : couleurs et fourchettes modifiables. Le modèle a `SallePerso`, mais le Profil ne propose que la
  liste des salles connues (`src/ecrans/ProfilFormulaire.tsx`, ligne 125) ; aucun écran n’écrit de salle personnelle.
- **O-13** : la ligne « Les accents de tes phases ne sont pas tous choisis : l’app propose le niveau le plus guidé. »
  s’affiche avec une apostrophe droite (`src/donnees/niveaux.ts`, ligne 51) ; les textes affichés prennent
  l’apostrophe typographique.
