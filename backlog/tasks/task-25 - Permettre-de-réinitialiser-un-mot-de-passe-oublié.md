---
id: TASK-25
title: Permettre de réinitialiser un mot de passe oublié
status: To Do
assignee: []
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-28T23:49:11Z'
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
- [ ] #2 Depuis la connexion, on reçoit un lien valable une heure pour choisir un nouveau mot de passe
- [ ] #3 Le message affiché est le même, que l'adresse soit connue ou non
- [ ] #4 Le nouveau mot de passe suit les mêmes règles qu'à l'inscription
- [ ] #5 Changer de mot de passe ferme les autres sessions du compte
- [ ] #6 Après chaque changement de mot de passe, la personne reçoit l'e-mail « Votre mot de passe a été modifié »
- [ ] #7 Un compte créé avec Google ne reçoit pas de lien, et la réponse affichée reste la même
<!-- AC:END -->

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
