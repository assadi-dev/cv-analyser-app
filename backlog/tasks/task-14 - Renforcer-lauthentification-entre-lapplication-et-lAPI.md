---
id: TASK-14
title: Renforcer l'authentification entre l'application et l'API
status: To Do
assignee: []
created_date: '2026-12-28T00:11:56Z'
labels:
  - api
  - front
  - securite
milestone: m-0
dependencies: []
priority: high
type: enhancement
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'API crée ses propres jetons à partir des informations envoyées par l'application. Le contrôle de la session better-auth prévu à l'origine n'est plus appelé, et la connexion directe à l'API ne suit pas les mêmes règles. L'échange est en plus refait à chaque appel. À traiter avant toute mise en ligne. Fichiers : app/api/v1/auth.py, app/services/auth_service.py, app/core/security.py côté API ; src/lib/auth.ts, src/app/(auth)/helper.ts et useRegister.ts côté application.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'API ne délivre un jeton que pour une session vérifiée côté serveur
- [ ] #2 Aucune route de connexion de l'API ne délivre un jeton sans preuve d'identité, et les routes inutilisées sont retirées
- [ ] #3 Le navigateur n'appelle plus l'API directement à l'inscription
- [ ] #4 L'inscription, la connexion par e-mail, la connexion par Google et la suppression du compte fonctionnent encore
- [ ] #5 Des tests couvrent les demandes de jeton refusées
<!-- AC:END -->
