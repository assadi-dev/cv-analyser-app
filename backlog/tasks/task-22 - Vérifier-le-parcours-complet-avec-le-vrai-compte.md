---
id: TASK-22
title: Vérifier le parcours complet avec le vrai compte
status: To Do
assignee: []
created_date: '2026-12-28T00:12:01Z'
updated_date: '2026-12-28T00:12:26Z'
labels:
  - front
  - api
milestone: m-0
dependencies:
  - TASK-12
  - TASK-13
  - TASK-14
  - TASK-16
  - TASK-17
priority: high
type: task
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le parcours a été essayé le 28 décembre 2026 sur une base neuve, avec un compte e-mail de test et un vrai modèle local : tout a répondu, sauf les points suivis dans ce jalon. La connexion par Google, Safari et les vrais téléphones n'ont pas été essayés. À faire avant d'ouvrir les pull requests vers main.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Connexion par Google puis par e-mail réussie
- [ ] #2 Import d'un CV, analyse, chat, ajout aux candidatures et déplacement dans le tableau réussis
- [ ] #3 Le dashboard et l'objectif affichent les bonnes valeurs après ces actions
- [ ] #4 Parcours refait sur Safari et sur un téléphone
- [ ] #5 Aucune erreur 500 dans les journaux de l'API pendant le parcours
<!-- AC:END -->
