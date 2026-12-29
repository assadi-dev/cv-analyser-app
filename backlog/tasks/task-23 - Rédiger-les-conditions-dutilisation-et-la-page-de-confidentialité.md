---
id: TASK-23
title: Rédiger les conditions d'utilisation et la page de confidentialité
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:01Z'
updated_date: '2026-12-29T20:24:47Z'
labels:
  - front
  - mise-en-ligne
milestone: m-0
dependencies: []
priority: medium
type: docs
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'inscription demande d'accepter les conditions, mais /conditions et /confidentialite affichent un texte d'attente. L'application garde des CV et peut les envoyer à un service d'IA extérieur : l'utilisateur doit le savoir.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Les deux pages affichent leur texte définitif, validé par le responsable du projet
- [ ] #2 La page de confidentialité dit quelles données sont gardées, où, combien de temps, et ce qui part vers le service d'IA
- [ ] #3 Elle explique comment effacer ses données
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Relever dans le code ce qui est gardé, envoyé à des tiers et effacé. 2. Écrire les deux pages. 3. Compléter les informations de l'éditeur et faire valider le texte.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Textes écrits, non commités. Restent à compléter dans src/app/(legal)/_lib/publisher.ts : éditeur, contact, hébergeur. À valider : gratuité, âge minimum de 15 ans.

Éditeur, contact et hébergeur renseignés. La boîte de contact doit recevoir des messages avant l'ouverture du service. Restent à valider : le texte, la gratuité, l'âge minimum.
<!-- SECTION:NOTES:END -->
