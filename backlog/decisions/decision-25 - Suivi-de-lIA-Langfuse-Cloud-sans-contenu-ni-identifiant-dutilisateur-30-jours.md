---
id: decision-25
title: >-
  Suivi de l'IA : Langfuse Cloud, sans contenu ni identifiant d'utilisateur, 30
  jours
date: '2026-12-29T21:04:18Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Les réponses hors format et les pannes des services d'IA se découvrent par hasard (TASK-49). TASK-50 met en place un suivi avec Langfuse. Par défaut, il recopierait dans ses traces la clé d'API de l'utilisateur et le texte du CV.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Validé par le propriétaire le 29/12/2026 :
- Langfuse Cloud, région UE, offre gratuite.
- Aucun texte envoyé (CV, offre, questions, réponses) : seulement service, modèle, étape, durées, tokens, résultat et cause d'échec. Contenu activable en développement seulement, avec des CV fictifs.
- Traces rattachées à l'analyse ou à la conversation, jamais à l'utilisateur.
- Conservation de 30 jours.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- L'offre gratuite ne supprime rien d'elle-même : une suppression programmée est à écrire. Son API ne liste que les 30 derniers jours : passer chaque jour, avant que les traces à supprimer ne sortent de cette fenêtre.
- Une mauvaise réponse se repère, mais ne se relit pas dans Langfuse.
- La page de confidentialité doit mentionner Langfuse avant l'activation en production.
- L'adresse de Langfuse reste un réglage de l'environnement, pour pouvoir changer d'hébergement.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Langfuse installé sur un serveur du projet : possible, Dokploy a un modèle prêt. Non retenu pour commencer : six conteneurs, 4 cœurs, 16 Go de mémoire et 100 Go de disque conseillés, sauvegardes et mises à jour à notre charge, suppression automatique réservée à l'édition Enterprise. À revoir si le contenu des échanges doit être conservé.
<!-- SECTION:ALTERNATIVES:END -->

