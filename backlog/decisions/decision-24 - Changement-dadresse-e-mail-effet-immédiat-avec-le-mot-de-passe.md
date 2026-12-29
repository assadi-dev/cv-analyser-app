---
updated_date: '2026-12-29T20:06:55Z'
id: decision-24
title: 'Changement d''adresse e-mail : effet immédiat, avec le mot de passe'
date: '2026-12-29T20:06:53Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
L'adresse e-mail est l'identifiant de connexion (TASK-48).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Le changement prend effet tout de suite, après vérification du mot de passe. L'ancienne adresse est alertée, la nouvelle doit être confirmée. Les comptes Google ne peuvent pas changer d'adresse.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Une faute de frappe dans la nouvelle adresse reste corrigeable tant que la session est ouverte. La personne qui lit l'ancienne boîte ne peut pas annuler seule : elle répond à l'e-mail d'alerte.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Attendre la confirmation de la nouvelle adresse avant de changer : écarté au profit de la simplicité.
<!-- SECTION:ALTERNATIVES:END -->

