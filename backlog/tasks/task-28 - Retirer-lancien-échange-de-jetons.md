---
id: TASK-28
title: Retirer l'ancien échange de jetons
status: To Do
assignee: []
created_date: '2026-12-28T00:43:56Z'
labels:
  - api
  - front
  - securite
milestone: m-0
dependencies:
  - TASK-27
priority: high
type: chore
ordinal: 14300
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Tant que l'ancienne route `/auth/token` existe, n'importe qui peut obtenir un jeton pour n'importe quel e-mail : la nouvelle connexion ne protège rien. La faille est fermée par ce ticket. Il retire aussi le chiffrement RSA, qui cachait les données sans prouver qui les envoyait, et ses restes : `generate_secret.py`, `encryption_serrvice.py`, `NEXT_PUBLIC_ENCRYPTION_KEY`, les variables `BETTER_AUTH` de l'API.

Les anciens jetons durent 30 jours. Ils ne doivent pas être annulés en changeant `SECRET_KEY`, qui chiffre aussi les clés des services d'IA.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'ancienne route d'échange n'existe plus et un test le confirme
- [ ] #2 Un jeton délivré par l'ancien échange est refusé
- [ ] #3 Le code, les variables et les dépendances qui ne servaient qu'à l'ancien échange sont retirés des deux dépôts
- [ ] #4 Le README des deux dépôts décrit la nouvelle authentification
- [ ] #5 Les suites de tests des deux dépôts passent
<!-- AC:END -->
