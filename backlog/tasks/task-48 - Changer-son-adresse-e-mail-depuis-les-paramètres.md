---
id: TASK-48
title: Changer son adresse e-mail depuis les paramètres
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-29T20:03:50Z'
updated_date: '2026-12-29T20:06:53Z'
labels: []
dependencies: []
ordinal: 41100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'adresse e-mail est l'identifiant de connexion, et rien ne permet de la corriger ni de la changer. La personne doit pouvoir le faire depuis les paramètres, et être alertée du changement.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Avec son mot de passe, un compte créé par e-mail change d'adresse tout de suite et se connecte avec la nouvelle
- [ ] #2 L'ancienne adresse reçoit une alerte qui annonce le nouvel identifiant de connexion
- [ ] #3 La nouvelle adresse reçoit un lien de confirmation ; un compte qui était confirmé n'est pas bloqué avant 7 jours après le changement
- [ ] #4 Les autres sessions sont fermées et les liens déjà envoyés à l'ancienne adresse ne marchent plus
- [ ] #5 Pour un compte Google, le champ est grisé sans texte et l'API refuse le changement
- [ ] #6 Les tests de l'API et du site couvrent ces cas
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : POST /api/v1/account/email (mot de passe, refus si auth_provider n'est pas email), colonne users.email_changed_at, deux e-mails.
2. Site : extension better-auth qui met aussi à jour son utilisateur et ferme ses autres sessions ; formulaire dans la rubrique Compte.
3. Tests des deux côtés.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fait sur feat/redesign. API : 836 tests passent. Site : 648 passent, 5 ignorés ; tsc sans erreur, eslint 1 avertissement déjà là. Migration d1a5c8f3b920, appliquée au démarrage.
Un compte jamais confirmé garde son échéance d'origine, pour qu'on ne puisse pas la repousser sans fin.
Pas encore essayé dans un navigateur avec de vrais e-mails.
<!-- SECTION:NOTES:END -->
