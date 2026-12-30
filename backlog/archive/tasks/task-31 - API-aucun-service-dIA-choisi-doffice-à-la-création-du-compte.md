---
id: TASK-31
title: 'API : aucun service d''IA choisi d''office à la création du compte'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T01:24:04Z'
updated_date: '2026-12-28T01:27:25Z'
labels:
  - api
milestone: m-0
dependencies:
  - TASK-14
priority: high
type: feature
ordinal: 14050
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Un nouveau compte reçoit d'office Ollama et `gemma4:latest`, que l'utilisateur n'a jamais choisis : la première analyse échoue dès que ce modèle n'est pas installé, avec une erreur qui parle d'un service inconnu de lui. Le service doit rester vide tant que personne ne l'a choisi, en développement comme en production (decision-15).

La fenêtre d'accueil du dashboard (TASK-32) propose le métier puis le service, et se passe d'un clic. Elle ne doit pas revenir toute seule, quel que soit l'appareil : c'est donc à l'API de s'en souvenir.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un compte créé par l'inscription ou par l'ancien échange n'a ni service d'IA, ni modèle, ni adresse, quel que soit l'environnement
- [x] #2 Un service peut être enregistré sans modèle ou sans clé ; il est alors signalé comme non réglé
- [x] #3 Une analyse ou une nouvelle conversation sans service, sans modèle ou sans clé nécessaire est refusée avec un code qui dit ce qui manque, sans contacter de service
- [x] #4 Les comptes existants dont le service n'a jamais été confirmé passent à vide ; ceux qui l'ont réglé gardent service, modèle, adresse et clé
- [x] #5 L'état du compte indique si le métier est renseigné et si la fenêtre d'accueil a été passée, et une route enregistre ce passage
- [x] #6 Le site actuel continue de fonctionner avec un compte sans service
- [x] #7 Des tests couvrent chaque cas, et la migration est essayée dans les deux sens
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. `preferences` : service et modèle peuvent être vides, plus aucune valeur par défaut. `ai_configured` veut dire « le service choisi a tout ce qu'il lui faut ». Nouvelle colonne `welcome_seen`.
2. Une seule fonction dit ce qui manque (`service_missing`, `model_missing`, `key_missing`), utilisée par l'enregistrement, le test, l'analyse et le chat.
3. L'analyse répond par son événement d'erreur habituel. Le chat refuse d'ouvrir une conversation avec 409 et la cause.
4. `GET /stats/setup` indique aussi `has_title` et `welcome_seen` ; `POST /preferences/welcome-seen` enregistre le passage.
5. Migration : vide les services jamais confirmés, garde les autres.
6. Tests, essai de la migration dans les deux sens, README et .env.example.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Validation : 655 tests de l'API passent, dont 25 nouveaux. Migration essayée dans les deux sens sur une base jetable avec quatre comptes : service jamais confirmé (vidé), Ollama réglé, OpenAI avec clé (gardés), OpenAI sans clé (gardé, signalé incomplet).

Site actuel : ses tests passent et ses fonctions de lecture acceptent un compte sans service. L'analyse affiche encore un message général au lieu de dire ce qui manque ; c'est prévu dans TASK-32. Non essayé dans un navigateur.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Un nouveau compte n'a plus de service d'IA choisi d'office. Un service peut être enregistré sans modèle ou sans clé, il est alors signalé comme non réglé. L'analyse, le chat et le test disent ce qui manque (service_missing, model_missing, key_missing) sans contacter de service. GET /stats/setup indique has_title et welcome_seen, et POST /preferences/welcome-seen enregistre le passage de la fenêtre.

La base locale doit recevoir la migration c2f8a41e6d90 : sans elle, le profil et les préférences répondent en erreur. DEFAULT_AI_PROVIDER, DEFAULT_AI_MODEL et OPENAI_API_KEY ne servaient à rien et sont retirés de la configuration.
<!-- SECTION:FINAL_SUMMARY:END -->
