---
id: TASK-28
title: Retirer l'ancien échange de jetons
status: Done
assignee: []
created_date: '2026-12-28T00:43:56Z'
updated_date: '2026-12-28T03:24:16Z'
labels:
  - api
  - front
  - securite
milestone: m-0
dependencies:
  - TASK-27
priority: high
type: chore
ordinal: 14300
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Tant que l'ancienne route `/auth/token` existe, n'importe qui peut obtenir un jeton pour n'importe quel e-mail : la nouvelle connexion ne protège rien. La faille est fermée par ce ticket. Il retire aussi le chiffrement RSA, qui cachait les données sans prouver qui les envoyait, et ses restes : `generate_secret.py`, `encryption_serrvice.py`, `NEXT_PUBLIC_ENCRYPTION_KEY`, les variables `BETTER_AUTH` de l'API.

Les anciens jetons durent 30 jours. Ils ne doivent pas être annulés en changeant `SECRET_KEY`, qui chiffre aussi les clés des services d'IA.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'ancienne route d'échange n'existe plus et un test le confirme
- [x] #2 Un jeton délivré par l'ancien échange est refusé
- [x] #3 Le code, les variables et les dépendances qui ne servaient qu'à l'ancien échange sont retirés des deux dépôts
- [x] #4 Le README des deux dépôts décrit la nouvelle authentification
- [x] #5 Les suites de tests des deux dépôts passent
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : retirer la route POST /auth/token et tout ce qui ne servait qu'à elle (type de jeton api_token, chiffrement RSA, generate_secret.py, schémas, fabriques, variables API_TOKEN_EXPIRE_DAYS, BETTER_AUTH_*, SECRETS_DIR). Les anciens jetons sont refusés par leur type : SECRET_KEY ne change pas.
2. Tests : route absente (404), ancien jeton refusé (401), tests des jetons réécrits sur le jeton d'accès ; scripts/test_stream.sh signe un jeton d'accès.
3. App : retirer les restes de l'ancien échange dans lib/api.ts.
4. README et .env.example des deux dépôts, suites complètes.
Les clés RSA restent dans secrets/ (hors git) : à supprimer par l'utilisateur.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'ancien échange de jetons est retiré : route POST /auth/token, type api_token, chiffrement RSA, generate_secret.py, et les variables associées. Les anciens jetons sont refusés par leur type, sans changer SECRET_KEY. Aucune dépendance à retirer : cryptography et httpx servent ailleurs.

Vérifié : route en 404 et ancien jeton en 401 (tests), suites des deux dépôts, types, API en marche sur la machine (404, absente de l'OpenAPI).

Reste à la main, hors git : supprimer secrets/private_key.pem et public_key.pem, et les variables devenues inutiles des .env (API_TOKEN_EXPIRE_DAYS, NEXT_PUBLIC_ENCRYPTION_KEY).
<!-- SECTION:FINAL_SUMMARY:END -->
