---
id: TASK-36
title: Nommer les deux services d'après le produit
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T21:42:09Z'
updated_date: '2026-12-28T21:42:09Z'
labels: []
dependencies: []
ordinal: 30100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 28/12/2026 : les noms doivent être cohérents. Le web affichait MatchCV, l'API Job Optimizer.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le web et l'API portent le nom MatchCV, chacun déclaré à un seul endroit
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Constante de nom par service, noms des paquets, READMEs.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Web: src/lib/app-name.ts (MatchCV), package matchcv-web. API: app/core/identity.py (MatchCV API), package matchcv-api; the APP_NAME setting is gone. Repository folders, database name and browser storage keys keep cv-analyser.
<!-- SECTION:FINAL_SUMMARY:END -->
