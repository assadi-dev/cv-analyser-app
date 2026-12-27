---
updated_date: '2026-12-27T18:57:05Z'
id: decision-8
title: Confettis et son dans le kanban
date: '2026-12-27T11:06:47Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Obtenir un entretien ou une réponse positive mérite d'être fêté.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Librairie canvas-confetti. Un tir quand une carte arrive dans Entretien, trois tirs et un son de 3 secondes au plus dans Acceptée.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Dépendance à ajouter : canvas-confetti 1.9.4, licence ISC.
- Le son est un extrait de 2,95 s du fichier fourni par le propriétaire du projet, avec un fondu à la fin : audit/sons/candidature-acceptee.mp3.
- Les confettis sont coupés si le système demande moins d'animations.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
<!-- SECTION:ALTERNATIVES:END -->

