---
id: TASK-32
title: 'Dashboard : fenêtre d''accueil pour le métier et le service d''IA'
status: Done
assignee: []
created_date: '2026-12-28T01:24:04Z'
updated_date: '2026-12-28T02:15:40Z'
labels:
  - front
milestone: m-0
dependencies:
  - TASK-31
priority: high
type: feature
ordinal: 14060
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Après l'inscription, la page /bienvenue demande seulement le service d'IA, et le métier n'est demandé nulle part. L'utilisateur préfère arriver directement sur le dashboard, où une fenêtre lui propose de compléter ces réglages sans l'y obliger. Elle remplace la page /bienvenue (decision-15).

Les champs du service d'IA existent déjà dans `src/components/ai-provider` et servent aussi aux Paramètres.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Après une inscription, on arrive sur le dashboard et la fenêtre s'ouvre
- [x] #2 La première étape demande le métier, seulement s'il n'est pas renseigné ; la seconde le service d'IA, seulement s'il n'est pas réglé
- [x] #3 Le modèle et la clé sont facultatifs
- [x] #4 Chaque étape peut être passée, et la croix ferme la fenêtre ; ce qui est déjà validé est gardé
- [x] #5 Une fenêtre passée ne revient pas toute seule ; l'étape du dashboard sur le service d'IA la rouvre
- [x] #6 Un service incomplet est signalé sur le dashboard et dans les Paramètres, qui montrent ce qui est déjà enregistré
- [x] #7 L'analyse et le chat disent quoi compléter et y mènent
- [x] #8 La page /bienvenue n'existe plus et son adresse mène au dashboard
- [x] #9 La fenêtre s'utilise au clavier et sur mobile
- [x] #10 Tant que le service d'IA est absent ou incomplet, un bandeau l'indique en haut du dashboard et de Candidatures, dont le contenu reste affiché
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Partager entre le dashboard et les Paramètres la lecture du profil et le formulaire du service d'IA (hooks déplacés dans src/hooks)
2. Service enregistrable sans modèle ou sans clé ; ce qui manque est dit par une seule fonction (src/lib/ai-provider)
3. Fenêtre du dashboard : étape métier, étape service, chacune facultative ; passage enregistré à la fermeture ; réouverture depuis l'étape du premier jour, ou un avis quand le dashboard a déjà des chiffres
4. Analyse et chat : dire ce qui manque et mener aux Paramètres (la cause doit traverser le relais du chat)
5. Retirer /bienvenue, rediriger son adresse vers /dashboard
6. Tests, puis essai dans un navigateur, ordinateur et mobile
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Validation du 28 décembre 2026 :
- vitest 565/565, build de production réussi, tsc sans nouvelle erreur (restent les types générés périmés et les deux liens de TermsField).
- Navigateur (Chrome, 1440 et 390 px), avec des comptes d'essai supprimés ensuite : inscription, étapes validées et passées, clé absente, clé refusée, test réussi sur un faux Ollama, Échap dans la liste des modèles, réouverture, bandeau sur les deux pages, dashboard avec chiffres, refus de l'analyse (service, modèle, clé) et du chat (service, clé), /bienvenue.
- Vu une seule fois, au premier essai en développement : la fenêtre revenue à l'étape 1 après l'enregistrement du service. Non reproduit en six passages identiques, dont deux sur un cache vide. Cause inconnue.
- Le bandeau suit ai_configured : une clé enregistrée mais refusée par le service compte comme réglée, donc le bandeau disparaît. L'analyse, elle, dit que la clé est refusée.

Adresse renommée à la demande de l'utilisateur : /welcome mène au dashboard. L'ancienne, /bienvenue, y mène toujours, pour les onglets et liens d'avant.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Un nouveau compte arrive sur le dashboard, où une fenêtre propose le métier puis le service d'IA. Tout peut être passé ; la fenêtre ne s'ouvre seule qu'une fois et se rouvre depuis l'étape 1 ou le bandeau. La page /bienvenue est supprimée et son adresse redirigée.

Le service s'enregistre sans modèle ni clé. Ce qui manque est dit au même endroit du code pour la fenêtre, le bandeau, le premier jour, les Paramètres, l'analyse et le chat. Le bandeau est affiché sur le dashboard et sur Candidatures, au-dessus du contenu.

Vérifié par 565 tests, le build et un navigateur en ordinateur et mobile. Une anomalie vue une seule fois en développement est décrite dans les notes.
<!-- SECTION:FINAL_SUMMARY:END -->
