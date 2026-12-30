---
id: TASK-29
title: Vérifier l'adresse e-mail à l'inscription
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:43:57Z'
updated_date: '2026-12-29T14:34:03Z'
labels:
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-25
  - TASK-27
references:
  - decision-21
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
- [x] #1 Après une inscription par e-mail, un lien de vérification valable 24 heures est envoyé et peut être redemandé
- [x] #2 Un lien expiré ou déjà utilisé est refusé avec un message clair
- [x] #3 Un compte créé avec Google est considéré comme vérifié
- [x] #4 Ce qu'un compte non vérifié peut faire est décidé et appliqué par l'API
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : table email_verifications, sur le même modèle que password_resets (code commun aux deux liens).
2. API : envoi du lien après l'inscription, POST /auth/resend-verification (connecté, 202) et POST /auth/verify-email. E-mail « compte prêt » après la confirmation.
3. API : date limite dans le jeton d'accès, refus 403 EMAIL_NOT_VERIFIED sur toutes les routes sauf compte et connexion. /account/me donne la date limite.
4. API : choisir un nouveau mot de passe confirme l'adresse.
5. Web : page /confirmer-adresse, bandeau dans l'application, écran qui remplace les pages après 7 jours.
6. Tests des deux côtés, essai complet en local avec GreenMail, README et maquette.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Une personne inscrite par e-mail reçoit un lien pour confirmer son adresse, et peut en redemander un.

API : table email_verifications (code commun avec password_resets), POST /auth/verify-email et POST /auth/resend-verification. Le lien dure 24 heures et sert une fois. Sans confirmation, l'API refuse tout après 7 jours (403 EMAIL_NOT_VERIFIED), sauf le compte et la connexion (decision-21). La date limite est dans le jeton d'accès et dans /account/me. Un nouveau mot de passe choisi avec le lien reçu confirme aussi l'adresse. L'e-mail « compte prêt » suit la confirmation.

Web : page /confirmer-adresse, bandeau au-dessus des pages, écran de compte en pause après 7 jours.

Vérifié : suites complètes des deux côtés et parcours réel avec GreenMail, dont un compte vieilli de 8 jours.

Reste possible : corriger une adresse mal saisie sans supprimer le compte.
<!-- SECTION:FINAL_SUMMARY:END -->
