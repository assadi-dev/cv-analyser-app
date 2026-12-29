---
id: TASK-49
title: 'Analyse : ne pas remplacer la note de l''IA par une note de secours trompeuse'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-29T20:55:24Z'
updated_date: '2026-12-29T21:24:57Z'
labels:
  - api
  - front
dependencies: []
priority: high
type: bug
ordinal: 41100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Quand la réponse de l'IA à la notation n'est pas un JSON valide, l'API calcule elle-même les notes à partir des mots-clés (compétences = ATS + 10, expérience = ATS - 5) et les présente comme une analyse normale, sans le dire.

Observé en ligne le 29/12/2026 avec ministral-8b-latest : l'IA avait donné 85 et 90, mais un ** devant un texte d'explication a rendu la réponse illisible. La note enregistrée est 28 au lieu d'environ 68, et les conseils ont été rédigés à partir de ces notes fausses.

Les explications demandées à l'IA (reasoning) ne sont lues nulle part.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une réponse dont les deux notes sont lisibles donne ces notes, même si le reste de la réponse est mal formé
- [x] #2 Quand aucune note ne peut être lue, une note calculée par l'application n'est jamais présentée comme celle de l'IA
- [x] #3 Un test reprend la forme de réponse observée
- [x] #4 Quand l'IA ne donne pas de conseils lisibles, l'analyse s'arrête avec une erreur : aucun conseil de secours n'est affiché
- [x] #5 Une alerte prévient l'utilisateur quand l'IA n'a pas pu donner les notes ou les conseils
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : ne demander à l'IA que les deux notes ; les lire même si le JSON est invalide ; redemander une fois ; sinon arrêter l'analyse avec la cause « unusable_answer ».
2. Site : phrase pour cette cause.
3. Tests des deux côtés, dont la forme de réponse observée.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Corrigé : l'IA ne doit plus rendre que les deux notes ; elles sont lues même dans un JSON invalide ; une réponse sans notes est redemandée une fois, puis l'analyse s'arrête avec la cause unusable_answer, formulée sur le site. API : 845 tests passent. Site : 650 passent, 5 ignorés ; tsc sans erreur, eslint 1 avertissement déjà là. Consigne essayée avec un modèle local ; pas encore avec ministral-8b-latest ni en ligne. Les conseils généraux de secours n'ont pas changé.

Conseils de secours supprimés à la demande du responsable du projet : sans conseils lisibles après un second essai, l'analyse s'arrête et rien n'est gardé. Une alerte s'affiche en plus de l'écran d'erreur. API : 850 tests passent ; site : 651 passent, 5 ignorés.

Vérifié en ligne le 29/12/2026 avec ministral-8b-latest : notes de l'IA lues au premier essai (globale 66), conseils générés, aucune erreur. Le cas d'erreur n'a été vérifié que par les tests. Les conseils s'affichent maintenant mis en forme.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'application ne calcule plus de note ni de conseil à la place de l'IA. Les notes sont lues même dans une réponse mal formée ; sans réponse lisible après un second essai, l'analyse s'arrête avec un écran d'erreur et une alerte. Vérifié par les tests et par une analyse en ligne.
<!-- SECTION:FINAL_SUMMARY:END -->
