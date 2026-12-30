---
id: TASK-59
title: 'Analyse et chat : pouvoir interrompre le traitement en cours'
status: To Do
assignee: []
created_date: '2026-12-30T00:19:29Z'
updated_date: '2026-12-30T00:36:14Z'
labels:
  - front
  - api
dependencies: []
references:
  - TASK-57
  - TASK-58
priority: high
type: feature
ordinal: 51100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026, prioritaire : pouvoir interrompre une analyse en cours et une réponse du chat.

Constaté dans le code le 30/12/2026 :
- L'écran d'analyse en cours n'a pas de bouton d'arrêt, et sa demande n'est pas annulable depuis l'application.
- Le chat n'annule une réponse que lorsqu'on en envoie une autre ou qu'on quitte le chat : aucun bouton ne l'arrête.
- Côté API, une connexion coupée annule déjà l'analyse, et garde le début d'une réponse du chat en la marquant incomplète.

L'intérêt pour l'utilisateur : ne pas attendre un modèle lent ou bloqué, ni laisser sa clé d'IA se consommer pour un résultat dont il ne veut plus.

Fermer ou recharger la page continue d'interrompre l'analyse. TASK-57 notifiera ces interruptions, mais pas un arrêt demandé par le bouton : l'API devra pouvoir distinguer les deux.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Pendant une analyse, un bouton permet de l'arrêter et ramène à l'écran de préparation avec le CV et l'offre toujours saisis
- [ ] #2 Pendant qu'une réponse du chat s'écrit, un bouton permet de l'arrêter ; le texte déjà reçu reste affiché, signalé comme interrompu, et le reste après rechargement
- [ ] #3 L'arrêt coupe aussi l'appel au service d'IA côté serveur, ce qui se vérifie jusqu'à l'API et pas seulement à l'écran
- [ ] #4 Une analyse arrêtée ne laisse aucune analyse vide ou incomplète dans l'historique ni sur une candidature, et n'est pas présentée comme un échec
- [ ] #5 Après un arrêt, une nouvelle analyse ou un nouveau message peut partir aussitôt
- [ ] #6 Les boutons d'arrêt s'utilisent au clavier et au toucher, sur ordinateur comme sur mobile
- [ ] #7 Des tests couvrent l'arrêt d'une analyse et d'une réponse
<!-- AC:END -->
