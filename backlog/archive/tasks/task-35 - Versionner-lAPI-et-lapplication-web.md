---
id: TASK-35
title: Versionner l'API et l'application web
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T21:38:43Z'
updated_date: '2026-12-28T21:40:14Z'
labels: []
dependencies: []
ordinal: 29100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 28/12/2026 : suivre les versions des deux services (pyproject.toml, package.json). La version de l'API est aujourd'hui écrite à trois endroits (pyproject.toml, réglage APP_VERSION, .env.example), celle de l'application n'est affichée nulle part et aucune étiquette git n'existe.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Chaque service déclare sa version à un seul endroit (pyproject.toml, package.json)
- [x] #2 L'API renvoie la version de pyproject.toml et la page Paramètres affiche celle de l'application
- [x] #3 Une commande par dépôt incrémente la version, crée le commit et l'étiquette git, et les READMEs la décrivent
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API: read the version from pyproject.toml (app/core/version.py), drop the APP_VERSION setting. 2. App: APP_VERSION from package.json, shown under the settings page. 3. Release: scripts/release.sh (API), npm version with .npmrc message (app). 4. READMEs and tests.
<!-- SECTION:PLAN:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Each service declares its version once (pyproject.toml, package.json); the API returns it on /health and the settings page shows the app's. scripts/release.sh (API) and npm version (app) bump, commit and tag vX.Y.Z; both tried on throwaway clones. The two services are versioned independently. No tag or bump was made in the real repos.
<!-- SECTION:FINAL_SUMMARY:END -->
