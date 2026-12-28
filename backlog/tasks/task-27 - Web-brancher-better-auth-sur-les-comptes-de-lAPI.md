---
id: TASK-27
title: 'Web : brancher better-auth sur les comptes de l''API'
status: Done
assignee: []
created_date: '2026-12-28T00:43:56Z'
updated_date: '2026-12-28T03:19:30Z'
labels:
  - front
  - securite
milestone: m-0
dependencies:
  - TASK-14
  - TASK-26
priority: high
type: feature
ordinal: 14200
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
better-auth reste pour la session du navigateur, mais ne décide plus qui est l'utilisateur : c'est l'API (decision-18). Aujourd'hui, better-auth a son propre mot de passe, refait l'échange de jeton à chaque lecture de session et envoie le jeton de l'API au navigateur dans `get-session`.

Points d'attention : une page lance plusieurs appels en parallèle, et deux renouvellements simultanés du même jeton fermeraient la session à tort. Vus de l'API, tous les visiteurs du web arrivent de l'adresse du serveur Next, ce qui fausse une limite de tentatives par adresse. Le compte local actuel n'a pas de mot de passe dans l'API et contient de vraies données.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'inscription, la connexion par e-mail, la connexion par Google, la déconnexion et la suppression du compte fonctionnent avec les écrans actuels
- [x] #2 Aucun mot de passe n'est enregistré ni vérifié par better-auth
- [x] #3 Aucun jeton de l'API n'est visible dans le navigateur, y compris dans la réponse get-session, et ils sont chiffrés en base
- [x] #4 Une session reste ouverte au-delà de 15 minutes sans que l'utilisateur le remarque
- [x] #5 Plusieurs appels simultanés avec un jeton expiré ne provoquent qu'un seul renouvellement
- [x] #6 Une session révoquée dans l'API ferme la session web et ramène à la connexion
- [x] #7 La limite de tentatives d'un visiteur ne bloque pas les autres visiteurs du site
- [x] #8 Le navigateur n'appelle plus l'API directement à l'inscription
- [x] #9 Le compte local existant garde ses données et peut se connecter, après une sauvegarde de la base
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Principe : l'API décide qui est l'utilisateur, better-auth ne tient que la session du navigateur.

1. API : `client_address` accepte l'adresse du visiteur transmise par le serveur Next (en-tête `X-Visitor-Address`), seulement avec la clé partagée `WEB_SERVER_KEY` (en-tête `X-Web-Key`). Sans clé réglée, rien ne change.
2. App, base : table `api_sessions` (une ligne par session web, jetons chiffrés, supprimée avec la session). La migration efface aussi les mots de passe et les jetons Google gardés par better-auth.
3. App, connexion : extension better-auth avec `/sign-up/api` et `/sign-in/api`, qui interrogent l'API avant d'ouvrir la session web. `emailAndPassword`, `username` et `customSession` sont retirés. Google : `validateUserInfo` présente la preuve de Google à l'API avant toute écriture ; un refus de l'API est un refus de connexion.
4. App, appels : `withApiSession` lit le jeton côté serveur, le renouvelle 30 s avant la fin sous un verrou en base (deux renouvellements fermeraient la session), et ferme la session web si l'API l'a fermée.
5. Déconnexion : la suppression d'une session web ferme aussi celle de l'API. Suppression du compte : l'API d'abord, comme avant.
6. Écrans inchangés ; seuls les appels et les codes d'erreur changent. Le navigateur n'appelle plus l'API.

Comptes locaux :
- compte Google avec les vraies données : lié par l'API à la première connexion Google, aucune action.
- compte e-mail sans données : son mot de passe n'existait que dans better-auth et ne peut pas être converti (scrypt et Argon2). Il en retrouvera un avec TASK-25.
- sauvegarde de la base avant la migration. Les sessions ouvertes devront se reconnecter une fois.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Livré, à finir de vérifier : #1 et #9 attendent la migration de la base locale et une vraie connexion Google. Tout le reste de #1 (inscription, connexion, déconnexion, suppression) est vérifié dans un navigateur.

Vérifications :
- API : 361 tests unitaires, 344 d'intégration. App : 597 tests, dont 5 sur le verrou (TEST_DATABASE_URL). 17 protections retirées une par une, toutes repérées par les tests.
- Version de production, vraie API, base jetable, deux serveurs Next : 12 appels simultanés avec un jeton expiré, un seul renouvellement ; session révoquée, retour à /login?session=expiree puis à la page demandée ; un visiteur bloqué n'en bloque pas un autre ; aucun appel du navigateur vers l'API.
- Guides better-auth (bonnes pratiques et sécurité) suivis : origine étrangère, navigation d'un autre site et redirection externe refusées (403), rafale limitée (429), cookie HttpOnly et SameSite=Lax. cookieCache volontairement éteint : il garderait ouverte une session révoquée.
- Migration essayée sur une copie de la base réelle : mêmes nombres de lignes partout, compte Gmail retrouvé avec ses 2 candidatures par une connexion Google simulée. Sauvegarde : sauvegardes/cv-analyser-api_2026-12-28_04h05_avant-api_sessions.dump.

Limites :
- WEB_SERVER_KEY doit avoir la même valeur dans les deux .env ; sans elle, tous les visiteurs partagent une limite.
- Le compte local par e-mail (sans données) ne peut pas se connecter avant TASK-25 : l'API n'a jamais eu son mot de passe.
- Colonnes username et display_username de "user" inutilisées, laissées en place.

API : GOOGLE_CLIENT_IDS (liste JSON) devient GOOGLE_CLIENT_ID, une simple chaîne, plusieurs identifiants séparés par des virgules. Demandé par l'utilisateur : même nom et même valeur que dans l'app.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'API décide qui est l'utilisateur ; better-auth ne garde que la session du navigateur. Inscription et connexion passent par le serveur Next (src/lib/api-session), Google est soumis à l'API avant toute écriture, et les jetons de l'API restent sur le serveur, chiffrés dans api_sessions, avec un seul renouvellement à la fois. Une session fermée dans l'API ferme celle du web, et inversement. L'API compte les essais par visiteur grâce à WEB_SERVER_KEY, et GOOGLE_CLIENT_ID remplace GOOGLE_CLIENT_IDS.

Vérifié : tests des deux dépôts, parcours dans un navigateur avec deux serveurs Next, migration sur une copie de la base, puis connexion Google réelle par l'utilisateur : compte lié, 2 candidatures, 5 analyses et 2 CV retrouvés.

Reste connu : le compte local par e-mail sans données retrouvera un mot de passe avec TASK-25 ; l'ancien échange /auth/token existe encore jusqu'à TASK-28, l'API ne doit pas être mise en ligne avant.
<!-- SECTION:FINAL_SUMMARY:END -->
