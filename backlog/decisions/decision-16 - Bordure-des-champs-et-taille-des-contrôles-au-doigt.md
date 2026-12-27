---
id: decision-16
title: Bordure des champs et taille des contrôles au doigt
date: '2026-12-27T16:45:04Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
La bordure des champs (#D5CDF6) donnait 1,5 pour 1 sur blanc, sous le minimum de 3 pour un contrôle. Sur mobile, plusieurs contrôles mesuraient moins de 44 px.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- La bordure des champs passe à #8F80D0, soit 3,4 pour 1 sur blanc.
- Les boutons blancs gardent #D5CDF6, dans une nouvelle variable --contour.
- Sous 1 024 px ou sur un écran tactile, tout contrôle offre au moins 44 sur 44 px, sauf les liens dans une phrase.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Déclarer --contour et la variante doigt dans globals.css.
- Pour un petit élément, seule la zone tactile grandit, pas son aspect.
- Concerne TASK-1, TASK-2 et toutes les pages.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Foncer aussi la bordure des boutons, ou agrandir les contrôles sur ordinateur.
<!-- SECTION:ALTERNATIVES:END -->

