---
id: TASK-17
title: Garder le CV utilisé avec une analyse lancée seule
status: To Do
assignee: []
created_date: '2026-12-28T00:11:58Z'
labels:
  - api
  - front
milestone: m-0
dependencies: []
priority: medium
type: bug
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une analyse lancée sans candidature est enregistrée sans son CV (cv_id reste vide). Après un rechargement ou l'ouverture d'un lien, « Ajouter à mes candidatures » ne sait plus quel CV a été analysé, alors que la fenêtre annonce qu'il sera pré-rempli.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Une analyse lancée avec un CV enregistré garde ce CV
- [ ] #2 Après un rechargement, « Ajouter à mes candidatures » propose le CV analysé, même s'il n'est pas celui par défaut
- [ ] #3 Supprimer un CV ne supprime pas les analyses faites avec lui
- [ ] #4 Des tests couvrent l'enregistrement et la relecture
<!-- AC:END -->
