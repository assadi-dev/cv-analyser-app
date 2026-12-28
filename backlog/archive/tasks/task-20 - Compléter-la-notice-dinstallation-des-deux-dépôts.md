---
id: TASK-20
title: Compléter la notice d'installation des deux dépôts
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:00Z'
updated_date: '2026-12-28T21:38:43Z'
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
- [x] #1 En suivant les deux README sur un dossier et une base vides, on arrive à une analyse réussie
- [x] #2 Chaque variable lue par le code figure dans le fichier d'exemple, et aucune autre
- [x] #3 description.md est mis à jour ou retiré
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Compare each example env file with the names the code reads, and keep a test on it. 2. Complete both READMEs. 3. Remove the outdated description.md. 4. Follow the READMEs on a fresh copy with an empty database, up to an analysis.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
READMEs of both repos cover prerequisites, setup, shared database and launch. Both env example files name every variable the code reads and no other, each checked by a test; three unused API settings removed. description.md removed. Verified on a fresh copy of both repos with an empty PostgreSQL database: migrations ran, sign-up, Ollama setup, CV import and a full analysis succeeded. The API virtualenv of that copy was cloned from the existing one (packages not cached offline), so dependency download was not exercised.
<!-- SECTION:FINAL_SUMMARY:END -->
