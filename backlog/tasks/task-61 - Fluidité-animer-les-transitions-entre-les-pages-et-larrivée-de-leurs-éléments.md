---
id: TASK-61
title: >-
  Fluidité : animer les transitions entre les pages et l'arrivée de leurs
  éléments
status: To Do
assignee: []
created_date: '2026-12-30T21:11:50Z'
labels:
  - front
dependencies: []
references:
  - audit/maquette.md
  - src/components/providers/MotionProvider.tsx
  - src/components/steps/StepTransition.tsx
  - src/app/globals.css
priority: medium
type: feature
ordinal: 53100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026 : rendre le site fluide (« smoothy ») en animant les pages et leurs éléments.

Constaté dans le code le 30/12/2026 : rien n'anime le passage d'une page à l'autre ; motion/react ne sert qu'à quelques endroits (fil du chat, fond chaud, étapes des formulaires, points de chargement) ; les autres mouvements sont des classes propres à chaque composant. Le contenu remplace donc les squelettes de chargement et les écrans d'un coup.

À respecter : la section « Mouvement » de audit/maquette.md (durées existantes, mouvement réduit), la direction visuelle claire et ludique, et comme pour la refonte, une maquette validée avant de coder. Les animations déjà en place (indicateur d'analyse, confettis, mots trouvés, étapes) servent de repère de ton.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Les mouvements proposés (page à page, arrivée du contenu, listes, ouvertures et fermetures) sont validés sur une maquette avant d'être codés
- [ ] #2 Passer d'une page à une autre, connexion et pages légales comprises, se fait avec une transition, sans écran blanc ni saut, la barre de navigation restant immobile
- [ ] #3 Le contenu remplace son squelette de chargement, et un écran en remplace un autre, sans à-coup ni décalage de mise en page
- [ ] #4 Les éléments principaux d'une page arrivent l'un après l'autre à l'ouverture, sans se rejouer quand les données se rafraîchissent
- [ ] #5 Dans les listes et le tableau des candidatures, un élément ajouté, retiré ou déplacé l'est avec un mouvement
- [ ] #6 Modales, menus, fiches et onglets partagent des durées et des courbes définies à un seul endroit
- [ ] #7 Aucune animation ne retarde une action : on peut cliquer, taper et naviguer pendant qu'elle joue
- [ ] #8 Le mouvement reste fluide sur mobile comme sur ordinateur, vérifié avec un enregistrement de performance sur un téléphone émulé et un processeur ralenti
- [ ] #9 Quand le système demande moins d'animations, aucun déplacement n'est joué
- [ ] #10 Des tests couvrent le mouvement réduit et les animations qui ne doivent pas se rejouer, et les règles retenues sont notées dans audit/maquette.md
<!-- AC:END -->
