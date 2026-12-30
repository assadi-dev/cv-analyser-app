---
id: TASK-1
title: 'Lot 0 : fondations du design'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:10Z'
updated_date: '2026-12-27T17:48:51Z'
labels:
  - refonte
dependencies: []
references:
  - audit/inspection.md
  - audit/maquette.md
priority: high
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Alias de tokens, bordure et focus par défaut, variables manquantes, police, mouvement réduit, Sonner, contrastes. Voir audit/inspection.md, sections 1 (points 5, 6, 13, 14) et 2.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Les décisions de la section 3 de l'audit sont prises
- [x] #2 Les styles shadcn manquants du point 5 sont présents dans le CSS généré
- [x] #3 Les animations respectent prefers-reduced-motion
- [x] #4 Les corrections de contraste validées sont appliquées
- [x] #5 La bordure des champs atteint 3 pour 1 et les boutons blancs gardent leur bordure claire
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Installer tw-animate-css (MIT, sans dépendance) : animate-in, fade-in et zoom-in utilisés par les composants shadcn.
2. globals.css : palette de la maquette en variables :root, exposées par @theme inline. Les anciens tokens (--color-text-muted, --color-surface…) deviennent des alias, pour que les pages non refaites restent cohérentes.
3. Bordure et focus par défaut, --radius, --card-spacing, secondary, card, contour, warning, variante doigt.
4. Couleurs de statut communes au badge et au tableau (decision-10, audit/maquette.md).
5. Polices Nunito et Shantell Sans par next/font. Fond de page en dégradé.
6. Mouvement réduit : règle CSS globale et MotionConfig dans un provider.
7. Sonner aux couleurs de l'application, sans richColors.
8. Contrastes du point 6 de l'inspection, bordure des champs --input, boutons blancs --contour, focus des champs en violet plein.
9. Tests sur la feuille de style compilée et les ratios. Vérification visuelle, tsc, vitest, build.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vérifié le 27 décembre 2026
- tsc sans erreur, build de production réussi, 406 tests sur 408. Les 2 échecs (useSSE, localStorage sous Node 26) existaient avant.
- Navigateur, avec des données fictives, à 1440 px : 6 pages et la modale d'ajout comparées avant et après, focus au clavier sur 76 arrêts, info-bulle, notification, mouvement réduit.
- Critère 1 : neuf décisions sur dix sont prises. Reste la décision 10 de l'inspection, supprimer ou non les composants inutilisés.
- La teinte d'OpenRouter passe de #6366F1 à #4F46E5 : aucun texte n'atteignait 4,5 pour 1 sur l'ancienne.
- Restent en dur, car leurs écrans seront refaits : le panneau sombre de connexion (TASK-5) et la page dashboard/sandbox.

Critère 1 : dixième décision prise, voir decision-17.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les fondations de la maquette sont dans l'application : palette, polices Nunito et Shantell Sans, fond en dégradé, bordure et focus par défaut, variante doigt, mouvement réduit et notifications. Les anciens noms de couleurs suivent la nouvelle palette, donc les pages non refaites restent cohérentes.

Vérifié : tsc, build de production, 406 tests sur 408 (2 échecs useSSE antérieurs, liés à Node 26), comparaison avant et après dans Chrome à 1440 px avec des données fictives. Non vérifié : mobile, vraie API, vraie connexion.

À suivre : boutons en relief et Base UI (TASK-2), barre latérale (TASK-4), panneau sombre de connexion (TASK-5).
<!-- SECTION:FINAL_SUMMARY:END -->
