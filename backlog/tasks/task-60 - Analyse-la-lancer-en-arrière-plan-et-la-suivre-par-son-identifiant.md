---
id: TASK-60
title: 'Analyse : la lancer en arrière-plan et la suivre par son identifiant'
status: To Do
assignee: []
created_date: '2026-12-30T17:46:17Z'
labels:
  - front
  - api
dependencies: []
references:
  - TASK-59
  - TASK-57
  - TASK-58
priority: low
type: feature
ordinal: 52100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Envisagé le 30/12/2026 comme optimisation future, pas prioritaire.

Aujourd'hui la demande d'analyse reste ouverte jusqu'au résultat : si la connexion se ferme, l'analyse est annulée. L'idée : répondre tout de suite, traiter l'analyse en arrière-plan, puis suivre son statut (running, completed, canceled) à partir de son identifiant.

À revoir au moment de la prendre : ce fonctionnement contredit le choix actuel de TASK-57, où fermer ou recharger la page interrompt l'analyse.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Lancer une analyse rend la main tout de suite, avec de quoi la suivre
- [ ] #2 L'analyse se termine même si la page est fermée ou rechargée
- [ ] #3 L'application affiche le statut et le résultat d'une analyse à partir de son identifiant
- [ ] #4 L'arrêt demandé par l'utilisateur fonctionne toujours
- [ ] #5 Des tests couvrent le lancement, le suivi et l'arrêt
<!-- AC:END -->
