---
id: TASK-40
title: Mettre en place un serveur SMTP pour les e-mails de l'application
status: To Do
assignee: []
created_date: '2026-12-28T22:37:31Z'
labels:
  - api
  - mise-en-ligne
milestone: m-0
dependencies: []
priority: medium
ordinal: 34100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 28/12/2026 : l'application n'envoie aucun e-mail. Il faut un envoi par SMTP pour la vérification de l'adresse, le mot de passe oublié et la validation (confirmation) du compte. Le parcours mot de passe oublié est suivi par TASK-25 et la vérification à l'inscription par TASK-29 : cette tâche fournit l'envoi qu'elles utilisent. Les comptes et mots de passe sont gérés par l'API (decision-18).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'API envoie des e-mails par un serveur SMTP réglé par variables d'environnement, décrites dans le fichier d'exemple, sans secret dans le dépôt
- [ ] #2 En local, les e-mails sont visibles sans être réellement envoyés
- [ ] #3 Des modèles d'e-mail en français existent pour la vérification, le mot de passe oublié et la validation du compte
- [ ] #4 Un échec d'envoi est journalisé et ne fait pas échouer l'action de l'utilisateur
- [ ] #5 Des tests couvrent l'envoi sans serveur réel
<!-- AC:END -->
