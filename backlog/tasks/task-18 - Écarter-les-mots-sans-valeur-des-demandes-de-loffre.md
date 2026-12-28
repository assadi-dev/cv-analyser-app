---
id: TASK-18
title: Écarter les mots sans valeur des demandes de l'offre
status: To Do
assignee: []
created_date: '2026-12-28T00:11:58Z'
labels:
  - api
milestone: m-0
dependencies: []
priority: medium
type: bug
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Avec l'offre d'exemple de l'application, « Ans », « Apprécié », « Concevez », « Déployez » et « Nantes » apparaissent comme des demandes à ajouter au CV. Ils baissent le score ATS et rendent les conseils moins crédibles. Voir app/agents/nodes/ats.py.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Avec l'offre d'exemple, aucun verbe conjugué, durée ou nom de ville ne figure dans les demandes
- [ ] #2 Les compétences de l'offre d'exemple (Python, FastAPI, PostgreSQL, Docker, Kubernetes, Airflow, Kafka) y figurent toujours
- [ ] #3 Des tests couvrent au moins trois offres françaises différentes
<!-- AC:END -->
