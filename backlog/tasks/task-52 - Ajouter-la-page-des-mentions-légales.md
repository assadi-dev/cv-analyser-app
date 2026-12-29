---
id: TASK-52
title: Ajouter la page des mentions légales
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-29T23:26:57Z'
updated_date: '2026-12-29T23:30:22Z'
labels:
  - front
  - mise-en-ligne
dependencies: []
references:
  - TASK-23
priority: medium
type: docs
ordinal: 44100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le site n'a pas de mentions légales, que la loi demande avant l'ouverture au public (LCEN, article 1-1 depuis la loi SREN de 2024). Hypothèse retenue, à confirmer : éditeur particulier, à titre non professionnel, service gratuit. Les pages légales n'étaient liées que depuis l'inscription.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 /mentions-legales affiche sans connexion l'éditeur, le directeur de la publication, le contact et l'hébergeur avec son adresse et son téléphone
- [x] #2 Des liens y mènent depuis la connexion, les pages légales et Paramètres, rubrique À propos
- [ ] #3 Le texte est validé par le responsable du projet
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Page /mentions-legales sur le modèle des deux pages légales, informations dans _lib/publisher.ts (téléphone de l'hébergeur ajouté). 2. Liens partagés vers les trois pages : connexion, pages légales, Paramètres. 3. Tests, README, contrôle à l'écran.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Page et liens faits, non commités. Vérifié : /mentions-legales répond sans connexion, captures à 390 et 1280 px sans débordement ; lien depuis Paramètres couvert par un test ; types, tests (678 passés, 5 ignorés) et lint bons. Coordonnées de l'hébergeur relevées dans les conditions générales d'IONOS. Reste #3 : validation du texte, et confirmation que l'éditeur est bien un particulier à titre non professionnel (sinon la loi demande aussi adresse, téléphone et immatriculation).

30/12/2026 : le responsable du projet confirme publier en tant que particulier. Page commitée et poussée.
<!-- SECTION:NOTES:END -->
