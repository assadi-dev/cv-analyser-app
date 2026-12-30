---
id: decision-22
title: 'Hébergement : Dokploy sur le VPS du projet'
date: '2026-12-29T14:53:03Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
L'application et l'API doivent être déployées ensemble, avec des fichiers et une base qui survivent aux redéploiements (TASK-24). La v1 tourne déjà sur Dokploy.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
La refonte est mise en ligne sur le même VPS, avec Dokploy.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- La mise en ligne remplace une v1 en service : sauvegarder la base et les CV, et répéter les migrations sur une copie avant.
- Les CV ont besoin d'un montage persistant tant que le stockage S3 (TASK-47) n'est pas fait.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Un hébergeur de type Heroku ou Scalingo : non retenu, le VPS est déjà en place.
<!-- SECTION:ALTERNATIVES:END -->

