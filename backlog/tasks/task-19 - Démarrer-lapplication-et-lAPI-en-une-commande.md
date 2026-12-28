---
id: TASK-19
title: Démarrer l'application et l'API en une commande
status: To Do
assignee: []
created_date: '2026-12-28T00:11:59Z'
labels:
  - config
  - api
  - front
milestone: m-0
dependencies:
  - TASK-12
priority: medium
type: enhancement
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
start.sh lance les deux serveurs mais n'est dans aucun des deux dépôts et n'applique pas les migrations. C'est ainsi que la base a pris du retard sans prévenir : l'API démarre et /health répond ok, puis chaque page échoue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Une commande documentée applique les migrations des deux côtés puis lance les deux serveurs
- [ ] #2 Au démarrage, l'API signale clairement une base en retard sur le code
- [ ] #3 Le script est suivi dans un dépôt
- [ ] #4 Arrêter la commande arrête les deux serveurs
<!-- AC:END -->
