---
id: TASK-59
title: 'Analyse et chat : pouvoir interrompre le traitement en cours'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-30T00:19:29Z'
updated_date: '2026-12-30T17:40:34Z'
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : registre des traitements en cours, identifiés par un run_id créé par l'application. Route d'arrêt pour l'analyse et pour le chat. Le traitement s'arrête à n'importe quelle étape, et le flux se termine par « Traitement annulé par l'utilisateur ». Trop tard une fois l'enregistrement commencé. Le registre est en mémoire, l'API tournant en un seul processus.
2. API, analyse : colonne statut (running, completed, canceled), demandée le 30/12/2026. Une analyse arrêtée, ou coupée par une page fermée, est gardée en canceled ; seules les completed comptent dans les scores, l'historique et les candidatures. Un échec ne garde rien.
3. API, chat : marquer le message annulé (nouvelle colonne) pour que la mention reste après rechargement.
4. Relais Next : transmettre l'identifiant et relayer l'arrêt.
5. Écran d'analyse : bouton d'arrêt, retour à la préparation avec CV et offre, message sans ton d'échec.
6. Chat : bouton d'arrêt à la place d'Envoyer ; le texte reçu s'affiche avec la mention, et la question peut être relancée. L'affichage pendant l'écriture ne change pas.
7. Tests front et API, puis vérification jusqu'à l'API et au navigateur, clavier et mobile.
<!-- SECTION:PLAN:END -->
