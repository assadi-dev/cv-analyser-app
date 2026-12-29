---
id: TASK-51
title: >-
  IA : ne proposer une compétence absente du CV qu'après avoir demandé si elle
  est pratiquée
status: Done
assignee: []
created_date: '2026-12-29T21:54:08Z'
updated_date: '2026-12-29T22:12:16Z'
labels: []
dependencies: []
ordinal: 43100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Constaté pendant TASK-22 : l'application invite à ajouter au CV une compétence de l'offre (ex. Kubernetes) sans demander si la personne l'a pratiquée. Un candidat qui suit le conseil met dans son CV une compétence qu'il n'a pas. Concerne les recommandations de l'analyse et les réponses du chat.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une recommandation qui cite une compétence absente du CV dit de ne l'ajouter que si elle a été pratiquée
- [x] #2 Quand on demande au chat une ligne de CV pour une compétence absente, il demande d'abord si elle a été pratiquée et n'en écrit aucune
- [x] #3 Quand la personne dit où elle l'a pratiquée, le chat écrit la ligne
- [x] #4 Vérifié sur un modèle local avec un CV fictif, et couvert par des tests des consignes
- [x] #5 Aucune consigne ne laisse inventer un chiffre ni un résultat : la personne donne les siens
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Reproduire sur un modèle local avec un CV fictif.
2. Consigne d'honnêteté dans les recommandations et consigne renforcée dans le chat.
3. Tests des consignes, nouvel essai du modèle, suite de tests de l'API.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les recommandations n'avaient aucune consigne sur les compétences absentes du CV ; celle du chat n'imposait pas de demander avant d'écrire. Les deux consignes sont renforcées (agent_chat.py, recommender.py) et couvertes par tests/unit/test_honesty_rules.py. Essai sur gemma4:e4b-mlx, trois fois chaque cas : les recommandations réservent l'ajout à une compétence pratiquée, le chat demande avant d'écrire une ligne et l'écrit après un oui. API : 448 tests unitaires et 405 d'intégration passés. Limites vues à l'essai : le modèle propose parfois des chiffres inventés (« 20 % ») et embellit la ligne écrite après un oui. Les analyses déjà enregistrées gardent leurs anciens conseils. Le premier constat de TASK-22 (« Développeur » manquant face à « Développeuse ») était déjà réglé par TASK-33.

Ajout demandé ensuite : ne pas inventer de chiffre ni de résultat, et s'en tenir dans une ligne à ce qui a été fait. Dernier essai, trois fois chaque cas : aucun pourcentage inventé, [X] à la place, et les lignes écrites après un oui n'ajoutent plus de bénéfice. Une suggestion du chat sur trois prête encore un résultat non démontré, chiffre laissé en [X].
<!-- SECTION:FINAL_SUMMARY:END -->
