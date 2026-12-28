---
id: TASK-33
title: Reconnaître le féminin des métiers dans le score ATS
status: To Do
assignee: []
created_date: '2026-12-28T20:28:52Z'
labels:
  - api
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 27100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une offre qui demande « Développeur » est comptée comme non couverte quand le CV écrit « Développeuse » : la demande est signalée manquante et le score ATS baisse. Constaté le 28 décembre 2026 avec l'offre d'exemple (TASK-22). La comparaison des mots est dans app/agents/nodes/ats.py de l'API.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Un CV écrit « Développeuse » couvre la demande « Développeur », et l'inverse
- [ ] #2 Les formes courantes sont reconnues (-eur/-euse, -teur/-trice, -ier/-ière, -ien/-ienne), y compris « Développeur·euse » et « (H/F) »
- [ ] #3 Deux mots différents ne sont pas confondus à cause de ces règles
- [ ] #4 Des tests couvrent ces formes et au moins une offre complète
<!-- AC:END -->
