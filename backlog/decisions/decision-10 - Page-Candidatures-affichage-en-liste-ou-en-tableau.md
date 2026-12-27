---
updated_date: '2026-12-27T16:45:04Z'
id: decision-10
title: 'Page Candidatures : affichage en liste ou en tableau'
date: '2026-12-27T11:06:48Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Le kanban quitte le dashboard et doit trouver sa place.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Une seule page avec deux affichages des mêmes données : Liste par défaut, Tableau pour le kanban. Une carte se déplace en glissant ou avec un bouton. L'ordre du tableau est manuel, le tri n'existe que dans la Liste.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Page validée le 27 décembre 2026, ordre manuel compris.
- L'API garde l'ordre actuel (position). Aucun changement de base.
- Le bouton Déplacer propose aussi Monter et Descendre, pour le clavier et le doigt.
- Une carte déplacée avec le bouton ou ajoutée va en fin de colonne.
- Concerne TASK-7.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Kanban sur le dashboard, ou tri automatique du tableau.
<!-- SECTION:ALTERNATIVES:END -->

