---
id: TASK-29
title: Vérifier l'adresse e-mail à l'inscription
status: To Do
assignee: []
created_date: '2026-12-28T00:43:57Z'
labels:
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-25
  - TASK-27
priority: medium
type: feature
ordinal: 25100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Rien ne prouve aujourd'hui qu'une personne possède l'e-mail avec lequel elle s'inscrit. Elle peut occuper l'adresse de quelqu'un d'autre, qui ne pourra plus créer son compte. C'est sans conséquence en local, mais nécessaire avant d'ouvrir le site au public. L'envoi passe par le service choisi pour le mot de passe oublié.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Après une inscription par e-mail, un lien de vérification valable 24 heures est envoyé et peut être redemandé
- [ ] #2 Un lien expiré ou déjà utilisé est refusé avec un message clair
- [ ] #3 Un compte créé avec Google est considéré comme vérifié
- [ ] #4 Ce qu'un compte non vérifié peut faire est décidé et appliqué par l'API
<!-- AC:END -->
