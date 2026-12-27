---
id: TASK-10
title: 'Lot 9 : nettoyage et design.md'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:15Z'
updated_date: '2026-12-27T23:39:56Z'
labels:
  - refonte
dependencies:
  - TASK-5
  - TASK-6
  - TASK-7
  - TASK-8
  - TASK-9
references:
  - audit/inspection.md
priority: low
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Composants inutilisés et mise à jour de .claude/design.md.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Composants inutilisés supprimés après vérification des tests, si la décision 10 le valide
- [x] #2 .claude/design.md décrit le design livré
- [x] #3 Aucun paquet Radix ne reste dans les dépendances
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Prendre des captures de toutes les pages avant le nettoyage.
2. Supprimer les composants sans utilisateur : attachment, combobox, marker, popover, scroll-area, tabs, kokonutui/file-upload, et les morceaux de Card jamais utilisés.
3. Retirer tous les paquets Radix, puis ai, @ai-sdk/react et cmdk, que rien n'importe.
4. Retirer les anciens noms de couleur de globals.css et leurs derniers usages, l'adresse interne en double /api/chat/stream, les types et fonctions sans usage.
5. Réécrire .claude/design.md d'après le code livré.
6. Tests, types, build, puis comparaison des captures avant et après.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
La suppression des composants inutilisés est validée (decision-17). Refaire la liste au moment de TASK-10.

dropdown-menu.tsx n'a plus d'utilisateur depuis TASK-4 : à supprimer si aucun lot ne s'en est servi.

Supprimés le 28/12/2026 : attachment, combobox, marker, popover, scroll-area, tabs, kokonutui/file-upload, les morceaux inutilisés de Card, l'adresse interne en double /api/chat/stream, les anciens noms de couleur. dropdown-menu est gardé : le tableau et la fiche s'en servent.
Paquets retirés : les 8 paquets Radix, ai, @ai-sdk/react et cmdk.
file-upload.tsx est retiré de git, mais reste sur le disque : son dossier appartient à root. À supprimer avec sudo.
components.json garde le style new-york-v4, qui livre des composants Radix : l'indication est dans .claude/design.md.
Vérifié : 551 tests (10 testaient le code supprimé), build sans aucun paquet Radix installé, 40 captures à 1440 et 390 px identiques avant et après.

Précision sur les captures : 39 sur 40 sont identiques, aux écarts de rendu près. La 40e, le chat sur mobile, était vide avant le nettoyage à cause de la capture ; le chat s'est affiché sur 27 chargements sur 27 après.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les composants inutilisés, les 8 paquets Radix et 3 autres paquets sans usage sont retirés, avec les anciens noms de couleur. .claude/design.md décrit le design livré.
Vérifié : 551 tests, build sans Radix, captures à 1440 et 390 px comparées avant et après, menu mobile à 360, 390 et 820 px. Fausses données, sans vrai service d'IA.
Reste : supprimer src/components/kokonutui avec sudo, et choisir le style de components.json.
<!-- SECTION:FINAL_SUMMARY:END -->
