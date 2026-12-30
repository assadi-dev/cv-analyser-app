---
id: TASK-63
title: Renommer MatchCV en Micandido sur l'ensemble du projet
status: To Do
assignee: []
created_date: '2026-12-30T22:54:22Z'
labels:
  - front
  - back
dependencies: []
references:
  - src/lib/app-name.ts
  - ../cv-analyser-api/app/core/identity.py
  - TASK-62
priority: medium
type: chore
ordinal: 55100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le produit suit désormais les candidatures autant qu'il les analyse : le nom MatchCV est remplacé par Micandido (décision du 30/12/2026, avec deux slogans).

Le nom est écrit à plusieurs endroits, dans les deux dépôts : APP_NAME (cv-analyser-app/src/lib/app-name.ts), PRODUCT_NAME (cv-analyser-api/app/core/identity.py, repris par les e-mails et le titre de l'API), les noms de paquets (package.json, pyproject.toml, verrous compris), les README, .claude/design.md, des textes de la page de connexion et plusieurs tests. Les maquettes d'e-mails, hors dépôts (../maquettes/emails), le portent aussi.

Restent tels quels : les migrations déjà écrites, les tâches et décisions passées, les noms des dossiers et des dépôts.

Hors du code, à traiter par le responsable du projet : marque, nom de domaine, adresse d'expédition des e-mails et nom affiché à la connexion Google.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'interface, les titres d'onglet et les métadonnées affichent Micandido, sans aucune mention de MatchCV
- [ ] #2 Les e-mails envoyés (expéditeur, objet, contenu) et le titre de l'API portent Micandido
- [ ] #3 Les noms de paquets et leurs fichiers de verrou sont à jour
- [ ] #4 Les README et .claude/design.md utilisent le nouveau nom
- [ ] #5 Les deux slogans validés sont affichés à des emplacements choisis avec le responsable du projet
- [ ] #6 Les tests et la compilation des deux projets passent
- [ ] #7 La liste des réglages à changer hors du code est donnée au responsable du projet
<!-- AC:END -->
