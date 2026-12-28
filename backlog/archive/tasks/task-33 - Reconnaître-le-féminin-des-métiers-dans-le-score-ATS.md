---
id: TASK-33
title: Reconnaître le féminin des métiers dans le score ATS
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T20:28:52Z'
updated_date: '2026-12-28T20:31:33Z'
labels:
  - api
milestone: m-0
dependencies: []
priority: high
type: bug
ordinal: 27100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Une offre qui demande « Développeur » est comptée comme non couverte quand le CV écrit « Développeuse » : la demande est signalée manquante et le score ATS baisse. Constaté le 28 décembre 2026 avec l'offre d'exemple (TASK-22). La comparaison des mots est dans app/agents/nodes/ats.py de l'API.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un CV écrit « Développeuse » couvre la demande « Développeur », et l'inverse
- [x] #2 Les formes courantes sont reconnues (-eur/-euse, -teur/-trice, -ier/-ière, -ien/-ienne), y compris « Développeur·euse » et « (H/F) »
- [x] #3 Deux mots différents ne sont pas confondus à cause de ces règles
- [x] #4 Des tests couvrent ces formes et au moins une offre complète
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Tests d'abord : paires masculin/féminin, écriture inclusive, mots à ne pas confondre, offre complète.
2. ats.py : retirer les terminaisons inclusives avant de découper ; rapprocher les formes au moment de comparer ; garder la graphie écrite dans l'offre (l'app s'en sert pour l'afficher) ; ne pas compter deux fois un métier écrit sous ses deux formes.
3. Aucun changement côté app.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Le score ATS rapproche le masculin et le féminin au moment de comparer (app/agents/nodes/ats_gender.py) et retire les terminaisons inclusives (·euse, (se), .e, /rice…). La demande garde la graphie écrite dans l'offre, que l'app utilise pour l'afficher ; un métier écrit sous ses deux formes compte une fois. « Recherchée » et « chargée » sont aussi écartés. Vérifié : 403 tests unitaires et 352 d'intégration, dont les paires de formes, l'écriture inclusive, des mots à ne pas confondre (carrière/carrier, portière/portier, vente/vent) et une offre complète. Limites : les féminins en -ante ou -ale ne sont reconnus que pour une liste courte ; les pluriels n'étaient pas rapprochés du singulier avant et ne le sont toujours pas ; les analyses enregistrées ne sont pas recalculées.
<!-- SECTION:FINAL_SUMMARY:END -->
