---
id: TASK-20
title: Compléter la notice d'installation des deux dépôts
status: To Do
assignee: []
created_date: '2026-12-28T00:12:00Z'
labels:
  - docs
milestone: m-0
dependencies:
  - TASK-16
priority: medium
type: docs
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une installation neuve est possible, mais en devinant plusieurs étapes. Il manque NEXT_PUBLIC_ENCRYPTION_KEY dans .env.local.example. Le README de l'API ne parle ni de generate_secret.py, ni des langues de Tesseract, ni d'Ollama. Son .env.example contient des variables BETTER_AUTH que l'API ne lit pas. description.md est dépassé.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 En suivant les deux README sur un dossier et une base vides, on arrive à une analyse réussie
- [ ] #2 Chaque variable lue par le code figure dans le fichier d'exemple, et aucune autre
- [ ] #3 description.md est mis à jour ou retiré
<!-- AC:END -->
