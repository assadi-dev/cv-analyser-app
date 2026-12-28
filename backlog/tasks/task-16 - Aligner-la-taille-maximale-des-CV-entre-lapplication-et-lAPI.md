---
id: TASK-16
title: Aligner la taille maximale des CV entre l'application et l'API
status: To Do
assignee: []
created_date: '2026-12-28T00:11:57Z'
labels:
  - api
  - front
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'application annonce 5 Mo maximum. L'API locale et .env.example fixent 2 Mo, et la valeur par défaut du code est 10 Mo. Un CV de 3 Mo est donc refusé avec le message « Ce fichier dépasse 5 Mo ».
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La même limite est annoncée par l'application et appliquée par l'API
- [ ] #2 Un CV juste sous la limite est accepté, un CV au-dessus est refusé avec un message qui donne la bonne limite
- [ ] #3 .env.example et la valeur par défaut de l'API portent cette limite
<!-- AC:END -->
