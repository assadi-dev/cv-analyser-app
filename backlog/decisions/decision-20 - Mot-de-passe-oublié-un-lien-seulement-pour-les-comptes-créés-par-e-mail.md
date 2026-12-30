---
updated_date: '2026-12-28T23:49:11Z'
id: decision-20
title: 'Mot de passe oublié : un lien seulement pour les comptes créés par e-mail'
date: '2026-12-28T23:47:59Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Un compte peut être créé par e-mail et mot de passe, ou avec Google. Un compte Google n'a pas de mot de passe à réinitialiser.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Le champ à utiliser est `users.auth_provider`, dans l'API : le lien n'est envoyé que si `auth_provider = "email"`.
- Ne pas utiliser `provider_id = "credential"` : c'est l'équivalent chez better-auth, qui ne gère que la session web (decision-18).
- Dans le cas contraire, la demande est ignorée : compte Google (`auth_provider = "google"`), compte désactivé ou adresse inconnue.
- La vérification se fait en arrière-plan et la réponse est la même dans tous les cas (decision-19).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Une personne inscrite avec Google qui demande un lien ne reçoit rien et n'est pas prévenue. L'écran web peut rappeler, à tout le monde, qu'un compte Google se connecte avec Google.
- Un ancien compte créé par e-mail mais sans mot de passe reçoit le lien, et peut ainsi en définir un.
- Concerne TASK-25.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Envoyer le lien à tous les comptes : une personne inscrite avec Google ajouterait un mot de passe sans l'avoir vraiment choisi.
- Répondre « ce compte utilise Google » : révélerait qui est inscrit, et comment.
- Vérifier la présence d'un mot de passe : écarterait les anciens comptes créés par e-mail.
<!-- SECTION:ALTERNATIVES:END -->

