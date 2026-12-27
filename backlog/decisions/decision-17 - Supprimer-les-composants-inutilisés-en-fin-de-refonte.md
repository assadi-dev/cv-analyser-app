---
id: decision-17
title: Supprimer les composants inutilisés en fin de refonte
date: '2026-12-27T17:48:50Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
L'inspection a trouvé des composants sans aucun import : Switch, tabs, dropdown-menu, marker, scroll-area, attachment, CvUploadCardUi, kokonutui/file-upload et pulsating-dots. Certains peuvent encore servir pendant la refonte.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Les composants encore inutilisés à la fin de la refonte sont supprimés dans TASK-10. Un composant supprimé est recréé si le besoin revient. Validé le 27 décembre 2026.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Avant chaque suppression, vérifier les imports et lancer les tests.
- La liste de l'inspection est à refaire dans TASK-10 : la refonte l'aura changée.
<!-- SECTION:CONSEQUENCES:END -->

