---
id: TASK-22
title: Vérifier le parcours complet avec le vrai compte
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:01Z'
updated_date: '2026-12-29T20:52:23Z'
labels:
  - front
  - api
milestone: m-0
dependencies:
  - TASK-12
  - TASK-13
  - TASK-16
  - TASK-17
  - TASK-28
priority: high
type: task
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le parcours a été essayé le 28 décembre 2026 sur une base neuve, avec un compte e-mail de test et un vrai modèle local : tout a répondu, sauf les points suivis dans ce jalon. La connexion par Google, Safari et les vrais téléphones n'ont pas été essayés. À faire avant d'ouvrir les pull requests vers main.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Connexion par Google puis par e-mail réussie
- [x] #2 Import d'un CV, analyse, chat, ajout aux candidatures et déplacement dans le tableau réussis
- [x] #3 Le dashboard et l'objectif affichent les bonnes valeurs après ces actions
- [x] #4 Parcours refait sur Safari et sur un téléphone
- [x] #5 Aucune erreur 500 dans les journaux de l'API pendant le parcours
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Partie faite par Claude le 28 décembre 2026, dans un navigateur isolé, avec un compte e-mail de test supprimé ensuite : inscription, modale d'accueil, test d'Ollama, import d'un PDF, analyse (74, 26 s), chat, ajout aux candidatures après rechargement (CV pré-rempli), tableau jusqu'à Entretien puis Acceptée (confettis, son), dashboard et objectif cohérents. Aucune ligne dans errors.json, aucun avertissement dans app.json. Constats : « Développeur » est compté comme manquant quand le CV écrit « Développeuse » ; le chat propose d'ajouter Kubernetes au CV sans demander si la personne l'a pratiqué ; une erreur 404 dans la console (icône du site, TASK-21). Reste au responsable du projet : connexion Google (#1), Safari et téléphone (#4), puis #5 sur ce parcours.

Connexion Google réussie sur le site en ligne (confirmé par le responsable du projet).

Connexion par e-mail réussie aussi sur le site en ligne (confirmé par le responsable du projet).

Parcours refait sur Safari et sur un téléphone (confirmé par le responsable du projet).

Journaux de l'API relus le 29/12/2026 pendant un parcours en ligne : analyse, chat, ajout aux candidatures et modification, aucune erreur 500. Une analyse avec un petit modèle Mistral a basculé sur la notation de secours (réponse non exploitable).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Parcours vérifié sur le site en ligne : connexion Google et e-mail, analyse, chat, candidatures, Safari et téléphone. Aucune erreur 500 dans les journaux de l'API. À suivre : la notation de secours observée avec ministral-8b-latest.
<!-- SECTION:FINAL_SUMMARY:END -->
