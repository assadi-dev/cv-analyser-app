---
id: TASK-25
title: Permettre de réinitialiser un mot de passe oublié
status: To Do
assignee: []
created_date: '2026-12-28T00:12:02Z'
labels:
  - front
  - mise-en-ligne
milestone: m-0
dependencies: []
priority: low
type: feature
ordinal: 25000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une personne inscrite par e-mail qui oublie son mot de passe perd l'accès à son compte. Le lien a été retiré pendant la refonte (decision-13) car il faut un service d'envoi d'e-mails.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le service d'envoi d'e-mails est choisi
- [ ] #2 Depuis la connexion, on reçoit un lien valable une heure pour choisir un nouveau mot de passe
- [ ] #3 Le message affiché est le même, que l'adresse soit connue ou non
- [ ] #4 Le nouveau mot de passe suit les mêmes règles qu'à l'inscription
<!-- AC:END -->
