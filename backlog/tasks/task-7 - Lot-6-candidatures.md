---
id: TASK-7
title: 'Lot 6 : candidatures'
status: To Do
assignee: []
created_date: '2026-12-26T21:19:13Z'
updated_date: '2026-12-27T20:33:54Z'
labels:
  - refonte
dependencies:
  - TASK-3
  - TASK-4
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: high
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La page réunit la liste et le kanban, qui était sur le dashboard. L'ajout passe à cinq étapes pour séparer le CV de l'offre et les notes des contacts. La fiche latérale remplace les cinq icônes de chaque ligne.

L'ordre du tableau reste manuel (decision-10). Le son de la colonne Acceptée est prêt : audit/sons/candidature-acceptee.mp3.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Critique 3 : import du CV au clavier dans l'assistant
- [ ] #2 La liste reste lisible à 375 px
- [ ] #3 Les mêmes candidatures s'affichent en liste ou en tableau, avec la même recherche et les mêmes filtres
- [ ] #4 Une carte du tableau se déplace à la souris, au clavier et au doigt, et le déplacement peut être annulé
- [ ] #5 Annonces du kanban en français
- [ ] #6 L'ajout suit cinq étapes : offre, CV, entreprise, contacts, notes facultatives
- [ ] #7 L'étape CV permet de choisir un CV enregistré ou d'en déposer un nouveau
- [ ] #8 La fiche permet de voir l'offre, le CV et les notes, ou de les ajouter s'ils manquent
- [ ] #9 Confettis : un tir vers Entretien, trois tirs et un son de 3 secondes au plus vers Acceptée, aucun si le système réduit les animations
- [ ] #10 Chargement, erreur et absence de candidature ont chacun leur écran
- [ ] #11 Un statut non enregistré remet la carte à sa place et propose de réessayer
- [ ] #12 L'ordre des cartes d'une colonne se change à la souris, au clavier et au doigt, et il est conservé
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reporté de TASK-3 : dans l'ajout, Échap, la croix et Annuler demandent confirmation si une saisie est en cours. Aujourd'hui Échap ne fait rien, la croix et Annuler ferment sans demander.

ContactsSection : l'icône du type de contact ne suit pas le choix (watch() figé par le compilateur React). Utiliser useWatch, puis retirer l'exception de src/__tests__/lib/form-watch.test.ts.

Prêt depuis TASK-6 : les fichiers du tableau (Board, useKanbanBoard, board.ts, kanban.api.ts) sont dans src/app/(dashboard)/candidatures, testés mais pas encore affichés. Réutilisables : Segmented (Liste / Tableau), Pills, Skeleton. Côté API, chaque changement de statut est daté dans candidature_status_events. Après un changement de statut, invalider aussi la requête APPLICATION_STATS_QUERY_KEY si le dashboard est monté.
<!-- SECTION:NOTES:END -->
