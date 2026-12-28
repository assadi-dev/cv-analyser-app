---
id: TASK-27
title: 'Web : brancher better-auth sur les comptes de l''API'
status: To Do
assignee: []
created_date: '2026-12-28T00:43:56Z'
labels:
  - front
  - securite
milestone: m-0
dependencies:
  - TASK-14
  - TASK-26
priority: high
type: feature
ordinal: 14200
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
better-auth reste pour la session du navigateur, mais ne décide plus qui est l'utilisateur : c'est l'API (decision-18). Aujourd'hui, better-auth a son propre mot de passe, refait l'échange de jeton à chaque lecture de session et envoie le jeton de l'API au navigateur dans `get-session`.

Points d'attention : une page lance plusieurs appels en parallèle, et deux renouvellements simultanés du même jeton fermeraient la session à tort. Vus de l'API, tous les visiteurs du web arrivent de l'adresse du serveur Next, ce qui fausse une limite de tentatives par adresse. Le compte local actuel n'a pas de mot de passe dans l'API et contient de vraies données.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'inscription, la connexion par e-mail, la connexion par Google, la déconnexion et la suppression du compte fonctionnent avec les écrans actuels
- [ ] #2 Aucun mot de passe n'est enregistré ni vérifié par better-auth
- [ ] #3 Aucun jeton de l'API n'est visible dans le navigateur, y compris dans la réponse get-session, et ils sont chiffrés en base
- [ ] #4 Une session reste ouverte au-delà de 15 minutes sans que l'utilisateur le remarque
- [ ] #5 Plusieurs appels simultanés avec un jeton expiré ne provoquent qu'un seul renouvellement
- [ ] #6 Une session révoquée dans l'API ferme la session web et ramène à la connexion
- [ ] #7 La limite de tentatives d'un visiteur ne bloque pas les autres visiteurs du site
- [ ] #8 Le navigateur n'appelle plus l'API directement à l'inscription
- [ ] #9 Le compte local existant garde ses données et peut se connecter, après une sauvegarde de la base
<!-- AC:END -->
