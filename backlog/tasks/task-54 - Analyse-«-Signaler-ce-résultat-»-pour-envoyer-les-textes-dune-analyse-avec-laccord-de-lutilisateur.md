---
id: TASK-54
title: >-
  Analyse : « Signaler ce résultat », pour envoyer les textes d'une analyse avec
  l'accord de l'utilisateur
status: To Do
assignee: []
created_date: '2026-12-29T23:43:25Z'
labels:
  - api
  - front
dependencies: []
references:
  - decision-25
  - TASK-23
  - TASK-53
  - cv-analyser-api/app/core/tracing.py
  - cv-analyser-api/app/services/analyse_service.py
priority: medium
type: feature
ordinal: 46100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026. En production, le suivi de l'IA ne contient aucun texte (decision-25) : une mauvaise note ou un conseil faux se repère, mais ne se comprend pas. Plutôt que d'enregistrer les textes de tout le monde, l'utilisateur signale le résultat qui pose problème et accepte d'envoyer ceux de cette seule analyse.

La base garde déjà le CV, l'offre, les notes et les conseils d'une analyse réussie. Il manque la réponse brute du modèle et son raisonnement, et une analyse arrêtée faute de réponse lisible est effacée. Un CV peut contenir des données sensibles (santé, handicap, syndicat) et les coordonnées de tiers.

À décider avant de coder :
1. Destination. Proposition : Langfuse, dans la trace de l'analyse. Autre choix : la base de l'application, qui n'ajoute aucun prestataire destinataire des textes.
2. Coordonnées. Proposition : masquer adresses e-mail et numéros de téléphone, en sachant que le masquage reste imparfait.
3. Durée. Proposition : 7 jours pour un signalement ; 1 heure pour la réponse brute en attente d'un signalement.

Les réponses du chat ne sont pas concernées.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le propriétaire a validé destination, masquage et durées dans une décision qui complète decision-25, avant le développement
- [ ] #2 Un bouton « Signaler ce résultat » est proposé sur le résultat d'une analyse et sur l'écran d'échec faute de réponse lisible
- [ ] #3 Avant l'envoi, l'utilisateur lit ce qui part, chez qui et pour combien de temps, puis confirme ; rien n'est coché ni envoyé d'avance
- [ ] #4 Seuls les textes de l'analyse signalée sont envoyés, avec la réponse brute et le raisonnement quand le service l'a renvoyé ; la clé d'API jamais
- [ ] #5 Sans signalement, aucun texte ne part et la réponse brute en attente est effacée à la fin du délai décidé
- [ ] #6 Un signalement est effacé à la fin de sa durée, à la suppression du compte et quand l'utilisateur retire son accord
- [ ] #7 La page de confidentialité décrit le signalement avant son activation en production
- [ ] #8 Si la destination est Langfuse, sa confirmation écrite que l'offre utilisée couvre ces données en production est obtenue avant l'activation
- [ ] #9 Des tests vérifient ce qui part avec et sans signalement, le masquage et l'effacement
<!-- AC:END -->
