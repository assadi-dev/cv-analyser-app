---
id: decision-4
title: Dashboard réservé aux statistiques, vue B
date: '2026-12-27T11:06:44Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Le dashboard actuel mélange compteurs et kanban. Deux dispositions ont été comparées en maquette.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
La vue B est retenue : bloc d'accueil avec trois chiffres et l'objectif, puis évolution du score, rythme, parcours, et répartition des offres par zone géographique, plateforme et type de contrat.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Le kanban part dans Candidatures.
- L'API doit fournir des statistiques et un historique des statuts, qui n'existent pas.
- Concerne TASK-6.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Vue A, avec les quatre scores visibles en même temps. Blocs « Vos CV » et compétences manquantes, retirés car une offre peut recevoir un nouveau CV.
<!-- SECTION:ALTERNATIVES:END -->

