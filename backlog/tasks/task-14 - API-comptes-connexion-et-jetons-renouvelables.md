---
id: TASK-14
title: 'API : comptes, connexion et jetons renouvelables'
status: To Do
assignee: []
created_date: '2026-12-28T00:11:56Z'
updated_date: '2026-12-28T00:43:55Z'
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
- [ ] #1 Une inscription puis une connexion par e-mail et mot de passe donnent un jeton d'accès de 15 minutes et un jeton de renouvellement de 30 jours
- [ ] #2 Aucune connexion ne réussit sans le bon mot de passe, quel que soit le fournisseur annoncé dans la demande
- [ ] #3 Une inscription avec un e-mail déjà connu est refusée, même si ce compte n'a pas encore de mot de passe
- [ ] #4 Le jeton de renouvellement est enregistré haché et remplacé à chaque usage ; réutiliser un ancien jeton ferme la session concernée
- [ ] #5 Une déconnexion ferme la session d'un seul appareil, et une autre route ferme toutes les sessions du compte
- [ ] #6 Chaque session garde le client d'origine, web ou mobile, et un client inconnu est refusé
- [ ] #7 Les tentatives de connexion répétées sont limitées
- [ ] #8 L'erreur de connexion est la même, que l'e-mail soit connu ou non
- [ ] #9 Les clés des services d'IA déjà enregistrées restent lisibles
- [ ] #10 Des tests couvrent chaque refus : mauvais mot de passe, jeton expiré, falsifié, révoqué ou réutilisé
<!-- AC:END -->
