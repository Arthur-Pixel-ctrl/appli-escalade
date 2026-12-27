# Refonte : toute l’app autour de la frise

Demande d’Arthur du 26/12/2026 : refaire le reste de l’app dans l’esprit de la frise (H25), « l’idée centrale de l’app autour de laquelle on navigue, notre point d’ancrage du plan et de la méthode ». Ce document dit ce qu’on fait, pourquoi, et comment on vérifie. Il l’emporte sur `organisation-par-usage.md` là où les deux se contredisent.

## 1. Ce qui n’allait pas (relevé à 390 px, sur l’app en ligne)

- **Deux écrans pour la même chose.** Aujourd’hui et Plan montrent la même séance, le même calendrier et les mêmes avertissements, avec des mots et des boutons différents.
- **Trois vues pour le même plan.** Cycle, Phase et Semaine répètent ce que la frise montre déjà d’un coup d’œil.
- **Les signaux d’arrêt prennent la place de la séance.** Avec une seule douleur déclarée : un panneau rouge en tête, « 74 signaux d’arrêt », des numéros de semaine soulignés, une feuille à lire avant de commencer.
- **Un choix de trop.** « Je grimpe seul » ou « Je grimpe en groupe » est demandé à chaque séance, alors que la séance est déjà prévue.
- **Progression ne montre pas le calendrier**, alors que c’est là qu’on regarde le passé. Une séance libre n’apparaît nulle part sur la frise.

## 2. Ce qu’on fait

| Sujet | Décision | Origine |
|---|---|---|
| Une seule page | « Aujourd’hui » et « Plan » deviennent une page, **Plan**, qui s’ouvre au lancement. La barre passe à trois onglets : Plan, Progression, Profil. | Proposé par Claude, confirmé par Arthur le 26/12 |
| Plus de vues | Cycle, Phase et Semaine disparaissent. On touche la frise, une fenêtre s’ouvre. | Arthur |
| Signaux d’arrêt | Plus de panneau, de compte, de numéro rouge ni de feuille avant la séance. Les conseils du moteur sont dans une seule ligne fermée, « À savoir », sur la page d’une séance. | Arthur |
| Séance du jour | Un seul bouton principal, « Commencer la séance ». En second, « Remplacer par une séance libre » ouvre une fenêtre avec les options. | Arthur |
| « Stop, ça fait mal » | Reste **pendant l’effort**, partout en version discrète, au pied de l’écran : il termine la séance et note la douleur. Ce n’est pas un avertissement. « Mises en garde » et les douleurs restent dans Profil. | Lecture de Claude, à confirmer |
| Glisser-déposer | Disparaît avec les vues larges. Déplacer et Copier se font sur la frise, à toutes les largeurs. | Conséquence |

**Conséquence à connaître** : une douleur déclarée n’est plus rappelée au moment de commencer une séance. Elle compte toujours quand l’app propose un plan, et se lit dans « À savoir » et dans Profil. « À savoir » de la séance du jour contient aussi les contrôles du jour (forme, 48 h).

## 3. La page Plan

De haut en bas :

1. **En-tête** : mention « Samedi 26 décembre », titre « Semaine 6 sur 12 », bouton « Légende ».
2. **La frise** et sa légende de couleurs.
3. **La séance du jour** (`SeanceDuJour`) : une fiche, un bouton principal.
4. **Cette semaine** (`CetteSemaine`) : une ligne par séance de la semaine, qui ouvre sa fenêtre. Les couleurs de la frise y trouvent leur nom.
5. **Outils** : Exercices, Mes tests (H34), Entraîneur, Réglages du cycle.

À partir de 1 024 px : la frise sur toute la largeur, puis la séance du jour à gauche (7 colonnes) et « Cette semaine » avec les outils à droite (5 colonnes). Sans aucun cycle : pas de frise, la fiche dit « Pas encore de plan ».

### Ce qui s’ouvre quand on touche la frise

Une fenêtre à la fois (RU-10). Même contenu à toutes les largeurs : feuille du bas sous 600 px, fenêtre centrée au-dessus, et à partir de 1 024 px accrochée à droite (440 px) pour laisser voir la frise.

| On touche | La fenêtre montre |
|---|---|
| Une séance | L’essentiel, le profil, ‹ ›, et ses actions : voir, déplacer, revoir le débrief, renseigner |
| Un jour de repos | « Repos », et « Ajouter une séance » si le jour n’est pas passé ; un des 7 derniers jours : « Tu as grimpé ce jour-là ? » |
| Un numéro de semaine | Dates, type, chiffres, les 7 jours, ‹ ›, réglage du type et de la réduction |
| Une phase | La méthode : pourquoi cet accent, ses 4 semaines et leur charge, ce qui vient ensuite, changer l’accent, recopier sa première semaine. Les numéros sont ceux du cycle (5 à 8 pour la phase 2) |
| Un nom de cycle | Nom, dates, réglages, les 3 phases, points à travailler, Mes cycles, Nouveau cycle, Valider |

« Déplacer » (jusqu’à la fin de la phase) et « Copier » reviennent à la frise, où l’on touche le jour voulu. Tant qu’aucune fenêtre n’a été ouverte, une ligne sous la frise dit : « Touche un jour, une semaine ou une phase pour l’ouvrir. »

« Voir la séance » ouvre sa page (`PageSeance`), à toutes les largeurs désormais ; « Modifier la séance » ouvre l’éditeur.

### Les états de la séance du jour

| État | Titre | Bouton principal | Second |
|---|---|---|---|
| Séance prévue | nom de la séance | Commencer la séance | Remplacer par une séance libre |
| Faite | Séance faite | Revoir le débrief | |
| Remplacée aujourd’hui | Séance libre faite | Revoir le débrief | Faire quand même la séance prévue |
| Repos, ou sautée | Repos | aucun ; la prochaine séance en ligne-bouton | Faire une séance libre |
| Brouillon | Ton cycle est en brouillon | Finir mon cycle (ouvre la fenêtre du cycle) | Faire une séance libre |
| Pas encore commencé | Ton cycle commence le… | Faire mon bilan, sinon Faire une séance libre | |
| Fini | Ton cycle est fini | Préparer le cycle suivant | Faire une séance libre |
| Aucun | Pas encore de plan | Préparer mon cycle | Faire une séance libre |
| Réception | Ton plan arrive… | Faire une séance libre | |

Restent, sous la fiche et discrets : Forme du jour, rappel du bilan, séance pas faite (« Je l’ai faite : la renseigner »), invitation au compte. Au-dessus : la séance pas terminée.

### La fenêtre « Séance libre »

Trois options au plus, chacune lance la séance en un toucher. La première suit l’habitude notée dans Profil.

- **Seul** : un échauffement, puis tu notes tes blocs.
- **En groupe** : tu notes tes blocs.
- **En groupe, avec les objectifs du jour** : seulement si la séance du jour a une version en groupe ; elle compte comme la séance prévue.

### L’écran d’une séance libre (H32, 27/12)

Le même seul et en groupe (`SeanceBlocs`), et pour les objectifs de groupe d’une séance prévue :

- **En tête** : « Seul » ou « En groupe », « Séance libre », les minutes et le nombre de blocs.
- **Échauffement** (seul) : ouvert au départ, « C’est fait » ou « Passer » ; ensuite une ligne, qui le rouvre au toucher.
- **Tes blocs** (`SaisieBlocs`, `CarteBlocs`) : une ligne par couleur de la salle, une case par bloc. Case pleine = enchaîné, contour = pas encore ; le chiffre dit les essais, l’éclair le flash. Les cases sont en encre : la couleur de prise reste dans sa pastille.
- **« + »** ouvre la fenêtre « Bloc bleu » : les essais, puis « Pas encore » ou « Flashé » / « Enchaîné ». **Toucher une case** rouvre la même fenêtre pour ajouter des essais, corriger, ou « Retirer ce bloc ».
- **« Lancer un repos »** (3 min seul, 4 min en groupe), « Terminer la séance », « Stop, ça fait mal » (pas pendant l’échauffement, sauf si un bloc est déjà noté).
- Avec un objectif, sa couleur conseillée porte le mot « Conseillée » ; au-delà de ses essais, la fenêtre prévient sans bloquer.

« Renseigner une séance » montre la même carte pour une séance libre (facultatif), et le débrief la montre en lecture, avec « enchaînés / tentés » par couleur.

Une séance libre faite le jour même remplace **tout de suite** la séance prévue (avant, il fallait attendre le lendemain). S’il y a le choix, elle remplace celle du jour avant celle de la veille. Un bilan ne remplace rien. Remplacée aujourd’hui, la séance prévue peut encore être faite, déplacée ou sautée.

## 4. Progression et Profil

- **Progression** : la même frise en tête, avec une barre de charge par semaine sous les cases. Une case faite ouvre son débrief, une case passée non faite ouvre « Renseigner », les autres ne répondent pas. Puis le résumé, « Renseigner une séance », la liste.
- **Séance libre sur la frise** : un jour sans séance prévue où l’on a grimpé a sa case, pleine, couleur encre. La légende le dit.
- **Profil** : même en-tête et mêmes espacements que les deux autres pages ; rien d’autre ne change.

## 5. Règles de cohérence (vérifiées sur chaque écran)

1. Un écran, une action principale en résine. Dans une fenêtre aussi.
2. Un mot par chose : « séance libre », « Commencer la séance », « Voir la séance », « Déplacer », « Revoir le débrief ».
3. Une fenêtre a un titre, une croix, se ferme au retour du système et rend le focus.
4. Hors de « Mises en garde », de la déclaration d’une douleur et des erreurs de saisie : aucune surface rouge (`niveau="arret"`).
5. Boutons de 48 px, texte de 16 px dans les champs, rien qui déborde de 360 à 1 280 px.

## 6. Découpage du travail

| Lot | Contenu | Fichiers |
|---|---|---|
| A | Fenêtres semaine, phase, cycle, jour de repos ; textes de la méthode | nouveaux fichiers de `src/ecrans/plan/`, `src/styles/plan-fenetres.css`, `Feuille.tsx` |
| B | Séance du jour, séance libre, cette semaine ; page, aperçu et actions d’une séance ; règle de remplacement | `src/ecrans/SeanceDuJour.tsx` et voisins, `src/donnees/plan.ts` |
| C | Frise (cycle, séances libres, charge), légende, Progression, Profil ; panneaux rouges hors du Plan | `Frise.tsx`, `frise.outils.ts`, `Progression.tsx`, `Debrief.tsx`, `FicheDetail.tsx`… |
| D | Assemblage : `Plan.tsx`, navigation, suppression des anciennes vues | après A, B et C |
| E | Relecture complète par un agent d’audit, corrections, documents | après D |

A, B et C se font en parallèle, sur des fichiers séparés. D et E viennent après.

## 7. Contrats entre les lots

```ts
// src/ecrans/plan/fenetres.ts : une seule fenêtre ouverte à la fois, par construction.
export type Fenetre =
  | { type: 'jour'; date: DateISO; seanceId?: string }
  | { type: 'semaine'; numero: number }
  | { type: 'phase'; ordre: 1 | 2 | 3 }
  | { type: 'cycle' } | { type: 'objectifs' } | { type: 'mes-cycles' } | { type: 'legende' }

// Lot A. Chaque fenêtre rend elle-même sa <Feuille cote>. Aucune ne lit ni n’écrit la base, sauf JourDeRepos (lireContexte).
FenetreSemaine({ cycle, phases, seances, realisees, aujourdhui, numero, onFermer, onSemaine(numero), onJour(date, seanceId?), onPhaseOuverte(ordre), onChangerPhase(phase) })
FenetrePhase({ cycle, phases, seances, aujourdhui, ordre, onFermer, onOrdre(ordre), onSemaine(numero), onChangerPhase(phase), onChangerSeances({ ecrites, retirees }) })
FenetreCycle({ cycle, phases, seances, objectifs, aujourdhui, nombreDeCycles, champsNonRenseignes, onFermer, onChangerCycle(cycle), onNiveau(niveau, effacer), onPhaseOuverte(ordre), onObjectifs(), onMesCycles(), onNouveauCycle(), onOuvrirProfil? })
ChoisirObjectifs // sorti de VueCycle.tsx, mêmes props, dans son fichier ; avec objectifsDuCycle() et ObjectifChoisi
JourDeRepos({ cycle, phases, date, aujourdhui, onAjouter(seance: SeancePlanifiee) }) // le contenu, sans la Feuille
copier.outils.ts : joursPourCopier(seances, cycle, aujourdhui): DateISO[] ; copierAuJour(source, date, cycle, phases, maintenant, id): SeancePlanifiee | null
Feuille : nouvelle prop facultative `cote` (accrochée à droite à partir de 1 024 px)

// Lot B
SeanceDuJour({ profil, onCompte, onLancer, onOuvrirDebrief, onOuvrirBilan?, onRenseigner(seancePlanifieeId), onVoirSeance(seance), onFinirCycle(), onPreparer(), onSeanceLibre(seance?), seanceGardee?, onTerminerSeanceGardee?, onReprendreSeanceGardee?, onAbandonnerSeanceGardee?, reprisePerdue? }) // lit ses données par useDonneesDuJour
FenetreSeanceLibre({ seance?, habituel, onLancer(demande), onFermer })
CetteSemaine({ cycle, phases, seances, realisees, aujourdhui, onSeance(seance) })
ApercuSeance, PageSeance, ActionsSeance : `habituel` disparaît ; `onSeanceLibre()` apparaît ; PageSeance reçoit aussi `onCopier()`

// Lot C
Frise : `semainesAvecArret` disparaît ; `onSemaine`, `onPhase`, `onCycle(cycleId)` facultatifs (absents : du texte, pas des boutons) ;
        `joursActifs?: ReadonlySet<DateISO>` (les autres cases ne répondent pas, sans être grisées) ; `charges?: ReadonlyMap<DateISO, number>` (lundi → charge)
```

## 8. Ce que l’audit a changé (26/12)

Deux relectures (données ; UX et cohérence), 36 points corrigés. Les plus importants :
- **Une modification du plan pouvait se perdre** quand beaucoup d’enregistrements se suivaient (déjà le cas avant la refonte) : un seul enregistrement à la fois désormais (`fileEcritures.ts`).
- L’app laissée ouverte la nuit restait sur la séance de la veille : une seule date du jour (`useAujourdhui`).
- « Renseigner une séance » se rouvrait tout seul après le débrief.
- Mêmes fenêtres, mêmes mots et mêmes numéros de semaine partout ; « Mes cycles » et « Points à travailler » compris.

Ce qui n’existe plus, volontairement : le glisser-déposer, « Je garde ce choix » et les corrections en un clic des avertissements, « La faire en groupe » pour une séance à venir, les avertissements de semaine, de phase et de cycle. Ce qui reste à faire : `docs/backlog-v2.md`, « Suites de la refonte ».

## 9. Vérification avant livraison

- Chaque état du § 3, chaque fenêtre, Progression, Profil, séance libre lancée puis débriefée : à 390, 768 et 1 280 px ; débordement à 360 et 1 024 px ; aucune erreur de console.
- Avec une douleur déclarée : aucun rouge en dehors des endroits permis (§ 5, règle 4).
- Les fonctions d’avant sont toutes retrouvées : ajouter, déplacer, copier, recopier une semaine, sauter, annuler le saut, retirer, modifier, renseigner, valider, nouveau cycle, mes cycles, entraîneur, exercices.
- `npm run test`, `npm run build`, `npm run lint`.
