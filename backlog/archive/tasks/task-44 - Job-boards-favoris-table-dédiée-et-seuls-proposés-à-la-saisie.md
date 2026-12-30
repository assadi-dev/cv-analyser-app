---
id: TASK-44
title: 'Job boards favoris : table dédiée et seuls proposés à la saisie'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T23:08:05Z'
updated_date: '2026-12-28T23:08:06Z'
labels: []
dependencies: []
ordinal: 38100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 29/12/2026 : les pages qui ont besoin des job boards ne chargent que les favoris de l'utilisateur, avec une table et un service dédiés.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le formulaire de candidature ne charge que les favoris et garde le job board déjà choisi ; les favoris vivent dans leur table
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Table favorite_job_boards à la place de is_favorite, service et routes, web branché dessus.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Table favorite_job_boards (migration a3c8e5f17b90, favoris recopiés), FavoriteJobBoardService, GET /job-boards/favorites, PUT et DELETE /job-boards/{id}/favorite. Le formulaire ne propose que les favoris, plus le job board déjà choisi.
<!-- SECTION:FINAL_SUMMARY:END -->
