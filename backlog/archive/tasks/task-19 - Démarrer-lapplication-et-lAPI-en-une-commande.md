---
id: TASK-19
title: Démarrer l'application et l'API en une commande
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:59Z'
updated_date: '2026-12-28T20:25:01Z'
labels:
  - config
  - api
  - front
milestone: m-0
dependencies:
  - TASK-12
priority: medium
type: enhancement
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
start.sh lance les deux serveurs mais n'est dans aucun des deux dépôts et n'applique pas les migrations. C'est ainsi que la base a pris du retard sans prévenir : l'API démarre et /health répond ok, puis chaque page échoue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une commande documentée applique les migrations des deux côtés puis lance les deux serveurs
- [x] #2 Au démarrage, l'API signale clairement une base en retard sur le code
- [x] #3 Le script est suivi dans un dépôt
- [x] #4 Arrêter la commande arrête les deux serveurs
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : au démarrage, comparer la version de la base avec la dernière migration et l'écrire clairement dans le journal (tests d'abord).
2. scripts/dev.sh dans le dépôt de l'app, lancé par npm run dev:all : migrations Alembic puis Drizzle, puis les deux serveurs ; arrêt des deux ensemble ; refus si un port est pris.
3. start.sh à la racine renvoie vers ce script.
4. Notice des deux dépôts, et essais avec de faux serveurs (les serveurs de développement restent lancés).
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
npm run dev:all (scripts/dev.sh, dépôt de l'app) applique les migrations Alembic et Drizzle puis lance l'API et l'app ; Ctrl+C arrête les deux, comme l'arrêt d'un seul ; un port déjà pris ou une migration en échec arrêtent tout avant le lancement. L'API écrit une ligne CRITICAL au démarrage quand sa base est en retard. start.sh à la racine renvoie vers ce script. Vérifié : faux serveurs (ordre, SIGINT, SIGTERM, SIGHUP, aucun processus restant), vraie API lancée et arrêtée par le script, vraies migrations des deux côtés, 366 tests unitaires, 352 d'intégration, 592 côté app. Le vrai next dev n'a pas été lancé par le script, les serveurs de développement étant déjà actifs.
<!-- SECTION:FINAL_SUMMARY:END -->
