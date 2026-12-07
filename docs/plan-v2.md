# Plan v2 — Get me to 9a

Mis à jour le 07/12/2026. Feuille de route de l'app et organisation du travail. Ce qu'est l'app aujourd'hui et pourquoi : `docs/contexte.md`. Décisions : `docs/decisions-phase-1.md`. Tâches : `docs/backlog-v2.md`.

## 1. Ce que l'app doit permettre

| Besoin | Réponse |
|---|---|
| Préparer, faire et suivre son entraînement sur n'importe quel appareil | Tout se fait partout ; l'app se découpe par intention (Faire, Suivre, Préparer) et la largeur ne décide que de la mise en page (`docs/specs/design/organisation-par-usage.md`) |
| Construire son programme soi-même | Banque d'exercices filtrable, exercices personnels, constructeur de cycle ; le glisser-déposer est un plus sur grand écran, chaque geste a son bouton |
| Se faire aider sans perdre la main | Le générateur, puis l'assistant IA, proposent des brouillons expliqués et sourcés ; l'utilisateur modifie et valide. Toute proposition passe par les règles de sécurité codées |
| Retrouver ses données sur plusieurs appareils | Compte facultatif, synchronisation, usage hors ligne à la salle |
| Des périodes de 4 semaines | Cycle de 12 semaines = 3 phases de 4 semaines (3 de charge, 1 allégée et réglable) |
| Une Apple Watch | Impossible en app web (watchOS n'accepte pas les PWA) : app native en phase finale, optionnelle. Le moteur de séance reste indépendant de l'affichage pour la rendre possible |

## 2. Direction artistique

Identité propre « Topo », tirée de l'escalade (prises, magnésie, topos, cotations), inspirée de sisyf.com sans rien en reprendre : ni nom, ni logo, ni textes. Un rôle par couleur (action, relief, annotation, état) ; les couleurs de prises ne servent qu'à désigner les blocs ; fond clair lisible en salle ; chrono plein écran à fort contraste. Système complet : `docs/specs/design/DESIGN.md`.

## 3. Technique

Comptes Supabase (code à 6 chiffres par e-mail), données de chacun isolées, synchronisation au retour du réseau ; clé API Claude fournie par chaque utilisateur, gardée sur son appareil, jamais synchronisée ; moteur de séance indépendant de l'affichage et format de séance documenté (`docs/format-seance.md`) ; publication sur GitHub Pages. Détail : `docs/architecture-v2.md`.

## 4. Les livres de référence

*Escalade Training : les secrets de la planification* et *Escalade Training : 100 exercices spécifiques d'entraînement* (Kevin Arc et Hervé Di Domenico, Amphora) ; *Guide de l'alimentation du grimpeur* (Caroline Milenkovic-Messin). Arthur a les versions papier.
- Leur contenu n'est pas recopié (droits d'auteur).
- Chacun peut ajouter un exercice personnel avec une référence « livre, page ».
- L'assistant peut les citer par leur titre, sans en inventer le contenu.
- On s'appuie surtout sur la synthèse théorique (`docs/theorie-entrainement.md`), les méthodes reconnues (Hörst, Lattice, Bechtel, López, Anderson, MacLeod…) et la banque vérifiée à la source (`docs/verifications.md`).

## 5. Ce qui existe

Voir `docs/contexte.md` § 1 à 5 et le tableau « État » du `README.md`.

## 6. Phases

| Phase | Contenu | Fin de phase quand… | État |
|---|---|---|---|
| 0 à 2. Cadrage, spécifications, fondations | Plan, décisions, comptes, synchronisation, modèle de données v2, DA « Topo » | L'app tourne sur la nouvelle base | Faites (recette et Supabase reportées, F1) |
| 3. Construire son plan | Banque filtrable, exercices personnels, constructeur de cycle, générateur, avertissements en direct | Un plan complet se construit à la main | Faite |
| 4. Suivre le plan | « Aujourd'hui » affiche la séance prévue, les résultats remontent | — | Faite ; sa semaine réelle passe en fin de phase 4 bis |
| 4 bis. Organisation par usage | Tout sur tous les appareils : carrefour, quatre destinations, plan à toutes les largeurs, renseigner une séance après coup, lisibilité sur téléphone | Une semaine réelle se prépare et se suit sur le téléphone seul | **En cours** : AUD4B-06, puis la reprise d'une séance interrompue (vague 4b.8), puis la semaine réelle |
| 5. Assistant IA | Entraîneur virtuel : brouillon de cycle, de phase ou d'ajustement, expliqué et sourcé, toujours modifiable ; import d'un plan en fichier ; « Mes cycles » | Un plan se crée avec l'assistant puis se retouche à la main, à toutes les largeurs | — |
| 6. Bilans | Progression des cinq qualités, tests repères, comparaisons, dans l'espace Progression | Les tests de fin de phase s'affichent en courbes | — |
| 7. Mobilité et nutrition | Routines guidées ; repères d'alimentation simples | Les deux modules sont utilisables | — |
| 8. Apple Watch (option) | App native : chrono et passage d'étape au poignet | Décision séparée | — |

Chaque phase se termine par un audit et un essai réel par Arthur.

## 7. Organisation des agents

| Rôle | Modèle | Ce qu'il produit |
|---|---|---|
| Gérant | Opus 5.5 (conversation principale) | Tient le plan, distribue les tâches, relit chaque livraison contre sa spécification, fusionne, met en ligne, explique |
| Concepteurs (architecture, produit et DA, entraînement) | Opus, effort extra-élevé | Spécifications, décisions de conception, découpage en tâches autonomes, au début de chaque phase |
| Développeurs | Sonnet | Le code d'une tâche et ses tests, jusqu'à 3 en parallèle sur des fichiers distincts |
| Rédacteur, testeur | Sonnet | Textes, fiches, parcours automatisés |
| Auditeur | Fable (sinon Opus, effort élevé) | Audit de fin de phase : sécurité de l'entraînement, données, code |

- Un agent ne peut pas en lancer un autre : les concepteurs écrivent les tâches, le gérant les distribue.
- Chaque agent démarre sans mémoire : une tâche contient tout ce qu'il faut pour être faite seule.
- Les modèles chers travaillent au début et à la fin de chaque phase.

## 8. Pourquoi ce plan

Le plan v2 est né le 17/11 de tests avec des grimpeurs : ils voulaient construire leur programme eux-mêmes et le planifier, avec des comptes et un assistant. Il remplaçait la génération automatique de séances par le constructeur de plan et l'assistant. Le 30/11, Arthur a décidé que tout se ferait sur tous les appareils (H1) : la phase 4 bis a été ajoutée avant l'assistant. Le reste des raisons : `docs/contexte.md` § 8.
