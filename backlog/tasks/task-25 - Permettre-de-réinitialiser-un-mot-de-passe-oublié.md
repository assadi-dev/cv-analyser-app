---
id: TASK-25
title: Permettre de réinitialiser un mot de passe oublié
status: To Do
assignee: []
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-28T23:30:01Z'
labels:
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-27
  - TASK-40
priority: medium
type: feature
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une personne inscrite par e-mail qui oublie son mot de passe perd l'accès à son compte. Le lien a été retiré pendant la refonte (decision-13) car il faut un service d'envoi d'e-mails. Les mots de passe sont gérés par l'API (decision-18), le mobile utilisera donc le même parcours.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le service d'envoi d'e-mails est choisi
- [ ] #2 Depuis la connexion, on reçoit un lien valable une heure pour choisir un nouveau mot de passe
- [ ] #3 Le message affiché est le même, que l'adresse soit connue ou non
- [ ] #4 Le nouveau mot de passe suit les mêmes règles qu'à l'inscription
- [ ] #5 Changer de mot de passe ferme les autres sessions du compte
- [ ] #6 Après chaque changement de mot de passe, la personne reçoit l'e-mail « Votre mot de passe a été modifié »
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Envoi par SMTP, fourni par TASK-40 (MailService). Le fournisseur se choisit au déploiement, dans les variables d'environnement.
<!-- SECTION:NOTES:END -->
