---
id: TASK-39
title: 'Job boards : table dédiée, ajout, modification, suppression'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T22:31:52Z'
updated_date: '2026-12-28T22:38:26Z'
labels: []
dependencies: []
ordinal: 33100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 28/12/2026 : la liste des plateformes est fixe dans le code. L'utilisateur veut la gérer (nom, description facultative, logo facultatif). Les candidatures référencent un job board par identifiant, facultatif ; l'écran affiche « Non renseigné » quand il est vide. Les favoris suivent le compte.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'utilisateur ajoute, modifie et supprime ses job boards depuis les paramètres
- [x] #2 Une candidature référence un job board par identifiant, facultatif, et affiche Non renseigné sans lui
- [x] #3 Les noms déjà saisis sont convertis sans perte par la migration
- [x] #4 Un utilisateur ne peut ni lire ni utiliser le job board d'un autre
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : table job_boards par utilisateur, service et routes /job-boards, candidatures liées par job_board_id, migration des noms saisis. 2. Job boards ajoutés à la création du compte. 3. Web : service, carte de gestion, formulaire et fiche de candidature.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Table job_boards (nom, description, logo, favori) propre à chaque compte, remplie à la création. Candidatures liées par job_board_id, facultatif (« Non renseigné » à l'écran), job board chargé à chaque lecture. Migration e7b4c9a2d135 appliquée à la base de développement après essai aller-retour sur une copie ; sauvegarde prise avant. Vérifié avec un compte d'essai supprimé ensuite.
<!-- SECTION:FINAL_SUMMARY:END -->
