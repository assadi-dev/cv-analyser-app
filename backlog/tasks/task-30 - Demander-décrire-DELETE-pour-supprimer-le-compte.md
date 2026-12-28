---
id: TASK-30
title: Demander d'écrire DELETE pour supprimer le compte
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:52:15Z'
updated_date: '2026-12-28T21:03:54Z'
labels:
  - front
milestone: m-0
dependencies: []
references:
  - src/app/(dashboard)/parametres/_lib/delete-account.schema.ts
priority: low
type: enhancement
ordinal: 26100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dans Paramètres, la modale « Supprimer votre compte ? » demande d'écrire SUPPRIMER pour confirmer. Le mot voulu est désormais DELETE. Le reste de la modale reste en français. Remplace le mot choisi dans TASK-9 (critère 8).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La modale affiche « Écrivez DELETE pour confirmer »
- [x] #2 Le bouton Supprimer ne s'active qu'une fois DELETE écrit ; SUPPRIMER ne l'active plus
- [x] #3 Les tests de la page Paramètres suivent le nouveau mot
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La modale de suppression du compte demande d'écrire DELETE ; SUPPRIMER n'active plus le bouton. Le reste de la modale est inchangé, et la casse reste indifférente. Vérifié par les tests de la page Paramètres.
<!-- SECTION:FINAL_SUMMARY:END -->
