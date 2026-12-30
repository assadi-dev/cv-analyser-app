---
id: TASK-55
title: 'Chat : copier la ligne proposée depuis l''encadré, au survol'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-29T23:55:22Z'
updated_date: '2026-12-30T00:09:49Z'
labels:
  - front
dependencies: []
modified_files:
  - src/app/(dashboard)/analyser/_components/chat/ChatCvLine.tsx
priority: medium
type: task
ordinal: 47100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Sous chaque ligne de CV proposée par le chat, le bouton « Copier la ligne » prend une rangée à lui seul et se trouve loin du texte qu'il copie. La demande : le retirer de là et le placer en haut à droite de l'encadré de la ligne, visible au survol de l'encadré.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le bouton « Copier la ligne » n'est plus sous l'encadré : il est en haut à droite de celui-ci, sans recouvrir le texte
- [x] #2 Avec une souris, il n'apparaît qu'au survol de l'encadré, au focus clavier, et le temps de la confirmation « Copié »
- [x] #3 Sur écran tactile ou étroit, il reste visible
- [x] #4 La copie et le bouton « C'est ajouté à mon CV » fonctionnent comme avant, focus compris
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. ChatCvLine : bouton en icône dans le coin de l'encadré, révélé au survol, au focus clavier et après la copie
2. Ne rendre la rangée du dessous que si elle a un bouton ou une étiquette
3. Lancer les tests du chat, le lint, le typage et vérifier le rendu dans le navigateur
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Retour après essai : bouton réduit (28 px, la zone tactile reste élargie) et à plat, sans relief.

Contour retiré : il ne reste que l'icône, avec le fond au survol.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le bouton de copie de la ligne proposée est passé en icône en haut à droite de l'encadré (nom accessible « Copier la ligne »). Il apparaît au survol de l'encadré, au focus clavier et pendant la confirmation « Copié » ; il reste visible sur écran tactile ou étroit. La rangée du dessous n'est rendue que pour « C'est ajouté à mon CV » ou l'étiquette « ajouté ». Vérifié : 284 tests de l'analyse, lint, typage, et états du bouton dans Chrome sans fenêtre (repos, survol, copie, clavier, 390 px). La scène d'exemple de la page de connexion montre encore l'ancien bouton.
<!-- SECTION:FINAL_SUMMARY:END -->
