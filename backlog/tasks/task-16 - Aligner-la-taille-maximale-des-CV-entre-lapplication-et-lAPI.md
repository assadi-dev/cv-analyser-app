---
id: TASK-16
title: Aligner la taille maximale des CV entre l'application et l'API
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:57Z'
updated_date: '2026-12-28T03:33:14Z'
labels:
  - api
  - front
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'application annonce 5 Mo maximum. L'API locale et .env.example fixent 2 Mo, et la valeur par défaut du code est 10 Mo. Un CV de 3 Mo est donc refusé avec le message « Ce fichier dépasse 5 Mo ».
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La même limite est annoncée par l'application et appliquée par l'API
- [x] #2 Un CV juste sous la limite est accepté, un CV au-dessus est refusé avec un message qui donne la bonne limite
- [x] #3 .env.example et la valeur par défaut de l'API portent cette limite
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Limite retenue : 5 Mo (annoncée par l'app, décision de maquette, .env local de l'API).
2. API : défaut de max_cv_size_mb et .env.example à 5 ; tests aux bornes (5 Mo accepté, 1 octet de plus refusé en 413 FILE_TOO_LARGE).
3. App : une seule constante MAX_CV_SIZE_MB dans src/lib/cv-file.ts, reprise par tous les textes qui écrivent la limite ; test.
4. Vérifier : tests et types des deux dépôts, envoi réel juste sous et juste au-dessus de la limite à travers la route de l'app.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Limite unique : 5 Mo. API : défaut de max_cv_size_mb passé de 10 à 5, .env.example de 2 à 5 (le .env local portait déjà 5). App : constante MAX_CV_SIZE_MB dans src/lib/cv-file.ts, reprise par la zone de dépôt, les paramètres, la première connexion et le message d'erreur.
Vérifié : API 361 unitaires + 346 intégration, app 592 (5 ignorés), types. Essai réel à travers l'app avec un compte d'essai supprimé ensuite : 5242880 octets acceptés, 5242881 refusés en 413 FILE_TOO_LARGE.
Attention : l'app ne lit pas la limite de l'API ; changer MAX_CV_SIZE_MB sur un serveur demande de changer aussi la constante de l'app.
<!-- SECTION:FINAL_SUMMARY:END -->
