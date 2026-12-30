---
id: TASK-37
title: 'Candidatures, liste : sélection multiple et colonne d''actions'
status: Done
assignee: []
created_date: '2026-12-28T21:45:09Z'
updated_date: '2026-12-28T21:50:40Z'
labels: []
dependencies: []
ordinal: 31100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Agir sur une candidature sans ouvrir sa fiche, et en supprimer plusieurs à la fois.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Chaque ligne se coche, une case d'en-tête coche toutes les lignes affichées
- [x] #2 La sélection peut être supprimée après confirmation
- [x] #3 Chaque ligne propose Modifier, Fiche, Supprimer et Résultats
- [x] #4 Les mêmes actions existent sur petit écran
- [x] #5 Des tests couvrent la sélection et les actions
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Colonnes ajoutées au tableau de la liste (le kanban est inchangé). Tableau à partir de lg au lieu de md, date d'envoi à partir de xl. Tests, tsc et eslint passent. Rendu non vérifié en navigateur (extension Chrome non connectée).

Rendu vérifié dans Chrome (1440, 1024, 390 px) avec un compte de test local : suppression multiple confirmée, annulation et rechargement compris. Erreur d'hydratation vue sur la page : identifiants Base UI des listes déroulantes de la barre d'outils, fichier non modifié par cette tâche.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Liste des candidatures : sélection multiple avec suppression confirmée, colonne Actions (modifier, fiche, résultats, supprimer), mêmes actions sur petit écran.
<!-- SECTION:FINAL_SUMMARY:END -->
