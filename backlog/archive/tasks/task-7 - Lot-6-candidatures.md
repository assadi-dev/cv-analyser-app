---
id: TASK-7
title: 'Lot 6 : candidatures'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:13Z'
updated_date: '2026-12-27T21:24:25Z'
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
- [x] #1 Critique 3 : import du CV au clavier dans l'assistant
- [x] #2 La liste reste lisible à 375 px
- [x] #3 Les mêmes candidatures s'affichent en liste ou en tableau, avec la même recherche et les mêmes filtres
- [x] #4 Une carte du tableau se déplace à la souris, au clavier et au doigt, et le déplacement peut être annulé
- [x] #5 Annonces du kanban en français
- [x] #6 L'ajout suit cinq étapes : offre, CV, entreprise, contacts, notes facultatives
- [x] #7 L'étape CV permet de choisir un CV enregistré ou d'en déposer un nouveau
- [x] #8 La fiche permet de voir l'offre, le CV et les notes, ou de les ajouter s'ils manquent
- [x] #9 Confettis : un tir vers Entretien, trois tirs et un son de 3 secondes au plus vers Acceptée, aucun si le système réduit les animations
- [x] #10 Chargement, erreur et absence de candidature ont chacun leur écran
- [x] #11 Un statut non enregistré remet la carte à sa place et propose de réessayer
- [x] #12 L'ordre des cartes d'une colonne se change à la souris, au clavier et au doigt, et il est conservé
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API (branche feat/candidatures-page) : score, date d'envoi, analyse, CV et nom de l'offre dans le résumé et le tableau ; contrat et mode de travail facultatifs (migration) ; lecture du fichier d'un CV, réservée à son propriétaire ; un entretien annulé ne compte plus dans les statistiques. Tests.
2. Données : la page lit le tableau entier une seule fois (GET /kanban). Recherche, contrat, statut et tri se calculent dans l'application, donc sur toutes les candidatures et pour les deux affichages. Paramètres dans l'URL avec nuqs.
3. Déplacements : une seule mutation pour la liste, le tableau et la fiche. Affichage immédiat, retour à la place d'origine en cas d'échec avec Réessayer, Annuler dans le message.
4. Tableau : dnd-kit directement (souris, appui long au doigt), trait d'insertion, menu Déplacer pour le clavier, annonces en français. Le composant kanban de Dice UI, sur Radix, n'est plus utilisé.
5. Liste : onglets par statut, tableau sur grand écran, blocs sur mobile, Afficher plus.
6. Fiche : Sheet avec quatre vues (fiche, offre, CV, notes). Notes enregistrées pendant la saisie. CV affiché par le lecteur PDF du navigateur.
7. Ajout et modification : cinq étapes, vraie zone de dépôt accessible au clavier, confirmation avant de perdre une saisie. L'ajout depuis Analyser garde le même assistant.
8. Confettis et son après la confirmation du serveur.
9. Écrans de chargement, d'erreur et de première candidature.
10. Tests, build dans une copie, Chrome à 360, 375, 820, 1024 et 1440 px, clavier et doigt, puis mise à jour de audit/maquette.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Reporté de TASK-3 : dans l'ajout, Échap, la croix et Annuler demandent confirmation si une saisie est en cours. Aujourd'hui Échap ne fait rien, la croix et Annuler ferment sans demander.

ContactsSection : l'icône du type de contact ne suit pas le choix (watch() figé par le compilateur React). Utiliser useWatch, puis retirer l'exception de src/__tests__/lib/form-watch.test.ts.

Prêt depuis TASK-6 : les fichiers du tableau (Board, useKanbanBoard, board.ts, kanban.api.ts) sont dans src/app/(dashboard)/candidatures, testés mais pas encore affichés. Réutilisables : Segmented (Liste / Tableau), Pills, Skeleton. Côté API, chaque changement de statut est daté dans candidature_status_events. Après un changement de statut, invalider aussi la requête APPLICATION_STATS_QUERY_KEY si le dashboard est monté.

App (branche feat/refonte-lot-6-candidatures) et API (branche feat/candidatures-page) : page réécrite en Liste et Tableau sur une seule lecture (GET /kanban), fiche latérale, assistant en cinq étapes, confettis et son.
Choix : le tableau n'utilise que @dnd-kit/core ; le clavier passe par le menu « Déplacer » et non par un glisser au clavier. Les actions des messages restent affichées jusqu'au résultat, qui prend leur place. Les messages passent en bas au centre, comme sur la maquette. FormItem utilise gap au lieu de space-y : les listes déroulantes avaient 8 px de trop dessous.
Corrigé en route : une erreur affichée par « Suivant » disparaît dès que la saisie devient valable ; ContactsSection et son watch() figé n'existent plus, l'exception de form-watch.test.ts est retirée.
Retirés car inutilisés : ScoreBadge, StatusBadge, compose-refs, formatDate, ui/kanban, @tanstack/react-table, @dnd-kit/sortable, @dnd-kit/modifiers, @dnd-kit/utilities.
Vérifications dans Chrome sur le build, avec une fausse API : 360, 375, 820, 1024 et 1440 px sans débordement, cibles de 44 px au doigt. Déplacement et ordre à la souris, au doigt (appui long) et au clavier ; ordre conservé après rechargement ; annulation ; échec 503 puis « Réessayer » ; annonces lues en français ; aucun confetti avec les animations réduites. Son : 1,78 s. Écrans de chargement, d'erreur et d'absence vus. Ajout depuis Analyser vérifié.
Tests : app 495 sur 497, les 2 échecs de useSSE.test.ts existaient avant (Node 26). API : 351 unitaires et 208 d'intégration.
Non vérifié : Safari et vrais téléphones.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La page Candidatures suit la maquette : liste ou tableau avec la même recherche et les mêmes filtres, fiche latérale avec l'offre, le CV et les notes, ajout en cinq étapes, confettis et son. Une carte se déplace à la souris, au doigt et au clavier ; le geste s'annule, et un échec remet la carte en place. L'API renvoie le score et la date d'envoi avec le tableau, accepte un contrat ou un mode inconnu et sert le fichier d'un CV à son propriétaire. À faire au déploiement : alembic upgrade head (c81e5f0a7d34, d5f2a9b3c610), API et app ensemble. Risques : Safari et vrais téléphones non essayés ; Safari peut bloquer le son.
<!-- SECTION:FINAL_SUMMARY:END -->
