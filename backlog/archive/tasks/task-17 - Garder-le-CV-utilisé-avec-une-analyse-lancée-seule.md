---
id: TASK-17
title: Garder le CV utilisé avec une analyse lancée seule
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:11:58Z'
updated_date: '2026-12-28T20:14:53Z'
labels:
  - api
  - front
milestone: m-0
dependencies: []
priority: medium
type: bug
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une analyse lancée sans candidature est enregistrée sans son CV (cv_id reste vide). Après un rechargement ou l'ouverture d'un lien, « Ajouter à mes candidatures » ne sait plus quel CV a été analysé, alors que la fenêtre annonce qu'il sera pré-rempli.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Une analyse lancée avec un CV enregistré garde ce CV
- [x] #2 Après un rechargement, « Ajouter à mes candidatures » propose le CV analysé, même s'il n'est pas celui par défaut
- [x] #3 Supprimer un CV ne supprime pas les analyses faites avec lui
- [x] #4 Des tests couvrent l'enregistrement et la relecture
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Tests d'abord (API) : la voie sans candidature transmet cv_id ; avec la base, l'analyse le garde, la relecture le rend, et supprimer le CV laisse l'analyse (cv_id vide).
2. run_stream_anonymous accepte cv_id et le passe à _run ; analyse_temporary_task le lui transmet.
3. Aucun changement côté app : la relecture et le pré-remplissage utilisent déjà analyse.cv_id.
4. Vérifier avec les serveurs lancés et un compte de test.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'analyse sans candidature enregistre maintenant le CV enregistré qu'elle a lu (run_stream_anonymous reçoit cv_id). Aucun changement côté app. Vérifié : 362 tests unitaires et 348 tests d'intégration côté API, 277 tests Analyser côté app ; essai réel avec les serveurs lancés et un compte de test supprimé ensuite (CV non par défaut relu après analyse, analyse conservée après suppression du CV). Le pré-remplissage de la fenêtre est couvert par les tests existants de l'app, sans essai à la main dans le navigateur. Les analyses faites avant ce correctif restent sans CV.
<!-- SECTION:FINAL_SUMMARY:END -->
