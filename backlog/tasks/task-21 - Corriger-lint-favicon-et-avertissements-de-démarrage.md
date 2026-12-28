---
id: TASK-21
title: Corriger lint, favicon et avertissements de démarrage
status: To Do
assignee: []
created_date: '2026-12-28T00:12:00Z'
labels:
  - front
milestone: m-0
dependencies: []
priority: low
type: chore
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
npm run lint échoue car next lint n'existe plus dans Next 16. Le navigateur reçoit une erreur 404 pour l'icône du site. Au démarrage, Next signale que typedRoutes a changé de place et better-auth que nextCookies doit être le dernier plugin, sans quoi des cookies peuvent se perdre. Le dossier src/components/kokonutui, inutilisé, appartient à root et doit être supprimé à la main.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 npm run lint s'exécute et passe
- [ ] #2 L'icône du site s'affiche dans l'onglet
- [ ] #3 next build et next start n'affichent plus ces deux avertissements
- [ ] #4 src/components/kokonutui n'existe plus
<!-- AC:END -->
