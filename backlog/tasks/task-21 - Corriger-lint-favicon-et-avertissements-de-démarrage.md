---
id: TASK-21
title: Corriger lint, favicon et avertissements de démarrage
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:00Z'
updated_date: '2026-12-28T21:03:54Z'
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
- [x] #1 npm run lint s'exécute et passe
- [x] #2 L'icône du site s'affiche dans l'onglet
- [x] #3 next build et next start n'affichent plus ces deux avertissements
- [x] #4 src/components/kokonutui n'existe plus
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
npm run lint lance ESLint avec les règles de Next.js (eslint.config.mjs) et passe : trois erreurs corrigées (référence lue pendant le rendu dans le formulaire d'analyse et les notes ; exception commentée pour l'aperçu d'un CV) ; il reste un avertissement connu sur form.watch de React Hook Form. Icône ajoutée (icon.svg et favicon.ico, le dessin du logo). typedRoutes déplacé : next build et next start n'affichent plus les deux avertissements. Le dossier kokonutui n'existait plus. Vérifié : lint, build, serveur de production sur un autre port, 592 tests. L'icône n'a pas été regardée dans un onglet.
<!-- SECTION:FINAL_SUMMARY:END -->
