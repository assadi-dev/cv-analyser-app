---
id: TASK-6
title: 'Lot 5 : dashboard'
status: To Do
assignee: []
created_date: '2026-12-26T21:19:13Z'
updated_date: '2026-12-27T19:46:39Z'
labels:
  - refonte
dependencies:
  - TASK-4
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: medium
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le dashboard ne sert plus qu'aux statistiques : le kanban passe dans la page Candidatures (TASK-7). La vue à reproduire est la vue B de la maquette, avec la modale pour définir un objectif.

L'API ne fournit aujourd'hui ni statistiques, ni historique des statuts, ni objectif de l'utilisateur. Sans eux, le rythme, le parcours et l'objectif ne peuvent pas être calculés.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le dashboard ne contient plus de kanban
- [ ] #2 La page reprend les blocs de la vue B : scores, objectif, évolution, rythme, parcours, zone géographique, plateforme, type de contrat
- [ ] #3 L'objectif se définit dans une modale, avec un nombre saisi par semaine ou par mois
- [ ] #4 Un échec de chargement n'affiche pas 0
- [ ] #5 Une panne partielle ne touche que la carte concernée, avec un bouton Réessayer
- [ ] #6 Le premier jour, trois étapes remplacent les graphiques vides
- [ ] #7 L'étape du service d'IA du premier jour ouvre la page de réglage tant qu'aucun service n'est réglé
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Aucun indicateur fiable « service d'IA réglé » : l'API donne Ollama par défaut à chaque nouvel utilisateur. À prévoir pour l'état du premier jour.
<!-- SECTION:NOTES:END -->
