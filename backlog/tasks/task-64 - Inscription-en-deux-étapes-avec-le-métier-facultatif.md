---
id: TASK-64
title: Inscription en deux étapes, avec le métier facultatif
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-30T23:44:19Z'
updated_date: '2026-12-30T23:46:38Z'
labels:
  - front
dependencies: []
priority: medium
type: feature
ordinal: 56100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 31/12/2026 : le formulaire de création de compte est long d'un seul tenant. Le couper en deux, et proposer d'emblée le métier, que l'API accepte déjà à l'inscription et que la fenêtre d'accueil ne redemandera pas.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La première étape demande le prénom, le nom et le métier, ce dernier facultatif
- [x] #2 La seconde demande l'adresse e-mail, le mot de passe et l'acceptation des conditions
- [x] #3 Le bouton dit « Suivant » puis « Créer mon compte », et on peut revenir en arrière sans rien perdre
- [x] #4 Le métier saisi est enregistré sur le compte
- [x] #5 Les tests passent
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Transmettre le métier à l'API (auth-plugin, NewAccount, schéma).
2. Deux étapes avec steps/Stepper et steps/StepTransition, un composant par étape, la logique dans un hook.
3. Adapter les tests, puis vérifier dans le navigateur.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Étapes avec steps/Stepper et steps/StepTransition ; le bouton Google reste visible aux deux étapes.
Vérifié : suite de tests complète, types, parcours des deux étapes dans Chrome à 1280 et 360 px. L'envoi du métier à l'API est couvert par un test ; aucun compte réel n'a été créé.

Indicateur d'étapes retiré à la demande du 31/12/2026 : steps/Stepper n'est pas utilisé ici.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'inscription se fait en deux étapes : identité et métier facultatif, puis adresse, mot de passe et conditions. Le métier est transmis à l'API à la création du compte.
<!-- SECTION:FINAL_SUMMARY:END -->
