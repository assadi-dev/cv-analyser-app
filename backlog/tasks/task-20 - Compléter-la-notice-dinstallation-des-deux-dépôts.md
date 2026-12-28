---
id: TASK-20
title: Compléter la notice d'installation des deux dépôts
status: To Do
assignee: []
created_date: '2026-12-28T00:12:00Z'
updated_date: '2026-12-28T00:44:14Z'
labels:
  - docs
milestone: m-0
dependencies:
  - TASK-16
  - TASK-28
priority: medium
type: docs
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une installation neuve est possible, mais en devinant plusieurs étapes. Le README de l'API ne parle ni des langues de Tesseract, ni d'Ollama. Les fichiers d'exemple ne correspondent pas aux variables lues par le code ; celles de l'authentification changent avec TASK-28. description.md est dépassé.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 En suivant les deux README sur un dossier et une base vides, on arrive à une analyse réussie
- [ ] #2 Chaque variable lue par le code figure dans le fichier d'exemple, et aucune autre
- [ ] #3 description.md est mis à jour ou retiré
<!-- AC:END -->
