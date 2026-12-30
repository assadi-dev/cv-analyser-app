---
updated_date: '2026-12-29T15:18:08Z'
id: decision-23
title: La refonte est mise en ligne sur une base neuve
date: '2026-12-29T15:18:03Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
La v1 n'a que quelques données, sans intérêt à reprendre (TASK-24).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
La refonte démarre sur une base et un dossier de CV vides.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Aucune migration de données à répéter : les migrations créent les tables au premier démarrage.
- Les comptes de la v1, LinkedIn compris, ne sont pas repris : chacun se réinscrit ou se connecte avec Google.
- Cette décision remplace, dans decision-22, la sauvegarde des CV et la répétition des migrations.
- Le volume des CV reste nécessaire.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Reprendre la base de la v1 : non retenu.
<!-- SECTION:ALTERNATIVES:END -->

