---
id: TASK-50
title: 'API : suivre les appels à l''IA avec Langfuse, sans envoyer les CV ni les clés'
status: To Do
assignee: []
created_date: '2026-12-29T21:00:22Z'
updated_date: '2026-12-29T21:07:14Z'
labels:
  - api
  - config
dependencies:
  - TASK-49
references:
  - TASK-23
  - cv-analyser-api/app/services/analyse_service.py
  - cv-analyser-api/app/services/chat_agent_services.py
  - cv-analyser-api/app/services/chat_compaction_service.py
  - cv-analyser-api/app/services/token_usage_service.py
  - decision-25
documentation:
  - https://langfuse.com/integrations/frameworks/langchain
  - https://langfuse.com/docs/observability/features/masking
  - https://langfuse.com/docs/administration/data-retention
  - https://langfuse.com/self-hosting/configuration/scaling
priority: medium
type: feature
ordinal: 42100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 29/12/2026. Aujourd'hui, une mauvaise réponse de l'IA se découvre par hasard : dans TASK-49, une réponse hors format a donné une note fausse sans que rien ne le signale. Les journaux comptent les tokens par demande, mais ne permettent pas de comparer les modèles, de suivre les échecs dans le temps ni de retrouver l'étape lente. Chaque utilisateur choisit son service, son modèle et sa clé : le premier besoin est la fiabilité par modèle, pas la facture.

À suivre : l'analyse (notation, conseils), les réponses du chat et le résumé des longues conversations. Le test de connexion d'un service n'est pas concerné.

Constaté le 29/12/2026 par un essai local (langfuse 5.4.0, langgraph 1.1.9, rien envoyé) :
- L'état des graphes contient la clé d'API déchiffrée. Avec le réglage par défaut, le callback LangChain de Langfuse la recopie en clair dans la trace, avec le texte du CV.
- Avec un masque sur les données, ni l'une ni l'autre n'apparaît. La documentation recommande maintenant mask_otel_spans plutôt que mask.
- Les appels faits dans un nœud sont bien rattachés à la trace du graphe.

À décider avant de coder :
1. Hébergement. Proposition : Langfuse Cloud, région UE, offre gratuite (50 000 unités par mois, historique consultable 30 jours). L'auto-hébergement demande ClickHouse, Redis, PostgreSQL et un stockage S3, avec 4 cœurs et 16 Go de mémoire conseillés.
2. Contenu envoyé. Proposition : aucun texte (CV, offre, questions, réponses), seulement modèle, durées, tokens, étape, résultat et cause d'échec. Contrepartie : une mauvaise réponse se repère, mais ne se relit pas dans Langfuse. Le contenu ne serait activable qu'en développement, avec des CV fictifs.
3. Identifiants. Proposition : identifiant d'analyse ou de conversation, sans identifiant d'utilisateur. Contrepartie : pas de nombre d'utilisateurs touchés par une panne.
4. Conservation. La suppression automatique est réservée à l'offre Pro et à l'édition Enterprise ; ailleurs, les traces restent tant qu'on ne les supprime pas (par l'interface ou l'API).

Hors de cette tâche, à envisager ensuite : avis de l'utilisateur sur une réponse, jeu de CV fictifs pour comparer modèles et consignes, consignes gérées dans Langfuse, alertes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'hébergement, le contenu envoyé, les identifiants et la durée de conservation sont validés par le propriétaire et notés dans une décision
- [ ] #2 Sans clés Langfuse dans l'environnement, rien n'est envoyé, l'API fonctionne comme avant et les tests passent sans compte
- [ ] #3 Une analyse donne une seule trace, retrouvable par son identifiant, avec ses étapes, le service, le modèle, les durées et les tokens quand le service les fournit
- [ ] #4 Les réponses du chat et les résumés d'une même conversation sont regroupés, y compris une réponse interrompue par l'utilisateur
- [ ] #5 Un test automatique vérifie sur les données exportées qu'aucune clé d'API n'y figure, ni aucun contenu exclu par la décision, y compris dans les messages d'erreur
- [ ] #6 Langfuse injoignable ou lent ne fait échouer ni ne ralentit une analyse ou une réponse du chat
- [ ] #7 Les traces du développement et de la production sont séparées
- [ ] #8 La page de confidentialité mentionne Langfuse, ce qui lui est envoyé et la durée de conservation avant l'activation en production
- [ ] #9 Les réglages sont décrits dans .env.example et le README de l'API
- [ ] #10 Les traces de plus de 30 jours sont supprimées sans intervention
- [ ] #11 Une réponse hors format, un second essai, une analyse arrêtée faute de réponse lisible et une panne du service se distinguent et se filtrent dans Langfuse, par modèle
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Les quatre points « À décider » sont tranchés le 29/12/2026 dans decision-25, selon les propositions, avec 30 jours de conservation.
<!-- SECTION:NOTES:END -->
