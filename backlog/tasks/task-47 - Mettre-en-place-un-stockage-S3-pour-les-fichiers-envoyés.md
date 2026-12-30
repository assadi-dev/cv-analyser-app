---
id: TASK-47
title: Mettre en place un stockage S3 pour les fichiers envoyés
status: To Do
assignee: []
created_date: '2026-12-28T23:19:25Z'
updated_date: '2026-12-30T00:37:50Z'
labels: []
dependencies: []
priority: high
ordinal: 40100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 29/12/2026. Aujourd'hui les CV envoyés sont écrits sur le disque de l'API (UPLOAD_DIR/<utilisateur>/cv/, voir upload_servive.py, cv_factory.py). Les placer dans un stockage compatible S3, pour qu'ils survivent à un redéploiement et soient partagés entre plusieurs instances. Lié à la mise en ligne (TASK-24). Fournisseur à choisir ; les clés ne vont que dans l'environnement.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le stockage (disque ou S3) se choisit par l'environnement ; le disque reste possible en développement
- [ ] #2 L'envoi, le téléchargement, le remplacement et la suppression d'un CV fonctionnent avec S3, sans rendre le bucket public
- [ ] #3 Supprimer un compte efface tous ses fichiers du bucket
- [ ] #4 Les CV déjà sur disque sont repris dans le bucket sans perte
- [ ] #5 Les réglages sont décrits dans .env.example et le README, et les tests passent sans compte S3 réel
<!-- AC:END -->
