# Créer ta clé pour l’entraîneur virtuel

> **Facultatif.** Par défaut, l’entraîneur marche sans clé : l’app prépare ta demande, tu la colles dans une conversation Claude avec ton compte habituel, puis tu recolles la réponse dans l’app. Rien à payer en plus de ton abonnement Claude. Ce guide ne sert que si tu préfères l’appel direct, payé avec ta propre clé.

L’entraîneur virtuel de « Get me to 9a » prépare un brouillon de plan avec l’intelligence artificielle Claude. Pour cela, l’app a besoin de **ta propre clé** : une longue suite de caractères qui dit à Claude que la demande vient de toi, et qui lui permet de facturer ton compte. Personne d’autre que toi ne la possède, et elle reste sur ton appareil.

Compte une dizaine de minutes la première fois. Tu n’as rien à installer.

## 1. Créer un compte sur la Console Claude

1. Ouvre **platform.claude.com** dans ton navigateur.
2. Crée un compte (ou connecte-toi si tu en as déjà un). Ce compte est différent d’un abonnement à l’application de discussion Claude : la Console sert à utiliser Claude dans d’autres outils, et se paie à l’usage.
3. Ajoute un peu de crédit dans la partie facturation de la Console. Quelques dollars suffisent pour des mois d’utilisation.

## 2. Fixer une limite de dépense

Avant de créer la clé, mets un plafond : même en cas de problème, tu ne paieras jamais plus.

1. Dans la Console, ouvre les réglages de ton organisation, partie limites ou facturation.
2. Règle une **limite de dépense mensuelle** de quelques dollars (5 $ par exemple).

## 3. Créer une clé dédiée à l’app

1. Dans la Console, cherche la section des **clés API**.
2. Choisis de créer une nouvelle clé.
3. Donne-lui un nom qui te rappelle à quoi elle sert, par exemple **« Get me to 9a »**.
4. Si la Console te le propose, fixe une **date d’expiration à 30 jours** : la clé s’éteindra toute seule, et tu en créeras une nouvelle le mois suivant.
5. Valide, puis **copie la clé tout de suite** : la Console ne te la montrera plus ensuite.

Une clé par usage : ne réutilise pas une clé que tu as déjà donnée à un autre outil.

## 4. La coller dans l’app

1. Dans « Get me to 9a », ouvre **Profil**, section **Entraîneur virtuel**.
2. Colle ta clé dans le champ prévu et enregistre.
3. Fais-le sur **chaque appareil où tu prépares ton plan** : la clé n’est jamais envoyée d’un appareil à l’autre, ni incluse dans la sauvegarde de tes données.

Si tu partages l’appareil avec quelqu’un d’autre, décoche « Mémoriser la clé sur cet appareil » : la clé sera oubliée dès que tu fermes l’onglet.

## 5. Ce que coûte une demande

Le coût s’affiche **avant chaque envoi** : tu vois combien tu vas payer avant de valider. À titre d’ordre de grandeur (c’est une estimation) :

- **Haiku** (le choix par défaut) : environ **un centime** pour un brouillon de cycle.
- **Sonnet** (option « plus soigné ») : environ **15 centimes**.

Si la première réponse est inutilisable, l’app peut refaire une demande : le coût affiché prévoit ce cas.

## 6. Au moindre doute

Si tu penses que quelqu’un d’autre a pu voir ta clé (appareil prêté ou perdu, clé copiée par erreur dans un message) :

1. Retire-la de l’app : Profil, section Entraîneur virtuel, « Retirer la clé ».
2. Retourne dans la Console, **désactive ou supprime la clé** : elle cesse alors de fonctionner partout, immédiatement.
3. Tu peux en créer une nouvelle quand tu veux.

## Si l’app te dit…

- **« Ta clé a été refusée »** : la clé est mal copiée, expirée ou désactivée. Crée-en une nouvelle.
- **« Ta clé n’a plus de crédit ou a atteint sa limite »** : ajoute du crédit ou relève ta limite de dépense dans la Console, ou attends le mois suivant.
- **« Le service ne répond pas »** : réessaie plus tard. Ton plan n’a pas été modifié.
