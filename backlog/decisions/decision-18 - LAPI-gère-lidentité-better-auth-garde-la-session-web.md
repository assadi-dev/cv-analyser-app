---
updated_date: '2026-12-28T02:32:33Z'
id: decision-18
title: L'API gère l'identité, better-auth garde la session web
date: '2026-12-28T00:44:14Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Deux systèmes gèrent l'identité : better-auth (table `user`) et l'API (table `users`), reliés par l'e-mail seul. L'API délivre un jeton pour n'importe quel e-mail à toute personne qui peut la joindre. L'API doit aussi servir une future application mobile, sans dépendre du site.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- L'API est la seule à gérer les comptes, les mots de passe, la vérification de Google et les sessions, avec les outils intégrés de FastAPI, `pwdlib` (Argon2) et `PyJWT`.
- Elle délivre un jeton d'accès de 15 minutes et un jeton de renouvellement de 30 jours, remplacé à chaque usage et révocable appareil par appareil.
- La connexion se fait par e-mail et mot de passe, ou par Google (OpenID Connect).
- Sur le web, better-auth ne garde que la session du navigateur, au moyen d'une extension maison. Les jetons de l'API restent côté serveur.
- Le mobile appelle l'API directement, sans better-auth.
- Un compte est retrouvé par son identifiant Google. Un compte existant avec le même e-mail n'est relié que si Google fait foi pour cette adresse (gmail.com ou domaine Workspace), et si le compte n'a pas de mot de passe ou que son e-mail est vérifié.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Il y a deux sessions à garder synchronisées sur le web, et une copie minimale de l'utilisateur chez better-auth. Drizzle et ses tables restent.
- L'ancien échange de jetons et le chiffrement RSA sont retirés. La faille n'est fermée qu'à ce moment-là.
- Le compte local existant devra définir un mot de passe dans l'API.
- better-auth pourra être retiré plus tard sans toucher à l'API.
- Concerne TASK-14, TASK-25, TASK-26, TASK-27, TASK-28 et TASK-29.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Secret partagé entre les deux serveurs : commencé puis annulé, il gardait deux systèmes d'identité.
- better-auth signe les jetons et l'API les vérifie, ou l'API lit la table `session` : le mobile dépendrait du site.
- FastAPI Users : en mode maintenance, sans jeton de renouvellement.
- Un `client_id` avec secret : il identifie une application, pas une personne, et ne peut pas rester secret sur un téléphone.
- Un `client_id` sans secret, pour distinguer le web du mobile : ajouté puis retiré le 28 décembre 2026, rien ne le lisait. À reprendre si le mobile en a besoin.
- Un serveur OAuth2 complet : utile seulement pour des applications tierces.
<!-- SECTION:ALTERNATIVES:END -->

