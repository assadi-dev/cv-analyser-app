---
id: decision-14
title: États de chargement, d'erreur et premier jour
date: '2026-12-27T15:38:09Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
L'application affiche 0 quand le chargement du dashboard échoue. La liste des candidatures, les CV et le profil n'ont pas d'état d'erreur, et un nouveau compte arrive sur des graphiques vides.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Pendant le chargement, seules les données sont remplacées par des blocs d'attente.
- Une erreur dit ce qui manque et propose « Réessayer ». Aucun chiffre non chargé ne s'affiche comme un 0.
- Une panne partielle ne touche que la carte concernée.
- Le dashboard du premier jour propose trois étapes : service d'IA, CV, première offre.
- Une analyse interrompue garde le CV et l'offre.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- L'API doit distinguer une clé d'IA refusée d'une autre erreur, et indiquer l'étape où l'analyse s'est arrêtée.
- L'application doit savoir si un service d'IA est réglé et si un CV existe.
- Les confettis du kanban attendent la confirmation du serveur.
- Créer not-found.tsx et error.tsx.
- Concerne TASK-4 à TASK-9.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Un indicateur de chargement plein écran, ou un message bref en bas d'écran pour toutes les erreurs.
<!-- SECTION:ALTERNATIVES:END -->

