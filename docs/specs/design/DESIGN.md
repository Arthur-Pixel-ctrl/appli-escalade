---
version: 1.0
name: Topo, système de design de Get me to 9a
description: |
  Un carnet de salle d'escalade. Fond « magnésie » gris craie à grain de poudre, encre presque noire,
  une seule couleur d'action, la « résine » (vert pétrole sombre), qui ne ressemble à aucune couleur de prise.
  Titres très gras et étroits comme les panneaux d'une salle, chiffres et cotations en chasse fixe,
  annotations au feutre sépia. Quatre signes tirés de la salle font l'identité : l'étiquette de voie
  (les fiches), la pastille de prise (la forme qui désigne un bloc ; le plan reprend les mêmes couleurs en cases), la rubalise
  (les avertissements) et le trait de topo (les annotations). Le relief vient d'une ombre dure verticale,
  comme une prise vissée qui dépasse du mur.

# Les clés de `colors` sont les variables CSS de src/index.css (--fond, --surface…).
colors:
  fond: "#F1EFE9"            # magnésie : fond de page
  surface: "#FBFAF7"         # papier : cartes, champs, panneaux
  surface-creuse: "#E6E3DA"  # pierre : zones en retrait, choix non sélectionnés, cases vides
  texte: "#1D1C19"           # encre : texte principal, bords forts, ombre de relief
  texte-2: "#4B4943"         # texte secondaire
  texte-3: "#5D5A52"         # mentions, aides, métadonnées
  filet: "#C9C5BA"           # séparateurs décoratifs (pas de contraste exigé)
  filet-fort: "#8C8980"      # bord des champs et des contrôles (contraste 3:1 au moins)
  accent: "#0F5A54"          # résine : action principale, en cours, aujourd'hui, focus
  accent-presse: "#0B4540"   # bouton principal appuyé ou survolé
  accent-doux: "#D5E6E2"     # zone de dépôt valable pendant un glisser
  sur-accent: "#FFFFFF"      # texte sur la résine
  relief: "#1D1C19"          # ombre dure des éléments en relief (= encre)
  annotation: "#7A4420"      # sépia : notes manuscrites, trait de topo
  avertissement: "#8A5200"   # ambre : avertissement non bloquant
  avertissement-fond: "#FBEFD5"
  rubalise-avertissement: "#E9A23B" # rayures de la rubalise ambre (décor, alterne avec l'encre)
  arret: "#A32E1E"           # brique : signal d'arrêt, douleur, action destructrice
  arret-fond: "#F8E1DC"
  rubalise-arret: "#A32E1E"  # rayures de la rubalise d'arrêt (alterne avec le papier, comme la vraie rubalise rouge et blanche)
  chrono-preparation-fond: "#1D1C19"
  chrono-preparation-texte: "#F6F4EE"
  chrono-effort-fond: "#F6F4EE"
  chrono-effort-texte: "#1D1C19"
  chrono-repos-fond: "#0F5A54"
  chrono-repos-texte: "#FBFAF7"
  focus-sur-sombre: "#7FC4BA" # anneau de focus sur fond encre ou résine

# Tailles sous 1 024 px ; au-dessus, voir § 3. Familles : --police-titre (Big Shoulders Display),
# --police (Atkinson Hyperlegible Next), --police-fixe (Atkinson Hyperlegible Mono), --police-main (Gochi Hand).
typography:
  affiche:
    fontFamily: Big Shoulders Display
    fontSize: 44px
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: 0.005em
  titre-1:
    fontFamily: Big Shoulders Display
    fontSize: 36px
    fontWeight: 800
    lineHeight: 1.0
    letterSpacing: 0.005em
  titre-2:
    fontFamily: Big Shoulders Display
    fontSize: 28px
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: 0.01em
  titre-3:
    fontFamily: Big Shoulders Display
    fontSize: 22px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: 0.03em
    textTransform: uppercase
  texte-grand:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.45
  texte:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  texte-fort:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.5
  texte-petit:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  bouton:
    fontFamily: Atkinson Hyperlegible Next
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.2
  mention:
    fontFamily: Atkinson Hyperlegible Mono
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.06em
    textTransform: uppercase
  donnee:
    fontFamily: Atkinson Hyperlegible Mono
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.4
  chiffre-cle:
    fontFamily: Atkinson Hyperlegible Mono
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.0
  chrono-nombre:
    fontFamily: Big Shoulders Display
    fontSize: min(76vw, 300px)
    fontWeight: 900
    lineHeight: 0.85
    chiffres: chaque chiffre dans une case de 0.5em, le deux-points dans une case de 0.24em (la police n'a pas de chiffres tabulaires)
  chrono-consigne:
    fontFamily: Big Shoulders Display
    fontSize: 40px
    fontWeight: 900
    lineHeight: 1.0
    letterSpacing: 0.04em
    textTransform: uppercase
  manuscrit:
    fontFamily: Gochi Hand
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.2

rounded:           # variables --rayon-etiquette, --rayon-controle, --rayon-carte, --rayon-bouton
  etiquette: 2px   # étiquettes, mentions, repères numérotés
  controle: 4px    # champs, choix, cases du plan
  carte: 6px       # cartes, panneaux, feuilles
  bouton: 6px      # boutons
  rond: 999px      # anneau de focus des pastilles, points de jauge

spacing:           # variables --espace-1 à --espace-8
  1: 4px
  2: 8px
  3: 12px
  4: 16px
  5: 24px
  6: 32px
  7: 48px
  8: 64px

shadows:                                # variables --ombre-bouton, --ombre-carte, --ombre-flottante
  relief-bouton: "0 4px 0 #1D1C19"      # bouton au repos
  relief-bouton-appuye: "0 0 0 #1D1C19" # bouton appuyé : il descend de 4px et perd son ombre
  relief-carte: "0 3px 0 #1D1C19"       # fiche, carte en relief
  relief-flottant: "0 6px 0 #1D1C19"    # panneau latéral, fenêtre, menu, élément glissé

motion:            # variables --duree-appui, --duree-etat, --duree-panneau, --courbe
  appui: 100ms
  etat: 180ms
  panneau: 240ms
  courbe: cubic-bezier(0.2, 0.8, 0.2, 1)

components:
  bouton-principal:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.sur-accent}"
    border: 2px solid {colors.texte}
    shadow: "{shadows.relief-bouton}"
    typography: "{typography.bouton}"
    rounded: "{rounded.bouton}"
    minHeight: 64px          # 52 px en structure large
    padding: 14px 20px
  bouton-principal-appuye:
    backgroundColor: "{colors.accent-presse}"
    transform: translateY(4px)
    shadow: "{shadows.relief-bouton-appuye}"
  bouton-second:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    border: 2px solid {colors.texte}
    shadow: "{shadows.relief-bouton}"
    typography: "{typography.bouton}"
    rounded: "{rounded.bouton}"
    minHeight: 56px
  bouton-discret:
    backgroundColor: transparent
    textColor: "{colors.texte}"
    textDecoration: underline 2px, décalage 4px
    typography: "{typography.texte-fort}"
    minHeight: 48px
  bouton-arret:
    backgroundColor: "{colors.arret-fond}"
    textColor: "{colors.arret}"
    border: 2px solid {colors.arret}
    shadow: 0 4px 0 {colors.arret}
    typography: "{typography.texte-fort}"
    minHeight: 64px          # 76 px dans le chrono
  bouton-desactive:
    backgroundColor: "{colors.surface-creuse}"
    textColor: "{colors.texte-3}"
    border: 2px dashed {colors.filet-fort}
    shadow: none
  fiche:
    backgroundColor: "{colors.surface}"
    border: 2px solid {colors.texte}
    shadow: "{shadows.relief-carte}"
    rounded: "{rounded.carte}"
    padding: 16px
  carte-simple:
    backgroundColor: "{colors.surface}"
    border: 1px solid {colors.filet}
    rounded: "{rounded.carte}"
    padding: 16px
  etiquette:
    backgroundColor: "{colors.texte}"
    textColor: "{colors.fond}"
    typography: "{typography.mention}"
    rounded: "{rounded.etiquette}"
    padding: 3px 8px
  etiquette-contour:
    backgroundColor: transparent
    textColor: "{colors.texte}"
    border: 1.5px solid {colors.texte}
    typography: "{typography.mention}"
    rounded: "{rounded.etiquette}"
    padding: 2px 7px
  repere-numero:
    backgroundColor: "{colors.texte}"
    textColor: "{colors.fond}"
    typography: "{typography.donnee}"
    size: 28px
    rounded: "{rounded.etiquette}"
  pastille-prise:
    width: 30px
    height: 24px
    border: 1.5px solid {colors.texte}
    rounded: 64% 36% 58% 42% / 42% 60% 40% 58%
    transform: rotate(-12deg)
    trouDeVis: rond de 6px au centre, fond {colors.surface}, bord 1px {colors.texte}
  choix:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    border: 2px solid {colors.filet-fort}
    rounded: "{rounded.controle}"
    minHeight: 52px
  choix-selectionne:
    backgroundColor: "{colors.texte}"
    textColor: "{colors.fond}"
    border: 2px solid {colors.texte}
  champ:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.texte}"
    border: 2px solid {colors.filet-fort}
    rounded: "{rounded.controle}"
    minHeight: 52px
    padding: 0 14px
  champ-focus:
    border: 2px solid {colors.accent}
    outline: 3px solid {colors.accent}, décalage 2px
  champ-erreur:
    border: 2px solid {colors.arret}
  ligne:
    minHeight: 56px
    borderTop: 1px solid {colors.filet}
    typography: "{typography.texte}"
  avertissement:
    backgroundColor: "{colors.avertissement-fond}"
    textColor: "{colors.texte}"
    bandeGauche: rubalise 12px, rayures à -45° de 6px, {colors.rubalise-avertissement} et {colors.texte}
    rounded: "{rounded.controle}"
    padding: 12px 14px 12px 22px
  signal-arret:
    backgroundColor: "{colors.arret-fond}"
    textColor: "{colors.texte}"
    bandeGauche: rubalise 12px, rayures à -45° de 6px, {colors.rubalise-arret} et {colors.surface}
    rounded: "{rounded.controle}"
  jauge-etapes:
    height: 8px
    gap: 4px
    fait: "{colors.texte}"
    en-cours: "{colors.accent}"
    a-faire: "{colors.surface-creuse}, bord 1px {colors.filet-fort}"
  barre-bas:                 # sous 600 px
    backgroundColor: "{colors.surface}"
    borderTop: 2px solid {colors.texte}
    minHeight: 64px
  barre-haut:                # à partir de 600 px
    backgroundColor: "{colors.fond}"
    borderBottom: 2px solid {colors.texte}
    height: 64px
  panneau-lateral:           # structure large ; plein écran en dessous
    backgroundColor: "{colors.fond}"
    borderLeft: 2px solid {colors.texte}
    shadow: "{shadows.relief-flottant}"
    width: 560px
  panneau-assistant:         # prévu, phase 5 ; structure large ; page plein écran en dessous
    backgroundColor: "{colors.surface}"
    border: 2px solid {colors.texte}
    shadow: "{shadows.relief-flottant}"
    width: 404px
  calendrier-case:
    backgroundColor: "{colors.surface}"
    border: 1px solid {colors.filet-fort}
    rounded: "{rounded.controle}"
    minHeight: 72px
  frise-case:                # un jour de la frise du plan ; la couleur vient du type de séance (§ 2)
    rounded: 3px
    width: 22px              # jusqu'à 32px quand la place le permet
---

# Topo, le système de design de Get me to 9a

État au 07/12/2026. Ce document décrit l'app telle qu'elle est et ce qui est prévu ; l'historique des décisions est dans `docs/decisions-phase-1.md` et l'historique Git.

Ce document fait foi pour l'identité visuelle de **Get me to 9a** (nom de l'app, A2 : marque de la barre du haut, titre,
icône) : couleurs, polices, tailles, formes, composants et règles. Les valeurs de l'en-tête sont les variables de
`src/index.css`. La navigation, la mise en page selon la largeur et les règles d'UX RU-01 à RU-18 sont dans
`organisation-par-usage.md` (cité « OU »), qui fait foi pour elles ; le contenu de chaque écran est dans
`parcours-et-ecrans.md`. Fond clair (B8). À l'écran, la période de 4 semaines s'appelle « phase », jamais « bloc » (B9).

Tout se fait sur tous les appareils (H1) : la largeur ne décide que de la mise en page. Ce document parle donc de
**structure étroite** (moins de 1 024 px) et de **structure large** (1 024 px et plus), jamais d'appareils (§ 8).

## 1. Ambiance

L'app ressemble à un **carnet de salle** : le papier est poudré de magnésie, les fiches sont vissées
au mur comme les étiquettes de voies, les notes sont écrites au feutre, et les zones à surveiller sont
barrées de rubalise comme un secteur fermé pendant l'ouverture des voies.

- **Fond magnésie** (`--fond`, `#F1EFE9`) : un gris craie, presque blanc, avec un grain de poudre très léger.
  Il reste neutre pour que les couleurs de prises gardent toute leur force.
- **Encre** (`--texte`, `#1D1C19`) : texte, bords, ombres. Presque noire, jamais `#000`.
- **Une seule famille de gris**, chaude (teinte pierre, environ 45°) : du fond au texte, tous les neutres ont la même
  teinte, seule la clarté change.
- **Résine** (`--accent`, `#0F5A54`) : la seule couleur vive de l'interface. Elle dit « c'est ici qu'on agit ».
  Ce vert pétrole sombre ne ressemble à aucune couleur de prise courante.
- **Relief** : une ombre dure, sans flou, **toujours verticale** (lumière du plafond de la salle).
  Un bouton appuyé descend et perd son ombre : on le sent sous le doigt.
- **Titres** étroits et très gras (Big Shoulders Display), comme les panneaux de secteur.
- **Chiffres, cotations, durées** en chasse fixe (Atkinson Hyperlegible Mono) : ils s'alignent et se lisent vite.
- **Texte courant** en Atkinson Hyperlegible Next, une police conçue pour être lue par tous, même de loin et fatigué.

### Les quatre signes de l'identité

| Signe | Origine en salle | Où il apparaît | Règle |
|---|---|---|---|
| **L'étiquette de voie** | La plaquette vissée au pied d'une voie : couleur, cotation, nom de l'ouvreur | Séance du jour, fiches d'exercice, fiches de séance du plan | Bord encre 2 px, ombre dure, en haut une **étiquette** noire en chasse fixe (« DOIGTS · 7 MIN »), deux **vis** dessinées dans les coins hauts (cercle 8 px, bord encre, fente). Réservée aux objets « posés » : on ne visse pas une simple ligne de liste. |
| **La pastille de prise** | Une prise de couleur | Partout où une couleur de bloc est montrée (séance libre ou en groupe, débrief, salle) | Forme irrégulière (pas un rond, pas un carré), bord encre 1,5 px, toujours suivie du **nom** de la couleur. La forme dit « un bloc » ; une case carrée de la même couleur dit un type de séance (§ 2). |
| **La rubalise** | Le ruban rayé qui ferme un secteur pendant l'ouverture | Avertissements (ambre) et signaux d'arrêt (brique) | Bande de 12 px à gauche, rayures à −45° : ambre et encre pour avertir, brique et papier pour arrêter ; icône et titre en gras. Elle avertit, elle ne bloque jamais. |
| **Le trait de topo** | La ligne pointillée qui dessine une voie sur un topo, avec ses relais | Annotations manuscrites, aide au premier usage, conseils de l'entraîneur virtuel (prévu, phase 5) | Feutre sépia (`--annotation`), police Gochi Hand, trait pointillé qui se termine par un **petit cercle** (le relais), jamais par une flèche. Une annotation par écran au plus. |

## 2. Couleurs

Chaque couleur a **un seul rôle**. Une couleur n'est jamais le seul moyen de comprendre : toujours un mot, une icône ou une forme avec elle.

### Rôles

| Rôle | Variable | Valeur | Emploi | Contraste vérifié |
|---|---|---|---|---|
| Fond | `--fond` | `#F1EFE9` | Fond de page | — |
| Surface | `--surface` | `#FBFAF7` | Cartes, champs, panneaux | — |
| Surface creuse | `--surface-creuse` | `#E6E3DA` | Zones en retrait, choix non sélectionné, case vide | — |
| Texte | `--texte` | `#1D1C19` | Texte principal, bords forts | 14,8:1 sur fond ; 16,3:1 sur surface ; 13,3:1 sur creux |
| Texte secondaire | `--texte-2` | `#4B4943` | Paragraphes secondaires | 7,8:1 sur fond ; 7,0:1 sur creux |
| Mention | `--texte-3` | `#5D5A52` | Aides, métadonnées, unités | 6,0:1 sur fond ; 5,4:1 sur creux ; 6,6:1 sur surface |
| Filet | `--filet` | `#C9C5BA` | Séparateurs décoratifs uniquement | décoratif |
| Filet fort | `--filet-fort` | `#8C8980` | Bord des champs et choix | 3,0:1 sur fond ; 3,4:1 sur surface (seuil 3:1 des contrôles) |
| **Action** | `--accent` | `#0F5A54` | Bouton principal (un par écran), étape en cours, jour d'aujourd'hui, anneau de focus | blanc dessus 8,0:1 ; sur fond 7,0:1 ; sur surface 7,7:1 |
| Action appuyée | `--accent-presse` | `#0B4540` | Bouton principal appuyé ou survolé | 9,4:1 sur fond |
| Action douce | `--accent-doux` | `#D5E6E2` | Zone de dépôt valable pendant un glisser | texte dessus 13,2:1 ; résine dessus 6,2:1 |
| **Relief** | `--relief` | `#1D1C19` | Ombre dure des boutons et fiches | — |
| **Annotation** | `--annotation` | `#7A4420` | Notes manuscrites, trait de topo, voix de l'entraîneur virtuel | 6,8:1 sur fond ; 7,5:1 sur surface |
| **Avertissement** | `--avertissement` / `--avertissement-fond` | `#8A5200` / `#FBEFD5` | Avertissement de sécurité non bloquant | ambre sur son fond 5,6:1 ; texte sur ce fond 14,9:1 |
| **Arrêt** | `--arret` / `--arret-fond` | `#A32E1E` / `#F8E1DC` | Signaux d'arrêt, douleur, action destructrice | brique sur fond 6,2:1 ; sur son fond 5,7:1 |
| Focus sur sombre | `--focus-sur-sombre` | `#7FC4BA` | Anneau de focus sur fond encre ou résine (chrono, fiche encre) | 8,5:1 sur encre |
| Rubalise ambre | `--rubalise-avertissement` | `#E9A23B` | Rayures des avertissements et de la pause du chrono (avec l'encre) | décor : le sens est porté par l'icône et le texte |
| Rubalise d'arrêt | `--rubalise-arret` | `#A32E1E` | Rayures des signaux d'arrêt (avec le papier) | décor |

**Sélection** : un élément choisi (filtre, choix, vue « Cycle · Phase · Semaine », version « SOLO | GROUPE », niveau de
détail, semaine affichée) passe **en encre pleine** (fond `--texte`, texte `--fond`, 14,8:1). La résine reste réservée à
l'action, à « en cours » et au focus : multipliée, elle ne fait plus ressortir l'action principale.

**État** : il n'y a pas de couleur « succès » à part. Une chose **faite** prend l'encre pleine (jauge) ou la couleur pleine
de sa séance (ci-dessous) ; une chose **en cours** prend la résine ; une chose **passée** prend des hachures
sur `--surface-creuse`. Un vert « succès » se confondrait avec les prises vertes (un vert lichen mesuré à ΔE 21 du vert
de prise).

### Couleurs de séance et de cycle (H25, H33)

**Une seule palette pour les blocs et pour le plan** (H33) : les types de séance et les cycles reprennent les couleurs de
prises de la salle (`--bloc-jaune`, `--bloc-vert`, `--bloc-bleu`, `--bloc-violet`, `--bloc-rouge`). Un test
(`src/couleurs.test.ts`) vérifie qu'elles sont les mêmes que dans `src/donnees/salles.ts`. Le noir répond à l'encre
d'une séance libre. Chaque type garde sa couleur **partout** : frise du plan, étiquettes, listes, carrés d'une séance, Progression.

| Famille (légende) | Variable | Valeur | Qualités |
|---|---|---|---|
| Technique | `--seance-technique` | `--bloc-bleu` `#4A7BD0` | technique, mental |
| Doigts | `--seance-doigts` | `--bloc-rouge` `#C8443C` | doigts |
| Traction | `--seance-traction` | `--bloc-vert` `#5FA052` | traction et gainage, antagonistes |
| Puissance | `--seance-puissance` | `--bloc-violet` `#8E5CC2` | puissance |
| Résistance et endurance | `--seance-resistance`, `--seance-endurance` | `--bloc-jaune` `#E8D44A`, `#857508` | une famille, deux nuances de jaune : celui des blocs pour la résistance, un jaune foncé pour l'endurance |
| Mobilité | `--seance-mobilite` | `#7E8A8C` | mobilité, échauffement |

- `classeSeance(qualite)` (`src/composants/couleursSeance.ts`) pose la variable `--seance` ; le CSS de l'élément l'emploie.
- **Le dessin dit le statut**, sans autre couleur : pleine = faite, claire (38 %) = à venir, contour = pas faite ou sautée,
  moitié = remplacée. Hors d'un calendrier, une case pleine sans statut dit seulement le type de séance.
- **Jamais la couleur seule** : le nom de la séance ou de la qualité est écrit à côté, et chaque case de la frise a un nom
  accessible complet (« jeudi 24 décembre, Suspensions, faite »). Le jaune n'a que 1,3:1 sur le fond : il ne porte pas de texte.
  Pour qui distingue mal les couleurs, le bleu et le violet se ressemblent plus qu'avant : ces noms restent indispensables.
- **Les traits fins** (contour d'une case, trait d'une phase) prennent `--seance-trait`, la couleur foncée d'un quart d'encre :
  le jaune seul ne s'y verrait pas.
- **Cycles** : rouge, bleu, vert et violet des blocs à tour de rôle (`--cycle-1` à `--cycle-4`), foncés à l'encre parce qu'ils portent
  du texte (5,1:1 au moins sur le fond), choisis d'après la date du cycle
  (`couleurDuCycle`) : un cycle garde sa couleur d'un écran à l'autre, et ses voisins en ont une autre.

### Les couleurs de prises ne sont pas des couleurs d'action

Les couleurs de blocs viennent de la salle (`src/donnees/salles.ts`). Elles désignent un bloc (pastille de prise) ou, dans le
plan, un type de séance ou un cycle (H33). Jamais un bouton, un état ni un avertissement.

- Distance de l'action (résine) à la couleur de prise la plus proche : ΔE 41 (noir) et 47 (vert). Un accent jaune se
  confondrait avec la prise jaune (`#E9F55B` : ΔE 17).
- Le brique d'arrêt est proche du rouge de prise (ΔE 12) : c'est accepté, parce qu'un signal d'arrêt porte toujours la
  rubalise, une icône et un titre, et qu'il ne s'affiche jamais dans une grille de pastilles.
- Sur le fond magnésie, le jaune de prise n'a que 1,3:1 : le bord encre de la pastille assure le contraste (14,8:1).
- Sur les écrans qui montrent des pastilles (séance en groupe, débrief), aucune autre surface colorée que la résine
  du bouton principal.

### Chrono plein écran à fort contraste

Trois phases, trois fonds, reconnaissables du coin de l'œil sans lire :

| Phase | Fond | Chiffres et texte | Contraste | Barre d'état (`theme-color`) |
|---|---|---|---|---|
| Préparation | encre `#1D1C19` | craie `#F6F4EE` | 15,5:1 | `#1D1C19` |
| **Effort** | craie `#F6F4EE` | encre `#1D1C19` | 15,5:1 | `#F6F4EE` |
| Repos | résine `#0F5A54` | papier `#FBFAF7` | 7,7:1 | `#0F5A54` |

Le passage à l'effort est le plus grand saut de luminosité possible (sombre vers clair) : il se voit en vision
périphérique, même pour une personne qui ne distingue pas les couleurs. Le mot de consigne (« SUSPENDS-TOI »,
« REPOS ») est toujours écrit en plus. En pause, une bande de rubalise ambre de 14 px traverse le haut de l'écran et
le mot « En pause » remplace la consigne. Les écrans « prêt » et « terminé » du chrono restent sur le fond magnésie.
Le `theme-color` est lu dans les variables, jamais écrit en dur.

## 3. Typographie

Les polices sont embarquées (paquets `@fontsource`, importés par `src/main.tsx`) : l'app marche hors ligne et
n'appelle pas Google Fonts.

| Rôle | Police | Variable | Paquet | Graisses |
|---|---|---|---|---|
| Titres et chrono | **Big Shoulders Display** | `--police-titre` | `@fontsource-variable/big-shoulders-display` | 800, 900 |
| Texte | **Atkinson Hyperlegible Next** | `--police` | `@fontsource-variable/atkinson-hyperlegible-next` | 400, 700 |
| Chasse fixe | **Atkinson Hyperlegible Mono** | `--police-fixe` | `@fontsource-variable/atkinson-hyperlegible-mono` | 500, 600, 700 |
| Manuscrite | **Gochi Hand** | `--police-main` | `@fontsource/gochi-hand` | 400 |

Pourquoi : Big Shoulders rappelle la signalétique des salles et permet des chiffres très hauts dans peu de largeur
(chrono lisible de loin). Atkinson Hyperlegible a été dessinée pour distinguer les caractères proches (1, l, I ; 0, O) :
utile avec des yeux qui piquent de sueur, à 2 m du téléphone. Gochi Hand ressemble à une écriture au feutre rapide
mais reste lisible.

### Échelle

| Jeton | Police | Sous 1 024 px | 1 024 px et plus | Graisse | Interligne | Emploi |
|---|---|---|---|---|---|---|
| `affiche` | Big Shoulders | 44 px | 64 px | 800 | 0,95 | Titre de l'écran Aujourd'hui |
| `titre-1` | Big Shoulders | 36 px | 44 px | 800 | 1,0 | Titre d'écran |
| `titre-2` | Big Shoulders | 28 px | 32 px | 800 | 1,05 | Titre de section, nom de séance |
| `titre-3` | Big Shoulders | 22 px | 24 px | 800 | 1,1 | Titre de carte, en capitales |
| `texte-grand` | Atkinson Next | 18 px | 18 px | 400 | 1,45 | Consigne d'exercice |
| `texte` | Atkinson Next | 16 px | 16 px | 400 | 1,5 | Texte courant |
| `texte-fort` | Atkinson Next | 16 px | 16 px | 700 | 1,5 | Libellés, lignes |
| `texte-petit` | Atkinson Next | 14 px | 14 px | 400 | 1,45 | Aides (jamais en dessous de 14 px) |
| `bouton` | Atkinson Next | 18 px | 17 px | 700 | 1,2 | Libellés de boutons |
| `mention` | Atkinson Mono | 13 px | 13 px | 600 | 1,3 | Étiquettes, en capitales, espacement 0,06 em |
| `donnee` | Atkinson Mono | 15 px | 15 px | 500 | 1,4 | Durées, cotations, séries |
| `chiffre-cle` | Atkinson Mono | 32 px | 40 px | 700 | 1,0 | Chiffres du débrief et des bilans |
| `chrono-nombre` | Big Shoulders | min(76vw, 300 px) ; « 9:56 » à min(48vw, 190 px) ; « 10:00 » à min(40vw, 160 px) | 360 px | 900 | 0,85 | Compte à rebours |
| `chrono-consigne` | Big Shoulders | 40 px | 56 px | 900 | 1,0 | « SUSPENDS-TOI », « REPOS » |
| `manuscrit` | Gochi Hand | 20 px | 22 px | 400 | 1,2 | Annotations |

Classes de `src/index.css` : `affiche` = `.titre`, `titre-2` = `.titre.moyen`, `titre-3` = `.sous-titre`,
`mention` = `.mention` (ou `.surtitre`), `donnee` = `.donnee`, `chiffre-cle` = `.chiffres-cles b`,
`manuscrit` = `.annotation`, chrono = `.chrono-nombre` et `.chrono-consigne`.

Règles :
- Tous les nombres qui changent ou qui s'alignent : `font-variant-numeric: tabular-nums` (Atkinson Mono l'est déjà).
- **Chrono** : Big Shoulders n'a pas de chiffres tabulaires (mesuré : le « 1 » fait 55 % de la largeur des autres chiffres).
  Le nombre du chrono est donc découpé : chaque chiffre dans un `<span class="c">` de `0.5em` de large, centré ; le
  deux-points dans un `<span class="dp">` de `0.24em`. Le nombre ne bouge pas d'une seconde à l'autre. « 10:00 » tient
  sans retour à la ligne ni débordement à 360 px de large.
- Titres : `text-wrap: balance`. Paragraphes : `text-wrap: pretty`, largeur maximale 65 caractères (`max-width: 65ch`).
- Capitales réservées à `titre-3`, `mention`, `chrono-consigne`. Le reste en phrase normale (pas de Majuscule À Chaque Mot).
- Big Shoulders jamais sous 22 px : en dessous, la police de texte en gras prend le relais.
- Langue : `lang="fr"`, espaces fines insécables avant `: ; ? !` et dans `1 h 45`, `7 min`.

## 4. Espacements, grille, formes

- **Base 4 px** : 4, 8, 12, 16, 24, 32, 48, 64 (`--espace-1` à `--espace-8`).
- **Moins de 600 px** : marges latérales 20 px, colonne de 480 px au plus, 24 px entre les blocs d'un écran, 12 px dans
  un bloc. **De 600 à 1 023 px** : même structure, dans une colonne de 720 px au plus.
- **1 024 px et plus** : conteneur de 1 280 px au plus, centré, marges 32 px, grille de 12 colonnes, gouttière 24 px.
- **Rayons** : 2 px (étiquettes, repères), 4 px (champs, choix, cases), 6 px (cartes, boutons). Rien de plus rond :
  les prises sont rondes, l'interface reste « vissée ».
- **Bords** : 2 px encre pour ce qui est en relief ou cliquable ; 1 px filet pour les séparateurs.
- **Ombres** : seulement des ombres dures verticales en encre (voir l'en-tête). Pas de flou, pas de rotation, pas d'ombre diagonale.
- **Texture** : grain de magnésie, une petite tuile SVG de bruit (`feTurbulence`, fréquence 0,9, opacité 0,06) répétée en
  `background-image` du `body`, **sans** `background-attachment: fixed` (coûteux sur téléphone). Jamais sur les cartes,
  jamais sur le chrono. Valeur exacte : variable `--grain` de `src/index.css`.
- **Échelle de profondeur** (`z-index`) : contenu 0, barre d'onglets 10, panneau latéral 20, menu 30, fenêtre de confirmation 40, bandeau de mise à jour 50.

## 5. Composants

Chaque composant existe dans `src/index.css` sous une classe en français. Le CSS propre à un écran ou à une zone va dans
`src/styles/`, avec les seules variables de `index.css` (règle R-10 du backlog). Les états sont tous obligatoires :
repos, survol (souris), appuyé, focus clavier, désactivé.

### Boutons
- **Principal** (`.bouton.principal`) : résine, texte blanc, bord encre 2 px, ombre `0 4px 0` encre, hauteur 64 px ;
  52 px en structure large. Appuyé : descend de 4 px, ombre nulle, fond `--accent-presse`.
  Survol : fond `--accent-presse`. **Un seul par écran.**
- **Second** (`.bouton-second`) : papier, texte encre, même bord et même ombre. 56 px de haut.
- **Discret** (`.bouton-discret` ; `.bouton-texte`, centré sur toute la largeur) : texte souligné 2 px, 48 px de zone tactile.
- **Arrêt** (`.bouton.arret`) : fond `--arret-fond`, texte et bord brique, ombre brique. Pour l'action d'une
  confirmation destructrice seulement (« Supprimer définitivement », « Quitter la séance »). Le bouton « Stop, ça fait
  mal » n'existe plus (H35).
- **Désactivé** : fond creux, bord pointillé, pas d'ombre, texte `--texte-3`, avec en dessous une phrase qui dit ce qui manque.
- Libellé = verbe + objet (« Lancer le chrono », « Garder cette séance »), jamais « OK » ni « Continuer » seul.

### Fiche (étiquette de voie)
Fond papier, bord encre 2 px, ombre `0 3px 0`, rayon 6 px, deux vis en haut (décor `aria-hidden`) ; **une seule vis**
(en haut à droite) quand les fiches sont nombreuses (page Exercices, rail de la vue Semaine), pour ne pas charger l'écran.
En haut à gauche une **étiquette** noire en chasse fixe : qualité et durée (« DOIGTS · 7 MIN »).
Titre en `titre-3`, consigne en `texte`, pied de fiche en `donnee` (preuve, matériel). Sert à : séance du jour,
fiche d'exercice, fiche de séance du plan.

**Fiche encre** (`.fiche.encre`) : fond encre, texte magnésie, vis claires, focus `--focus-sur-sombre`. Réservée au
rappel de sécurité « À respecter » d'une séance dure ou maximale (`parcours-et-ecrans.md`, T-16).

### Carte simple
Fond papier, bord filet 1 px, sans ombre, sans vis (`.carte`). Pour regrouper des informations qui ne se manipulent pas.

### Lignes et listes
Ligne de 56 px minimum, filet en haut, libellé à gauche en `texte-fort`, valeur à droite en `donnee` couleur `--texte-3`.
Une ligne cliquable affiche un chevron à droite et change de fond au survol (`--surface-creuse`).

### Repère numéroté
Carré encre de 28 px, chiffre craie en chasse fixe, rayon 2 px (`.repere`). Numérote les étapes d'une séance et les
semaines d'une phase. L'étape en cours a son repère en résine. Pas de cercle : les numéros encerclés sont un signe de
notre inspiration (§ 10).

### Rangée de carrés d'une séance (H42)

Un carré par exercice, dans l'ordre, tous égaux : 56 px au plus, 38 px au moins avant de passer à la ligne, 48 px de haut au moins, 6 px
d'écart. La couleur dit le type, comme sur la carte des exercices ; les minutes sont écrites dedans, en chasse fixe. Clair = à faire, plein
avec une coche = fait, contour = passé, cerclé de résine = en cours, cerclé d'encre = touché. Les noms sont toujours écrits dessous, avec
la même petite case. Dans la frise un carré est un jour : les deux ne se mélangent jamais sur une même ligne.

### Champs
Fond papier, bord `--filet-fort` 2 px, 52 px de haut, texte en 16 px au moins (RU-11), libellé au-dessus en
`texte-fort`, aide en dessous en `texte-petit`. Focus : bord résine et anneau résine 3 px décalé de 2 px. Erreur : bord
brique et message en dessous, avec icône, qui dit quoi corriger. Les listes déroulantes natives gardent
`background-color` et `color` explicites.

### Choix (boutons à valeur unique ou multiple)
Grille de boutons de 52 px, fond papier, bord `--filet-fort`. Sélectionné : fond encre, texte magnésie, bord encre.
Utilise `aria-pressed` (ou `role="radio"` dans un `role="radiogroup"`). Les filtres de la page Exercices, l'interrupteur
« Seulement ceux qui me conviennent », le choix de vue « Cycle · Phase · Semaine », le niveau de détail et la bascule
« SOLO | GROUPE » suivent la même règle.

### Pastille de prise
Forme de prise de 30 × 24 px (rayons `64% 36% 58% 42% / 42% 60% 40% 58%`, tournée de −12°), bord encre 1,5 px,
avec au centre son **trou de vis** (rond de 6 px, fond papier, bord encre). Toujours suivie du nom de la couleur.
Composant `PastillePrise`, classe `.prise` ; la petite (`.prise.petite`, 20 × 16 px, trou de 4 px) sert dans le tableau
du débrief. Dans un bouton de choix de couleur, la sélection se marque par le bord encre 3 px du bouton et un coin encre
avec une coche en haut à droite, jamais par un changement de la couleur de la pastille. Grille de 3 colonnes
`repeat(3, minmax(0, 1fr))` pour que le nom ne déborde pas.

### Étiquette et mention
`.etiquette` : fond encre, texte magnésie, `mention`. `.etiquette.contour` : bord encre, fond transparent.
Pour la qualité, le matériel, la preuve (« ÉTUDE », « AVIS DE COACH »), « SOLO », « GROUPE », « ALLÉGÉE ».

### Jauges
- **Étapes** : segments de 8 px, 4 px d'écart. Fait = encre pleine, en cours = résine, à faire = creux bordé, passé = hachures.
- **Objectif de groupe** : même jauge, un segment par bloc visé.
- **Charge de semaine** : barre horizontale de 12 px, graduée ; au-delà du repère prudent, la partie en trop
  prend la rubalise ambre, avec un texte « Au-dessus du repère : 3 séances dures, repère 2 ».
- Toute jauge a un `role="img"` et un `aria-label` qui dit la valeur en mots.

### Onglets
Une seule barre (`BarreNavigation`), **quatre destinations, les mêmes partout** : Aujourd’hui, Plan, Progression,
Profil (OU § 4.2). Aucun bouton « Assistant ».
- **Moins de 600 px** : barre en bas, fond papier, filet encre 2 px en haut, 4 onglets de 64 px, icône 24 px au-dessus
  du nom. L'onglet actif : nom en gras, icône pleine, trait résine de 4 px au-dessus. `aria-current="page"`.
- **À partir de 600 px** : barre en haut de 64 px, fond magnésie, filet encre 2 px en bas : la marque « Get me to 9a »,
  les 4 entrées (icône à côté du nom, 48 px, `texte-fort`), l'état de synchronisation à droite. L'actif est souligné
  résine 3 px.

### Repli
Une ligne de 56 px (filet en haut) : à gauche le libellé de ce qui est caché, en `texte-fort`, suivi de son résumé
chiffré en `donnee` (« Réglages du cycle · 4 séances par semaine ») ; à droite un chevron vers le bas qui se retourne
quand c'est ouvert. Bouton `aria-expanded` (composant `Repli`). Un seul niveau (le « Pourquoi ? » d'un avertissement
est le seul second niveau). En structure large, la ligne devient le titre d'une section ouverte, sauf `pliablePartout`
(« À savoir »). Jamais pour un statut de séance ou « Brouillon » (RU-04).

### Feuille
Petite tâche liée à l'écran (choisir un jour, ajouter un exercice, filtres, menu « … »), composant `Feuille`. Moins de
600 px : collée en bas, pleine largeur, 85 % de la hauteur au plus, coins du haut arrondis, fond papier, bord encre en
haut, voile encre comme la fenêtre de confirmation ; titre et croix (48 px) en haut ; le corps défile seul ; pied
d'actions toujours visible. À partir de 600 px : fenêtre centrée de 560 px. Une seule à la fois. Échap, croix ou fond la
ferment ; une saisie non enregistrée demande confirmation.

### En-tête de page
« ← {origine} » en bouton discret (48 px) en haut à gauche, puis une mention facultative, puis le titre de la page, qui
reçoit le focus à l'ouverture (composant `EnTetePage`).

### « À savoir » : les conseils du moteur
Depuis le 26/12 (H28), les conseils du moteur, signaux d'arrêt compris, tiennent dans une seule ligne fermée,
« À savoir · {n} points », sur la page d'une séance et chez l'entraîneur : du texte simple, signaux d'arrêt en premier,
sans doublon, sans code interne, sans couleur. Ni panneau, ni compte, ni repère ailleurs.

### Avertissement (rubalise ambre) et arrêt (rubalise brique)
Pour les messages de l'app elle-même : ambre pour un enregistrement en échec ou un rappel de sécurité ; brique seulement
dans « Mises en garde », la déclaration d'une douleur et les erreurs.
Bloc à fond coloré clair, bande rayée de 12 px à gauche (rayures de 6 px à −45°), icône triangle (avertissement) ou main levée (arrêt),
titre en `texte-fort`, une phrase d'explication, un lien « Pourquoi ? » qui déplie la règle et sa source ; une correction
en un clic peut suivre.
**Jamais bloquant** : il n'y a pas de bouton « J’accepte ». L'utilisateur peut continuer.
`role="status"` pour un avertissement apparu en direct, `role="alert"` réservé aux signaux d'arrêt.
- **Information** : une ligne simple, icône « i » encre, texte `--texte-2`, sans fond ni rubalise, `role="status"`.

Composant `Avertissement`. Niveaux, textes et règles d'affichage : `parcours-et-ecrans.md` § 4.

### Panneau latéral
Composant `PanneauLateral` : 560 px à droite en structure large (fiche d'exercice, O-07), plein écran en dessous
(OU § 4.3) ; fond magnésie, bord gauche encre 2 px, ombre flottante ; il glisse depuis la droite (240 ms).

### Panneau de l'assistant (prévu, phase 5)
Panneau « Entraîneur virtuel » (O-10) : 404 px à droite en structure large, le plan visible à côté ; page plein écran
sous 1 024 px ; jamais dans la barre (OU § 13). Bord encre et ombre flottante.
Les messages de l'assistant ont un liseré gauche sépia et une mention « BROUILLON ». Chaque proposition est une
liste d'éléments ; chaque élément a trois boutons : **Garder**, **Modifier**, **Rejeter**. Les sources sont en bas de
chaque proposition, en `texte-petit`, sous forme de liste numérotée. Les conseils de sécurité y sont dans
« À savoir ». Détail : `parcours-et-ecrans.md` (O-10).

### Calendrier de plan
La page Plan et ses fenêtres : `refonte-frise.md` § 3.
- **Frise du plan** (`Frise`, H25) : tout le calendrier sur une ligne qui défile, une colonne par semaine et une case par
  jour, en tête de Plan et de Progression. De haut en bas : les mois ; les numéros de semaine (en cours = trait résine,
  ouverte = encre pleine) ; les 7 jours ; les phases (trait de 3 px dans la couleur de l'accent, hachuré sur une semaine
  allégée) ; les cycles (nom, puis trait de 2 px jusqu'à la fin). Les mois se distinguent par le fond des jours de repos, un
  peu plus foncé un mois sur deux, sans trait. Aujourd'hui = contour résine ; case ouverte = contour encre. Une colonne fait
  22 à 32 px selon la place. Sous 1 024 px, elle va jusqu'au bord de l'écran si elle défile ; si tout tient, elle garde la
  marge de la page. Un jour, une semaine, une phase et un nom de cycle ouvrent chacun leur fenêtre. Au clavier,
  chaque rangée est un seul arrêt, puis les flèches.
- **États d'une case** : pleine = faite ; claire = à venir ; contour = pas faite ou sautée ; moitié = remplacée par une séance
  libre ; encre = séance libre un jour où rien n'était prévu. Aucune case, aucun numéro n'est rouge.
- **Charge** (Progression) : une barre par semaine sous les jours, encre, résine pour la semaine en cours, avec une phrase
  qui dit ce que « charge » veut dire.
- **Légende** (`LegendeSeances`) : un bouton par famille présente, qui la montre seule. « Légende » explique le reste.
- **Fenêtres de la frise** (`Feuille` avec `cote`) : feuille du bas sous 600 px, fenêtre centrée de 560 px, puis panneau de
  440 px accroché à droite à partir de 1 024 px, pour laisser voir la frise. Un titre, une croix, une action résine au plus.
- **Carte des exercices** (`CarteExercices`, H31) : la même grammaire pour la page Exercices. Une ligne par type (les couleurs
  de la légende), une colonne par durée, une case par exercice, de 21 à 32 px. Pleine = déjà fait ; claire = à essayer ;
  contour = pas pour toi en ce moment (prérequis manquant ou douleur déclarée) ; contour résine = dans les trois prochaines
  séances ; contour encre = ouverte. Un filtre estompe les autres cases, la carte ne bouge pas. Chaque exercice se retrouve
  aussi par son nom, dans une ligne de 56 px. Au clavier : un seul arrêt, puis les flèches.
- **Tableau des tests** (`TableauTests`, H34) : la même grammaire pour « Mes tests ». Une ligne par test, une colonne par
  bilan ; pleine = fait, avec le résultat écrit dedans ; claire « à faire » ; cerclée de résine = le prochain ; contour « – » =
  pas encore pour toi ; grise = rien à cette date. Chiffre de 19 px gras, blanc sur le bleu, le rouge et le violet (4,1 : 1 au
  moins), encre sur le vert, le jaune et le gris (4,7 : 1 au moins). Un progrès s’écrit (« en progrès »), il n’a pas de couleur.
- **Frise de Progression** (H46) : la même, étendue avant et après les cycles. Hors cycle, les jours de repos sont plus légers et une
  séance libre garde l'encre pleine. « ‹ Aujourd’hui › » (`FlechesTemps`) à droite du titre, seulement si tout ne tient pas.
- **« Tes tests »** (`GraphiqueTests`, H46) : une ligne par test, deux barres de 11 px, avant en `--filet-fort`, après en résine, la
  valeur écrite au bout, l'écart à droite. L'échelle est propre à chaque ligne et ne bouge pas d'un bilan à l'autre. La ligne se
  déplie sur la courbe : trait d'encre, dernier point en résine.
- **« Tes blocs »** (`GraphiqueBlocs`, H46) : une ligne par couleur de prise, la plus dure en haut, une colonne par semaine ou par
  mois. Barre pleine à bord d'encre = enchaîné, contour = pas encore, pointillé = pas noté. La colonne touchée passe en pierre et
  ses nombres se lisent à côté des noms de couleur.
- **Déplacer, Copier** : les jours possibles sont entourés sur la frise et répétés dessous en boutons de 48 px.

### Bandeaux
Sous la barre du haut, ou en haut du contenu sous 600 px ; jamais pendant une séance (OU § 4.2).
- **Hors ligne** : bande encre, texte magnésie « Hors ligne. Tout est gardé sur cet appareil, l’envoi se fera au retour du réseau. »
- **Synchronisation** : mention discrète (« À jour », « Envoi en cours… » ; « PAS DE COMPTE » sans compte), à droite de
  la barre du haut ; sous 600 px, dans la ligne de date de Plan.
- **Mise à jour** : bande résine, texte blanc, toute la largeur, 48 px : « Nouvelle version disponible · Mettre à jour ».

### Fenêtre de confirmation
Remplace `window.confirm` (composant `Confirmation`, `<dialog>` modal). Fiche centrée, fond papier, ombre flottante,
titre, une phrase, deux boutons : l'action (« Quitter la séance ») et « Rester ». `role="dialog"`, `aria-modal="true"`,
focus sur « Rester », Échap ferme.

### États de chargement, vide, erreur
- **Chargement** : silhouettes de cartes en `--surface-creuse` (pas de rond qui tourne), affichées après 400 ms seulement.
- **Vide** : une phrase qui dit pourquoi c'est vide, une annotation au trait de topo vers l'action principale, le bouton.
- **Erreur** : ce qui s'est passé, si les données sont perdues ou non, quoi faire. Pas de « Oups ».

## 6. Icônes

- Jeu **Phosphor**, graisse « bold » (`@phosphor-icons/react`), 24 px dans les boutons et onglets, 20 px dans les lignes.
- Trois icônes maison dans le même trait (2 px, bouts arrondis), dessinées en SVG dans `src/composants/Icone.tsx` :
  **prise** (forme irrégulière ; aussi la marque de la barre), **poutre** (barre à réglettes), **vis** (cercle et fente).
- Correspondances (nom dans `Icone`) : Aujourd’hui `Sun` (`aujourdhui`), Plan `CalendarBlank` (`programme`),
  Progression `ChartLineUp` (`bilans`), Profil `User`, Exercices `Books` (`bibliotheque`), Entraîneur virtuel
  `ChatCircleText` (`assistant`, phase 5), Chrono `Timer`, Avertissement `Warning`, Arrêt `HandPalm`, Information `Info`,
  Hors ligne `CloudSlash`, Synchronisé `CloudCheck`, Glisser `DotsSixVertical`, Ajouter `Plus`, Fermer `X`,
  Source `BookOpen`, Groupe `UsersThree`, Solo `UserCircle`, Filtre `Funnel`, Recherche `MagnifyingGlass`, Clé `Key`,
  Suivant `CaretRight`, Déplier `CaretDown`, Menu `DotsThree`.
- Une icône seule dans un bouton porte un `aria-label`. Une icône à côté d'un texte porte `aria-hidden="true"`.
- **Aucun emoji** dans l'interface.

## 7. Mouvement

- Durées : 100 ms (appui, `--duree-appui`), 180 ms (changement d'état, `--duree-etat`), 240 ms (panneau qui s'ouvre,
  `--duree-panneau`). Courbe `cubic-bezier(0.2, 0.8, 0.2, 1)` (`--courbe`).
- On n'anime que `transform` et `opacity`. Jamais `transition: all` (RU-17).
- Appui : le bouton descend de 4 px et perd son ombre.
- Glisser-déposer : la fiche saisie monte (ombre flottante, `scale(1.02)`), la case cible prend un bord pointillé résine.
- Chrono : le changement de phase est **instantané** (pas de fondu : il doit se voir tout de suite), accompagné du bip
  et de la vibration.
- `prefers-reduced-motion: reduce` : plus aucun déplacement, seulement des changements de couleur.

## 8. Mise en page et adaptation

Les points de rupture font foi dans OU § 3. Toutes les fonctions existent à toutes les largeurs ; seules changent la
disposition, la densité (replis fermés sous 1 024 px) et la forme des conteneurs (page, feuille, fenêtre, panneau).

| Largeur | Mise en page |
|---|---|
| < 600 px | Structure étroite : une colonne de 480 px au plus, barre en bas. |
| 600 à 1 023 px | Structure étroite : une colonne de 720 px au plus, barre en haut, feuilles en fenêtres centrées. |
| ≥ 1 024 px | Structure large : barre en haut, conteneur de 1 280 px, écrans du plan en plusieurs colonnes, panneaux latéraux. |

Les écrans de séance (chrono, séance solo, en groupe, en bref, trois questions, débrief) gardent à toutes les largeurs
leur colonne de 480 px centrée ; le fond de phase du chrono couvre toute la fenêtre et la barre disparaît pendant la
séance. En structure large, les écrans du plan ne sont pas « étirés » : ils ont leur propre disposition
(`parcours-et-ecrans.md`) ; sous 1 024 px, ils ont leur version étroite (OU § 7).

**Zones tactiles** : **48 px minimum** partout, 64 px pour les actions de séance (on a de la magnésie sur les doigts) ;
exceptions et écart entre cibles : RU-02. `touch-action: manipulation` sur tous les boutons. `env(safe-area-inset-*)`
respecté en haut et en bas. Le zoom n'est jamais bloqué.

## 9. À faire et à éviter

**À faire**
- Un écran = une action principale résine. Le reste en second, en discret ou en lignes.
- Écrire le mot à côté de chaque couleur, de chaque icône d'état, de chaque pastille.
- Garder le chrono en noir, craie et résine, sans autre décor.
- Utiliser le trait de topo pour guider la première fois, puis le retirer.
- Vérifier chaque nouveau couple de couleurs à 4,5:1 (texte) ou 3:1 (bords, icônes, grands titres).

**À éviter**
- Une deuxième couleur vive. Les couleurs de séance sont celles des blocs (H33) et ne servent qu'à dire un type de séance, jamais une action. Le jaune, le vert vif, le bleu, le violet, le rouge vif, l'orange et le rose appartiennent aux prises.
- Des cartes qui penchent, du ruban adhésif, des numéros dans des cercles, des flèches manuscrites bleues, un bouton vert
  à bord orange : ce sont les signes de notre inspiration, pas les nôtres.
- Des ombres floues ou diagonales, des dégradés.
- Les majuscules dans le texte courant et les boutons.
- Des emoji, des points d'exclamation, « Oups ».
- `window.alert` et `window.confirm` : on utilise la fenêtre de confirmation et les messages en ligne.

## 10. Ce qui nous distingue de notre inspiration

Nous aimons chez Sisyf le papier, les titres massifs, la chasse fixe, les cartes à ombre dure et les notes à la main.
Nous gardons l'**esprit** (un outil chaleureux, concret, imprimé) et changeons chaque **signe** :

| Chez notre inspiration | Chez nous |
|---|---|
| Fond crème beige `#ede4d2`, grain de papier | Fond gris craie `#F1EFE9`, grain de magnésie plus fin et plus froid |
| Cartes qui penchent, ruban adhésif aux coins, ombre diagonale | Fiches droites, **vissées** (deux vis), ombre dure **verticale** |
| En-tête de carte en bandeau gris | **Étiquette de voie** noire en chasse fixe dans le coin |
| Numéros d'étape dans un cercle à trait épais | **Repère carré** encre plein |
| Annotations bleues, flèche dessinée | Annotations **sépia** au feutre, **trait de topo** pointillé terminé par un relais |
| Bouton vert, bord bas orange, libellé en chasse fixe | Bouton **résine** pétrole, bord et ombre encre, libellé en police de texte grasse |
| Emoji dans les titres | Aucun emoji ; icônes Phosphor et trois icônes d'escalade |
| Polices : linéale condensée, sans-serif arrondie | Big Shoulders Display, Atkinson Hyperlegible Next et Mono, Gochi Hand |
| — | **Pastille de prise** et **rubalise** : deux signes qui n'existent que chez nous |

Le nom, le logo et les textes de Sisyf ne sont repris nulle part.

## 11. Méthode de travail sur ce système

1. Un composant à la fois : lire son entrée dans l'en-tête, vérifier que chaque valeur passe par une variable.
2. Aucune couleur écrite en dur dans un écran : uniquement `var(--…)`. Seule exception : la couleur d'une prise, qui vient des données de la salle.
3. Nouveau couple de couleurs : vérifier le contraste avant de livrer (outil en ligne ou script).
4. Nouveau composant : d'abord essayer avec fiche, carte simple, ligne, étiquette. N'ajouter une variable qu'en dernier recours.
5. Un composant commun va dans `src/index.css` ; le CSS d'un seul écran ou d'une zone, dans `src/styles/` (R-10).

## 12. Limites connues

- Les rapports de contraste sont calculés sur les valeurs exactes ; le grain de fond les baisse de moins de 0,1.
- Big Shoulders n'a pas de chiffres tabulaires : voir la règle des cases de largeur fixe (§ 3). Si cette règle
  posait problème, le chrono passerait en Atkinson Hyperlegible Mono 800 (un peu moins haut à largeur égale).
- Pas de thème sombre : le thème sombre du soir est reporté sans phase fixée (B8). Le chrono garde son plein écran
  contrasté.

## 13. Écarts relevés avec le code (07/12)

La spécification est gardée ; le code diverge sans qu'une décision l'explique. Fichier `src/index.css` sauf mention.

**Tailles et typographie**
- L'échelle « 1 024 px et plus » (§ 3) n'est pas appliquée : aucune taille de police ne change avec la largeur
  (`src/index.css`, `src/styles/`). Le bouton principal garde 64 px en structure large (l. 109) au lieu de 52 px.
- `titre-1` (36 px) et `texte-grand` (18 px) n'ont pas de classe : les titres d'écran prennent `.titre` (44 px, l. 95),
  les titres de page `.titre.moyen` (28 px, l. 96 ; `src/composants/EnTetePage.tsx` l. 25).
- Libellés de boutons : `.bouton strong` en 19 px (l. 110), `.bouton-second` en 15 px graisse 600 (l. 113),
  `.bouton-discret` en 15 px (l. 129), au lieu de `bouton` (18 px, 700) et `texte-fort` (16 px).
- `chrono-consigne` en 44 px (l. 201) au lieu de 40 px.
- `chrono-nombre` de « 10:00 » à « 59:59 » : min(38vw, 150 px) (l. 210) au lieu de min(40vw, 160 px). Le code ajoute
  min(30vw, 120 px) à partir de « 100:00 » (l. 211) et min(76vw, 34vh) sous 640 px de haut (l. 208).
- Lignes : libellé en 15 px graisse 500 (l. 134) au lieu de `texte-fort`.

**Formes et composants**
- Repère numéroté : 24 px, chiffre en 13 px (l. 183), au lieu de 28 px en `donnee`.
- Vis des fiches : 10 px (l. 174) au lieu de 8 px.
- Fiche de la page Exercices : sa vis unique est en haut à gauche, et qualité et durée sont en mention, pas en étiquette
  noire (`src/composants/FicheProtocole.tsx` l. 13-14).
- Avertissement et signal d'arrêt : retrait gauche de 26 px (l. 307) au lieu de 22 px.
- Onglet actif sous 600 px : l'icône reste au trait (`src/composants/BarreNavigation.tsx` l. 63) ; pas d'icône pleine.
- Panneau latéral : ombre horizontale `-6px 0 0` (l. 511), alors que les ombres sont toujours verticales.
- Charge de semaine : barre de 8 px, sans graduation, sans partie en rubalise ni texte « Au-dessus du repère… » ; son `aria-label` dit
  seulement la charge en minutes.
- Échelle de profondeur (§ 4) non appliquée : fenêtres, feuilles et panneaux sont des `<dialog>` modaux (couche
  supérieure du navigateur) ; le seul `z-index` de `src/index.css` est celui du lien
  d'évitement, 10.
- Jeton `rond` (999 px) : ni variable ni emploi.
- Espacements : 28 px entre les blocs d'un écran (`.ecran`, l. 87) au lieu de 24 ; 10 px dans `.pile` (l. 103) au lieu
  de 12.
- Voile des fenêtres et des panneaux écrit en dur, `rgb(29 28 25 / 0.5)` (l. 371 et 513 ; le commentaire du code dit
  que `::backdrop` ne lit pas les variables), en plus de la seule exception admise (§ 11).

**Textes**
- « Continuer » seul comme libellé de bouton : `src/ecrans/Chrono.tsx` l. 92 (prévu ainsi par la tâche D-05),
  `Reprise.tsx` l. 163, `DeclarerDouleur.tsx` l. 58, `RenseignerSeance.tsx` l. 201, `Bienvenue.tsx` l. 104.
