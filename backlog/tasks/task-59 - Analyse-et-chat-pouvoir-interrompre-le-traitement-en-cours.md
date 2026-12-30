---
id: TASK-59
title: 'Analyse et chat : pouvoir interrompre le traitement en cours'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-30T00:19:29Z'
updated_date: '2026-12-30T18:55:55Z'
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
- [ ] #8 Un arrêt demandé par l'utilisateur apparaît dans Langfuse comme une annulation, pas comme un échec ni une coupure
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Validé le 30/12/2026, en deux étapes : l'analyse, puis le chat après validation de la première.

Étape 1, l'analyse
1. L'application génère un UUID, qui devient l'id de l'analyse ; un id déjà pris est refusé.
2. Colonne statut : running, completed, canceled (arrêt, page fermée, serveur redémarré). Seules les completed comptent. Une panne ne garde rien.
3. Route d'arrêt réservée à l'auteur : arrête à n'importe quelle étape ; trop tard une fois l'enregistrement commencé. Registre en mémoire, l'API tournant en un seul processus.
4. Bouton « Arrêter l'analyse », retour à la préparation avec CV et offre, message « Traitement annulé par l'utilisateur ».
5. Tests front et API, essai avec un service d'IA lent, navigateur, clavier et mobile.

Étape 2, le chat
6. « Envoyer » devient « Arrêter » pendant la réponse ; le texte reçu s'affiche avec la mention, gardée après rechargement (colonne sur les messages), avec « Réessayer ». L'affichage pendant l'écriture ne change pas.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
30/12/2026, étape 1 (analyse) codée, en attente de validation : UUID de l'application utilisé comme id, colonne status, route d'arrêt, bouton « Arrêter l'analyse ». Tests API et application ajoutés. Essai de bout en bout avec un service d'IA qui ne répond pas : l'arrêt au clavier coupe l'appel en une seconde, et l'analyse passe en canceled ; un rechargement de la page aussi. Étape 2 (chat) non commencée, critères non cochés.

30/12/2026, demandé après l'étape 1 : la trace, l'étape en cours et l'appel au modèle finissent en canceled (interrupted reste pour une connexion perdue). Vérifié par les tests avec un exportateur en mémoire. Le chat suivra avec l'étape 2.

Étape 2 (chat) faite : « Arrêter » remplace « Envoyer » pendant la réponse ; le texte déjà reçu reste, marqué « Traitement annulé par l'utilisateur » (colonne is_cancelled sur les messages), aussi après rechargement ; « Réessayer » repose la question. La page choisit l'id de la réponse (message_id), visé par POST /chat/messages/{id}/stop.
Vérifié : tests API (897) et front (703). Dans le navigateur, sur une copie isolée avec un faux service d'IA : arrêt au clavier avec du texte reçu puis avant le premier mot sur écran étroit émulé, appel à l'IA raccroché dans les deux cas, messages enregistrés comme attendu, Réessayer sans doublon. Pas testé sur un vrai téléphone.
<!-- SECTION:NOTES:END -->
