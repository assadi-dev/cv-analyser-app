---
id: TASK-31
title: 'API : aucun service d''IA choisi d''office à la création du compte'
status: To Do
assignee: []
created_date: '2026-12-28T01:24:04Z'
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
- [ ] #1 Un compte créé par l'inscription ou par l'ancien échange n'a ni service d'IA, ni modèle, ni adresse, quel que soit l'environnement
- [ ] #2 Un service peut être enregistré sans modèle ou sans clé ; il est alors signalé comme non réglé
- [ ] #3 Une analyse ou une nouvelle conversation sans service, sans modèle ou sans clé nécessaire est refusée avec un code qui dit ce qui manque, sans contacter de service
- [ ] #4 Les comptes existants dont le service n'a jamais été confirmé passent à vide ; ceux qui l'ont réglé gardent service, modèle, adresse et clé
- [ ] #5 L'état du compte indique si le métier est renseigné et si la fenêtre d'accueil a été passée, et une route enregistre ce passage
- [ ] #6 Le site actuel continue de fonctionner avec un compte sans service
- [ ] #7 Des tests couvrent chaque cas, et la migration est essayée dans les deux sens
<!-- AC:END -->
