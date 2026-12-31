---
id: TASK-61
title: >-
  Fluidité : animer les transitions entre les pages et l'arrivée de leurs
  éléments
status: Done
assignee:
  - '@claude'
created_date: '2026-12-30T21:11:50Z'
updated_date: '2026-12-31T00:54:06Z'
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
- [x] #1 Les mouvements proposés (page à page, arrivée du contenu, listes, ouvertures et fermetures) sont validés sur une maquette avant d'être codés
- [x] #2 Passer d'une page à une autre, connexion et pages légales comprises, se fait avec une transition, sans écran blanc ni saut, la barre de navigation restant immobile
- [x] #3 Le contenu remplace son squelette de chargement, et un écran en remplace un autre, sans à-coup ni décalage de mise en page
- [x] #4 Les éléments principaux d'une page arrivent l'un après l'autre à l'ouverture, sans se rejouer quand les données se rafraîchissent
- [x] #5 Dans les listes et le tableau des candidatures, un élément ajouté, retiré ou déplacé l'est avec un mouvement
- [x] #6 Modales, menus, fiches et onglets partagent des durées et des courbes définies à un seul endroit
- [x] #7 Aucune animation ne retarde une action : on peut cliquer, taper et naviguer pendant qu'elle joue
- [x] #8 Le mouvement reste fluide sur mobile comme sur ordinateur, vérifié avec un enregistrement de performance sur un téléphone émulé et un processeur ralenti
- [x] #9 Quand le système demande moins d'animations, aucun déplacement n'est joué
- [x] #10 Des tests couvrent le mouvement réduit et les animations qui ne doivent pas se rejouer, et les règles retenues sont notées dans audit/maquette.md
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Maquette jouable des mouvements (page à page, arrivée du contenu, listes et kanban, ouvertures et fermetures), avec réglage lent et mouvement réduit
2. Validation de la maquette par le responsable du projet, avant tout code
3. Durées et courbes définies à un seul endroit, puis reprises par modales, menus, fiches et onglets
4. Transition entre les pages et arrivée du contenu, sans rejouer au rafraîchissement des données
5. Listes et kanban : ajout, retrait, déplacement
6. Tests, enregistrement de performance sur téléphone émulé, règles notées dans audit/maquette.md
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
31/12/2026 : maquette jouable des mouvements créée (https://claude.ai/artifact/GhxHnM5xQM2wBoHb7bmG7H, privée), en attente de validation. Aucun code de l'application modifié. À choisir : passage de page « Montée » ou « Glissé ».

31/12/2026 : maquette validée. Passage de page « Montée ». Le squelette ne se joue qu'une fois : au premier chargement, pas en revenant sur une page déjà vue.

31/12/2026 : ajouts demandés pendant la réalisation. Résultats : pastilles et recommandations qui montent l'une après l'autre, carte du conseil rejouée à chaque clic (textes par la gauche, boutons en fondu), scores qui comptent. Dashboard : les trois chiffres de l'aperçu comptent aussi. Contrepartie du squelette joué une seule fois : un réglage modifié dans un autre onglet apparaît après un rechargement.

31/12/2026 : après essai avec une vraie analyse, l'arrivée l'une après l'autre des recommandations est retirée. Leur carte monte toujours avec la page.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les pages, leurs contenus, les listes et ce qui s'ouvre par-dessus sont animés avec des durées et des courbes communes (globals.css, src/lib/motion.ts). Les arrivées sont en CSS et ne se jouent qu'à l'entrée d'un élément : rien ne se rejoue au rafraîchissement. Le squelette ne s'affiche qu'au premier chargement. Listes et kanban : ajout, retrait, déplacement et tri glissent, pas la recherche. Vérifié : 784 tests, contrôle dans le navigateur (pages, listes, kanban à la souris et au menu, fenêtres), mouvement réduit sans déplacement, téléphone émulé avec processeur ralenti 4 fois (décalage de mise en page 0,00 au chargement du dashboard, une à trois images lentes au dessin d'une page).
<!-- SECTION:FINAL_SUMMARY:END -->
