---
updated_date: '2026-12-29T21:47:50Z'
id: decision-27
title: Exemple animé de la connexion avec Remotion
date: '2026-12-29T21:47:50Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
La carte d'exemple des pages de connexion montrait un résultat, pas la façon d'y arriver ni le suivi (TASK-45).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Le film est lu dans la page par @remotion/player, sans fichier vidéo. Chaque image se déduit du temps. Il a la taille de la carte fixe, qui reste dessous et prend le relais si les animations sont réduites ou si le chargement échoue.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Environ 130 Ko compressés, téléchargés après la page, seulement dès 1 024 px et sans réduction des animations. Remotion n'est pas open source : gratuit pour un particulier ou une équipe de 3 personnes au plus, payant au-delà.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Un fichier vidéo : plus lourd, textes flous et figés à une seule largeur.
<!-- SECTION:ALTERNATIVES:END -->

