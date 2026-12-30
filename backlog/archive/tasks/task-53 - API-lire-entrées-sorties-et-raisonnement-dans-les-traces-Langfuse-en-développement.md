---
id: TASK-53
title: >-
  API : lire entrées, sorties et raisonnement dans les traces Langfuse en
  développement
status: Done
assignee:
  - '@claude'
created_date: '2026-12-29T23:29:46Z'
updated_date: '2026-12-29T23:36:00Z'
labels:
  - api
dependencies: []
references:
  - TASK-50
  - decision-25
  - cv-analyser-api/app/core/tracing.py
priority: medium
type: enhancement
ordinal: 45100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026. En développement local, les traces Langfuse n'aident pas à comprendre une réponse : l'envoi des textes n'est pas activé et, même activé, il manque la consigne réelle du chat, les entrées et sorties des étapes de l'analyse, et le raisonnement du modèle. Rien ne change en production (decision-25). L'application ne donne aucun outil aux modèles : il n'y a pas d'appel d'outil à montrer.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 En développement, avec LANGFUSE_CAPTURE_CONTENT=true, la trace, les étapes et les appels d'une analyse montrent leurs entrées et sorties
- [x] #2 L'appel du chat montre les messages réellement envoyés au modèle, et une réponse interrompue garde le texte déjà reçu
- [x] #3 Le raisonnement s'affiche quand le service le renvoie, y compris pendant l'analyse avec un modèle Ollama qui réfléchit déjà de lui-même
- [x] #4 La clé d'API n'apparaît jamais, et sans ce réglage aucun texte ne part
- [x] #5 Vérifié sur une trace locale reçue par Langfuse
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. tracing.py : messages au format lu par Langfuse, raisonnement compris ; entrée des étapes.
2. Étapes de l'analyse : liste fermée des champs montrés, sans la clé.
3. Analyse, chat, résumé : entrées et sorties ; raisonnement demandé à Ollama seulement quand les textes sont envoyés.
4. Tests sur les données exportées, README, essai réel en local.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vérifié le 30/12/2026 sur le projet Langfuse, avec un CV fictif et gemma4 sur Ollama : 7 observations reçues avec entrées et sorties, raisonnement présent sur l'appel des conseils (le modèle n'en a pas produit pour la notation), clé factice absente. Le chat est vérifié sur les données exportées par les tests, pas encore par une vraie discussion.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
En développement, avec LANGFUSE_CAPTURE_CONTENT=true, les traces montrent les entrées et sorties de l'analyse, les messages envoyés au modèle et son raisonnement. Rien ne change en production. API : 466 tests unitaires et 408 d'intégration passés.
<!-- SECTION:FINAL_SUMMARY:END -->
