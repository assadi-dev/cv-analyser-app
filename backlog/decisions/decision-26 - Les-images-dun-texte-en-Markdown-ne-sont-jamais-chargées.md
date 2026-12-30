---
id: decision-26
title: Les images d'un texte en Markdown ne sont jamais chargées
date: '2026-12-29T21:33:36Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Les textes mis en forme en Markdown viennent en partie d'ailleurs : réponses du modèle, offres d'emploi collées. Charger une image distante envoie une requête à un serveur tiers, sans action de l'utilisateur.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Demandé par le propriétaire le 29/12/2026 :
- Aucune image écrite en Markdown n'est chargée, ni dans le chat, ni dans les conseils, ni dans les offres.
- Sa légende, si elle en a une, s'affiche à sa place.
- La règle est dans le composant commun MarkdownContent : un nouvel écran ne peut pas la remplacer.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Les réponses du chat ne peuvent pas montrer d'image.
- Les liens restent cliquables : ils demandent un geste de l'utilisateur.
- Une image utile à l'interface se place hors du Markdown.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Autoriser une liste de sites d'images : aucun besoin aujourd'hui.
<!-- SECTION:ALTERNATIVES:END -->

