---
updated_date: '2026-12-27T16:45:04Z'
id: decision-11
title: Base UI ou Radix dans l'application
date: '2026-12-27T11:06:49Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
La maquette utilise shadcn sur Base UI. Le code de l'application repose sur Radix, et l'inspection conseillait d'y rester.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Migrer l'application vers Base UI, un composant à la fois. Radix et Base UI cohabitent jusqu'au dernier composant. Validé le 27 décembre 2026.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Commencer par le bouton et les champs (TASK-2), puis les modales et les menus (TASK-3).
- Les appels qui utilisent asChild passent à render.
- Vérifier les types et la construction après chaque composant.
- Retirer les paquets Radix une fois le dernier composant migré (TASK-10).
- La recommandation de l'inspection, rester sur Radix, est abandonnée.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Garder Radix et lui appliquer le même style, sans migration.
<!-- SECTION:ALTERNATIVES:END -->

