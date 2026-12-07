# Consignes pour Claude sur ce dépôt

- **Lire d'abord `docs/contexte.md`** : ce qu'est l'app aujourd'hui, où elle en est, et pourquoi elle est comme ça. Il mène aux documents qui font foi.
- Ce qui fait foi : `docs/specs/design/organisation-par-usage.md` pour la navigation, la mise en page et l'UX (tout se fait sur tous les appareils, la largeur ne décide que de la mise en page) ; `docs/architecture-v2.md` pour la technique et les données (section 3) ; `docs/specs/entrainement/` et `docs/specs/niveaux-de-detail.md` pour l'entraînement ; `docs/decisions-phase-1.md` pour les décisions d'Arthur ; `docs/backlog-v2.md` pour les tâches. `docs/archives/` n'est plus une référence.
- Langue : interface, commentaires, noms de variables métier et messages de commit en français. Apostrophes typographiques (’) dans les textes affichés ; aucun texte affiché ne nomme un appareil.
- Le propriétaire est peu technique et lit le code pour progresser : noms clairs, commentaires courts qui expliquent le pourquoi, pas de sur-ingénierie.
- Une tâche à la fois ; chaque tâche se termine par un commit poussé et une ligne dans le tableau « État » du README.
- Design : identité « Topo » (`docs/specs/design/DESIGN.md`). Variables de `src/index.css` uniquement, une couleur par rôle, les couleurs de prises ne servent qu'à désigner les blocs ; boutons d'au moins 48 px, focus visible, un écran = une action principale. Le CSS propre à un écran va dans `src/styles/` (règle R-10 du backlog). Tout écran touché se vérifie à 390, 768 et 1280 px avec les règles RU-01 à RU-18.
- Données : rien de calculable n'est stocké ; toute écriture passe par `ecrire()`. Ne jamais renommer le dépôt, l'adresse, la base Dexie ni le projet Supabase `appli-escalade`.
- Sécurité de l'entraînement : avertir sans bloquer ; signaux d'arrêt jamais repliés ; valeurs par défaut prudentes ; l'assistant passe par les mêmes règles.
- Avant de livrer : `npm run build` et `npm run test` doivent passer.
- Modèles : pilotage sur Opus 5.5 ; conception, spécifications et découpage des tâches sur Opus, effort extra-élevé ; code, tâches mécaniques et tests sur Sonnet (Haiku n'est plus utilisé) ; audit d'un travail terminé sur Fable, sinon Opus effort élevé. Le gérant vérifie chaque livraison par rapport à sa spécification.
- Agents : réservés aux travaux indépendants ; les tâches qui touchent les mêmes fichiers se font l'une après l'autre.
