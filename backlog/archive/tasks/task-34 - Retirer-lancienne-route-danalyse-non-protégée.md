---
id: TASK-34
title: Retirer l'ancienne route d'analyse non protégée
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T20:48:55Z'
updated_date: '2026-12-28T20:56:53Z'
labels:
  - api
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 28100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
POST /api/v1/analyses/stream n'est pas appelée par l'application web. Elle acceptait le cv_id d'une autre personne sans vérifier son propriétaire, et lisait un champ file_path qui n'existe pas sur un CV. L'analyse passe par POST /api/v1/analyses/temporary/stream, qui vérifie le propriétaire.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La route qui acceptait le cv_id d'une autre personne n'existe plus : POST /api/v1/analyses/stream désigne la route qui vérifie le propriétaire
- [x] #2 Le service d'analyse ne lit plus aucun CV lui-même : le texte lui est fourni par la route, qui a vérifié le propriétaire
- [x] #3 L'analyse avec et sans candidature fonctionne toujours
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Test : la route n'existe plus. 2. Retirer la route et la lecture de CV du service. 3. Suites complètes et appel réel.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'ancienne route JSON POST /api/v1/analyses/stream, non protégée, et la lecture de CV qu'elle utilisait sont retirées. À la demande du responsable du projet, la route utilisée par le site reprend cette adresse : /analyses/temporary/stream devient /analyses/stream (API, site et scripts/test_stream.sh changés ensemble ; les deux dépôts sont à déployer ensemble). Vérifié : tests API et app, vraie analyse sur les serveurs lancés avec un compte de test supprimé ensuite.
<!-- SECTION:FINAL_SUMMARY:END -->
