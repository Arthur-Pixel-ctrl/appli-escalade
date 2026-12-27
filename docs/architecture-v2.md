# Architecture v2 — Get me to 9a

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Il fait foi pour la technique et les données ; la section 3 (modèle de données) est la référence des types, des tables et de ce qui est calculé. La navigation, la mise en page et l'UX sont dans `docs/specs/design/organisation-par-usage.md`, les tâches dans `docs/backlog-v2.md`. L'app s'appelle « Get me to 9a » ; le dépôt, l'adresse, la base Dexie et le projet Supabase gardent le nom `appli-escalade` (A2) : les données des appareils en dépendent.

## 0. Les décisions en bref

| Sujet | Décision | Pourquoi, en une phrase |
|---|---|---|
| Service de comptes et de données | **Supabase**, offre gratuite, région Europe (Paris) | Gratuit pour quelques dizaines de personnes, sécurité par utilisateur écrite en SQL lisible, aucune dépendance propriétaire forte (c'est du PostgreSQL). |
| Hors ligne | **L'appareil reste la source de vérité** (Dexie). Le serveur est une copie de sauvegarde et de partage entre appareils | L'app marche hors ligne ; la synchronisation s'ajoute au stockage, elle ne le remplace pas. |
| Forme des données sur le serveur | **Une seule table `documents`** : un enregistrement local = une ligne (type, id, contenu JSON) | Un seul jeu de règles d'accès, un seul code de synchronisation, aucune modification du serveur quand le modèle évolue. |
| Conflits | **La dernière modification gagne, document par document** (comparaison de `modifieLe`) | Simple à expliquer ; un utilisateur travaille le plus souvent sur un appareil à la fois (§ 2.5). |
| Connexion | **Code à usage unique reçu par e-mail** (6 chiffres), sans mot de passe (B1) | Sur iPhone, l'app installée ne partage pas sa mémoire avec Safari : un lien e-mail connecterait Safari, pas l'app (§ 2.4). |
| Inscriptions | **Liste d'invités** tenue par Arthur (table `invites`, § 3.3 ; B2) | Offre gratuite limitée, app entre amis. |
| Envoi des e-mails | **SMTP personnalisé obligatoire** : une **adresse Gmail dédiée** avec mot de passe d'application (A3) | L'envoi intégré de Supabase n'écrit qu'aux membres de l'équipe du projet, 2 messages par heure. |
| Sans compte | Tout marche sur l'appareil, sauvegarde par fichier (B3) | Le compte est un plus, jamais une obligation. |
| Appareils | Même code, **une seule mise en page** : tout se fait sur tous les appareils, la largeur ne décide que de la disposition (H1, § 6) | Pas de deuxième app à maintenir. |
| Assistant IA (phase 5) | Appel direct du navigateur à l'API Claude avec la clé de l'utilisateur, en-tête `anthropic-dangerous-direct-browser-access: true`, réponse **JSON au format `ReponseAssistant`** (`docs/specs/entrainement/assistant-ia.md` D.4), vérifiée par le code ; à toutes les largeurs, la clé restant sur l'appareil où elle est saisie | Seul moyen sans serveur ; la clé reste sur l'appareil. |
| Modèle IA par défaut | **Claude Haiku 5.5** (`claude-haiku-5-5`), Sonnet 5.5 en option ; **coût estimé affiché avant chaque demande** (B5, B6) | Environ 0,01 $ par brouillon de cycle contre environ 0,15 $. |
| Séance en cours | **Gardée sur l'appareil** (table `appareil`, clé `seanceEnCours`), jamais synchronisée ni exportée (H10, § 3.4) | Si le système ferme l'app, la séance se reprend là où elle en était ; elle appartient à l'appareil où elle se joue. |
| Apple Watch | Moteur de séance en TypeScript pur (`src/moteur/` + `src/chrono/sequence.ts`), séances planifiées **autonomes** (étapes recopiées), format documenté avec des exemples de référence | Une future app native lira les mêmes documents par la même API et rejouera les mêmes calculs. |

## 1. Schéma des composants

```
                  ┌────────────────── Une seule app (PWA React, GitHub Pages) ───────────────────┐
  Téléphone,      │  Une seule mise en page (src/miseEnPage/) : quatre destinations ;            │
  iPad,     ─────►│  la largeur ne choisit que la disposition                                    │
  ordinateur      │                    │                                                         │
                  │                    ▼                                                         │
                  │  Écrans (src/ecrans/) ──── lisent / écrivent ────┐                           │
                  │        │                                         ▼                           │
                  │        ▼                                 Données (src/donnees/)              │
                  │  Moteur de séance                        stockage.ts : ecrire()              │
                  │  (src/moteur/, src/chrono/sequence.ts)           │                           │
                  │  TypeScript pur, sans React              Dexie / IndexedDB, sur l'appareil : │
                  │                                          tables synchronisées + aEnvoyer ;   │
                  │  Moteur de vérification (src/regles/)    etatSynchro et appareil, jamais     │
                  │  fonctions pures                         synchronisées (clé API, séance      │
                  │                                          en cours)                           │
                  │                                                  │                           │
                  │                                  Synchronisation (src/synchro/) : pousser    │
                  │                                  les aEnvoyer = 1, tirer depuis le curseur,  │
                  │                                  dernière modification gagne                 │
                  │                                                  │                           │
                  │  Assistant (src/assistant/, phase 5) ──┐         │                           │
                  └────────────────────────────────────────│─────────│───────────────────────────┘
                                                           │         │ HTTPS, clé publiable
                                         HTTPS, clé de     │         │ + jeton de session
                                         l'utilisateur     ▼         ▼
                                             api.anthropic.com     Supabase (Paris)
                                                                   Auth (code e-mail)
                                                                   Table documents + RLS
                                                                     ▲
                                                                     │ même API REST (phase 8, en option)
                                                             App Apple Watch native
```

Une seule mise en page (`src/miseEnPage/MiseEnPage.tsx`) : chaque appareil fait tout (préparer, faire, suivre) et la largeur ne choisit que la disposition (§ 6).

Règles de dépendance :
- `src/moteur/` et `src/chrono/sequence.ts` n'importent ni React, ni Dexie, ni Supabase, ni un écran (vérifié par `src/moteur/independance.test.ts`).
- `src/synchro/` ne connaît pas les écrans.
- Les écrans n'appellent jamais Supabase directement : ils écrivent dans Dexie par `ecrire()`, la synchronisation fait le reste.

## 2. Comptes et synchronisation

Le code des comptes et de la synchronisation est en ligne. La mise en place réelle du projet Supabase est reportée (F1) : Arthur la lancera quand il voudra (§ 9). Sans configuration Supabase, l'app reste en mode local (§ 4.3).

### 2.1 Choix du service

Vérifié sur les pages officielles le 17/11/2026 (sources au § 12). **Supabase est retenu** : l'offre gratuite suffit au groupe (500 Mo de base, 50 000 utilisateurs actifs par mois, 5 Go de trafic, 2 projets) ; les règles d'accès sont du SQL lisible (« la ligne appartient à `auth.uid()` ») ; la connexion par code e-mail est intégrée ; c'est du PostgreSQL standard (export SQL et auto-hébergement possibles : on reste libre de partir). Rien n'est intégré pour le hors ligne : on garde Dexie et on écrit une synchronisation courte, testable sans réseau et lisible par Arthur (§ 2.3).

Écartés : **Dexie Cloud**, excellent techniquement mais payant dès le 4e ami (3 utilisateurs en gratuit, puis à partir de 3 € par mois pour 25 places) et serveur propriétaire ; **Firebase**, 5 e-mails de connexion par lien et par jour en gratuit, un lien sans code inutilisable dans l'app iPhone installée, et un cache hors ligne qui remplacerait Dexie ; **PocketBase**, un serveur à administrer.

**Points de vigilance Supabase**
1. **Envoi d'e-mails** : l'envoi intégré refuse toute adresse qui n'est pas membre de l'équipe du projet et se limite à 2 messages par heure. Il faut brancher un serveur SMTP (§ 9, étape 5). Ensuite la limite démarre à 30 messages par heure, réglable.
2. **Mise en pause après 7 jours d'inactivité** : grâce au stockage local, l'app continue de marcher (séances, chrono, saisie) ; seule la synchronisation s'arrête jusqu'à ce qu'Arthur relance le projet dans le tableau de bord (« Restore project »). Le lundi et le jeudi, GitHub Actions appelle la fonction `ping()`, qui ne lit aucune donnée (`.github/workflows/reveil-supabase.yml`, F2-15) ; son efficacité est à confirmer à l'usage.
3. **Pas de sauvegarde automatique en gratuit** : chaque appareil garde une copie complète, et l'export JSON reste disponible.
4. **Clés** : Supabase remplace les anciennes clés `anon` / `service_role` (fin 2026) par une **clé publiable** `sb_publishable_…` et une **clé secrète** `sb_secret_…`. L'app n'utilise que la clé publiable.

### 2.2 Principe : local d'abord

- Dexie est la base de l'app. Tout se lit et s'écrit localement, sans attendre le réseau.
- Chaque document d'une table synchronisée porte un drapeau local `aEnvoyer` (1 = modifié depuis le dernier envoi, 0 = à jour). Ce drapeau n'est jamais envoyé au serveur.
- Toutes les écritures passent par une seule fonction, `ecrire(table, document)` dans `src/donnees/stockage.ts`. Elle pose `versionFormat: 1`, `modifieLe = maintenant` (et `creeLe` à la création), `aEnvoyer = 1`, puis prévient l'app qu'une synchronisation est souhaitée. À la première écriture, elle demande au navigateur de garder les données (`navigator.storage.persist()`) ; un refus ne fait jamais échouer l'enregistrement.
- Seules la montée de version de la base (§ 4.1), la synchronisation et le lien du compte (`src/synchro/`), l'import d'une sauvegarde (§ 8) et la reprise d'un ancien profil (§ 4.4) écrivent sans `ecrire()`, parce qu'elles gardent les dates d'origine ; celles qui changent des documents préviennent l'app de la même façon.
- Les suppressions sont **douces** : `supprimer(table, id)` pose `supprimeLe`, `modifieLe` et `aEnvoyer = 1`. Le document reste, masqué partout (`lireTous`, `lireUn`). Sans cela, un autre appareil ne saurait pas qu'il a été supprimé.
- Sans compte, les documents restent en `aEnvoyer = 1` : à la première connexion, tout part d'un coup (§ 4.2).

### 2.3 Le cycle de synchronisation

Fonction `synchroniser(serveur, userId)` dans `src/synchro/synchro.ts`. Une seule exécution à la fois ; sans serveur (pas de configuration Supabase), elle ne fait rien.

1. **Pousser** : lire, dans chaque table synchronisée, les documents `aEnvoyer = 1`. Les envoyer par paquets de 100 (`upsert` sur la table `documents`). Après succès, remettre `aEnvoyer = 0` **seulement si `modifieLe` n'a pas changé entre-temps** (sinon la modification faite pendant l'envoi serait oubliée). Un paquet refusé est renvoyé document par document : un document refusé (identifiant trop long, contenu trop gros) garde `aEnvoyer = 1`, est noté dans `etatSynchro` (`refuses`) et ne bloque pas les autres.
2. **Tirer** : demander au serveur les lignes dont `recu_le` (heure de réception par le serveur) est postérieure au **curseur** moins 60 secondes de marge, par paquets de 500, triées par `recu_le`. Pour chacune, appliquer la règle de fusion (§ 2.5) ; un type inconnu (écrit par une version plus récente de l'app) est ignoré. Le nouveau curseur (la plus grande `recu_le` reçue) est enregistré dans `etatSynchro` une fois la page appliquée.
3. Si au moins un document local a changé, émettre l'événement « données changées » : les écrans ouverts se relisent.

L'envoi et la réception sont indépendants : un envoi qui échoue n'empêche pas de recevoir. Une erreur est notée en français dans `etatSynchro` (`derniereErreur`).

**Quand synchroniser** (`src/synchro/automatique.ts`) : à l'ouverture de l'app si une session existe et que l'appareil est lié à ce compte ; au retour du réseau (événement `online`) ; quand l'app revient au premier plan ; 3 secondes après une écriture locale ; toutes les 5 minutes tant que l'app est visible. Jamais d'attente bloquante : l'interface ne dépend pas de la synchronisation.

**Indicateur** dans l'écran Compte : « À jour il y a 2 min », « 3 modifications en attente d’envoi », « Hors ligne : tes données sont sur l’appareil et partiront au retour du réseau », « Échec : … (nouvel essai automatique) ». Une mention courte (`etatSynchroCourt`) existe pour l'en-tête.

### 2.4 Connexion : un code reçu par e-mail

**Sur iPhone, l'app installée sur l'écran d'accueil et Safari ne partagent ni cookies ni stockage, et iOS ne sait pas ouvrir une PWA depuis un lien** : toucher un lien e-mail connecterait Safari, pas l'app (B1). Supabase envoie le même e-mail pour un lien ou un code : il suffit que le modèle d'e-mail contienne `{{ .Token }}`. On utilise donc partout le code :

1. Écran Compte : champ e-mail → `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`.
2. L'utilisateur reçoit un code (6 chiffres, valable 1 heure, un nouvel envoi possible toutes les 60 secondes). L'app accepte de 6 à 10 chiffres, au cas où ce réglage changerait.
3. Il le saisit dans l'app → `supabase.auth.verifyOtp({ email, token, type: 'email' })` → session ouverte.
4. La session est gardée par supabase-js dans le stockage du navigateur et renouvelée automatiquement. Hors ligne, elle reste ; la synchronisation attend le réseau.

Le même parcours sert sur tous les appareils : un seul écran à construire et à tester. Client créé avec `{ auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }` (`src/compte/client.ts`). Les erreurs du service sont traduites en français (`messageErreur`, `src/compte/session.ts`).

### 2.5 Conflits : règle et explication

**Règle** : pour un même document (même type, même identifiant), la version qui a le `modifieLe` le plus récent gagne, entière. Pas de fusion champ par champ.
- Sur l'appareil : fonction pure `decider(local, distant)` (`src/synchro/fusion.ts`) → `'prendre_distant'` si le local n'existe pas ou si `distant.modifieLe > local.modifieLe`, sinon `'garder_local'`. L'import d'une sauvegarde suit la même règle (§ 8).
- Sur le serveur : un déclencheur refuse d'écraser une ligne par une version plus ancienne (§ 3.3). Deux appareils qui poussent dans le désordre ne peuvent donc pas faire reculer une donnée.

**Pourquoi c'est suffisant ici** : tout appareil écrit le plan (cycles, phases, séances, exercices personnels) et le journal (H1), mais un utilisateur travaille le plus souvent sur un appareil à la fois.
- Une séance réalisée est un nouveau document, jamais modifié ailleurs.
- Le statut d'une séance planifiée (« faite », « manquée »…) **n'est pas stocké** : il se déduit d'une séance réalisée qui la cite, de `sauteeLe` et de la date (§ 3.5). Faire une séance ne modifie donc jamais la séance planifiée.
- Déplacer une séance (champ `date`) ou la sauter (`sauteeLe`) réécrit le document `SeancePlanifiee` entier.
- Si deux appareils modifient hors ligne le même document (une séance, le profil, les réglages), la modification la plus récente gagne entière : l'autre est perdue. Risque accepté : rare, visible (« Ce plan a changé sur un autre appareil. »), réparable à la main. Sans compte, rien de cela n'arrive : tout se fait sur un seul appareil.

**Phrase affichée dans l'aide** (écran Compte) : « Si tu modifies la même chose sur deux appareils sans réseau, c’est la modification la plus récente qui est gardée. »

Limite connue : la comparaison utilise l'horloge de l'appareil. Une horloge très fausse peut faire perdre une modification ; les appareils sont aujourd'hui réglés automatiquement.

## 3. Modèle de données v2

Vocabulaire (B9) : la période de 4 semaines s'appelle **« Phase »** à l'écran et `PhaseCycle` dans le code (table `phases`, champ `phaseId`) ; `Phase` seul est déjà le nom d'une phase du chrono (`src/chrono/sequence.ts`). « Bloc » ne désigne qu'un bloc d'escalade (`BlocGrimpe`). Le moteur de vérification garde ses noms internes (`mesocycleOrdre`, semaine `decharge`) : la conversion se fait dans les passerelles (C-01, `src/regles/passerelles.ts`).

Deux règles : rien de calculable n'est stocké (§ 3.5) ; toute écriture passe par `ecrire()` (§ 2.2).

### 3.1 Ce qui vit où

| Donnée | Où | Synchronisée |
|---|---|---|
| Banque d'exercices : les protocoles de la bibliothèque (87 fiches au 07/12, dont 9 tests) | Code (`src/donnees/bibliotheque/`), versionnée | Non (publiée avec l'app) |
| Catalogues : séances types, semaines types du générateur, objectifs de groupe, objectifs spécifiques, tests repères | Code (`src/donnees/`), versionnés | Non |
| Salles préréglées | Code (`src/donnees/salles.ts`) | Non |
| Profil (avec prérequis, jours disponibles, repère de traction, lieux) | Dexie `reglages`, id `profil` | Oui |
| Réglages (règles de sécurité réglables, modèle de l'assistant) | Dexie `reglages`, id `reglages` | Oui |
| Cycles, phases, séances planifiées | Dexie `cycles`, `phases`, `seancesPlanifiees` | Oui |
| Objectifs spécifiques d'une phase | Dexie `objectifsSpecifiques` | Oui |
| Exercices personnels | Dexie `exercicesPerso` | Oui |
| Salles personnelles (ou préréglage modifié) | Dexie `salles` | Oui |
| Séances réalisées | Dexie `seancesRealisees` | Oui |
| Forme du jour | Dexie `formes` | Oui |
| Douleurs déclarées, datées | Dexie `douleurs` | Oui |
| Résultats des tests repères (phase 6) | Dexie `resultatsTests` | Oui |
| État de la synchronisation (curseur, compte lié) | Dexie `etatSynchro` | **Jamais** |
| Clé API Claude, préférences de l'appareil, **séance en cours** (H10) | Dexie `appareil` | **Jamais**, ni exportée |

Tout appareil écrit toutes les tables synchronisées (H1) ; la règle de conflit est celle du § 2.5. Les tables de suivi (`formes`, `douleurs`, `resultatsTests`) existent depuis la version 3 de la base ; `resultatsTests` reste vide jusqu'à la phase 6. **Le serveur n'a rien à changer.**

### 3.2 Types TypeScript (côté appareil)

Fichier `src/moteur/types.ts` — ce que le moteur de séance sait exécuter : la `Forme` de la bibliothèque, complétée d'une durée et d'une origine.

```ts
import type { Forme, Preuve, Qualite } from '../donnees/bibliotheque/types.ts'

/** Réglages propres d'une étape dans un plan : les trois clés lues par le moteur de vérification. */
export interface ReglagesEtape { series?: number; reposS?: number; dureeMin?: number }

/** Une étape prête à être exécutée : tout ce qu'il faut pour l'afficher et lancer le chrono. */
export type EtapeSeance = Forme & {
  id: string            // unique dans la séance : "echelles", "bloc-limite-2"
  titre: string
  resume: string        // "9 échelles", "40 min"
  consigne: string
  dureeMin: number      // durée indicative, repos compris (réglage dureeMin déjà appliqué)
  preuve?: Preuve
  // D'où vient l'étape. Information seulement : l'étape est autonome, elle ne relit jamais la bibliothèque.
  // Les réglages sont déjà appliqués à la forme (séries du chrono, repos) ; ils sont gardés ici comme trace.
  origine?: { source: 'bibliotheque' | 'perso'; refId: string; reglages?: ReglagesEtape }
  objectifSpecifiqueId?: string  // l'étape est le module d'un objectif spécifique de la phase
  note?: string                  // courte note affichée : « Semaine allégée : niveau flash plutôt que projet. »
}

/** Une séance guidée en solo. */
export interface SeanceGuidee { nom: string; etapes: EtapeSeance[] }

/** Un objectif de groupe : un défi global suivi par un compteur. */
export interface ObjectifGroupe {
  libelle: string
  cible: number
  couleurConseillee?: string
  compte: 'blocs_notes' | 'flashs'
  // Bornes et intention, reprises du catalogue OG-xx (seances-types.md, C.1). Toutes facultatives.
  modeleId?: string              // "OG-01"
  ficheReference?: string        // protocole solo équivalent : les marqueurs de l'objectif s'en déduisent (jamais stockés)
  blocs?: number
  essaisMaxParBloc?: number      // borne de sécurité affichée pendant la séance
  ecartCotation?: [number, number]
  reposConseilleS?: number
  accents?: Qualite[]            // qualités que l'objectif travaille
}

/** Une séance en groupe. */
export interface SeanceGroupe { nom: string; reposConseilleS: number; objectifs: ObjectifGroupe[] }

/** Un bloc grimpé et noté pendant une séance en groupe. */
export interface BlocGrimpe {
  couleur: string
  essais: number
  resultat: 'flash' | 'enchaine' | 'non_enchaine'
  objectif: number // position de l'objectif en cours au moment de la saisie
}
```

Fichier `src/donnees/profil.ts` — le profil du grimpeur. Un profil plus ancien est complété à la lecture par `completerProfil` (valeurs de `PROFIL_VIDE`).

```ts
export type ZoneDouleur = 'doigts' | 'poignet' | 'coude' | 'epaule' | 'hanche' | 'genou' | 'cheville' | 'dos' | 'autre'
export type JourSemaine = 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi' | 'dimanche'
export type LieuEntrainement = 'salle_bloc' | 'salle_voie' | 'maison' // où la personne s'entraîne (F3)

export interface Profil {
  prenom: string
  disciplinePrincipale: 'bloc' | 'voie'
  niveauBloc: string                    // cotation Fontainebleau, "7A"
  niveauVoie: string                    // cotation française, "6c"
  objectif: string
  anneesPratique: number
  experiencePoutre: 'aucune' | 'occasionnelle' | 'reguliere'
  poutreChoisie?: boolean               // (H11) : la poutre fait partie de mes objectifs ; absent = oui si experiencePoutre vaut 'reguliere', sinon non ; valeur effective : poutreEffective() (src/donnees/profil.ts)
  poidsCorpsKg: number | null           // facultatif ; tests en % du poids du corps ; jamais envoyé à l'assistant
  pointsFaibles: string
  seancesParSemaine: number
  grimpeSouventEnGroupe: boolean        // donne le mode habituel (bouton principal d'Aujourd'hui)
  salleHabituelleId: string
  // Prérequis des protocoles exigeants. null = pas encore renseigné : compte comme « non rempli », par prudence.
  tractionsStrictes: number | null      // nombre maximal de tractions strictes d'affilée
  tient15sSur25mm: boolean | null       // tient 15 s sur une réglette de 25 mm, poids du corps
  majeur: boolean | null                // 18 ans révolus : lest et pan Güllich
  grimpeEnTete: boolean | null          // sait grimper et chuter en tête
  joursDisponibles: JourSemaine[]       // vide = pas renseigné ; sert au placement des séances et à l'assistant
  repereTraction: 'aucun' | 'hommes' | 'femmes' // repère Lattice facultatif dans les bilans, 'aucun' par défaut (B14)
  lieux: LieuEntrainement[]             // filtre la banque (corde, maison) ; vide = pas renseigné : salle de bloc
                                        // seulement, par prudence. Saisie : D-20
  // Pas de zones de douleur : une douleur est une DouleurDeclaree datée (G2) ; celles d'un ancien profil sont reprises (§ 4.4).
}
```

Fichier `src/donnees/modele.ts` — les documents enregistrés. Il ne contient que des types et des constantes.

```ts
import type { Contexte, Forme, Marqueur, Prerequis, Qualite } from './bibliotheque/types.ts'
import type { Profil, ZoneDouleur } from './profil.ts'
import type { BlocGrimpe, EtapeSeance, ObjectifGroupe, SeanceGuidee } from '../moteur/types.ts'
import type { Salle } from './salles.ts'

export type DateISO = string      // "2026-11-17", jour local
export type Horodatage = string   // "2026-11-17T18:32:00.000Z"

/** Les cinq qualités physiques. */
export type QualitePhysique = 'doigts' | 'traction_gainage' | 'puissance' | 'resistance' | 'endurance'
export const QUALITES_PHYSIQUES: QualitePhysique[] = ['doigts', 'traction_gainage', 'puissance', 'resistance', 'endurance']
/** L'accent d'une phase : une qualité physique, ou la technique (B13). */
export type AccentPhase = QualitePhysique | 'technique'
export type Durete = 'dure' | 'legere'
/** Note de 1 à 5 de la forme du jour : 1 = mauvais, 5 = très bon ; « rouge » = 1 ou 2. */
export type Note5 = 1 | 2 | 3 | 4 | 5
/** Ce que montre une séance (F4, F5) ; il ne change que l'affichage (règle R-9 du backlog). Voir docs/specs/niveaux-de-detail.md. */
export type NiveauDetail = 'simple' | 'grandes_lignes' | 'detaille'
export const NIVEAUX_DETAIL: NiveauDetail[] = ['simple', 'grandes_lignes', 'detaille'] // du moins au plus détaillé

/** Champs communs à tout document enregistré et synchronisé. */
export interface Document {
  id: string
  versionFormat: 1          // forme du document ; augmentera si un champ change de sens
  creeLe: Horodatage
  modifieLe: Horodatage     // la règle « dernière modification gagne » compare ce champ
  supprimeLe?: Horodatage   // suppression douce : le document reste, masqué
}

// ——— Profil et réglages (table `reglages`, deux documents à identifiant fixe) ———

export type ProfilEnregistre = Profil & Document & { id: 'profil' }

export interface Reglages extends Document {
  id: 'reglages'
  // Valeurs choisies par l'utilisateur pour les règles de sécurité réglables (dechargeActive est un booléen).
  // Les clés, valeurs par défaut et plages sont dans le code des règles (REGLES_PAR_DEFAUT, E-01) ;
  // une valeur absente, hors plage ou du mauvais type est ignorée.
  reglesSecurite: Record<string, number | boolean>
  assistantModele?: string              // absent = modèle par défaut (§ 5.4) ; sert seulement avec une clé
  assistantMode?: 'copier_coller' | 'cle' // absent = 'copier_coller' (H23, assistant-ia.md D.11)
}

// ——— Plan ———

/** Trace d'un brouillon proposé par l'assistant et gardé par l'utilisateur (affichée, jamais exécutée). */
export interface TraceAssistant {
  modele: string
  demandeLe: Horodatage
  demande: string          // ce que l'utilisateur a demandé
  explication: string      // le pourquoi, en clair
  sources: string[]        // "López : 48 h entre deux séances sur une même préhension" ; un livre : son titre seul
}

export interface Cycle extends Document {
  nom: string
  debut: DateISO                 // toujours un lundi
  nbSemaines: number             // 12 par défaut ; moins en mode objectif daté (A1-12)
  seancesParSemaine: number
  etat: 'brouillon' | 'valide'   // un brouillon n'apparaît jamais dans Aujourd'hui ; « Valider le cycle » (D-14)
  objectif?: { libelle: string; date?: DateISO }  // avec une date : mode « objectif daté » (calculé, § 3.5)
  abandonneLe?: DateISO          // arrêté avant la fin ; le cycle reste dans l'historique
  assistant?: TraceAssistant
  niveauDetail?: NiveauDetail    // niveau par défaut, choisi à la création (O-13) ; absent = 'detaille'
  philosophie?: 'lineaire' | 'accent_tournant' // choisie dans O-13 (H15), modifiable ; absent = 'accent_tournant' (`philosophieEffective`)
  avertissementsGardes: string[] // clés des avertissements repliés par « Je garde ce choix » (C-01)
}

export interface SemainePlan {
  numero: 1 | 2 | 3 | 4
  type: 'charge' | 'allegee' | 'affutage' | 'transition' // affûtage : objectif daté (A1-9) ; transition entre deux cycles (A1-4)
  reductionPct?: number          // allégée et affûtage : 40 à 60 %, 50 par défaut (A1-3, A4-9)
}

/** Une phase de 4 semaines. Sa date de début n'est pas stockée : debut du cycle + (ordre − 1) × 28 jours. */
export interface PhaseCycle extends Document {
  cycleId: string
  ordre: 1 | 2 | 3
  accent: AccentPhase | null     // null = pas encore choisi dans le constructeur
  semaines: SemainePlan[]        // 4 : 3 de charge puis 1 allégée par défaut
  note?: string
}

export interface ObjectifSpecifique extends Document {
  phaseId: string                // 0 à 2 par phase (A7-1) ; la liste d'une phase se lit par cet index
  libelle: string                // "Renforcer les bidoigts"
  modeleId?: string              // objectif du catalogue des objectifs spécifiques (C-02), s'il en vient
  indicateur?: { nom: string; unite: string; depart?: number; cible?: number }
}

/** Une partie d'une séance en grandes lignes, écrite à la main : « Échauffement · 20 min ». */
export interface PartieSeance {
  titre: string                  // « Bloc limite sur réglettes »
  dureeMin: number               // 5 à 180
  principal?: { source: 'bibliotheque' | 'perso'; refId: string } // exercice principal : ses marqueurs et prérequis comptent dans les règles
  consigne?: string              // une phrase, 120 caractères au plus
}

/** Version solo d'une séance planifiée : étapes complètes, recopiées à la création. */
export interface VersionSolo extends SeanceGuidee {
  durete: Durete                 // choisie par l'utilisateur (défaut proposé par les règles)
  effortPrevu?: number           // 1 à 10 ; absent = 7 si dure, 4 si légère (B17)
  recommandation?: string        // une ligne (120 caractères au plus) ; recopiée de la séance type, ou écrite ; absente = calculée
  parties?: PartieSeance[]       // 1 à 5, écrites à la main ; absentes = calculées depuis les étapes (jamais stockées)
  // `etapes` peut être vide pour une séance écrite à la main. Pas de champ `marqueurs` :
  // ils se calculent depuis les fiches citées par origine.refId.
}

/** Version groupe : objectifs globaux, et un mini-bloc solo facultatif. */
export interface VersionGroupe {
  nom: string
  durete: Durete
  effortPrevu?: number
  dureeMin?: number              // durée annoncée (« 1 h 30 ») : non calculable pour une séance de groupe
  reposConseilleS: number
  objectifs: ObjectifGroupe[]    // 1 à 3
  miniBloc?: { moment: 'avant' | 'apres'; etapes: EtapeSeance[] }
  // L'échauffement en commun n'est pas stocké : l'écran le rappelle toujours (seances-types.md, convention groupe).
}

export interface SeancePlanifiee extends Document {
  cycleId: string
  phaseId: string
  semaine: 1 | 2 | 3 | 4
  date: DateISO
  qualite: Qualite               // dominante, choisie (peut être 'technique' ou 'mobilite')
  solo: VersionSolo
  groupe: VersionGroupe | null   // null = pas de version groupe proposée (séance à la maison, B19)
  seanceTypeId?: string          // séance type du catalogue d'origine ("ST-DOI-02"), information
  variante?: string
  niveauDetail?: NiveauDetail    // remplace celui du cycle pour cette séance ; absent = celui du cycle
  sauteeLe?: Horodatage          // l'utilisateur a choisi de la sauter (page de séance ou fiche, C-05)
  // Pas de `avertissementsVus` : les avertissements gardés sont sur le cycle.
}

// ——— Journal ———

export interface EtapeRealisee {
  titre: string
  statut: 'faite' | 'passee' | 'a_faire'
  refId?: string                 // origine.refId de l'étape planifiée
}

/** Compatible avec les séances déjà enregistrées : tous les champs ajoutés en v2 sont facultatifs. */
export interface SeanceRealisee extends Document {
  date: DateISO                     // le jour où elle a été faite : renseignée après coup (U-02), ou jour du début (§ 3.4, D-4) ;
                                    // `creeLe` reste l'heure de l'enregistrement
  mode: 'solo' | 'groupe' | 'libre' // 'libre' = séance libre seul ; une séance libre en groupe garde 'groupe', sans
                                    // seancePlanifieeId ni objectifs (D-22) : passerelles, bilans et débrief comptent 'libre' comme du solo
  nom: string
  durete: Durete
  dureeMin: number
  effortPercu: number               // 1 à 10
  peau: 1 | 2 | 3                   // 1 abîmée, 2 limite, 3 bonne
  douleur: boolean
  etapes: EtapeRealisee[]
  objectifs: { libelle: string; cible: number; fait: number }[]
  blocs: BlocGrimpe[]
  seancePlanifieeId?: string        // absent = séance hors plan
  salleId?: string
  qualite?: Qualite
  marqueurs?: Marqueur[]            // instantané des marqueurs de la version exécutée : servent aux quotas et aux 48 h
}

// ——— Bibliothèque personnelle ———

export type LivreReference = 'planification' | 'cent_exercices' | 'alimentation' | 'autre'
export const LIVRES: Record<LivreReference, string> = { /* titres complets, ci-dessous */ }

/** Un exercice créé par l'utilisateur. Même forme d'exécution qu'un protocole : le moteur le joue pareil. */
export type ExercicePerso = Document & Forme & {
  nom: string
  qualite: Qualite
  resume: string
  consigne: string
  dureeMin: number
  // null = pas encore qualifié (S-19). Le formulaire traduit les réponses « oui / non / je ne sais pas »
  // en marqueurs, « je ne sais pas » comptant comme « oui ».
  marqueurs: Marqueur[] | null
  contreIndications: ZoneDouleur[]
  prerequis?: Prerequis          // mêmes conditions qu'un protocole
  contexte?: Contexte            // terrain, partenaire…
  reposEntreEffortsS?: number    // règle S-15
  prerequisNote?: string
  reference?: { livre: LivreReference; titreAutre?: string; page?: string } // "Escalade Training, p. 84"
}

/** Une salle créée par l'utilisateur. Même identifiant qu'un préréglage = elle le remplace pour lui. */
export type SallePerso = Document & Salle

// ——— Suivi ———

/** Forme du jour (B10, C-03). Identifiant = la date : une seule forme par jour, même sur deux appareils. */
export interface FormeDuJour extends Document {
  date: DateISO
  sommeil: Note5
  fatigue: Note5
  courbatures: Note5
  douleur: Note5
  peau: Note5
  heuresSommeil?: number
}

/** Une douleur déclarée, datée (G2, C-04) : seule source des douleurs. Aucune information médicale libre. */
export interface DouleurDeclaree extends Document {
  date: DateISO
  zone: ZoneDouleur
  niveau: 'alerte' | 'reduction' // alerte = au moins un signe d'arrêt coché (regles-planification.md, A.8)
  signes: string[]               // exactement des libellés de SIGNES_ARRET (src/donnees/douleurs.ts) : les signes de A.8
                                 // dans les mots des mises en garde ; aucun autre texte n'est accepté. Ils ressortent tels quels dans S-05
  resolueLe?: DateISO
}

/** Résultat d'un test repère (phase 6, C-08). Unité et sens de progrès viennent du catalogue des tests. */
export interface ResultatTest extends Document {
  testId: string
  date: DateISO
  valeur: number
  cote?: 'gauche' | 'droite'
  note?: string
}
```

Une douleur déclarée naît dans les trois questions ou dans Profil (C-04), au premier lancement (une par zone cochée, datée du jour, sans signe : G2-01), ou par la reprise d'un ancien profil (identifiant `reprise-profil-{zone}`, § 4.4).

**Livres.** Le titre complet des livres est une constante de code (`LIVRES`), pas une donnée : `planification` → « Escalade Training : les secrets de la planification (K. Arc, H. Di Domenico, Amphora) », `cent_exercices` → « Escalade Training : 100 exercices spécifiques d’entraînement (K. Arc, H. Di Domenico, Amphora) », `alimentation` → « Guide de l’alimentation du grimpeur (C. Milenkovic-Messin) », `autre` → « Autre ouvrage » (titre dans `titreAutre`). Aucun contenu des livres n'est recopié : seulement titre et page. L'app et l'assistant ne prêtent jamais à ces livres une affirmation que nous n'avons pas vérifiée (décision C) : ils les citent par leur titre, comme lecture conseillée.

**Pourquoi les séances planifiées recopient leurs étapes** : modifier la bibliothèque ne réécrit jamais le passé ; une future app de montre lit une séance sans connaître la bibliothèque ; un appareil exécute une séance créée ailleurs avec une version plus récente de l'app. Ce n'est pas une valeur « calculable » au sens du modèle : c'est un instantané figé, comme une photocopie datée. Taille estimée : 3 Ko par séance, environ 300 Ko par cycle. Les **marqueurs**, eux, ne sont pas recopiés dans la version : ils servent seulement aux règles, qui tournent sur l'appareil avec la bibliothèque ; la montre n'en a pas besoin pour exécuter.

**Niveaux de détail** (F4, F5 ; `docs/specs/niveaux-de-detail.md`, § 1). Le niveau ne change que l'affichage de la version solo ; rien n'est effacé quand il change. Une séance tirée d'une séance type ou du générateur garde toujours ses étapes complètes et recopie sa `recommandation` (instantané, comme les étapes). Seules les séances écrites à la main en simple ou en grandes lignes ont `etapes: []` ; elles portent alors `recommandation` et `parties` (une seule partie en simple, qui donne la durée et l'exercice principal). Les champs sont facultatifs : un document ancien se lit en « détaillé ». La version groupe ne change pas.

### 3.3 Schéma côté serveur (Supabase / PostgreSQL)

Une seule table de documents, plus la liste d'invités. Chaque document local devient une ligne ; le serveur ne lit pas le contenu, il le garde.

Fichier `supabase/migrations/0001_documents.sql` (sa recette : `supabase/verification.sql`) :

```sql
-- Les documents de chaque utilisateur : une ligne par enregistrement de l'app.
create table public.documents (
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  type        text        not null check (type ~ '^[a-zA-Z]{1,40}$'),     -- nom de la table locale : "seancesRealisees"
  id          text        not null check (char_length(id) between 1 and 100),
  contenu     jsonb       not null check (jsonb_typeof(contenu) = 'object' and pg_column_size(contenu) < 200000),
  modifie_le  timestamptz not null,                                       -- copie de contenu.modifieLe
  supprime_le timestamptz,                                                -- copie de contenu.supprimeLe
  recu_le     timestamptz not null default now(),                         -- posé par le serveur : sert de curseur
  primary key (user_id, type, id)
);
create index documents_curseur on public.documents (user_id, recu_le);

-- Sécurité : chacun ne voit et ne modifie que ses lignes.
alter table public.documents enable row level security;
revoke all on table public.documents from anon, authenticated;
grant select, insert, update, delete on table public.documents to authenticated;

create policy "lire ses documents"      on public.documents for select to authenticated using ((select auth.uid()) = user_id);
create policy "ajouter ses documents"   on public.documents for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "modifier ses documents"  on public.documents for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "supprimer ses documents" on public.documents for delete to authenticated using ((select auth.uid()) = user_id);

-- À chaque écriture : on note l'heure de réception, et on refuse de remplacer une version plus récente.
create function public.avant_ecriture_document() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.modifie_le < old.modifie_le then
    return old;  -- le serveur a déjà une version plus récente : on la garde telle quelle
  end if;
  new.recu_le := clock_timestamp();
  return new;
end;
$$;
create trigger avant_ecriture before insert or update on public.documents
  for each row execute function public.avant_ecriture_document();

-- Suppression du compte par l'utilisateur lui-même (aucune clé secrète dans l'app).
create function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.documents where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- Petite requête appelée chaque semaine par GitHub Actions pour limiter la mise en pause du projet.
-- Elle ne lit aucune donnée.
create function public.ping() returns timestamptz language sql stable set search_path = '' as $$ select now() $$;
grant execute on function public.ping() to anon;
```

**Liste d'invités** (B2), à la suite, dans le même fichier :

```sql
-- Liste d'invités : seules ces adresses peuvent créer un compte (décision B2).
-- Arthur ajoute une adresse avec : insert into public.invites (email) values ('prenom@exemple.fr');
create table public.invites (
  email     text        primary key check (email = lower(email)),   -- toujours en minuscules
  ajoute_le timestamptz not null default now()
);
-- Aucune règle d'accès : la liste n'est lisible ni par l'app ni par un visiteur, seulement depuis le tableau de bord.
alter table public.invites enable row level security;
revoke all on table public.invites from anon, authenticated;

-- Avant toute création de compte : refuser une adresse absente de la liste.
create function public.verifier_invitation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.invites where email = lower(new.email)) then
    raise exception 'Adresse non invitée';
  end if;
  return new;
end;
$$;
create trigger verifier_invitation before insert on auth.users
  for each row execute function public.verifier_invitation();
```

Un compte déjà créé n'est pas touché (le déclencheur ne joue qu'à la création). Arthur s'inscrit sur la liste **avant** sa première connexion. Côté app, Supabase renvoie une erreur générique (« Database error saving new user », à confirmer à l'essai, § 9 étape 9) que l'écran Compte traduit : « Cette adresse n’est pas sur la liste d’invités. Demande à Arthur de l’ajouter. »

Pourquoi une seule table générique plutôt qu'une table par entité :
- une seule série de règles d'accès à relire, impossible d'oublier une table ;
- le code de synchronisation est le même pour tous les types ;
- ajouter une entité (forme du jour, tests…) ne demande **aucune** modification du serveur ;
- tous les calculs se font sur l'appareil : le serveur n'a pas besoin de colonnes.

Ce qu'on perd : pas de contrôle de cohérence côté serveur (une séance planifiée qui cite une phase supprimée reste possible). L'app tolère ces cas (un document orphelin est ignoré à l'affichage). Si un jour un écran a besoin de chercher côté serveur (la montre, par date), PostgREST sait filtrer dans le JSON : `?type=eq.seancesPlanifiees&contenu->>date=eq.2026-11-17`. Les limites du serveur (identifiant de 100 caractères, contenu de moins de 200 000 octets) sont reprises par l'import d'une sauvegarde (`LONGUEUR_MAX_ID`, `TAILLE_MAX_DOCUMENT`, § 8).

### 3.4 Tables Dexie (version 3 de la base)

Fichier `src/donnees/base.ts` :

```ts
this.version(3).stores({
  seancesRealisees:     'id, date, mode, aEnvoyer',
  reglages:             'id, aEnvoyer',            // documents 'profil' et 'reglages'
  cycles:               'id, debut, aEnvoyer',
  phases:               'id, cycleId, aEnvoyer',
  seancesPlanifiees:    'id, date, cycleId, phaseId, aEnvoyer',
  objectifsSpecifiques: 'id, phaseId, aEnvoyer',
  exercicesPerso:       'id, aEnvoyer',
  salles:               'id, aEnvoyer',
  formes:               'id, date, aEnvoyer',      // forme du jour
  douleurs:             'id, date, aEnvoyer',      // douleurs déclarées
  resultatsTests:       'id, date, testId, aEnvoyer', // tests repères, phase 6
  etatSynchro:          'cle',                     // { cle, valeur } — jamais synchronisée
  appareil:             'cle',                     // { cle, valeur } — jamais synchronisée, jamais exportée
}).upgrade(...)
```

- Le nom de la base (`appli-escalade`) et les versions 1 et 2 restent déclarés tels quels : Dexie en a besoin pour faire monter les appareils anciens (§ 4.1). Le nom de l'app, « Get me to 9a », ne change **pas** le nom de la base.
- Seuls les champs qui servent à chercher ou trier sont indexés. `aEnvoyer` vaut 0 ou 1 (Dexie n'indexe pas les booléens) : un document stocké est un `Local<T> = T & { aEnvoyer: 0 | 1 }`.
- Les niveaux de détail, les lieux du profil, `recommandation`, `parties` et la séance en cours sont des champs ou des valeurs sans index : **aucune nouvelle version de la base**, `versionFormat` reste 1. La reprise des zones de douleur d'un ancien profil non plus : elle se fait à la lecture du profil (§ 4.4), pour couvrir aussi les sauvegardes rechargées et les profils reçus du serveur, qu'une montée de version de Dexie ne verrait pas.
- Les tables synchronisées sont listées une seule fois, dans `TABLES_SYNCHRONISEES` (`src/donnees/stockage.ts`) : **11 tables**. Le type envoyé au serveur est le nom de la table.
- Sur iPhone, quand l'app revient après des heures en arrière-plan, Safari perd parfois la connexion à la base : toute opération passe par `avecReprise`, qui ferme, rouvre et retente une fois ; la base est aussi rouverte au retour au premier plan.

`etatSynchro` contient : `compteId` (identifiant du compte auquel les données de l'appareil sont liées), `compteEmail`, `curseur`, `derniereSynchro`, `derniereErreur`, `refuses` (documents refusés au dernier envoi, § 2.3) et `compteSupprimeEnCours` (détachement de l'appareil à terminer après la suppression du compte). Accès : `lireEtat`, `ecrireEtat`.

`appareil` contient : `cleApiClaude` et `memoriserCle` (§ 5.2) ; `cleApiEtat` : `{ etat: 'verifiee' | 'refusee'; le: Horodatage }`, posé par « Vérifier la clé » (C-06) ; `demandeEnAttente` : la demande à l'entraîneur copiée et pas encore recollée (H23, `assistant-ia.md` D.11 ; jamais synchronisée ni exportée) ; `seanceEnCours` (ci-dessous). Accès : `lireAppareil`, `ecrireAppareil`, `effacerAppareil`.

**La séance en cours** (H10 ; ce que voit le grimpeur, R-1 à R-6 : `docs/specs/design/organisation-par-usage.md` § 9.1 ; tâches REP-01 à REP-04, faites : `docs/archives/reprise-seance.md`). Pendant une séance, l'état vit en mémoire. Si le système ferme l'app (veille longue, appel, appareil photo, mise à jour, rechargement), l'état gardé ici permet de reprendre la séance là où elle en était. Fichier `src/donnees/seanceEnCours.ts` :

```ts
interface Commun {
  versionFormat: 1
  commenceeLeMs: number     // le tout premier lancement : jour de la séance (D-4), « commencée hier »
  dernierGesteLeMs: number  // le dernier changement dans la séance : seuil de 3 h, durée d'une séance terminée après coup
  douleurSignalee: boolean  // « Stop, ça fait mal » touché : la reprise rouvre les mises en garde (R-4)
}

export type SeanceEnCours = Commun & (
  | { vue: 'seance_solo'; lancement: LancementSolo; etat: EtatSeanceSolo }
  | { vue: 'seance_en_bref'; lancement: LancementEnBref; etat: EtatSeanceEnBref } // chrono libre compris
  | { vue: 'mini_bloc'; lancement: LancementGroupe; temps: 'avant' | 'apres'; blocs?: BlocGrimpe[]; minutesGroupe?: number; etat: EtatSeanceSolo }
  | { vue: 'seance_groupe'; lancement: LancementGroupe; miniAvant?: { statuts: StatutEtape[]; minutes: number }; etat: EtatSeanceGroupe }
  | { vue: 'seance_libre'; lancement: LancementLibre; etat: EtatSeanceGroupe } // libre seul (H32) ; `etat.echauffement` dit où en est l'échauffement
  // Séance finie, trois questions pas encore répondues : les réponses ne sont pas gardées.
  | { vue: 'questions'; brouillon: Brouillon; douleurInitiale?: boolean }
)
```

Le `Lancement` (`src/ecrans/lancement.ts`) est un instantané autonome : il ne relit jamais le plan. Le `Brouillon` (`src/donnees/base.ts`) est la séance réalisée avant les trois questions. Ne sont **pas** gardés, exprès :
- un chrono d'intervalles en cours (`Chrono`, `useChrono`) : à la reprise, l'étape est toujours « en cours », chrono fermé, et on le relance. Raison de sécurité : des suspensions « faites » pendant que l'app était fermée n'ont pas été faites ; reprendre un chrono au milieu, sans signaux, serait trompeur ;
- les minuteurs de repos (`useRepos`), le compteur d'essais d'une étape « essais », le nombre d'essais en cours de saisie dans la fenêtre d'un bloc, les fiches dépliées : rien de cela n'entre dans la séance réalisée ;
- les réponses aux trois questions ;
- les `fiches` et `exercicesPerso` d'une séance en bref : relus à la reprise comme au lancement.

Décisions techniques :
- **D-1. Où.** Table `appareil`, clé `seanceEnCours`. Jamais synchronisée ni exportée : une séance en cours appartient à l'appareil où elle se joue, elle ne se reprend pas sur un autre. Pas de nouvelle version de la base, rien à changer côté serveur. Une seule séance en cours à la fois. Ce n'est pas une donnée calculable : la règle « rien de calculable n'est stocké » est respectée.
- **D-2. Quand on écrit, quand on efface.** `garderSeanceEnCours` à chaque changement de l'état gardé (vue de séance, état du moteur, `douleurSignalee`), avec `dernierGesteLeMs = Date.now()`, et une fois de plus quand l'app passe en arrière-plan (`visibilitychange`) ou se ferme (`pagehide`). Une écriture qui échoue ne dérange pas la séance : rien ne s'affiche, l'écriture suivante réessaie (la séance passe avant). `effacerSeanceEnCours` après l'enregistrement réussi des trois questions, et quand « Quitter la séance », « L’abandonner » ou le lancement d'une autre séance (R-5) sont confirmés.
- **D-3. Le temps fermé.** `aReprendre(s, maintenant)` rend `'rouvrir'` si `maintenant − dernierGesteLeMs < 3 h` et que le jour local de `commenceeLeMs` est aujourd'hui, sinon `'proposer'` (fiche « Séance pas terminée » au carrefour). Une séance commencée la veille à 23 h 50 n'est donc pas rouverte d'office à 0 h 10. À la reprise, le temps où l'app était fermée compte **jusqu'à 15 min** (une veille, un appel) ; au-delà, l'excédent est retiré : `decalerApresInterruption` avance `debutMs` (pour une séance en bref, `ouvertLeMs` et le `departMs` d'un chrono libre en marche) de `(maintenant − dernierGesteLeMs) − 15 min`. « Terminer et l’enregistrer » arrête la durée au dernier geste (`dureeArreteeAuDernierGeste`). Fonctions pures, testées.
- **D-4. La date.** La séance réalisée est datée du **jour local de `commenceeLeMs`** (`dateDeLaSeance`, passé à `enregistrerSeance(brouillon, reponses, date)`), pas du jour de l'enregistrement. Sans cela, une séance de la veille terminée le matin fausserait la règle des 48 h et les quotas.
- **D-5. Lecture prudente.** Au démarrage, après la lecture du profil, `lireSeanceEnCours()` rend la séance, `undefined`, ou `'illisible'` : un document que cette version ne sait pas reprendre (`versionFormat` inconnu, champ manquant, vue inconnue) est effacé, et le carrefour affiche une fois l'information « Une séance en cours n’a pas pu être reprise. Tu peux la renseigner dans Progression. » (RU-04 : une phrase qui dit qu'une donnée n'est pas enregistrée ne se replie pas). Si la base elle-même ne répond pas, rien n'est effacé : mieux vaut ne pas reprendre que détruire. Une mise à jour de l'app ne casse rien tant que `versionFormat` vaut 1.
- **D-6. Les écrans de séance** (`SeanceSolo`, `SeanceEnBref`, `SeanceBlocs`) ont des props facultatives : `etatInitial` (l'état du moteur à reprendre ; absent = démarrage comme d'habitude), `onChangement(etat, douleurSignalee)` (appelée à chaque changement de l'état du moteur et à l'ouverture ou la fermeture des mises en garde après « Stop »), `douleurInitiale` (rouvrir les mises en garde, R-4) et `repriseAnnoncee` (l'annotation de R-1). Sans elles, rien ne change. Le moteur (`src/moteur/`) ne change pas : ses états sont déjà de simples données, sans fonction.
- **D-7. Retour du système et contrôles du jour** : inchangés. Une séance rouverte reprend son entrée d'historique comme une séance lancée (« Précédent » → « Quitter la séance ? »). « Avant de commencer » ne se rejoue pas : il a été vu au lancement.
- **D-8. Deux onglets** : la dernière écriture gagne ; cas rare, accepté, rien de plus.

### 3.5 Calculé, jamais stocké

| Valeur | Comment on l'obtient |
|---|---|
| Statut d'une séance planifiée | Dans cet ordre : **faite** s'il existe une séance réalisée non supprimée avec ce `seancePlanifieeId` ; **sautée** si `sauteeLe` est posé ; **remplacée** si la date est passée et qu'une séance réalisée hors plan, non supprimée, est datée du même jour ou du lendemain (une séance hors plan ne remplace que la plus ancienne qui remplit la condition ; H13) ; **manquée** si la date est passée (affichée « Pas faite », H13) ; sinon **aujourd'hui** ou **à venir** (`statutSeance`) |
| Date de début d'une phase et d'une semaine | `cycle.debut + (ordre − 1) × 28 j + (semaine − 1) × 7 j` |
| Fin d'un cycle | `cycle.debut + nbSemaines × 7 − 1 j` (un dimanche, `finCycle`) |
| Cycle en cours, phase en cours, semaine en cours | Cycle validé, non supprimé, non abandonné, qui couvre la date du jour (le plus récemment modifié si deux se chevauchent) |
| Cycle terminé | Date du jour après la fin du cycle, sans `abandonneLe` (`cycleTermine`) |
| Mode du cycle | « objectif daté » si `objectif.date` existe, sinon « accent tournant » |
| Durée d'une version de séance | Solo : somme des `dureeMin` de ses étapes ; groupe : `dureeMin` annoncée, sinon somme du mini-bloc |
| Durée d'une version solo sans étapes | Somme des `dureeMin` de ses parties |
| Marqueurs d'une version de séance | Union des marqueurs des fiches citées par `origine.refId` (bibliothèque ou exercices personnels) et des fiches de référence des objectifs de groupe (`marqueursVersion`, E-02 ; conversion C-01) |
| Origine d'un plan pour les règles | Paramètre du moteur : `'assistant'` pendant le tri d'un brouillon de l'assistant, `'utilisateur'` partout ailleurs |
| Objectifs spécifiques d'une phase | Documents `objectifsSpecifiques` dont `phaseId` est celui de la phase |
| Charge d'une séance, de la semaine ; monotonie, contrainte | `chargeSeance` = effort perçu × durée en minutes (`debrief.ts`) ; charge de la semaine = somme du lundi au dimanche ; monotonie = charge quotidienne moyenne de la semaine / son écart-type, contrainte = charge de la semaine × monotonie, affichées sans seuil (A5-7 ; bilans, phase 6) |
| 48 h, quotas, cumul de risques | Moteur de vérification (`docs/specs/entrainement/moteur-verification.md`, `src/regles/`) |
| Prérequis remplis pour un protocole | `manquesPrerequis` (E-03) sur le profil converti (C-01) ; `null` compte comme non rempli |
| Avertissements de sécurité d'un plan | Recalculés à chaque affichage par le moteur de vérification ; seules les clés des avertissements **gardés** (« Je garde ce choix ») sont enregistrées, dans `Cycle.avertissementsGardes` |
| État d'envoi d'une séance réalisée | `aEnvoyer` local : 1 = « envoi au retour du réseau », 0 = « envoyée » |
| Débrief, avancement d'un objectif de groupe | `src/donnees/debrief.ts`, `avancement` |
| Salle effective | Salle personnelle non supprimée de même id si elle existe, sinon préréglage (`salleEffective`) |
| Niveau affiché d'une séance | Niveau choisi (`seance.niveauDetail ?? cycle.niveauDetail ?? 'detaille'`), ramené au niveau disponible : étapes → détaillé ; sinon parties → grandes lignes ; sinon simple (N-01) |
| Parties d'une séance qui a des étapes | `partiesDepuisEtapes` : familles du gabarit de séance, étapes consécutives fusionnées (C-01) |
| Recommandation par défaut | `recommandationParDefaut` si `recommandation` est absente (C-01) |
| Fiches disponibles pour le générateur et l'assistant | `trierFiches` (G-01) : à vérifier, test, prérequis, douleur, contexte (lieux, grimpe en tête) |
| Douleur reprise d'un ancien profil | Son identifiant commence par `reprise-profil-` (`estRepriseDuProfil`, G2-01) : aucun champ « origine » n'est stocké |
| Zones douloureuses d'un jour | Douleurs déclarées non supprimées, déclarées ce jour-là ou avant, pas encore résolues (`zonesDouloureuses`, `douleursOuvertes`) ; le profil n'en a plus |
| Reprise d'une séance en cours | `aReprendre` (rouvrir ou proposer), `decalerApresInterruption`, `dureeArreteeAuDernierGeste`, `dateDeLaSeance`, et les mots de la fiche « Séance pas terminée » (`resumeSeanceEnCours`) : § 3.4, D-3 et D-4 |

### 3.6 Ce que le modèle offre à l'entraînement et aux écrans

- **Entraînement** : `PhaseCycle.accent` (cinq qualités ou technique) et `semaines` (charge, allégée, affûtage, transition ; `reductionPct`), `effortPrevu` sur chaque version de séance, `ReglagesEtape` et `objectifSpecifiqueId` sur chaque étape, les bornes des objectifs de groupe, `ExercicePerso.marqueurs` (null tant que non qualifié), `Profil` avec les quatre prérequis à `null` par défaut, `joursDisponibles` et `lieux`, `Reglages.reglesSecurite` (valeurs utilisateur ; bornes et défauts dans le code des règles), `Cycle.avertissementsGardes`, `TraceAssistant`, les documents de suivi `FormeDuJour`, `DouleurDeclaree`, `ResultatTest`. Le moteur de vérification ne lit pas ces types directement : il reçoit ses vues (`SeanceVerif`, `PlanVerif`, `ContexteVerif`), construites par les passerelles (C-01). Sa sortie est l'`Avertissement` de `moteur-verification.md` B.3.
- **Écrans** : `Cycle.etat = 'brouillon'` pour construire un cycle sans qu'il apparaisse dans Aujourd'hui, `abandonneLe`, l'indicateur de synchronisation (§ 2.3), les écrans de compte et de reprise (§ 4), la séance en cours (§ 3.4).

### 3.7 Besoins de données des écrans et de l'entraînement : couverture

Confrontation des besoins de données des spécifications (`parcours-et-ecrans.md` § 6 et `docs/archives/taches-entrainement.md`, « Besoins de données ») avec ce modèle. « Stocké » = champ du modèle (avec la tâche qui l'a créé) ; « calculé » = jamais stocké ; « abandonné » = avec la raison.

| Besoin | Décision |
|---|---|
| **Compte et synchronisation** | |
| E-mail du compte, état connecté, durée de validité du code | Stocké : session Supabase, `etatSynchro.compteEmail` ; code valable 1 h (§ 2.4) — F2-07 |
| État de synchronisation (à jour, envoi en cours, en attente, dernière synchronisation) | Stocké : `etatSynchro` ; calculé : `compterEnAttente()` ; « envoi en cours » en mémoire ; mention courte `etatSynchroCourt` — F2-08, F2-10 |
| Plan changé sur un autre appareil pendant l'édition | Événement `surDonneesChangees`, règle « dernière modification gagne » ; bandeau affiché par D-16 |
| Reprise : séances et profil trouvés sur l'appareil | Calculé (lecture locale) — F2-09 |
| Reprise : contenu du compte, avancement « n sur N » | Abandonné : il faudrait lire le serveur avant de lier, et `synchroniser` n'expose pas d'avancement ; l'écran dit « ce que ton compte contient arrivera aussi ici » |
| Reprise interrompue reprenable | `lierCompte` peut être relancé sans doublon — F2-09 |
| Liste des appareils connectés | Abandonné : demande la clé secrète Supabase, absente de l'app |
| Choix « continuer sans compte » mémorisé | Abandonné : l'écran d'accueil n'apparaît qu'une fois ; le profil et Aujourd'hui reproposent le compte |
| **Profil** | |
| Quatre prérequis | Stocké : `tractionsStrictes`, `tient15sSur25mm`, `majeur`, `grimpeEnTete` ; noms du moteur (`tractionsStrictesMax`, `test15sSur25mm`, `adulte`) obtenus par C-01 |
| Date de mise à jour de chaque prérequis | Abandonné : l'écran affiche la date de modification du profil (`modifieLe`) |
| Mode habituel solo ou groupe | Stocké : `grimpeSouventEnGroupe` |
| Couleurs de salle modifiables | Stocké : `SallePerso` |
| Jours disponibles | Stocké : `Profil.joursDisponibles` — F2-02 (saisie : D-20) |
| Zones « autre », « hanche », « cheville » | Stocké : `ZoneDouleur` — F2-02 ; hanche et cheville par la décision F2 |
| Repère de traction (sexe dans les sources) | Stocké : `Profil.repereTraction`, facultatif, `'aucun'` par défaut (B14) — F2-02 (saisie : D-20, affichage : D-24) |
| Poids du corps | Stocké ; jamais envoyé à l'assistant — E-13 |
| **Plan** | |
| Cycle : nom, début, séances par semaine, statut | Stocké ; « terminé » calculé (`cycleTermine`, F2-12) ; validation par « Valider le cycle » (D-14) |
| Origine du plan (utilisateur ou assistant) | Calculé : paramètre du moteur (§ 3.5) |
| Mode du cycle, semaines et réduction d'affûtage | Calculé depuis `objectif.date` et les semaines de type `affutage` |
| Phase : accent, réglage de la semaine allégée | Stocké ; accent élargi à la technique (B13) et `null` tant que non choisi — F2-02 |
| Objectifs spécifiques (0 à 2, test repère, origine) | Stocké : `ObjectifSpecifique` (`phaseId`, `modeleId`, `indicateur`) ; catalogue — C-02 |
| Types de semaine affûtage et transition | Stocké : `SemainePlan.type` — F2-02 ; « décharge » du moteur = `allegee` (conversion C-01) |
| Qualité dominante d'une séance (10 valeurs) | Stocké : `SeancePlanifiee.qualite` |
| Effort prévu par version | Stocké : `effortPrevu` (défaut 7 ou 4, B17) — F2-02 |
| Marqueurs et durée d'une version | Calculés, jamais stockés (règle R-8 du backlog) |
| Dureté d'une séance | Stocké, **déclarée** : la règle S-17 a besoin d'une dureté choisie ; défaut proposé par `estDure` |
| Réglages d'une étape (séries, repos, durée) | Stocké : `ReglagesEtape` — F2-01 |
| Module d'objectif spécifique dans une étape | Stocké : `EtapeSeance.objectifSpecifiqueId` (`moduleObjectifId` dans le moteur) — F2-01 |
| Exercice personnel dans une étape | Stocké : `origine: { source: 'perso', refId }` |
| Séance type d'origine | Stocké : `seanceTypeId`, `variante` — F2-02 |
| Séance sautée volontairement | Stocké : `SeancePlanifiee.sauteeLe` — F2-02 (écran : C-05) |
| Échauffement commun de la version groupe | Abandonné en stockage : rappel fixe à l'écran (convention de `seances-types.md`) |
| Version par défaut d'une séance | Abandonné : le mode se choisit le jour même ; le bouton principal suit le mode habituel |
| Lien séance réalisée ↔ séance prévue, séance libre | Stocké : `seancePlanifieeId`, `mode: 'libre'` |
| Avertissements repliés (« Je garde ce choix ») | Stocké : `Cycle.avertissementsGardes` — F2-02, clés C-01 |
| Avertissement : niveau, portée, cible, message, source | Sortie du moteur (B.3) ; forme d'affichage (information, avertissement, arrêt) calculée — C-01 |
| Avertissement : correction en un clic, texte « Pourquoi ? » | Partiel : « Pourquoi ? » affiche la source ; correction seulement pour W-01 (« Décaler au lendemain ») — D-18 |
| Règle d'une séance manquée | Règle A3-6 (pas de rattrapage) : texte affiché par D-22 |
| **Objectifs de groupe** | |
| Fiche de référence, blocs, essais max, écart de cotation, repos, accents | Stocké : `ObjectifGroupe` — F2-01 ; marqueurs calculés |
| **Bibliothèque et exercices personnels** | |
| Origine (bibliothèque ou perso), séances qui utilisent un exercice | Calculés |
| Exercice personnel : marqueurs (null tant que non qualifié), prérequis, contexte, repos entre efforts | Stocké — F2-02 |
| Réponses aux questions de sécurité | Traduites en marqueurs à l'enregistrement (D-13) ; les réponses elles-mêmes ne sont pas gardées |
| Auteur d'un exercice (compte) | Abandonné : les documents sont déjà isolés par compte |
| Prérequis, manques en clair, contre-indication, exclusion de l'assistant | Calculés — E-03, C-01 |
| Traduction lisible des réglages du chrono | Calculé — D-12 |
| **Assistant** | |
| Clé API : présence, état de vérification | Stocké sur l'appareil : `appareil.cleApiClaude`, `appareil.cleApiEtat` — C-06 |
| Conversation | Abandonné en stockage : gardée en mémoire le temps de la page (données de santé possibles, rien de synchronisé) |
| Proposition, éléments, statut de chaque élément | Calculés en mémoire — C-07 ; un brouillon gardé laisse une `TraceAssistant` sur le cycle |
| Sources, erreurs distinctes | Format `ReponseAssistant` (D.4) — E-11 ; erreurs — C-06 |
| Coût estimé d'une demande | Calculé avant chaque envoi (B6) — C-06 |
| **Séance** | |
| Séance en cours, à reprendre après une fermeture de l'app (H10) | Stocké sur l'appareil : `appareil.seanceEnCours` (§ 3.4) — REP-01 |
| **Suivi et bilans** | |
| Forme du jour (B10) | Stocké : `FormeDuJour`, table `formes` — F2-02, F2-04 (écran : C-03) |
| Douleur datée avec niveau, signes, résolution | Stocké : `DouleurDeclaree`, table `douleurs` — F2-02, F2-04 (écran : C-04) |
| Tests repères et résultats | Stocké : `ResultatTest`, table `resultatsTests` ; catalogue des tests (unité, sens de progrès) — C-08, phase 6 |
| Marqueurs et heure de fin d'une séance réalisée | Stocké : `SeanceRealisee.marqueurs`, `creeLe` |
| Réglages des règles de sécurité | Stocké : `Reglages.reglesSecurite` (nombres et booléens) ; défauts dans `REGLES_PAR_DEFAUT` (E-01) |
| **Niveaux de détail et banque** | |
| Niveau par défaut du cycle, niveau propre d'une séance | Stocké : `Cycle.niveauDetail?`, `SeancePlanifiee.niveauDetail?` — N-01 (saisie : D-14, D-26) |
| Recommandation d'une ligne, parties d'une séance en grandes lignes | Stocké : `VersionSolo.recommandation?`, `VersionSolo.parties?` (`PartieSeance`) — N-01 ; recommandations du catalogue — E-10 |
| Lieux d'entraînement (salle de bloc, voies, maison) | Stocké : `Profil.lieux` — D-20 (vide = salle de bloc seulement) |
| Niveau affiché, parties calculées, recommandation par défaut | Calculés — N-01, C-01 |
| Plan proposé par le générateur | Calculé en mémoire (G-03), puis écrit en cycle **brouillon** par l'écran (D-25) |

## 4. Reprise des données existantes

### 4.1 À la mise à jour de l'app (sans rien faire)

La montée de Dexie vers la version 3 (F2-04) s'exécute à la première ouverture d'une app plus ancienne. Rien n'est effacé : on ajoute des champs, on ne retire ni ne remplace rien, et les champs manquants sont tolérés. Les séances et le profil existants reçoivent `aEnvoyer = 1`, `versionFormat = 1`, `modifieLe` (maintenant, s'il manque) et `creeLe` (= `modifieLe` s'il manque) ; le profil gagne les champs v2 à leur valeur par défaut (`completerProfil` : quatre prérequis à `null`, `joursDisponibles: []`, `repereTraction: 'aucun'`, `lieux: []`), sans perdre les siens. L'app continue de fonctionner sans compte. Les séances d'exemple n'ont jamais été enregistrées : rien à nettoyer.

### 4.2 À la première connexion

La fonction `situationReprise(compteIdLocal, compteIdSession)` (pure, testée, `src/synchro/reprise.ts`) distingue trois cas :

| Cas | Situation | Ce qui se passe |
|---|---|---|
| `premier_lien` | L'appareil n'a jamais été lié à un compte | On enregistre `compteId` et `compteEmail` dans `etatSynchro`, puis on synchronise : tout ce qui est en `aEnvoyer = 1` part vers le compte, et ce que le compte contient déjà (créé depuis un autre appareil) arrive. **Exception : le profil.** Si l'appareil et le compte ont chacun un profil et qu'ils diffèrent, on demande lequel garder : « Garder celui de cet appareil » ou « Garder celui du compte » ; rien n'est écrit ni envoyé avant ce choix. Le choix « cet appareil » réécrit le profil local par `ecrire()` (`modifieLe = maintenant`) pour qu'il l'emporte. |
| `meme_compte` | Reconnexion au même compte | Synchronisation normale. |
| `autre_compte` | L'appareil contient les données d'un autre compte | On ne mélange jamais deux personnes. Écran « Cet appareil est lié à un autre compte » (« Il contient les données de ar…@gmail.com », adresse masquée). Choix : « Sauvegarder dans un fichier puis effacer » (export JSON, vidage des tables synchronisées et de `etatSynchro`, puis lien au nouveau compte) ou « Annuler » (déconnexion). |

**Pourquoi il n'y a ni perte ni doublon**
- Les identifiants sont des UUID créés sur l'appareil ; le serveur range par (utilisateur, type, id). Renvoyer deux fois le même document le remplace, il ne le duplique pas : on peut relancer une synchronisation interrompue autant de fois qu'on veut.
- `aEnvoyer` ne repasse à 0 qu'après confirmation du serveur.
- Les deux seuls documents à identifiant fixe (`profil`, `reglages`) sont traités à part (choix explicite pour le profil ; la règle « plus récent » pour les réglages).
- L'effacement (`effacerDonneesLocales`) refuse de partir si des modifications non envoyées dépassent celles que l'utilisateur a vues et acceptées.

**Déconnexion** : les données restent sur l'appareil (c'est le principe local d'abord), `compteId` aussi. S'il reste des modifications non envoyées, l'app prévient avant de déconnecter. La déconnexion ne touche que cet appareil : les autres restent connectés. Une reconnexion au même compte reprend là où on en était.

### 4.3 Un utilisateur qui refuse de créer un compte

Rien ne change pour lui : séance, chrono, saisie, débrief, plan, tout marche sur l'appareil. Ce qu'il n'a pas : le partage entre ses appareils et la copie de sécurité sur le serveur. L'écran Compte le dit en une phrase et rappelle la sauvegarde par fichier. Il peut créer un compte n'importe quand : la reprise du § 4.2 enverra tout son historique. Si la configuration Supabase est absente de la construction (développement local sans `.env.local`, ou variables GitHub pas encore renseignées), l'écran Compte est masqué et l'app reste en mode local.

### 4.4 Zones de douleur d'un ancien profil (décision G2)

Avant G2, le profil portait `douleursEnCours` : les zones cochées à « Une douleur en ce moment ? », sans date. Elles deviennent des douleurs déclarées et datées (table `douleurs`, C-04), seule source des règles. Reprise (G2-01 et AUD4-01, `reprendreZonesDuProfil` dans `src/donnees/base.ts`) :

- **Où.** Dans `lireProfil`, juste avant la lecture. Tout profil y passe, d'où qu'il vienne : base de l'appareil, sauvegarde rechargée (même ancienne), profil reçu du serveur depuis un appareil pas encore à jour. Pas de version 4 de Dexie : une montée de version ne verrait ni les sauvegardes ni la synchronisation. Un échec remonte comme un échec de lecture plutôt que d'oublier une douleur sans le dire.
- **Quoi.** Chaque zone connue du champ devient une `DouleurDeclaree` `{ id: 'reprise-profil-{zone}', date, zone, niveau: 'reduction', signes: [] }`. Puis le champ est retiré du document du profil, dans la même transaction (tout ou rien). Un champ vide (`[]`) n'est pas réécrit : aucune écriture inutile, il disparaît au prochain enregistrement du profil.
- **Date.** Le jour local de `creeLe` du profil (à défaut, de `modifieLe`), jamais après aujourd'hui. Sans date lisible (le 1970 de repli d'un fichier sans date, ou toute date avant 2020), 14 jours avant aujourd'hui. Pourquoi : la zone a été cochée à une date inconnue, entre la création du profil et sa dernière modification. On prend la plus ancienne, pour que la douleur ne paraisse jamais plus récente qu'elle n'est. Ainsi J-05 (« consulte au bout de 14 jours ») ne vient jamais trop tard. Si cette date a plus de 14 jours, S-06 (1 à 2 semaines sans effort à risque) est déjà passé, mais J-05 prend le relais dès la mise à jour : les deux règles se suivent sans trou, et le signal de douleur d'Aujourd'hui reste affiché tant que la douleur est ouverte. Si la zone était en fait récente, l'utilisateur la marque résolue et la déclare de nouveau ; Profil explique la date sous la ligne de la douleur reprise.
- **Niveau.** `reduction`, sans signe : l'ancienne question ne demandait pas les signes d'alerte. Écrire `alerte` inventerait un signe que S-05 citerait.
- **Une seule fois, sans doublon.** L'identifiant est fixe par zone. Si un document de cet identifiant existe déjà, même résolu ou supprimé, rien n'est écrit pour cette zone : une zone renvoyée par un ancien appareil ne rouvre pas une douleur résolue. Deux appareils qui reprennent le même profil écrivent le même identifiant : la synchronisation (« dernière modification gagne ») garde une seule douleur.
- **Horodatage de la reprise.** Les documents de la reprise portent la date de l'ancien profil, pas l'heure de l'ouverture. Avec l'heure de l'ouverture, le dernier appareil ouvert après la mise à jour gagnait partout : une douleur marquée résolue ailleurs se rouvrait (J-05 « consulte » à tort) et un changement du profil était perdu sans message (audit de fin de phase 4, I-1). Règle (`horodatagesDeReprise`) :
  - `T0` = le `modifieLe` du profil lu, tel qu'il est avant la reprise ; s'il manque ou n'est pas lisible par `Date.parse`, `1970-01-01T00:00:00.000Z`. Un 1970 de repli (`completerImporte`) est gardé tel quel : il est seulement plus ancien.
  - Douleur reprise : `creeLe` = `modifieLe` = `T0` (écrit par `toISOString`).
  - Profil réécrit : `modifieLe` = `T0` + 1 milliseconde ; `creeLe` inchangé.
  - Pourquoi : la reprise d'un même ancien profil donne **les mêmes documents, à la milliseconde près, sur tous les appareils**, quel que soit le jour où chacun l'ouvre. Ces documents sont plus anciens que toute vraie modification faite après la mise à jour (une douleur reprise n'existe pas avant sa reprise ; le profil ne change plus que par l'app à jour). Ils perdent donc toujours contre une résolution, une suppression ou un changement du profil faits ailleurs, et l'ordre « lecture du profil puis synchronisation » ne compte plus. Le profil réécrit bat l'ancien profil (`T0`) resté sur le serveur ou dans un fichier : le champ ne revient pas.
  - Synchronisation : rien à changer. Le serveur refuse déjà une version plus ancienne (§ 3.3) : la douleur et le profil repris, envoyés par le second appareil, n'y remplacent pas la résolution ni le profil changé ; ils reviennent ensuite par la réception. Deux envois de dates égales portent le même contenu.
  - Transfert par fichier : rien à changer. `importerDonnees` ne prend un document que s'il est strictement plus récent : la résolution et le profil changé du fichier battent la reprise de l'appareil qui l'ouvre, et la reprise contenue dans un fichier ne bat jamais une vraie modification de l'appareil. Une sauvegarde ancienne (profil `T0` avec zones) ne remplace pas le profil réécrit (`T0` + 1 ms).
  - Appareil qui a fait la reprise avec la règle précédente (`modifieLe` = son heure d'ouverture) : ses documents sont plus récents que `T0`, ils gagnent contre la reprise d'un appareil à jour ; même contenu, rien ne se perd. Une fois que chaque appareil a fait sa reprise, quelle que soit la règle, toute vraie modification est plus récente que toutes les reprises : le problème n'existe plus.
  - Limite connue : la `date` de la douleur se calcule avec le jour local (`dateDeReprise`). Dans deux cas rares (profil sans date lisible, d'où « 14 jours avant aujourd'hui » ; appareils dans deux fuseaux horaires), deux appareils peuvent garder chacun une date différente, à `modifieLe` égal. Accepté : la date la plus ancienne est la plus prudente, et la première vraie modification (résolution) l'emporte partout.
- **Sans perte.** Le champ n'est retiré qu'une fois les douleurs écrites, dans la même transaction. C'est une exception assumée à la règle d'or (« on ne retire rien ») : le champ n'est pas perdu, il est déplacé. Une sauvegarde faite avant la mise à jour garde le champ et se recharge toujours ; la reprise se fait alors à la lecture suivante.
- **Serveur.** Rien à changer : le serveur garde des documents JSON. Le profil réécrit (`aEnvoyer` 1, `modifieLe` = `T0` + 1 ms) l'emporte sur l'ancien. Les douleurs partent comme des documents ordinaires. Un appareil pas encore à jour lit un profil sans le champ comme un profil sans zone (son `completerProfil` met `[]`) et ses règles voient les douleurs déclarées. Le choix de profil de la première connexion (§ 4.2) ne change pas : un profil du compte qui a encore des zones est repris dès qu'il est lu.
- **Conséquence visible.** Le profil réécrit garde sa date de modification, à 1 ms près : « Profil mis à jour le… » des prérequis (O-12) ne change pas. C'est juste : l'utilisateur n'a rien changé.

## 5. Assistant IA (technique)

**Depuis H23 (13/12), deux façons de joindre l'entraîneur** : par défaut le **copier-coller** avec le compte Claude de chacun (aucun appel réseau de l'app vers Claude, aucune clé ; `assistant-ia.md` D.11), et en option l'**appel direct avec une clé API**, décrit ci-dessous (§ 5.1, § 5.2, § 5.4). Le contexte, le format et la chaîne de validation (§ 5.3, § 5.5) sont les mêmes.

**Prévu, phase 5.** Déjà en ligne : la saisie de la clé et le choix du modèle (Profil, section « Entraîneur virtuel »), le format des échanges et la vérification de la réponse (`src/assistant/format.ts`, `validerReponse.ts`, `promptSysteme.ts`). À l'écran, l'assistant s'appelle « l'entraîneur virtuel » ; il est proposé à toutes les largeurs et demande le réseau (RU-16).

### 5.1 Appel direct depuis le navigateur : vérifié

- L'API accepte les requêtes venant d'un navigateur (CORS) **seulement avec l'en-tête `anthropic-dangerous-direct-browser-access: true`**. Le SDK TypeScript l'ajoute quand on passe `dangerouslyAllowBrowser: true` ; sans cette option, il refuse de tourner dans un navigateur.
- La documentation recommande d'appeler l'API depuis un serveur, parce que n'importe qui ayant accès à la page peut lire une clé qui s'y trouve. Elle cite comme cas acceptables les outils internes aux utilisateurs de confiance. Ici, **chaque utilisateur n'expose que sa propre clé, sur son propre appareil** : c'est le cas le moins risqué possible sans serveur.
- Les organisations avec « zéro rétention des données » ou l'API de conformité ne peuvent pas appeler l'API depuis un navigateur (erreur 401 « CORS requests are not allowed for this Organization »). Sans objet pour des comptes personnels ; le message d'erreur de l'app le mentionnera.
- Version d'API : `anthropic-version: 2026-10-21`.

**Choix : `fetch` direct plutôt que le SDK.** Un seul point d'appel, une vingtaine de lignes, aucun paquet à ajouter, et Arthur voit exactement ce qui part. Requête :

```ts
await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    'x-api-key': cle,
    'anthropic-version': '2026-10-21',
    'anthropic-dangerous-direct-browser-access': 'true',
  },
  body: JSON.stringify({
    model: modele,                         // 'claude-haiku-5-5' par défaut
    max_tokens: 16000,
    system: consignesAssistant,            // prompt système de l'expert entraînement (assistant-ia.md D.6)
    messages: [{ role: 'user', content: contexteEtDemande }],
  }),
})
```

Pas de sortie structurée (`output_config`) : le format `ReponseAssistant` (`assistant-ia.md` D.4) est une union de formes, et la vérification écrite à la main (E-11) puis une relance au plus (E-15) en tiennent lieu. Si les réponses illisibles sont fréquentes à l'usage, ajouter un schéma JSON dans une tâche à part. La réponse JSON se trouve dans le premier bloc `text` de `content`. Erreurs à traduire en français : 401 (clé refusée ou expirée), 429 (trop de demandes, réessayer dans une minute), 5xx et réseau (« Le service ne répond pas, ton plan n’a pas été modifié »).

### 5.2 Où vit la clé

- Table Dexie `appareil`, clé `cleApiClaude`. Cette table n'est **jamais** dans `TABLES_SYNCHRONISEES`, **jamais** dans l'export JSON ; la clé n'est jamais écrite dans la console, dans un message d'erreur ni dans une adresse, et jamais affichée en entier (début et fin seulement). Des tests vérifient ces points (F2-04, F2-08, F2-11).
- Case « Mémoriser la clé sur cet appareil » (cochée par défaut). Décochée : la clé reste en mémoire le temps de l'onglet, puis disparaît.
- Bouton « Retirer la clé », avec confirmation.
- Pas de chiffrement local : une clé chiffrée avec une autre clé rangée à côté ne protège de rien ; mieux vaut le dire que donner une fausse impression de sécurité.
- Conseils affichés à la saisie : créer une clé dédiée à l'app dans la Console Claude, avec une **date d'expiration** (30 jours par exemple) et une limite de dépense sur son organisation ; la désactiver au moindre doute.

La clé reste sur l'appareil où elle est saisie : on la saisit sur chaque appareil où l'on prépare son plan.

**Risques qui restent** : une extension de navigateur malveillante ou une faille dans le code de la page pourrait lire la clé ; quelqu'un qui utilise l'appareil aussi. Parades : peu de dépendances ; une politique de sécurité du contenu (balise `<meta http-equiv="Content-Security-Policy">` qui n'autorise les connexions que vers l'app, Supabase et `api.anthropic.com` ; prévu, phase 5, C-06) ; sur un appareil partagé, ne pas cocher « Mémoriser la clé sur cet appareil ».

### 5.3 Ce que l'assistant reçoit et rend

Le format des échanges fait foi dans `docs/specs/entrainement/assistant-ia.md` : D.3 (`ContexteAssistant`, construit par E-13) et D.4 (`ReponseAssistant`, vérifié par E-11). Principe : l'assistant ne crée **jamais** de contenu d'exercice ; il assemble des identifiants existants (bibliothèque, exercices personnels), et le code reconstruit les étapes complètes (E-12, C-07). Le contexte n'envoie ni le prénom ni le poids du corps (E-13). Toutes les bornes numériques sont vérifiées par le code.

### 5.4 Modèle par défaut

| Modèle | Prix (par million de jetons, entrée / sortie) | Coût estimé d'un brouillon de cycle (≈ 30 000 jetons envoyés, 8 000 rendus) |
|---|---|---|
| **Claude Haiku 5.5** `claude-haiku-5-5` (défaut) | 0,10 $ / 0,50 $ (requêtes de moins de 100 000 jetons) | ≈ 0,007 $ |
| Claude Sonnet 5.5 `claude-sonnet-5-5` (option « plus soigné ») | 2 $ / 10 $ | ≈ 0,14 $ |

Haiku par défaut, Sonnet en option (B5) : le choix est déjà en ligne dans Profil, section « Entraîneur virtuel », et enregistré dans `Reglages.assistantModele` ; une valeur absente ou inconnue donne Haiku. Les identifiants sont des constantes uniques (`MODELE_HAIKU`, `MODELE_SONNET`, `src/ecrans/Reglages.outils.ts`), faciles à changer quand un nouveau modèle sort. **Avant chaque demande, l'écran affiche le coût estimé** (B6 ; C-06, phase 5) : jetons envoyés estimés à partir de la longueur du contexte, 8 000 jetons rendus au plus, doublé si une relance est nécessaire : « ≈ 0,01 $, au plus 0,02 $ ».

Garder le contexte sous 100 000 jetons (au-delà, Haiku 5.5 coûte cinq fois plus cher) : le résumé de la bibliothèque doit rester compact.

### 5.5 Du JSON au brouillon : la chaîne de validation

La chaîne fait foi dans `assistant-ia.md` D.5 :

```
demande ─► construireContexte (E-13) ─► appel (C-06)
        ─► traiterReponse : vérification de la forme et des identifiants (E-11),
                            étapes reconstruites par le code (E-12),
                            moteur de vérification (E-09) : des avertissements, jamais de blocage,
                            une relance automatique au plus, jamais plus de deux appels (E-15)
        ─► découpage en éléments, appliqués un par un au plan (C-07, D-23)
        ─► cycle brouillon avec avertissements, explication et sources ─► l'utilisateur modifie ─► « Valider le cycle »
```

Les avertissements sont ceux du moteur de vérification (`moteur-verification.md` B.3 : `niveau: 'information' | 'fort'`, `portee`, cible, `source`) ; il reçoit les vues `PlanVerif` et `ContexteVerif` construites par C-01. Le même moteur sert au constructeur sur mesure : l'assistant n'a aucun chemin qui l'évite.

## 6. Une seule app sur tous les appareils

Une seule app, une seule adresse, **une seule mise en page** (`src/miseEnPage/MiseEnPage.tsx`) : quatre destinations à toutes les largeurs (Aujourd'hui, Plan, Progression, Profil), une barre en bas sous 600 px et en haut au-dessus. La largeur ne décide que de la disposition : `useEcranLarge()` (requête média `(min-width: 1024px)`, recalculée quand la fenêtre change de taille) choisit la structure étroite (une colonne, replis, pages, feuilles) ou large (colonnes, fiches éditables, panneaux) dans les écrans qui ont deux dispositions ; le seuil de 600 px n'existe qu'en CSS. Un iPad en paysage a la disposition large.

**Toutes les fonctions existent à toutes les largeurs** : séance du jour, chrono, saisie des blocs, trois questions ; construire et modifier le plan, la banque, les exercices personnels ; renseigner une séance après coup ; l'assistant et la saisie de la clé ; profil, compte, export, suppression du compte.

Pas de routeur : `App.tsx` garde l'espace ouvert, la demande entre espaces et la vue de séance. L'espace est gardé dans l'adresse (`#espace=…`, `src/miseEnPage/espaceAdresse.ts`) pour qu'un rechargement revienne au même écran ; une ancienne adresse (`#rubrique=…`) retrouve son espace. Une séance prend tout l'écran, sans barre. Navigation, règles d'UX et place des écrans : `docs/specs/design/organisation-par-usage.md`, qui fait foi.

## 7. Apple Watch plus tard : ce qu'on prépare maintenant

**Prévu, phase 8** (en option, décision séparée). Ce qu'une app montre devra faire : lire la séance du jour, dérouler les étapes, faire tourner le chrono avec vibrations, renvoyer le résultat. Une PWA ne peut pas parler à la montre ; la montre passera donc directement par le serveur. Ce qui est déjà prêt :

1. **Moteur indépendant de l'affichage** (F2-01) : `src/chrono/sequence.ts` et `src/moteur/` (déroulé d'une séance solo, en bref et en groupe sous forme de fonctions `etat + action → nouvel état`, sans React). Les hooks React sont de minces enveloppes. La logique à réécrire en Swift tient dans quelques fonctions documentées.
2. **Séances autonomes** : une `SeancePlanifiee` contient ses étapes complètes (chrono compris). La montre n'a pas besoin de la bibliothèque.
3. **Format documenté** (F2-13) : `docs/format-seance.md` décrit `SeancePlanifiee`, `EtapeSeance`, `ConfigChrono`, `SeanceRealisee`, avec des fichiers d'exemple et des **vecteurs de référence** (`docs/format-seance/*.json` : une configuration de chrono → la liste exacte des phases attendue), générés et vérifiés par un test. Une app Swift validera son propre chrono contre ces fichiers.
4. **Même accès** : la montre se connectera au même projet Supabase (bibliothèque Swift de Supabase, même code par e-mail), lira `documents` filtrés par type et par date, et écrira une `SeanceRealisee` au même format. La règle « dernière modification gagne » et le curseur `recu_le` s'appliquent tels quels.
5. **Champ `versionFormat`** sur chaque document : une app native ancienne saura qu'elle lit une forme qu'elle ne connaît pas.

La séance en cours (§ 3.4) n'entre pas dans ce format : elle appartient à l'appareil. Rien n'est fait pour la montre elle-même : aucune ligne de Swift, aucun compte développeur Apple, aucune API dédiée.

## 8. Sécurité et confidentialité

**Public dans le code publié (normal)** : l'adresse du projet Supabase et la clé publiable `sb_publishable_…`. Elles ne donnent accès qu'à ce que les règles RLS autorisent, c'est-à-dire, pour un visiteur non connecté, rien.
**Jamais dans le code ni dans GitHub** : la clé secrète `sb_secret_…` (l'app n'en a pas besoin ; elle ne sert qu'au tableau de bord d'Arthur), le mot de passe de la base, le mot de passe d'application Gmail (il ne vit que dans les réglages SMTP de Supabase), les clés API Claude des utilisateurs.

**Règles d'accès** : RLS activé sur `documents`, droits retirés au rôle anonyme, quatre règles « la ligne appartient à `auth.uid()` ». Vérification de recette (`supabase/verification.sql`, test d'isolement à deux comptes de `docs/supabase.md`) : connecté en tant qu'utilisateur A, lire les documents de B rend une liste vide ; sans session, toute lecture est refusée.

**Données de santé légères** (douleurs déclarées, poids facultatif, sensations) :
- minimisation : poids facultatif, douleurs en zones et en signes d'une liste fermée, aucun texte médical libre ;
- projet créé en **région Europe (Paris)** ; chiffrement au repos et en transit assuré par Supabase ;
- transparence (B4) : Arthur, administrateur du projet, peut techniquement lire toutes les lignes dans le tableau de bord. L'écran Compte le dit : « Tes données sont gardées sur un serveur en Europe administré par Arthur. Il peut techniquement les voir et s’engage à ne pas les consulter. Elles ne sont ni vendues ni partagées. » ;
- aucune mesure d'audience, aucun traceur.

**Export** : « Sauvegarder mes données » (Profil) exporte les 11 tables synchronisées dans un fichier JSON, documents supprimés compris (pour que l'import propage la suppression), sans le champ `aEnvoyer` (format version 2 ; l'import accepte encore la version 1). Les tables `etatSynchro` et `appareil` (clé API, séance en cours) ne sont jamais exportées. « Recharger une sauvegarde » ne prend un document que s'il est plus récent que celui de l'appareil (§ 2.5), le marque « à envoyer », et écarte les documents que le serveur refuserait (identifiant de plus de 100 caractères, contenu de 200 000 octets ou plus) en les comptant.
**Suppression du compte** : bouton dans l'écran Compte, confirmation forte (champ « Tape supprimer pour confirmer », sans tenir compte de la casse ni des espaces autour ; bouton « Supprimer définitivement »), appel de `supprimer_mon_compte()`, puis l'appareil est détaché du compte sans toucher à ses données (`detacherAppareilApresSuppression` ; la marque `compteSupprimeEnCours` dans `etatSynchro` permet de finir le détachement si l'app se ferme en route). L'écran « Compte supprimé » propose ensuite « Garder mes données sur cet appareil » ou « Effacer aussi les données de cet appareil », avec une seconde confirmation : rien n'est effacé de l'appareil sans elle. Un export est proposé avant la suppression (« Sauvegarder dans un fichier »). Il faut du réseau.

**Inscriptions** (B2) : seules les adresses de la liste d'invités (table `invites`, § 3.3) peuvent créer un compte. Arthur ajoute une adresse par une ligne SQL dans le tableau de bord.

## 9. Ce qu'Arthur doit faire lui-même

**Pas encore fait** : la mise en place réelle de Supabase est reportée (F1) ; Arthur la lancera quand il voudra. Personne d'autre ne peut créer ces comptes. Compter une heure et quart en tout. Le guide pas à pas, avec ce qu'il faut voir à l'écran à chaque étape, est `docs/supabase.md` ; les noms de menus peuvent légèrement changer : chercher le mot indiqué. Les étapes et les valeurs à saisir :

0. **Adresse Gmail dédiée** (10 min, A3) : un compte Google réservé à l'app (par exemple « getmeto9a.app@gmail.com », selon ce qui est libre), qui enverra les codes ; validation en deux étapes activée (myaccount.google.com → Sécurité), exigée pour l'étape 5 ; mot de passe rangé dans un gestionnaire.
1. **Compte Supabase** (5 min) : supabase.com, « Start your project », connexion avec GitHub ; organisation « Get me to 9a », offre **Free**.
2. **Projet** (5 min) : « New project », nom `appli-escalade`, région **West EU (Paris)** ; mot de passe de la base par « Generate », rangé dans le gestionnaire. L'app n'en a pas besoin : ne le donner à personne, ne le coller nulle part.
3. **Table et règles** (5 min) : « SQL Editor », « New query », coller tout `supabase/migrations/0001_documents.sql`, « Run » : « Success. No rows returned ». Dans « Table Editor », les tables `documents` et `invites` portent « RLS enabled ». Puis les requêtes de `supabase/verification.sql`, une à une.

   **3 bis. Liste d'invités** (2 min, B2), **avant** la première connexion : `insert into public.invites (email) values ('ton.adresse@exemple.fr');` (en minuscules), « Run » ; de même pour chaque ami. Sans cette ligne, l'app refuse l'inscription.

4. **Connexion par e-mail** (10 min) : « Authentication » → « Sign In / Providers » → « Email » activé, « Confirm email » laissé activé, « Email OTP Expiration » 3600 (une heure), « Email OTP Length » 6. « URL Configuration » → « Site URL » : `https://arthur-pixel-ctrl.github.io/appli-escalade/`. Dans les modèles d'e-mails **« Magic Link »** et **« Confirm signup »** (un nouvel utilisateur reçoit le second) :
   - Sujet : `Ton code Get me to 9a : {{ .Token }}`
   - Corps : `<p>Voici ton code pour te connecter à Get me to 9a :</p><p style="font-size:28px;letter-spacing:4px"><strong>{{ .Token }}</strong></p><p>Saisis-le dans l'app. Il est valable une heure. Si tu n'as rien demandé, ignore cet e-mail.</p>`
5. **Envoi des e-mails** (15 min) : sans cette étape, seuls les membres du projet Supabase reçoivent les codes, et 2 par heure au plus. Sur le compte Gmail dédié, créer un « mot de passe d'application » (myaccount.google.com/apppasswords, nom « Supabase », 16 caractères). Supabase → « Authentication » → « Emails » → « SMTP Settings » → « Enable custom SMTP » : hôte `smtp.gmail.com`, port `587`, utilisateur = l'adresse Gmail dédiée, mot de passe = le mot de passe d'application, adresse d'expéditeur = l'adresse Gmail dédiée, nom d'expéditeur `Get me to 9a`. « Rate Limits » : laisser 30 e-mails par heure (largement assez). Les amis verront l'adresse Gmail dédiée comme expéditeur. Plus tard, si besoin (non retenu) : un nom de domaine (environ 10 € par an) et Resend (gratuit), qui n'écrit à d'autres adresses que la sienne qu'après vérification d'un domaine.
6. **Les deux valeurs publiques** (2 min) : « Project Settings » → « API Keys » (et « Data API » pour l'adresse) : l'adresse du projet, de la forme `https://xxxxxxxx.supabase.co`, et la **clé publiable** `sb_publishable_…`. Ne jamais copier la clé qui commence par `sb_secret_`.
7. **GitHub** (5 min) : dépôt `appli-escalade` → « Settings » → « Secrets and variables » → « Actions » → onglet **« Variables »** → « New repository variable », deux fois : `VITE_SUPABASE_URL` = l'adresse du projet ; `VITE_SUPABASE_CLE_PUBLIQUE` = la clé publiable. Des « variables » et non des « secrets » : ces deux valeurs sont publiques par nature, lisibles dans l'app publiée.
8. **En local** (2 min) : à la racine du dépôt, un fichier `.env.local` (ignoré par Git) :
   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_CLE_PUBLIQUE=sb_publishable_xxxxxxxx
   ```
9. **Essayer** (5 min) : Profil → Compte, saisir son e-mail, recevoir le code, le saisir ; dans Supabase, « Authentication » → « Users », son adresse apparaît. Essayer aussi une adresse **absente** de la liste d'invités : l'app doit afficher « Cette adresse n’est pas sur la liste d’invités ». Noter le message si c'est autre chose.

**À savoir ensuite**
- Si la synchronisation échoue plusieurs jours de suite et que le tableau de bord indique « Paused » : cliquer « Restore project ». Les données sont conservées, les appareils renvoient ce qu'ils ont en attente.
- Pour la phase 5 (assistant), chaque utilisateur crée sa propre clé API dans la Console Claude ; Arthur n'a rien à faire pour les autres.

## 10. Décisions d'Arthur pour l'architecture

Toutes les questions posées par l'architecte sont tranchées (`docs/decisions-phase-1.md`) : code à 6 chiffres plutôt que lien (B1) ; adresse Gmail dédiée (A3) ; inscriptions réservées à une liste d'invités (B2) ; Haiku par défaut, Sonnet en option, coût affiché avant chaque demande (B5, B6) ; transparence sur l'accès technique d'Arthur aux données (B4) ; séance permise sur tous les appareils, comme tout le reste (H1) ; nom « Get me to 9a » (A2) ; mise en place réelle de Supabase reportée (F1).

## 11. Phase 2

La phase 2 (comptes, synchronisation, modèle v2, moteur indépendant de l'affichage, format de séance) est faite : 16 tâches, F2-01 à F2-16 (F2-14 fusionnée avec D-10), dans `docs/archives/backlog-v2-historique.md`. Restent reportées la recette de la phase 2 (`docs/recette-phase-2.md`) et la mise en place réelle de Supabase (F1, § 9). La reprise d'une séance interrompue, que le moteur pur de F2-01 rendait facile, est faite (H10, § 3.4).

## 12. Sources consultées (17/11/2026)

- Supabase, tarifs et limites de l'offre gratuite : https://supabase.com/pricing
- Supabase, envoi d'e-mails et SMTP personnalisé : https://supabase.com/docs/guides/auth/auth-smtp
- Supabase, connexion sans mot de passe (lien ou code) : https://supabase.com/docs/guides/auth/auth-email-passwordless
- Supabase, clés d'API (publiable, secrète, fin des anciennes clés) : https://supabase.com/docs/guides/api/api-keys
- Supabase, règles RLS : https://supabase.com/docs/guides/database/postgres/row-level-security
- Dexie Cloud, tarifs : https://dexie.org/cloud/pricing
- Firebase, limites d'Authentication : https://firebase.google.com/docs/auth/limits
- Resend, domaine de test limité à sa propre adresse : https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- Google, limites du serveur SMTP de Gmail : https://support.google.com/a/answer/176600
- PWA iOS et liens magiques : https://intercom.help/progressier/en/articles/10433517-can-you-use-magic-links-in-a-pwa ; WebKit, stockage non partagé avec Safari : https://bugs.webkit.org/show_bug.cgi?id=181849
- Claude, SDK TypeScript (`dangerouslyAllowBrowser`) : https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/typescript
- Claude, authentification et applications dans le navigateur : https://platform.claude.com/docs/en/manage-claude/authentication
- Claude, modèles : https://platform.claude.com/docs/en/models/overview ; tarifs : https://platform.claude.com/docs/en/about-claude/pricing
- Claude, sorties structurées : https://platform.claude.com/docs/en/build-with-claude/structured-outputs

Non vérifié en détail : l'effet exact d'un appel régulier sur la mise en pause Supabase ; les libellés exacts des menus du tableau de bord Supabase et le modèle d'e-mail utilisé à la toute première inscription (d'où la consigne de modifier les deux modèles).

## 13. Écarts relevés avec le code (07/12)

Là où le code livré diffère de ce document sans décision qui l'explique, le document garde la règle et l'écart est noté ici, à trancher.

1. **Indicateur de synchronisation** (§ 2.3). `src/ecrans/Compte.tsx:231-235` affiche « Hors ligne. Tes données sont sur l’appareil et partiront au retour du réseau. », « La dernière synchronisation a échoué : {erreur}. Nouvel essai automatique. », « {n} modification(s) en attente d’envoi. » et « À jour, il y a 2 min » (ou « À jour. ») ; il ajoute un état que le document ne prévoit pas (l. 233 : « {n} élément(s) refusé(s) par le serveur (trop long ou trop gros)… »). Le sens est le même ; les mots diffèrent.
2. **Effacement pour un autre compte** (§ 4.2). `effacerDonneesLocales` (`src/synchro/reprise.ts:152`) vide aussi la table `appareil` (clé API, séance en cours), en plus des tables synchronisées et de `etatSynchro`. Cohérent avec « on ne mélange jamais deux personnes », mais non écrit.
3. **Règle de dépendance** (§ 1). `src/ecrans/Compte.tsx:321` appelle `supabase.rpc('supprimer_mon_compte')` directement, et `:381` construit le serveur Supabase. Aucune donnée n'est écrite ainsi : écart mineur, la règle vise les écritures de données.
4. **Conseils à la saisie de la clé** (§ 5.2). **Résolu le 13/12 (C-06)** : le Profil conseille une clé dédiée, une date d’expiration et une limite de dépense. Constat d’origine : absents, `src/ecrans/ProfilSections.tsx:110` affiche « Elle reste sur cet appareil. Elle n’est jamais envoyée à notre serveur ni synchronisée, ni mise dans tes sauvegardes. Chaque demande à l’entraîneur est payée avec ta clé. », sans clé dédiée, date d'expiration ni limite de dépense. Peut-être à faire avec C-06 (phase 5).
