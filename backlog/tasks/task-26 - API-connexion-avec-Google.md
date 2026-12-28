---
id: TASK-26
title: 'API : connexion avec Google'
status: To Do
assignee: []
created_date: '2026-12-28T00:43:55Z'
updated_date: '2026-12-28T01:15:23Z'
labels:
  - api
  - securite
milestone: m-0
dependencies:
  - TASK-14
priority: high
type: feature
ordinal: 14100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Google est l'un des deux moyens de connexion retenus (decision-13). Comme l'API gère seule l'identité (decision-18), elle doit vérifier elle-même la preuve signée par Google au lieu de croire l'application qui la transmet. Le web et une future application mobile obtiennent cette preuve chacun à leur façon, avec leur propre identifiant client Google.

Risque à traiter : les e-mails d'inscription ne sont pas encore vérifiés. Quelqu'un peut créer un compte avec l'e-mail d'une autre personne et attendre qu'elle se connecte avec Google.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Une preuve Google valide ouvre une session et donne les mêmes jetons qu'une connexion par e-mail
- [ ] #2 Une preuve expirée, falsifiée, destinée à une autre application ou dont l'e-mail n'est pas vérifié par Google est refusée
- [ ] #3 Le compte est retrouvé par l'identifiant Google, même si l'e-mail Google a changé
- [ ] #4 Un compte à mot de passe dont l'e-mail n'est pas vérifié n'est jamais relié à Google automatiquement
- [ ] #5 Les identifiants Google du web et du mobile sont tous deux acceptés par configuration
- [ ] #6 Des tests couvrent chaque refus sans appeler Google
- [ ] #7 Supprimer son compte demande de confirmer son identité : le mot de passe pour un compte par e-mail, une nouvelle preuve Google pour un compte Google sans mot de passe
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Constat du 28 décembre 2026 : POST /account/remove n'exige que le jeton d'accès et « confirm ». Une personne qui utilise une session ouverte peut donc supprimer le compte. La modale du site devra suivre avec TASK-27.
<!-- SECTION:NOTES:END -->
