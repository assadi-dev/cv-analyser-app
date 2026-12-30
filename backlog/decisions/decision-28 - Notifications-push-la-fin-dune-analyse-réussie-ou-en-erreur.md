---
updated_date: '2026-12-30T00:36:14Z'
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
Le 30/12/2026, le responsable du projet retient la fin d'une analyse : réussie, en erreur ou interrompue. La relance d'une candidature et le rappel d'objectif ne sont pas retenus pour cette version.

La réussite et l'erreur sont notifiées quand la page d'analyse n'est pas à l'écran ou n'a pas le focus. Fermer l'onglet, recharger la page ou fermer le navigateur interrompt l'analyse, comme avant, et cette interruption est notifiée. Un arrêt demandé par l'utilisateur ne l'est pas.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Aucune planification côté serveur ni analyse poursuivie en arrière-plan n'est nécessaire, et une page fermée ne consomme plus la clé d'IA de l'utilisateur. La notification d'interruption part de l'API, qui voit la connexion coupée ; une coupure du réseau la déclenche aussi.
<!-- SECTION:CONSEQUENCES:END -->

