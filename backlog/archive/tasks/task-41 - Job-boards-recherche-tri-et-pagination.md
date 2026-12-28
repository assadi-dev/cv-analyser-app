---
id: TASK-41
title: 'Job boards : recherche, tri et pagination'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T22:56:01Z'
updated_date: '2026-12-28T22:57:30Z'
labels: []
dependencies: []
ordinal: 35100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 28/12/2026 : la liste des job boards des paramètres devient longue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La liste des paramètres affiche 4 job boards par page, avec recherche par nom et tri par nom (A à Z par défaut) ou date d'ajout
- [x] #2 Le formulaire de candidature propose toujours tous les job boards
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Route GET /job-boards/search (recherche, tri, pagination), route web, carte des paramètres par pages de 4, tests.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La liste des paramètres affiche 4 job boards par page, avec recherche par nom et tri par nom (A à Z) ou date d'ajout. Le formulaire de candidature garde la liste entière (GET /job-boards).
<!-- SECTION:FINAL_SUMMARY:END -->
