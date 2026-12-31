---
id: TASK-62
title: 'Identité : logo de l''application, manifeste PWA et image OpenGraph'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-30T22:25:15Z'
updated_date: '2026-12-31T01:36:19Z'
labels:
  - front
dependencies: []
references:
  - src/components/layout/Logo.tsx
  - src/app/icon.svg
  - src/app/layout.tsx
  - .claude/design.md
  - TASK-57
priority: medium
type: feature
ordinal: 54100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026 : donner à MatchCV son propre logo, rendre l'application installable (PWA) et soigner l'aperçu d'un lien partagé (OpenGraph). Le logo est créé avec l'agent graphiste.

Constaté le 30/12/2026 :
- Le logo actuel est l'icône ScanSearch de Lucide sur un carré violet (Logo.tsx), reprise dans icon.svg ; un favicon.ico existe aussi.
- Il n'y a ni manifeste d'application ni métadonnées OpenGraph.
- L'agent graphiste produit des images matricielles, pas de SVG : ses propositions servent de piste, le logo retenu est à redessiner en vectoriel pour rester net en petit.

Les couleurs actuelles sont conservées (bloc @theme de globals.css). Le nom vient de APP_NAME. Le manifeste est aussi un préalable aux notifications sur iPhone et iPad (TASK-57). Le fonctionnement hors ligne n'est pas demandé.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'agent graphiste propose au moins trois pistes de logo et le responsable du projet en choisit une avant son intégration
- [x] #2 Le logo retenu existe en SVG, aux couleurs actuelles, et reste lisible à 16 px
- [x] #3 Le nouveau logo remplace l'ancien partout : en-têtes, navigation, favicon et icône d'onglet
- [x] #4 Le manifeste déclare le nom, les couleurs, l'affichage autonome, la page de démarrage et des icônes 192 et 512 px, dont une masquable
- [ ] #5 L'application s'installe depuis Chrome sur ordinateur et Android, et s'ajoute à l'écran d'accueil d'un iPhone avec sa propre icône
- [x] #6 Un lien partagé affiche un titre, une description et une image de 1200x630 px, au texte exact et lisible
- [x] #7 Le manifeste, les icônes et l'image OpenGraph sont accessibles sans être connecté
- [x] #8 L'adresse publique utilisée par les métadonnées vient de la configuration, pas du code
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Logo : l'agent graphiste propose quatre pistes (symbole seul), rangées dans ../maquettes/logo ; le responsable du projet en choisit une.
2. Redessiner la piste retenue en SVG aux couleurs actuelles et vérifier sa lisibilité à 16 px.
3. Remplacer l'ancien logo : Logo.tsx, icon.svg, favicon.ico.
4. Manifeste (src/app/manifest.ts), icônes 192 et 512 px dont une masquable, icône Apple.
5. Métadonnées OpenGraph, image 1200x630 au texte composé par le code, adresse publique lue dans la configuration.
6. Vérifier l'accès sans connexion, l'installation et les tests.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Quatre pistes de logo sans lettre dans ../maquettes/logo (planche.png), en attente du choix. Le nom MatchCV va changer : le redessin ne dépend pas du nom, les métadonnées et l'image OpenGraph si.

Logo retenu : deux triangles qui forment un M, en relief. Forme dans src/lib/logo.ts, fichiers dessinés par scripts/logo.mjs, versions transparentes dans public/logo.
Vérifié sur la version compilée : manifeste, icônes et image OpenGraph en 200 sans session, adresse des métadonnées prise de NEXT_PUBLIC_APP_URL, Chrome sans interface ne signale aucune erreur d'installation.
Reste le critère 5 : installation réelle depuis Chrome (ordinateur, Android) et ajout à l'écran d'accueil d'un iPhone, à faire sur l'application en ligne en HTTPS.
Tests : un échec dans ChatScreen.test.tsx, présent avant ce travail.

31/12/2026 : ajout à l'écran d'accueil d'un iPhone vérifié par le responsable du projet. Reste, pour le critère 5, l'installation depuis Chrome sur ordinateur et sur Android.

31/12/2026 : tâche close à la demande du responsable du projet. Le critère 5 reste décoché : l'iPhone est vérifié, l'installation depuis Chrome sur ordinateur et sur Android n'a pas été essayée.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
L'application a un nouveau logo (deux triangles qui forment un M), repris dans les en-têtes, la navigation, le favicon et les icônes. Elle peut s'installer grâce à un manifeste, et un lien partagé affiche un titre, une description et une image de 1200x630 px.

Vérifié : manifeste, icônes et image accessibles sans connexion ; ajout à l'écran d'accueil d'un iPhone. Non essayé : installation depuis Chrome sur ordinateur et sur Android (critère 5).

À suivre : le nom affiché changera avec TASK-63.
<!-- SECTION:FINAL_SUMMARY:END -->
