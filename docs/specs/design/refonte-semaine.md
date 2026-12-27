# Refonte de la semaine et de la page de séance (SEM-01)

État au 13/12/2026. Décision d'Arthur **H21** (`docs/decisions-phase-1.md`). Maquette validée par Arthur le 13/12 :
`maquette-semaine-390.png` et `maquette-seance-390.png` (dans ce dossier). Ce document précise ce qui change par rapport à
`organisation-par-usage.md` § 7.6 et § 7.7 et à `niveaux-de-detail.md` ; ces deux documents sont mis à jour en même temps.

> **Depuis le 27/12 (H42)**, le profil en barres (§ 2) et « Au programme » par parties (§ 4) sont remplacés par une rangée de carrés, un par
> exercice, et leurs noms : `organisation-par-usage.md` § 7.7 et `DESIGN.md` § 5.

## 0. Pourquoi

Retour d'Arthur : en niveau Simple, on ne comprend pas ce qui est proposé ; en Grandes lignes, on ne voit pas le nombre
d'exercices ; le bouton « Comme le cycle » ne sert à rien. Le problème vient des trois niveaux : la même séance se lisait
en une phrase, en parties ou en étapes selon le niveau.

**H21 : une seule façon de lire une séance, quel que soit son niveau.** Le niveau ne décide plus de ce qu'on lit dans le
plan ; il dit seulement comment la séance est guidée quand on la fait : « Pas à pas, avec le chrono » (détaillé) ou
« En bref, par parties » (grandes lignes). « Comme le cycle » disparaît de la séance.

Inspirations (rien n'est recopié, l'identité reste Topo) : le profil d'intensité de chaque séance (TrainingPeaks, Runna),
le nombre d'exercices sur la carte (Hevy, Strong), séance → exercices et séries (Lattice).

**Chaque information à un seul endroit (MECE).** La carte de la semaine dit quoi et combien ; la page de séance dit le
détail. Pas de phrase qui répète le nom, pas de durée répétée à deux niveaux.

## 1. Le résumé d'une séance (calculé, jamais stocké, R-8)

Nouvelle fonction pure `resumeDeSeance(seance, fiches)` dans `src/regles/resumes.ts` :

```ts
export type FamillePartie = 'Échauffement' | 'Effort principal' | 'Technique' | 'Antagonistes' | 'Retour au calme' | 'Complément'
export interface PartieResumee {
  titre: string                 // titre de la partie (famille, ou titre écrit à la main)
  famille: FamillePartie
  dureeMin: number
  intensite: 1 | 2 | 3 | 4     // hauteur du profil (§ 2)
  exercices: ExerciceResume[]   // les étapes de la partie ; sans étapes, l'exercice principal écrit
  consigne?: string             // seulement pour une partie écrite à la main
}
export interface ExerciceResume { titre: string; detail?: string; dureeMin?: number; ficheId?: string }
export interface ResumeSeance { dureeMin: number; nbExercices: number; parties: PartieResumee[] }
```

- **Parties** : avec des étapes, celles de `partiesDepuisEtapes` (on garde, pour chaque partie, la liste de ses étapes : la
  fonction est réécrite autour d'un regroupement commun `groupesDepuisEtapes`, sans changer son résultat). Sans étapes,
  les `parties` écrites ; leur famille est celle de leur exercice principal (même règle `familleDe`), sinon le titre s'il
  vaut un nom de famille, sinon « Complément ». Sans étapes ni parties : aucune partie.
- **Nombre d'exercices** : le nombre d'étapes ; sans étapes, le nombre de parties écrites qui ont un exercice principal.
  À 0, on ne l'affiche pas (« 1 h 30 » seul).
- **Durée** : `dureeVersionSolo` (inchangée).
- **Exercices d'une partie** (page de séance) :
  - `titre` : le titre de l'étape ; pour une partie écrite, le nom de la fiche de son exercice principal.
  - `detail` : le `resume` de l'étape, **sauf** s'il n'est qu'une durée (« 35 min », « 15 à 20 min ») ou s'il ne dit
    rien de plus que le titre : ses nombres, dans l'ordre, sont déjà ceux du titre (« Volume de blocs 4 × 4 » et
    « 4 blocs × 4 » : 4, 4 → caché ; « Antagonistes, 3 séries » et « 20 min » : caché parce que c'est une durée ;
    « Échauffement des doigts » et « 3 à 8 suspensions » : montré).
  - `dureeMin` : seulement si la partie a **plusieurs** exercices (sinon la durée de la partie suffit).
  - `ficheId` : l'origine de l'étape, pour ouvrir sa fiche.
- **Intensité** (hauteur du profil) : Échauffement et Retour au calme 1 ; Technique, Antagonistes, Complément 2 ;
  Effort principal 3 si la séance est légère, 4 si elle est dure.

## 2. Le profil d'une séance (composant `ProfilSeance`)

`src/composants/ProfilSeance.tsx` : une rangée de barres, une par partie, **largeur proportionnelle à la durée**, hauteur
selon l'intensité (1 → 30 %, 2 → 50 %, 3 → 70 %, 4 → 100 %). Couleurs (variables de `index.css` seulement, RU-18) :
Effort principal : la couleur de la séance (`--seance`, H25), l'encre à défaut ; Technique, Antagonistes, Complément `--filet-fort` ; Échauffement, Retour au calme `--filet`.
`role="img"` et un `aria-label` qui dit chaque partie et sa durée (« Profil : échauffement 35 min, effort principal
60 min, complément 10 min »). Taille : `compact` (34 px, carte de la semaine) ou normale (56 px, page de séance). Sans
partie, rien n'est rendu. Une ligne « Lire le profil » (légende, trois pastilles, « Largeur = durée, hauteur =
intensité. » en annotation sépia) se place au pied de la vue Semaine.

## 3. Vue Semaine (remplace § 7.6)

**Étroit, dans l'ordre** (premier écran à 390 : 4 blocs, RU-03) :
1. **En-tête** (un bloc) : mention « {cycle} · Phase {n} · {accent} » (+ BROUILLON) ; titre « Semaine {n} » et « sur
   {nbSemaines} » ; « {lundi} au {dimanche} · semaine de {charge|allégée…} » ; trois chiffres : **séances**, **au total**
   (durée), **faites** (« 1/3 »). Le compte des séances dures disparaît : chaque carte le dit.
2. **La frise du plan** (H25, à la place de la bande des 12 semaines) et « Semaine précédente » / « Semaine suivante » (un bloc).
3. Signaux d'arrêt en entier, puis le repli « Avertissements de la semaine » (inchangés, RU-04, RU-05).
4. **Les jours.** Pour chaque jour, son nom et sa date au-dessus (aujourd'hui en résine, « Lundi 14 · Aujourd’hui »).
   - **Séance à venir ou du jour** : une carte-bouton qui ouvre la page de séance : étiquettes qualité et dureté (pleine
     pour dure, contour pour légère), repère d'avertissements s'il y en a, nom en titre, « 1 h 45 · 4 exercices » en
     chasse fixe, profil compact. Aujourd'hui : bord résine.
   - **Séance faite, sautée, pas faite ou remplacée** : carte réduite à une ligne (fond papier, avec la case de la
     séance dessinée comme dans la frise, H25), nom en gras et « {Statut} · {qualité} · {dureté} ». Le statut n'est
     jamais caché (RU-04).
   - **Jour de repos** : « Repos » ; aujourd'hui ou à venir, un bouton « + » de 48 px (`aria-label` « Ajouter une
     séance, {jour} ») qui ouvre une **feuille** (RU-10) « Ajouter une séance, {jour} » avec « Ajouter une séance type »
     et « Séance vide ». Jour de repos passé : « Repos » seulement.
5. « Lire le profil ».

**Ce qui disparaît de la semaine** : l'action principale « Ajouter une séance » de l'en-tête (le « + » de chaque jour
la remplace, sur le jour qu'on choisit) ; aucune action principale sur la vue (RU-01 : 0 ou 1). « Lancer » n'y est pas :
la séance du jour se lance du carrefour ou de sa page.

**Large** (≥ 1 024 px, RU-07) : les fiches éditables restent ; l'en-tête prend les trois chiffres, chaque fiche montre
« {durée} · {n} exercices » et le profil sous son nom, et « Lire le profil » est au pied. L'action « Ajouter une séance »
de l'en-tête disparaît aussi : les boutons « Ajouter une séance type » et « Séance vide » de chaque jour libre restent.

## 4. Page de séance (remplace le haut de § 7.7 ; les actions restent celles de `ActionsSeance`)

Dans l'ordre :
1. « ← Semaine {n} », mention « {Jour} {date} · {statut} », titre, étiquettes qualité et dureté ; BROUILLON et la phrase
   du statut comme aujourd'hui (RU-04).
2. Avertissements de la séance, en entier (inchangés).
3. **Résumé** (un bloc) : trois chiffres **durée**, **exercices** (absent à 0), **effort prévu** (« 7/10 » ; sans effort
   écrit, la valeur par défaut `effortParDefaut`) ; puis le profil.
4. **Au programme** (titre h2) : pour chaque partie, une ligne « {pastille de sa couleur} {n} {titre} … {durée} », puis
   la liste de ses exercices (carte papier ; celle de l'effort principal en bord encre épais). Chaque exercice : titre,
   `detail` en dessous s'il existe, durée à droite si la partie en a plusieurs. Un exercice qui a une fiche est un bouton
   qui ouvre la fiche (même fenêtre que dans l'éditeur, `FicheDetail`) ; sinon c'est une ligne simple. Une partie écrite
   à la main montre sa consigne. Sans aucune partie : « Cette séance n’a pas encore d’exercices. » et « Modifier la
   séance » fait le reste.
5. **Version en groupe** : repli inchangé (« {n} objectifs »).
6. **Pendant la séance** : une ligne lue comme une information, « Changer » à côté (RU-03, réglage déjà choisi) :
   « Pendant la séance : pas à pas, avec le chrono. » ou « Pendant la séance : en bref, par parties. ». « Changer »
   ouvre dessous deux choix (`aria-pressed`) « Pas à pas, avec le chrono » et « En bref, par parties » ; choisir écrit
   `niveauDetail` de la séance (`detaille` ou `grandes_lignes`) par `changerNiveau`, sans rien effacer (R-9). Sans
   étapes, « Pas à pas » reste proposé mais la ligne dit « Cette séance n’a pas encore d’étapes : elle se fera en bref. »
   (niveau affiché = disponible, comme avant). Une séance enregistrée en `simple` se lit « en bref ».
7. Les actions (`ActionsSeance`, inchangées : « Faire cette séance maintenant », l'autre mode, « Déplacer », « Sauter
   cette séance »…) et « Modifier la séance ».

`ContenuFiche` n'est plus utilisé par la page de séance (il reste pour les autres écrans qui l'utilisent).

## 5. Éditeur de séance et fiche large (`FicheSeance`)

Le choix « Niveau » à quatre boutons (« Comme le cycle », Simple, Grandes lignes, Détaillé) devient le même choix à deux
boutons « Pendant la séance » (§ 4, point 6), à plat sur large et dans un repli « Pendant la séance : {choix} » dans
l'éditeur en page. Choisir « En bref » montre l'éditeur des grandes lignes (comme `grandes_lignes` aujourd'hui) ; « Pas à
pas » montre les étapes. Le niveau du cycle (création du cycle, vue Cycle) ne change pas dans cette tâche.

## 6. Ce qui ne change pas

Le modèle de données (aucun champ nouveau, aucune migration), le moteur de vérification, les écrans de séance, le
carrefour, les vues Cycle et Phase, `ActionsSeance` et « Avant de commencer ».

## 7. Vérification

- Tests : `resumeDeSeance` (séance type complète, séance en grandes lignes écrites, séance simple écrite, séance vide ;
  nombre d'exercices ; détail caché quand il n'est qu'une durée ou répète le titre ; durée d'exercice seulement à
  plusieurs) ; `partiesDepuisEtapes` inchangé (tests existants) ; `ProfilSeance` (largeurs, `aria-label`) ; vue Semaine
  étroite (carte, statut, « + » et sa feuille, pas d'action principale) ; page de séance (parties, exercices, « Pendant
  la séance », plus de « Comme le cycle »).
- `npm run build`, `npm run test`.
- Relevé d'UX (§ 2.1) à 390, 768 et 1280 px sur la vue Semaine et la page de séance.
