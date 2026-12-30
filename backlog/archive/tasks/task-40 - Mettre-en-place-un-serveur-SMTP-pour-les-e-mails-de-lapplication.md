---
id: TASK-40
title: Mettre en place un serveur SMTP pour les e-mails de l'application
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T22:37:31Z'
updated_date: '2026-12-28T23:29:58Z'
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
- [x] #1 L'API envoie des e-mails par un serveur SMTP réglé par variables d'environnement, décrites dans le fichier d'exemple, sans secret dans le dépôt
- [x] #2 En local, les e-mails sont visibles sans être réellement envoyés
- [x] #3 Un échec d'envoi est journalisé et ne fait pas échouer l'action de l'utilisateur
- [x] #4 Des tests couvrent l'envoi sans serveur réel
- [x] #5 Des modèles d'e-mail en français existent pour la vérification, le mot de passe oublié, le mot de passe modifié et la validation du compte (maquettes validées le 29/12/2026)
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Réglages SMTP, service d'envoi, modèles tirés des maquettes validées, écriture dans un dossier en développement, script d'essai, tests.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
MailService (app/services/mail_service.py) envoie par SMTP les quatre e-mails de app/templates/emails, en HTML et en texte. Sans SMTP_HOST, ils sont écrits dans mails/ en développement. Un échec est journalisé sans l'adresse ni le lien. scripts/try_email.py envoie un essai. Aucun parcours ne les déclenche encore : TASK-25 et TASK-29 s'en chargent.
<!-- SECTION:FINAL_SUMMARY:END -->
