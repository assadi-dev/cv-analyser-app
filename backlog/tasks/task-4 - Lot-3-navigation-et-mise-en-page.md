---
id: TASK-4
title: 'Lot 3 : navigation et mise en page'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:12Z'
updated_date: '2026-12-27T23:04:47Z'
labels:
  - refonte
dependencies:
  - TASK-3
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: high
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Barre latérale et barre du haut.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Critique 1 : l'application est utilisable à 375 px
- [x] #2 Une page introuvable et une page en erreur proposent une sortie
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Barre du haut (MainNav) : quatre liens, fond qui descend après 8 px, logo réduit. Lien d'évitement et aria-current.
2. Sheet sur Base UI, utilisé par le menu latéral sous 1024 px.
3. AppShell : la page défile, contenu limité à 1240 px. Remplace Sidebar, Topbar et UserMenu.
4. Titre h1 dans chaque page (PageHeader), textes au vouvoiement. Adapter les quatre pages à la page qui défile.
5. Déconnexion dans Paramètres, rubrique Données et confidentialité, en attendant la rubrique Compte de TASK-9.
6. not-found.tsx et error.tsx avec une sortie.
7. Types, tests, construction, puis contrôle à 375, 390, 820, 1024 et 1440 px.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Barre du haut et menu latéral remplacent Sidebar, Topbar et UserMenu. La page défile, contenu limité à 1240 px. Chaque page a son h1 et son titre d'onglet.
Déconnexion : Paramètres, Données & Confidentialité, jusqu'à la rubrique Compte de TASK-9.
Contrôlé dans Chrome à 375, 820, 1024 et 1440 px : aucun débordement horizontal, cibles de 44 px à 375 et 820, focus gardé dans le menu puis rendu.
Un error.tsx dans (dashboard) provoquait l'erreur React 418 (7 chargements sur 90 du dashboard, sans cache). Supprimé : 0 sur 400. Seul src/app/error.tsx reste.
Un lien qui ressemble à un bouton utilise buttonVariants (button-variants.ts), pas Button : Base UI l'annonçait comme un bouton.
Tests : 445 sur 447, les 2 échecs useSSE existaient avant. Types et construction sans erreur.
Pas fait ici : le fond chaud qui suit la progression, car sa valeur vient des données de chaque page (TASK-6 à TASK-8).

Ajusté le 27/12/2026 à la demande de l'utilisateur : le bouton du menu reste en place, au-dessus du panneau, et se change en croix pour le refermer. Le panneau n'a plus son propre bouton de fermeture.

Précision du 28/12/2026 : le bouton du menu est tout à droite, sans relief. Le panneau glisse de la gauche vers la droite et la croix prend la place du bouton. Maquette et captures mobiles mises à jour.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Une barre en haut remplace la barre latérale et l'ancien en-tête. Sous 1 024 px, les liens passent dans un menu latéral. La page entière défile, contenu limité à 1 240 px. Les pages introuvable et en erreur gardent une sortie.
Vérifié dans Chrome à 375, 820, 1024 et 1440 px avec de fausses données : aucun débordement, cibles de 44 px à 375 et 820, clavier et focus. Types et construction sans erreur, 445 tests sur 447 (2 échecs useSSE antérieurs).
Reste : tableau des candidatures sur téléphone (TASK-7), déconnexion à déplacer vers Compte (TASK-9).
<!-- SECTION:FINAL_SUMMARY:END -->
