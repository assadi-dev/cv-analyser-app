---
id: TASK-13
title: Régler le service d'IA sur un modèle disponible
status: Done
assignee: []
created_date: '2026-12-28T00:11:56Z'
updated_date: '2026-12-28T20:01:48Z'
labels:
  - config
milestone: m-0
dependencies:
  - TASK-12
priority: high
type: task
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le modèle enregistré dans les paramètres (ternary-bonsai-2.5:27b) n'est pas installé dans Ollama : toute analyse s'arrête à l'étape du score. Le seul modèle présent, gemma4:e4b-mlx, a été essayé avec succès le 28 décembre 2026 : analyse en 30 secondes environ, puis chat.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le test de connexion réussit dans Paramètres, rubrique IA
- [x] #2 Une analyse lancée depuis la page Analyser va jusqu'au score et aux recommandations
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Aucun changement de code. Le modèle enregistré est maintenant gemma4:e4b-mlx, le seul installé dans Ollama. Vérifié par le responsable du projet le 28 décembre 2026 : test de connexion réussi dans Paramètres et analyse complète fonctionnelle.
<!-- SECTION:FINAL_SUMMARY:END -->
