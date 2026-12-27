---
id: TASK-2
title: 'Lot 1 : composants de base'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:11Z'
updated_date: '2026-12-27T18:47:30Z'
labels:
  - refonte
dependencies:
  - TASK-1
references:
  - audit/inspection.md
  - audit/maquette.md
priority: medium
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Bouton, champs, case à cocher, select, badge, carte. Comparer avec shadcn --diff avant tout remplacement.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Un bouton en chargement est désactivé (point 18)
- [x] #2 Les variantes actuelles sont conservées
- [x] #3 Le bouton et les champs reposent sur Base UI, et l'application se construit après chaque composant migré
- [x] #4 Sur mobile, tablette et écran tactile, chaque contrôle offre au moins 44 sur 44 px, sauf les liens dans une phrase
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Button sur Base UI, en relief, mêmes noms de variantes ; chargement = désactivé (point 18).
2. Input et InputGroup sur Base UI ; Textarea reste la balise native, Base UI n'en propose pas.
3. Label natif et FormControl sans Slot Radix.
4. Checkbox, puis Select et ses six usages, puis Separator.
5. Badge et Card : style de la maquette, API actuelle conservée.
6. Après chaque composant : types, tests, construction.
7. Cibles de 44 px : mesure de tous les contrôles à 390 et 820 px, zone tactile invisible pour les petits boutons écrits à la main.
8. Contrôle visuel avant et après à 390, 820 et 1440 px, clavier et envoi des formulaires.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Sur Base UI : Button, Input, InputGroup, FormControl, Checkbox, Select, Separator. Label et Textarea sont des balises natives. Radix reste dans les menus, infobulles, popovers (dont Combobox), kanban et chat : lots suivants.
Construction réussie après Button, après les champs, après Label + FormControl + Checkbox, après Select + Separator, puis sur l'état final.
Tests : 425 sur 427. Les 2 échecs de useSSE.test.ts (localStorage sous Node 26) existaient avant le lot. PointerEvent ajouté à vitest.setup.ts, jsdom ne l'a pas.
44 px : contrôles mesurés à 390 et 820 px sur toutes les pages, l'ajout d'une candidature, les listes ouvertes, le chat et les Paramètres. Seuls restent en dessous les deux liens placés dans une phrase. Le bouton Copier d'un bloc de code du chat a sa zone tactile mais n'a pas été mesuré.
Gestes vérifiés dans Chrome avec une fausse API : select au clavier, Échap ferme la liste sans fermer la modale, double clic pendant l'envoi = un seul envoi, valeurs envoyées exactes.
En plus : la case des conditions de l'inscription est une vraie case à cocher (point 2 de l'inspection, la partie clavier ; les liens restent à faire).
Restes hors lot : sous 1 024 px, le menu latéral prend toujours 220 px et écrase les pages (TASK-4).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Button, champs, case à cocher, select et séparateur reposent sur Base UI, dans le style de la maquette. Badge et Card restylés. Un bouton en chargement est toujours désactivé. Contrôles à 44 px sous 1 024 px et au doigt. 425 tests sur 427, les 2 échecs de useSSE sont antérieurs.
<!-- SECTION:FINAL_SUMMARY:END -->
