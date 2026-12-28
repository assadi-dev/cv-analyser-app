---
id: TASK-12
title: Mettre la base de données locale à jour
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:55Z'
updated_date: '2026-12-28T00:16:23Z'
labels:
  - config
  - api
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La base locale est restée à la migration b4e8f21c7a90, deux migrations derrière le code (c81e5f0a7d34 et d5f2a9b3c610). Il manque les tables goals et candidature_status_events, et la colonne preferences.ai_configured. Le profil, le dashboard, le tableau des candidatures, l'objectif et l'analyse répondent donc en erreur 500. La mise à jour a été essayée le 28 décembre 2026 sur une copie de la base : aucune ligne perdue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une sauvegarde de la base est faite avant la mise à jour
- [x] #2 alembic current affiche d5f2a9b3c610
- [x] #3 Les candidatures, analyses et CV présents avant la mise à jour le sont encore après
- [x] #4 Le dashboard, les candidatures et les paramètres s'ouvrent sans erreur 500
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Sauvegarder la base locale hors des dépôts git (pg_dump, format personnalisé) et relever le nombre de lignes et une empreinte par table.
2. Restaurer la sauvegarde dans un conteneur jetable et comparer avec la base.
3. Appliquer alembic upgrade head.
4. Comparer les données avant et après, puis vérifier chaque page et l'absence d'erreur 500.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vérifié le 28 décembre 2026. Sauvegarde restaurée dans un conteneur jetable : 13 tables sur 13 identiques. Après la migration, les mêmes 13 tables sont inchangées, hors la nouvelle colonne ai_configured.
Les 19 lectures de l'API utilisées par les pages, faites avec les vraies données, répondent 200, et aucune erreur n'est journalisée depuis. Les pages elles-mêmes ont été ouvertes dans Chrome sur une base neuve de même version, pas avec le compte Google : TASK-22 le couvre.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La base locale est passée de b4e8f21c7a90 à d5f2a9b3c610, sans perte. Une sauvegarde faite juste avant est gardée hors des dépôts git, dans le dossier sauvegardes à côté des deux dépôts. Les deux candidatures existantes ont reçu une date de statut estimée, comme prévu par la migration.
<!-- SECTION:FINAL_SUMMARY:END -->
