---
id: decision-2
title: Un bouton en relief unique pour toute l'application
date: '2026-12-27T11:06:43Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Le bouton de la première maquette a plu et devait être conservé dans la version shadcn.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Tous les boutons ont une face pleine, une tranche foncée dessous et s'enfoncent au clic. Une seule action principale violette par zone, les autres boutons sont blancs.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Le code des variantes est dans audit/maquette.md, section Bouton en relief.
- Les choix segmentés, comme Liste / Tableau, restent plats : ce ne sont pas des actions.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Bouton shadcn plat d'origine.
<!-- SECTION:ALTERNATIVES:END -->

