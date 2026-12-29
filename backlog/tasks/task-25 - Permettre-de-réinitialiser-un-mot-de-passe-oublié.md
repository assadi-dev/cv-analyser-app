---
id: TASK-25
title: Permettre de réinitialiser un mot de passe oublié
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-29T13:00:18Z'
labels:
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-27
  - TASK-40
references:
  - decision-19
  - decision-20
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
- [x] #2 Depuis la connexion, on reçoit un lien valable une heure pour choisir un nouveau mot de passe
- [x] #3 Le message affiché est le même, que l'adresse soit connue ou non
- [x] #4 Le nouveau mot de passe suit les mêmes règles qu'à l'inscription
- [x] #5 Changer de mot de passe ferme les autres sessions du compte
- [x] #6 Après chaque changement de mot de passe, la personne reçoit l'e-mail « Votre mot de passe a été modifié »
- [x] #7 Un compte créé avec Google ne reçoit pas de lien, et la réponse affichée reste la même
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : table password_resets (un lien par compte, empreinte seule, 1 heure), réglage WEB_APP_URL.
2. API : POST /auth/forgot-password (202, recherche et envoi en arrière-plan) et POST /auth/reset-password (ferme toutes les sessions, e-mail « mot de passe modifié »).
3. MailService : trois essais, sans insister sur un refus définitif.
4. Web : deux points d'entrée dans l'extension better-auth, pages /mot-de-passe-oublie et /nouveau-mot-de-passe, lien sur la connexion. Les deux pages restent ouvertes à une personne connectée.
5. Tests des deux côtés, essai complet en local, README.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Envoi par SMTP, fourni par TASK-40 (MailService). Le fournisseur se choisit au déploiement, dans les variables d'environnement.

Reprise (29 décembre 2026) : rien n'est codé, seule la lecture du code est faite. L'envoi suit decision-19.

API
- Demande du lien : 202 avec `If an account exists for this email, a reset link will be sent.`, recherche du compte et envoi en arrière-plan. La tâche ouvre sa propre session de base de données.
- MailService a déjà `send_password_reset` et `send_password_changed`. Il fait un seul essai et renvoie faux en cas d'échec : les nouveaux essais sont à ajouter, sans insister sur un refus définitif du serveur.
- Il manque : l'adresse du site web dans les réglages (pour construire les liens) et de quoi garder un lien valable une heure, utilisable une fois. L'e-mail annonce déjà ces deux règles. Ne garder que l'empreinte du jeton, comme pour `auth_sessions`.
- À réutiliser : la règle de mot de passe de `RegisterRequest`, `AttemptLimiter` et `client_address` pour limiter les demandes, `SessionService.close_all` pour fermer les sessions.

Web
- better-auth reste hors du parcours : ses routes de réinitialisation sont dans `disabledPaths` (src/lib/auth.ts). Appeler l'API depuis le serveur, comme dans src/lib/api-session/accounts.ts, pour transmettre l'adresse du visiteur.
- Les sessions du navigateur se ferment quand l'API refuse leur renouvellement, donc jusqu'à 15 minutes après le changement.
- Ajouter le lien sur la page de connexion et les deux écrans. AuthForms.test.tsx vérifie aujourd'hui l'absence de « oublié » : à mettre à jour.

Décidé
- Le lien n'est envoyé qu'à un compte créé par e-mail et mot de passe : vérifier `users.auth_provider = "email"` dans l'API, et non le `provider_id` de better-auth (decision-20). Pour un compte Google, un compte désactivé ou une adresse inconnue, la demande est ignorée.
- La vérification se fait en arrière-plan et la réponse reste le même 202 : un compte Google ignoré ne doit pas se deviner.
- Se fier à `auth_provider`, pas à la présence d'un mot de passe : un ancien compte créé par e-mail n'en a pas encore et doit pouvoir en définir un (decision-18).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Une personne inscrite par e-mail peut choisir un nouveau mot de passe depuis la connexion.

API : POST /auth/forgot-password répond toujours le même 202, puis cherche le compte et envoie le lien en arrière-plan (decision-19), seulement pour un compte actif créé par e-mail (decision-20). POST /auth/reset-password ferme toutes les sessions et prévient par e-mail. Le lien dure une heure et sert une fois ; seule son empreinte est gardée, dans password_resets. MailService fait trois essais. Nouveau réglage : WEB_APP_URL.

Web : pages /mot-de-passe-oublie et /nouveau-mot-de-passe, lien sur la connexion.

Vérifié : suites complètes des deux côtés, parcours complet dans le navigateur, et un serveur d'e-mails local lent qui coupe le premier essai. Pas essayé avec un vrai fournisseur.

Reste ouvert : le critère 1. Le fournisseur se choisit à la mise en ligne (TASK-24).
<!-- SECTION:FINAL_SUMMARY:END -->
