# Décisions d'Arthur en vigueur

Mis à jour le 26/12/2026. Seules les décisions en vigueur figurent ici, avec leur raison quand elle a été donnée. Les codes (A1, B1…, H10) sont ceux qu'emploient le backlog et les spécifications ; les codes absents (B7, B11, B12, G1, H6) ont été remplacés par H1 ou H9, ou n'étaient que des étapes. Vue d'ensemble et « pourquoi » : `docs/contexte.md`.

## Produit et organisation de l'app

| # | Décision | Pourquoi |
|---|---|---|
| H1 | **Tout se fait sur tous les appareils** (téléphone, iPad, ordinateur). Séparation **par intention** : Faire (suivre sa séance), Suivre (renseigner ses séances, voir sa progression), Préparer (plan avec l'entraîneur ou sur mesure ; plus tard, import d'un plan en fichier). Accueil carrefour avec la séance du jour à un toucher. La largeur ne décide que de la mise en page | Choix d'Arthur du 30/11 |
| H2 | **Lisibilité sur téléphone** : moins d'informations à la fois, le reste replié ou à dérouler, règles d'UX d'une app moderne, cohérence entre les tailles d'écran | — |
| H4 | **Les mêmes destinations partout** ; « Exercices » est une page du Plan. Quatre à l'origine (Aujourd'hui · Plan · Progression · Profil), trois depuis H26 | Cinq entrées dont deux longues ne tiennent pas lisiblement à 360 px |
| H5 | **Une séance renseignée après coup compte** dans les quotas et la règle des 48 h ; les 48 h partent de l'heure où elle est renseignée ; hors plan, un effort de 7 ou plus en fait une séance dure | Sinon elle échapperait aux règles ; choix prudent |
| H8 | **Signaux d'arrêt regroupés** dans les vues de plusieurs semaines : **remplacée par H28** (26/12) | Constat I-1 de l'audit de fin de phase 4 bis |
| H10 | **Reprendre une séance interrompue** là où elle en était si l'app se ferme, avant la semaine réelle | La seule parade était de la saisir après coup |
| H13 | **Un plan qui change n'est jamais un échec** (08/12) : le statut « Manquée » devient « Pas faite » ; nouveau statut « Remplacée » quand une séance libre est faite le même jour ou le lendemain ; le résumé de Progression compte les séances et la régularité (« {r} semaines d’affilée avec au moins une séance »), plus de ratio « faites sur prévues » ; aucun écran ne dit qu'une série s'est arrêtée. Fait avant la semaine réelle | Philosophie d'entraînement, principe 2 : on optimise la régularité, pas l'obéissance au plan |
| B2 | Inscription sur une **liste d'invités** tenue par Arthur | Offre gratuite limitée, app entre amis |
| B3 | **Usage sans compte** conservé : tout marche sur l'appareil, sans partage ni copie de sécurité | — |
| B4 | **Transparence** : l'app dit qu'Arthur, administrateur du serveur, peut techniquement voir les données | Honnêteté envers les amis |

## Entraînement

| # | Décision | Pourquoi |
|---|---|---|
| H11 | **La poutre est un objectif qu'on choisit, les doigts restent entretenus** (08/12) : la poutre n'est générée que si elle est choisie (profil, et fenêtre « Nouveau cycle ») ; par défaut, choisie seulement avec une expérience de poutre « régulière ». Sans poutre, les doigts sont entretenus chaque semaine par du bloc dur à réglettes, et l'accent doigts reste choisissable | Philosophie, principe 6 : la force des doigts varie trop d'une personne à l'autre pour être imposée ; principe 7 : tout entretenir |
| H12 | **La technique est l'accent proposé de la phase 1** (08/12), avec une séance dure gardée chaque semaine (bloc limite, ou traction avant un an), une séance technique sur terrain exigeant et la grille technique remplie au début et à la fin de la phase. Choix assumé qui s'écarte de « la force d'abord » des sources | Philosophie, principe 5 : l'habileté d'abord, entre 7a et 7c elle tranche souvent ; principe 1 : le progrès doit se voir |
| H14 | **Chaque cycle s'ouvre par un bilan de départ** (08/12), une série de tests physiques faite **avant** le cycle, hors plan : aucune séance n'est placée, l'app rappelle de le faire à la création du cycle et sur Aujourd'hui, sans jamais bloquer. Le bilan de fin d'un cycle sert de bilan de départ au suivant s'il a moins de 4 semaines. Batterie et règles : `regles-planification.md` A.5 | Philosophie, principe 1 : le progrès doit se voir, en comparant le début et la fin du cycle. Hors plan, pour garder le format de 12 semaines (choix d'Arthur) |
| H15 | **Deux philosophies de plan au choix à la création du cycle** (08/12) : « Linéaire, une qualité après l'autre » (chaque phase travaille une seule qualité, dans un ordre fixe) et « Accent tournant » (une qualité mise en avant, les autres entretenues, ce que fait l'app jusqu'ici). Le linéaire est présélectionné au premier cycle, l'accent tournant ensuite ; toujours modifiable. L'objectif daté n'est plus une philosophie à part : c'est une option qui suit la logique linéaire et ajoute l'affûtage | Arthur veut des philosophies proposées clairement, et garder le linéaire pour un plan simple ; les sources réservent le linéaire aux débutants et conseillent le conjugué aux intermédiaires (Rucci), sans essai chez des grimpeurs |
| H16 | **En linéaire, un filet minimal plutôt que tout entretenir** (08/12) : chaque semaine de charge garde la technique à chaque séance, une séance dure (bloc limite ; traction et gainage avant un an de pratique) et les antagonistes ; les autres qualités ne sont pas entretenues. Le principe « tout entretenir » (principe 7) ne vaut que pour l'accent tournant | Garder la simplicité du linéaire sans laisser décrocher le niveau en bloc, défaut reproché au linéaire long (retours sur le plan des Anderson) |
| H17 | **La philosophie « en blocs » (López, ATR) est remise à plus tard** (08/12) : notée au backlog (PHI-04), à spécifier après une recherche dédiée | Elle vise des grimpeurs avancés et ses règles (durées, qualités compatibles, effets résiduels) ne sont pas écrites |
| F3 | La bibliothèque est une **banque d'exercices** où le générateur, puis l'assistant, piochent selon objectifs, séances par semaine, prérequis et douleurs | — |
| F4 | **Trois niveaux de détail**, même structure (cycle de 12 semaines, 3 phases, séances avec type, dureté, durée) : Simple, Grandes lignes, Détaillé | — |

| F5 | Un niveau par défaut pour tout le cycle, **choisi à la création du cycle**, modifiable séance par séance, à toutes les largeurs (dans la fiche de la séance et l'en-tête du cycle) | — |
| F6 | Pas de niveau imposé : la proposition dépend de l'objectif (des accents) | — |
| F7 | Une séance « dure » écrite à la main sans exercice de la banque compte comme une **séance dure ordinaire**, pas comme un effort maximal | — |
| F2 | Recherche B21 : les 15 recommandations de l'audit sont validées (tests jamais placés dans une séance générée, conditions strictes des tests maximaux, repères Lattice affichés comme repères, tests de fin de cycle pour la courbe seulement, zones « hanche » et « cheville », échauffement court réservé aux séances non maximales, bidoigts à 8 tenues au départ, module hanches de 12 min, école de vol courte en voie, une fiche de chute en bloc 50-80-100 cm hors génération, rappel de sécurité du bloc, jeux de groupe sans élimination, 1 séance de résistance en voie par semaine en profil bloc, objectif « planche complète » retiré, arqué doux au mur jamais automatique) | Audit `docs/archives/recherche-b21/audit.md` |
| G2 | **Douleurs déclarées et datées**, seule source des règles (S-04 à S-06, J-03, J-05) ; plus de question « Une douleur en ce moment ? » dans le profil | Sans date, ni J-05 ni S-06 ne peuvent jouer ; deux sources prêtaient à confusion |
| B13 | Une phase peut avoir la **technique** pour accent | Souvent ce qui limite autour du 7A |
| B14 | Repères de traction (différents selon le sexe dans les sources) pas affichés par défaut ; repère au choix dans le profil | — |
| B16 | 5e séance de la semaine **sans grimpe** (renforcement, mobilité) | — |
| B17 | Effort prévu par défaut : 7 pour une séance dure, 4 pour une légère, modifiable | — |
| B18 | Plafond de poutre selon l'ancienneté (Bechtel) affiché en information, pas en avertissement | — |
| B19 | Séances à la maison sans version groupe | — |
| B20 | Objectif « blocs durs » ramené à **3 blocs × 4 essais** | — |
| C | L'assistant ne prête **jamais à un livre** une affirmation non vérifiée | Une démonstration attribuait à tort la règle des 48 h à un livre |

## Écrans et design

| # | Décision | Pourquoi |
|---|---|---|
| A1 | Direction visuelle **« Topo »** (carnet de salle, fond craie, fiches vissées, rubalise), vert pétrole pour l'action | — |
| A2 | L'app s'appelle **« Get me to 9a »** ; dépôt, adresse, base et projet gardent `appli-escalade` | Les données des téléphones dépendent de ces noms |
| B8 | **Fond clair** ; thème sombre du soir reporté | Lisibilité en salle |
| B9 | **« Phase »**, pas « Bloc », pour les périodes de 4 semaines | Ne pas confondre avec un bloc d'escalade |
| B10 | La **forme du jour** est gardée et alimente les contrôles du jour | — |
| H18 | (13/12) **Moins d'informations par écran** : « Nouveau cycle » devient une suite d'écrans, une question par écran (début, séances par semaine, phases), puis un récapitulatif où chaque choix se lit en une ligne avec « Changer » ; le niveau de détail et le nom sont proposés, pas demandés. Partout, ce qui est déjà choisi se lit comme une information, ses choix n'apparaissent qu'après « Changer » ; le facultatif n'apparaît pas d'office. Profil sur deux colonnes en grand écran, douleurs en une ligne quand il n'y en a pas, exercices exigeants à la demande (les tractions viennent du bilan de départ) | Après la semaine d'essai, Arthur trouvait la création d'un cycle trop dense : trop de choix d'un coup, des informations répétées, on ne distinguait plus ce qu'on lit de ce qu'on choisit ; un utilisateur abandonnerait |
| H19 | (13/12) **« Stop, ça fait mal » seulement pendant l'effort** : sur le chrono, les étapes d'essais ou de chrono, une séance en bref une fois démarrée, la séance en groupe et le bilan ; plus pendant l'échauffement ni le retour au calme. La douleur se signale toujours aux trois questions de fin | Le grand bouton brique prenait trop de place sur chaque écran de séance |
| H20 | (13/12) **Les objectifs spécifiques deviennent ceux du cycle** (« À travailler pendant le cycle », deux au plus), choisis une fois dans la vue Cycle parmi ceux qui vont avec les accents de ses phases, et non plus phase par phase. Ils sont enregistrés sur chaque phase, parce que le moteur de vérification les lit par phase | Une liste par phase répétait la même question trois fois ; un point à travailler se suit sur tout le cycle |
| H21 | (13/12) **Une seule façon de lire une séance**, quel que soit son niveau : dans la semaine, qualité, dureté, durée, nombre d'exercices et profil d'intensité ; sur sa page, les parties et leurs exercices. Le niveau dit seulement comment elle est guidée quand on la fait (« pas à pas, avec le chrono » ou « en bref, par parties ») ; « Comme le cycle » disparaît. Chaque information à un seul endroit (`docs/specs/design/refonte-semaine.md`) | En Simple on ne comprenait pas ce qui était proposé ; en Grandes lignes on ne voyait pas le nombre d'exercices ; « Comme le cycle » ne servait à rien |
| H22 | (13/12) **En séance libre et en groupe, « Stop, ça fait mal » devient discret** : un bouton second brique au pied de l'écran, plus le grand bouton collé en tête ; le grand bouton reste sur le chrono et les étapes d'effort d'une séance du plan | Après H19, Arthur le trouvait encore trop présent dans la séance libre |
| H23 | (13/12) **L’entraîneur passe d’abord par le copier-coller avec le compte Claude de chacun** : l’app prépare une demande en un seul texte, on la colle dans une conversation Claude, puis on recolle la réponse dans l’app, qui la vérifie comme avant. L’appel direct avec une clé API (C-06, déjà en ligne) reste en option dans le Profil. Sans clé, ni coût affiché ni choix du modèle ; la relance devient un message de correction à coller dans la même conversation (`assistant-ia.md` D.11) | Arthur a un forfait Claude Pro et ne veut pas payer de crédit API en plus ; le forfait ne couvre pas les appels d’une app externe |
| H24 | (13/12) **Le temps de suspension du bilan se prend sur 20 mm**, au poids du corps, jusqu’à l’échec, à la place de 30 mm. Le test sur 30 mm reste dans la banque : un bilan de fin dont le départ s’est fait sur 30 mm le reprend, pour comparer le même bord (UX-06, `regles-planification.md` A.5) | À 7A, tenir sur 30 mm dure longtemps et mesure surtout l’endurance ; 20 mm est le bord de référence des tests de doigts. Le test reste sans lest ni poutre choisie (H11) |
| H25 | (26/12) **Le plan se lit comme un vrai calendrier sur une seule ligne** : une colonne par semaine, une case par jour, une couleur par type de séance avec sa légende, une couleur par cycle, et une fenêtre pour les détails d’une séance. Les mois se distinguent par un fond alterné, les cycles par leur nom et un trait. Résistance et endurance forment une seule famille à deux nuances. Le rythme (3 séances par semaine) reste celui du plan construit. Le reste de l’app reprend ces couleurs. | Retour d’Arthur, d’après son calendrier « Explore les programmes 2027 » : plus simple sur téléphone, peu chargé, on comprend vite où on en est. Maquettes validées en trois tours. Les couleurs exactes, la taille des cases et l’ouverture du Plan sur la frise sont des choix de réalisation, à ajuster à l’usage |
| H26 | (26/12) **La frise est le point d’ancrage du plan et de la méthode.** Plus de vues Aujourd’hui, Cycle, Phase, Semaine : une page Plan, et une fenêtre par chose qu’on touche (jour, semaine, phase, cycle). La fenêtre d’une phase explique sa méthode. **Confirmé par Arthur le 26/12, sur proposition de Claude** : « Aujourd’hui » et « Plan » deviennent une seule page, donc trois onglets (Plan · Progression · Profil) | Demande d’Arthur : « l’idée centrale de l’app autour de laquelle on navigue » ; la différence entre aujourd’hui, semaine et cycle « n’est plus d’actualité » |
| H27 | (26/12) **Plus de choix « seul » ou « en groupe » pour la séance prévue** : « Commencer la séance », et en second « Remplacer par une séance libre », dont les options s’ouvrent toujours dans une fenêtre. Une séance libre remplace la séance prévue le jour même, tout de suite ; un bilan ne remplace rien | Demande d’Arthur : la séance est déjà prévue, le choix était de trop |
| H28 | (26/12) **Plus aucun avertissement d’arrêt qui prend de la place** : ni panneau, ni compte, ni repère rouge, ni feuille avant de commencer. Les conseils du moteur, y compris ceux du jour, tiennent dans une ligne fermée, « À savoir », sur la page d’une séance. Conséquence : une douleur déclarée n’est plus rappelée au moment de commencer ; elle compte toujours quand l’app propose un plan | Demande d’Arthur : ils « ne font que prendre de la place ». Remplace H8 |
| H29 | (26/12) **« Stop, ça fait mal » reste, en version discrète partout** (bouton second au pied de l’écran, pendant l’effort seulement). **Lecture de Claude, à confirmer par Arthur** | Ce bouton termine la séance et note la douleur : ce n’est pas un avertissement. Étend H22 au chrono, à la séance prévue et au bilan |
| H30 | (26/12) **Déplacer et Copier se font sur la frise**, à toutes les largeurs ; « Déplacer » va jusqu’à la fin de la phase. Le glisser-déposer disparaît avec les tableaux qui le portaient | Un seul geste pour tout le monde ; conséquence de H26 |
| H31 | (26/12) **Les exercices se présentent en carte**, avec la grammaire de la frise : une ligne par type, une colonne par durée, une case par exercice, le matériel en filtre. Les filtres « preuve » et « partenaire » disparaissent : la fiche les dit, et la recherche trouve un niveau de preuve | Demande d’Arthur, maquette validée (« C’est super »). Avant, 94 fiches se suivaient sur une trentaine d’écrans de téléphone |

## Technique et comptes

| # | Décision | Pourquoi |
|---|---|---|
| B1 | Connexion par **code à 6 chiffres** reçu par e-mail, pas par lien | Sur iPhone, le lien s'ouvre dans Safari, qui ne partage pas sa mémoire avec l'app installée |
| A3 | Les codes partent d'une **adresse Gmail dédiée** | Gratuit, plutôt qu'un nom de domaine (environ 10 € par an) |
| B5 | Assistant, avec une clé (option depuis H23) : **Haiku par défaut**, Sonnet en option | Coût par brouillon environ 15 fois plus faible (estimation à revérifier) |
| B6 | Avec une clé (option depuis H23) : coût estimé **affiché avant chaque demande** | Chacun paie avec sa clé |
| F1 | Recette de la phase 2 et mise en place réelle de Supabase **reportées** ; Arthur les lancera quand il voudra | — |

## Méthode

| # | Décision | Pourquoi |
|---|---|---|
| G3 | Tâches mécaniques et tests confiés à **Sonnet** ; Haiku n'est plus utilisé | À trois reprises, un agent Haiku a créé un rappel automatique malgré une interdiction écrite |
| H3 | Ordre : tri, cadrage du pivot, carrefour et plan en version étroite, semaine réelle sur le téléphone, puis phase 5 (entraîneur virtuel, import d'un plan) | — |
| H7 | `CLAUDE.md` tient les consignes des agents : l'organisation par usage fait foi, R-10, vérification à 390, 768 et 1280 px | — |
| H9 | La **semaine réelle** sur le téléphone seul commence quand la vague 4b.7 et la reprise d'une séance (H10) sont en ligne | Il ne reste alors que trois précautions au lieu de sept |
