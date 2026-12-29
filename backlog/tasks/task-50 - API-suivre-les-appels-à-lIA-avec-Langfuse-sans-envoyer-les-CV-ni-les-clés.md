---
id: TASK-50
title: 'API : suivre les appels à l''IA avec Langfuse, sans envoyer les CV ni les clés'
status: Done
assignee: []
created_date: '2026-12-29T21:00:22Z'
updated_date: '2026-12-29T22:55:10Z'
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
- [x] #2 Sans clés Langfuse dans l'environnement, rien n'est envoyé, l'API fonctionne comme avant et les tests passent sans compte
- [x] #3 Une analyse donne une seule trace, retrouvable par son identifiant, avec ses étapes, le service, le modèle, les durées et les tokens quand le service les fournit
- [x] #4 Les réponses du chat et les résumés d'une même conversation sont regroupés, y compris une réponse interrompue par l'utilisateur
- [x] #5 Un test automatique vérifie sur les données exportées qu'aucune clé d'API n'y figure, ni aucun contenu exclu par la décision, y compris dans les messages d'erreur
- [x] #6 Langfuse injoignable ou lent ne fait échouer ni ne ralentit une analyse ou une réponse du chat
- [x] #7 Les traces du développement et de la production sont séparées
- [x] #8 La page de confidentialité mentionne Langfuse, ce qui lui est envoyé et la durée de conservation avant l'activation en production
- [x] #9 Les réglages sont décrits dans .env.example et le README de l'API
- [x] #10 Les traces de plus de 30 jours sont supprimées sans intervention
- [x] #11 Une réponse hors format, un second essai, une analyse arrêtée faute de réponse lisible et une panne du service se distinguent et se filtrent dans Langfuse, par modèle
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Réglages : clés Langfuse facultatives (sans elles, rien n'est chargé ni envoyé), adresse UE par défaut, environnement repris de l'API, contenu réservé au développement.
2. app/core/tracing.py : traces écrites champ par champ, sans le callback LangChain, pour que ni clé ni texte ne puisse sortir ; aucune erreur de suivi ne remonte.
3. Analyse : une trace par analyse (identifiant tiré de l'analyse), une étape par nœud, une génération par appel avec essai et résultat.
4. Chat et résumés regroupés par conversation, réponse interrompue comprise.
5. Purge quotidienne des traces de 29 jours et plus, dans l'API (l'offre gratuite ne liste que 30 jours).
6. Tests sur les données exportées, Langfuse injoignable ou lent, .env.example, README, page de confidentialité.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Les quatre points « À décider » sont tranchés le 29/12/2026 dans decision-25, selon les propositions, avec 30 jours de conservation.

Les traces sont écrites champ par champ (cv-analyser-api/app/core/tracing.py), sans le callback LangChain de Langfuse : ni l'état des graphes ni les textes n'y entrent, il n'y a donc rien à masquer. Vérifié sur les données exportées (tests/unit/test_tracing.py, tests/integration/test_chat_tracing.py) et par une analyse réelle sur Ollama envoyée à un serveur local jouant Langfuse : 460 tests unitaires et 407 d'intégration passés, application 676 passés. Page de confidentialité complétée.
Restent, avec un vrai projet Langfuse : #10 (la suppression passe par la liste des observations de l'API publique, testée seulement contre un faux client) et #11 (les résultats sont bien dans les données envoyées, le filtrage à l'écran n'a pas été essayé). Les traces sont supprimées à 28 jours, pour ne pas sortir de la fenêtre de 30 jours que liste l'offre gratuite.

Essai sur un vrai projet Langfuse (Europe, environnement de développement, CV fictif) : trois traces reçues, aucun texte ni clé, filtres par résultat et par modèle corrects (#11). La suppression est refusée (403, droit traces:delete) : il faut une clé « Full access », les droits d'une clé ne se changeant pas. #10 reste ouvert jusqu'à un essai avec cette clé. L'échec de la purge est maintenant journalisé en erreur.

#10 vérifié avec une clé « Full access » : sur le projet réel, la purge exécutée avec une date avancée de 28 jours a supprimé les 3 traces visées et conservé les 4 plus récentes (suppression effective une vingtaine de secondes après la demande). Au démarrage de l'API, elle se lance seule et aboutit.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'analyse, les réponses du chat et les résumés de conversation sont suivis dans Langfuse (région UE), selon decision-25 : modèle, étapes, durées, tokens, résultat et cause d'échec, sans texte ni clé ; le contenu ne s'active qu'en développement. Les traces sont écrites champ par champ, sans le callback LangChain. Les traces de plus de 28 jours sont supprimées au démarrage de l'API puis une fois par jour. La page de confidentialité, .env.example et le README sont à jour.

Vérifications : tests de l'API (462 unitaires, 408 d'intégration), essais sur un vrai projet Langfuse avec des CV fictifs, filtres par résultat et par modèle, purge réelle avec ancienneté simulée.

À l'activation en production : une clé avec le droit de supprimer les traces, l'API et l'application déployées ensemble, et un projet Langfuse réservé à l'application, puisque la purge efface toutes les traces anciennes qu'il contient.
<!-- SECTION:FINAL_SUMMARY:END -->
