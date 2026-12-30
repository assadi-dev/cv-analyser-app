---
id: TASK-18
title: Écarter les mots sans valeur des demandes de l'offre
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:58Z'
updated_date: '2026-12-28T20:19:49Z'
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
- [x] #1 Avec l'offre d'exemple, aucun verbe conjugué, durée ou nom de ville ne figure dans les demandes
- [x] #2 Les compétences de l'offre d'exemple (Python, FastAPI, PostgreSQL, Docker, Kubernetes, Airflow, Kafka) y figurent toujours
- [x] #3 Des tests couvrent au moins trois offres françaises différentes
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Tests d'abord : l'offre d'exemple et trois autres offres françaises (verbes, durées, villes absents ; compétences présentes).
2. Nouveau module de mots sans valeur (verbes d'annonce, durées, formules, grandes villes françaises) et règle pour les verbes en -ez.
3. Pas d'appel à l'IA : le score ATS reste calculé par des règles fixes. Limite connue : une petite commune absente de la liste passe encore.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les demandes tirées d'une offre écartent désormais les verbes d'annonce (dont toute forme en -ez), les durées, les formules de souhait, les types de contrat et les grandes villes françaises (app/agents/nodes/ats_noise.py). Toujours des règles fixes, sans appel à l'IA. Vérifié : 366 tests unitaires et 348 tests d'intégration ; quatre offres françaises, dont l'offre d'exemple, qui garde Python, FastAPI, PostgreSQL, Docker, Kubernetes, Airflow et Kafka. Limites : une petite commune absente de la liste ou un verbe hors liste peuvent encore passer ; les analyses déjà enregistrées ne sont pas recalculées.
<!-- SECTION:FINAL_SUMMARY:END -->
