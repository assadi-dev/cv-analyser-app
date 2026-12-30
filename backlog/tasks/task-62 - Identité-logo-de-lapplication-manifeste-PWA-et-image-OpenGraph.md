---
id: TASK-62
title: 'Identité : logo de l''application, manifeste PWA et image OpenGraph'
status: To Do
assignee: []
created_date: '2026-12-30T22:25:15Z'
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
- [ ] #1 L'agent graphiste propose au moins trois pistes de logo et le responsable du projet en choisit une avant son intégration
- [ ] #2 Le logo retenu existe en SVG, aux couleurs actuelles, et reste lisible à 16 px
- [ ] #3 Le nouveau logo remplace l'ancien partout : en-têtes, navigation, favicon et icône d'onglet
- [ ] #4 Le manifeste déclare le nom, les couleurs, l'affichage autonome, la page de démarrage et des icônes 192 et 512 px, dont une masquable
- [ ] #5 L'application s'installe depuis Chrome sur ordinateur et Android, et s'ajoute à l'écran d'accueil d'un iPhone avec sa propre icône
- [ ] #6 Un lien partagé affiche un titre, une description et une image de 1200x630 px, au texte exact et lisible
- [ ] #7 Le manifeste, les icônes et l'image OpenGraph sont accessibles sans être connecté
- [ ] #8 L'adresse publique utilisée par les métadonnées vient de la configuration, pas du code
<!-- AC:END -->
