---
id: TASK-14
title: 'API : comptes, connexion et jetons renouvelables'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:56Z'
updated_date: '2026-12-28T01:04:02Z'
labels:
  - api
  - securite
milestone: m-0
dependencies: []
priority: high
type: feature
ordinal: 14000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'API doit servir le web et, plus tard, une application mobile : elle devient la seule à gérer les comptes et les sessions (decision-18). Aujourd'hui, elle croit l'application sur parole : toute personne qui peut la joindre obtient un jeton pour n'importe quel e-mail, et `login` ne vérifie pas le mot de passe quand la demande annonce un autre fournisseur que l'e-mail. Ses jetons durent 30 jours et ne peuvent pas être révoqués.

Première étape sur quatre. L'application web continue d'utiliser l'ancien échange (`/auth/token`) jusqu'à l'étape web ; il est retiré au nettoyage, et la faille n'est fermée qu'à ce moment-là.

À savoir : `SECRET_KEY` sert aussi à chiffrer les clés des services d'IA (`provider_service.py`). La changer rendrait ces clés illisibles. Les comptes créés par l'ancien échange n'ont pas de mot de passe dans la table `users`.

Choix validés : outils intégrés de FastAPI, `pwdlib` (Argon2) et `PyJWT` à la place de `passlib` et `python-jose`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une inscription puis une connexion par e-mail et mot de passe donnent un jeton d'accès de 15 minutes et un jeton de renouvellement de 30 jours
- [x] #2 Aucune connexion ne réussit sans le bon mot de passe, quel que soit le fournisseur annoncé dans la demande
- [x] #3 Une inscription avec un e-mail déjà connu est refusée, même si ce compte n'a pas encore de mot de passe
- [x] #4 Le jeton de renouvellement est enregistré haché et remplacé à chaque usage ; réutiliser un ancien jeton ferme la session concernée
- [x] #5 Une déconnexion ferme la session d'un seul appareil, et une autre route ferme toutes les sessions du compte
- [x] #6 Les tentatives de connexion répétées sont limitées
- [x] #7 L'erreur de connexion est la même, que l'e-mail soit connu ou non
- [x] #8 Les clés des services d'IA déjà enregistrées restent lisibles
- [x] #9 Des tests couvrent chaque refus : mauvais mot de passe, jeton expiré, falsifié, révoqué ou réutilisé
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Bibliothèques : PyJWT et pwdlib (Argon2) remplacent python-jose, passlib et bcrypt.
2. Table `auth_sessions` : une ligne par appareil, avec le client, l'empreinte du jeton de renouvellement en cours et son expiration. Suppression en cascade avec le compte. Migration additive.
3. Jetons signés avec SECRET_KEY, inchangée : accès (15 min) et renouvellement (30 jours, remplacé à chaque usage). Un jeton authentique dont l'empreinte ne correspond plus a déjà servi : la session est fermée.
4. Routes : `register` et `login` réécrites, `refresh`, `logout` (un appareil) et `logout-all`. Enregistrement en base avant la réponse.
5. Limite de tentatives en mémoire, par e-mail et adresse, et par adresse seule. Un seul processus pour l'instant ; à déplacer vers un stockage partagé si l'API tourne en plusieurs copies.
6. L'ancien `/auth/token` et ses jetons de 30 jours continuent de fonctionner jusqu'à TASK-28.
7. Tests de chaque refus par de vraies requêtes HTTP, suite complète, README et .env.example.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Validation : 626 tests passent, dont 36 nouveaux par de vraies requêtes HTTP. Le test des renouvellements simultanés échoue bien si on retire le verrou. Migration essayée dans les deux sens sur une base jetable. Parcours complet sur un vrai serveur, ancien échange compris : aucune erreur 500, aucun mot de passe ni jeton dans les journaux.

Après une déconnexion, un jeton d'accès déjà délivré reste valable 15 minutes au plus.

Le fichier tests/integration/test_accounts.py est ignoré par le .gitignore de l'API : l'ajouter avec `git add -f`.

28 décembre 2026 : le `client_id` demandé à l'inscription et à la connexion est retiré à la demande de l'utilisateur, car rien ne le lisait. Son critère (n° 6 à l'origine) est supprimé, et la migration b7e3d15f9a42 retire la colonne. 625 tests passent, dont 35 sur les comptes.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'API gère les comptes et les sessions pour le web et le mobile : register, login, refresh, logout et logout-all, avec un jeton d'accès de 15 minutes et un jeton de renouvellement de 30 jours à usage unique. PyJWT et Argon2 remplacent python-jose, passlib et bcrypt. La connexion ne contourne plus le mot de passe, et les tentatives répétées sont limitées.

Reste à faire : la base locale doit recevoir la migration b7e3d15f9a42. L'ancien /auth/token fonctionne toujours ; la faille est fermée par TASK-28. La limite de tentatives est en mémoire, à déplacer si l'API tourne en plusieurs processus.
<!-- SECTION:FINAL_SUMMARY:END -->
