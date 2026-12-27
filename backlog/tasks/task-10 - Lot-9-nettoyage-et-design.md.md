---
id: TASK-10
title: 'Lot 9 : nettoyage et design.md'
status: To Do
assignee: []
created_date: '2026-12-26T21:19:15Z'
updated_date: '2026-12-27T19:14:03Z'
labels:
  - refonte
dependencies:
  - TASK-5
  - TASK-6
  - TASK-7
  - TASK-8
  - TASK-9
references:
  - audit/inspection.md
priority: low
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Composants inutilisés et mise à jour de .claude/design.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Composants inutilisés supprimés après vérification des tests, si la décision 10 le valide
- [ ] #2 .claude/design.md décrit le design livré
- [ ] #3 Aucun paquet Radix ne reste dans les dépendances
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
La suppression des composants inutilisés est validée (decision-17). Refaire la liste au moment de TASK-10.

dropdown-menu.tsx n'a plus d'utilisateur depuis TASK-4 : à supprimer si aucun lot ne s'en est servi.
<!-- SECTION:NOTES:END -->
