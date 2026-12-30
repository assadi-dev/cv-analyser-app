---
id: TASK-6
title: 'Lot 5 : dashboard'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:13Z'
updated_date: '2026-12-27T20:48:26Z'
labels:
  - refonte
dependencies:
  - TASK-4
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: medium
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le dashboard ne sert plus qu'aux statistiques : le kanban passe dans la page Candidatures (TASK-7). La vue à reproduire est la vue B de la maquette, avec la modale pour définir un objectif.

L'API ne fournit aujourd'hui ni statistiques, ni historique des statuts, ni objectif de l'utilisateur. Sans eux, le rythme, le parcours et l'objectif ne peuvent pas être calculés.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le dashboard ne contient plus de kanban
- [x] #2 La page reprend les blocs de la vue B : scores, objectif, évolution, rythme, parcours, zone géographique, plateforme, type de contrat
- [x] #3 L'objectif se définit dans une modale, avec un nombre saisi par semaine ou par mois
- [x] #4 Un échec de chargement n'affiche pas 0
- [x] #5 Une panne partielle ne touche que la carte concernée, avec un bouton Réessayer
- [x] #6 Le premier jour, trois étapes remplacent les graphiques vides
- [x] #7 L'étape du service d'IA du premier jour ouvre la page de réglage tant qu'aucun service n'est réglé
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API, branche feat/dashboard-stats partie de feat/custom-ai-provider : historique des statuts (table candidature_status_events, écrite à la création et à chaque changement, amorcée pour l'existant), objectif (table goals), drapeau ai_configured sur les préférences.
2. API : GET /stats/setup, /stats/applications, /stats/scores et GET, PUT, DELETE /goal. Semaines et mois dans le fuseau de l'utilisateur. Copies d'analyses et analyses interrompues exclues des scores.
3. Application : routes relais, puis page dashboard selon la vue B (accueil, objectif, évolution, rythme, parcours, trois répartitions), modale d'objectif, chargement, panne totale, panne partielle, premier jour.
4. Kanban : fichiers déplacés vers la page Candidatures, où TASK-7 les affichera. Bac à sable supprimé.
5. Tests, puis contrôle dans Chrome de 360 à 1440 px contre les captures de la maquette.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Aucun indicateur fiable « service d'IA réglé » : l'API donne Ollama par défaut à chaque nouvel utilisateur. À prévoir pour l'état du premier jour.

Branche commune de la refonte : feat/redesign, dans les deux dépôts. Chaque lot garde sa branche, fusionnée dans feat/redesign une fois validée.

Vérifié le 27 décembre 2026 : 529 tests de l'application sur 531 (les 2 échecs, useSSE, existaient avant et viennent de Node 26), 349 tests unitaires et 197 tests d'intégration de l'API. Chrome à 360, 375, 820, 1024 et 1440 px sur 12 états : aucun débordement, aucune erreur, zones tactiles d'au moins 44 px. 40 chargements sans erreur d'hydratation. Non vérifié : l'application branchée sur la vraie API, un vrai téléphone.

À faire au déploiement : alembic upgrade head (migration c81e5f0a7d34). Les dates des candidatures existantes sont estimées.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le dashboard ne sert plus qu'aux statistiques, selon la vue B de la maquette, avec l'objectif en modale, les pannes par carte et le premier jour en trois étapes. L'API fournit les statistiques, l'historique daté des statuts et l'objectif (migration c81e5f0a7d34 à lancer). Le tableau kanban attend TASK-7 dans la page Candidatures. Vérifié par les tests des deux dépôts et dans Chrome de 360 à 1440 px, avec des données fictives.
<!-- SECTION:FINAL_SUMMARY:END -->
