---
id: TASK-3
title: 'Lot 2 : modales et menus'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:11Z'
updated_date: '2026-12-27T18:59:44Z'
labels:
  - refonte
dependencies:
  - TASK-2
references:
  - audit/inspection.md
  - audit/maquette.md
priority: high
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Dialog, alert-dialog, menu, popover, tooltip. useModal est conservé.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Critique 4 : role dialog, focus piégé dans la modale puis rendu au déclencheur
- [x] #2 Une modale verrouillée ne se ferme pas avec Échap
- [x] #3 Modales, menus et infobulles reposent sur Base UI
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Modal sur Base UI Dialog, même API : role dialog, titre relié, focus piégé puis rendu, premier champ focalisé. Variante alerte (role alertdialog) pour les confirmations.
2. lockBackdrop devient locked, dans Modal et useModal : ni clic à côté ni Échap. La croix et Annuler ferment toujours. La demande de confirmation avant de perdre une saisie reste dans TASK-7.
3. Menu de l'en-tête sur Base UI Menu : flèches, Échap, focus rendu.
4. Tooltip, puis Popover et le Combobox qui s'en sert.
5. Après chaque composant : types, tests, construction.
6. Contrôle au clavier et visuel à 390, 820 et 1440 px.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Modal repose sur Base UI Dialog, ou AlertDialog avec alert (suppression d'une candidature, suppression du compte, ajout depuis une analyse). lockBackdrop s'appelle maintenant locked, dans Modal et useModal, et bloque aussi Échap.
Menu de l'en-tête : UserMenu + useSignOut. Une déconnexion en échec affiche une erreur au lieu de renvoyer vers la connexion.
Infobulle, popover et combobox sur Base UI. Surface commune dans popup-surface.ts.
Mesuré dans Chrome, 38 tabulations par modale : 0 sortie du focus sur les 6 modales ; focus rendu au déclencheur à chaque fermeture. Avant : jusqu'à 36 sorties et aucun role.
Tests : 438 sur 440, les 2 échecs useSSE existaient avant ce lot. Types et construction sans erreur.
Sheet n'est pas créé ici : aucun écran ne s'en sert avant TASK-4.
Échap ne ferme plus l'ajout. La demande de confirmation prévue par la maquette reste à faire dans TASK-7.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Modales, menu de l'en-tête, infobulles, popover et combobox reposent sur Base UI. Le focus entre dans la modale, y reste et revient au déclencheur. Une modale locked ignore Échap et le clic à côté. useModal est conservé, son option s'appelle locked.
<!-- SECTION:FINAL_SUMMARY:END -->
