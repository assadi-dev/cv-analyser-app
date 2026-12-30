---
updated_date: '2026-12-30T00:24:46Z'
id: decision-28
title: 'Notifications push : la fin d''une analyse, réussie ou en erreur'
date: '2026-12-30T00:07:12Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-57 ajoute des notifications push, désactivées par défaut. Trois événements étaient proposés : la fin d'une analyse, la relance d'une candidature et le rappel de l'objectif.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Le 30/12/2026, le responsable du projet retient la fin d'une analyse, réussie ou en erreur. La relance d'une candidature et le rappel d'objectif ne sont pas retenus pour cette version.

La notification part quand la page d'analyse n'est pas à l'écran ou n'a pas le focus. Fermer la page n'arrête pas l'analyse.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Aucune planification côté serveur n'est nécessaire. En revanche, fermer la page annule aujourd'hui l'analyse : pour prévenir page fermée, elle doit continuer sur le serveur jusqu'à son terme, et consomme alors la clé d'IA de l'utilisateur même après fermeture.
<!-- SECTION:CONSEQUENCES:END -->

