---
id: TASK-26
title: 'API : connexion avec Google'
status: Done
assignee: []
created_date: '2026-12-28T00:43:55Z'
updated_date: '2026-12-28T02:32:33Z'
labels:
  - api
  - securite
milestone: m-0
dependencies:
  - TASK-14
priority: high
type: feature
ordinal: 14100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Google est l'un des deux moyens de connexion retenus (decision-13). Comme l'API gère seule l'identité (decision-18), elle doit vérifier elle-même la preuve signée par Google au lieu de croire l'application qui la transmet. Le web et une future application mobile obtiennent cette preuve chacun à leur façon, avec leur propre identifiant client Google.

Risque à traiter : les e-mails d'inscription ne sont pas encore vérifiés. Quelqu'un peut créer un compte avec l'e-mail d'une autre personne et attendre qu'elle se connecte avec Google.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une preuve Google valide ouvre une session et donne les mêmes jetons qu'une connexion par e-mail
- [x] #2 Une preuve expirée, falsifiée, destinée à une autre application ou dont l'e-mail n'est pas vérifié par Google est refusée
- [x] #3 Le compte est retrouvé par l'identifiant Google, même si l'e-mail Google a changé
- [x] #4 Un compte à mot de passe dont l'e-mail n'est pas vérifié n'est jamais relié à Google automatiquement
- [x] #5 Les identifiants Google du web et du mobile sont tous deux acceptés par configuration
- [x] #6 Des tests couvrent chaque refus sans appeler Google
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Vérifier la preuve Google dans l'API avec PyJWT et les clés publiques de Google (signature, émetteur, destinataire, expiration, e-mail vérifié)
2. GOOGLE_CLIENT_IDS : liste des identifiants acceptés (web, Android, iOS) ; vide, la connexion Google est refusée
3. POST /api/v1/auth/google : mêmes jetons que /login. Compte retrouvé par l'identifiant Google, gardé dans users.auth_provider_id, rendu unique par une migration
4. Compte existant avec le même e-mail : relié seulement si Google fait foi pour cette adresse (gmail.com ou domaine Workspace), s'il n'est pas déjà relié à un autre compte Google, et s'il n'a pas de mot de passe ou que son e-mail est vérifié. Sinon 409
5. Tests avec une clé fabriquée, sans appeler Google ; README et .env.example
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Décision du 28 décembre 2026 : supprimer son compte ne redemande ni le mot de passe ni une preuve Google. Le jeton d'accès, « confirm » et le mot à écrire dans la modale (TASK-30) suffisent.

Validation du 28 décembre 2026 :
- 696 tests passent, dont 41 nouveaux. Une clé fabriquée remplace celle de Google : aucun appel réseau.
- Chaque protection retirée une par une fait échouer un test. Exception : la liste des algorithmes, que PyJWT impose aussi de son côté.
- Migration essayée sur une base jetable : aller, retour, aller, et alembic check sans écart.
- API lancée pour de vrai : une preuve signée par une autre clé, avec un identifiant de clé réel de Google, reçoit 401 ; sans GOOGLE_CLIENT_IDS, 502.
- Pas essayé : une vraie connexion Google. Elle demande un navigateur et un compte, et le site ne sera branché qu'avec TASK-27.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
POST /api/v1/auth/google reçoit la preuve signée par Google, la vérifie avec les clés publiques de Google et rend les mêmes jetons que /login. Le compte est créé la première fois.

Le compte est retrouvé par l'identifiant Google, unique en base (migration f1d6b92c4e07). Un compte existant n'est relié que si Google fait foi pour l'adresse, et s'il n'a pas de mot de passe ou que son e-mail est vérifié. Sinon : 409 GOOGLE_ACCOUNT_NOT_LINKED.

À faire au déploiement : la migration, et GOOGLE_CLIENT_IDS.
Pour TASK-27 : dire quoi faire en cas de 409. Tant que TASK-29 ne vérifie pas les e-mails, tout compte à mot de passe est dans ce cas.
<!-- SECTION:FINAL_SUMMARY:END -->
