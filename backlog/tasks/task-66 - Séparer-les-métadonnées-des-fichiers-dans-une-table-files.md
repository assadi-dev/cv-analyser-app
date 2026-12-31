---
id: TASK-66
title: Séparer les métadonnées des fichiers dans une table files
status: To Do
assignee: []
created_date: '2026-12-31T02:44:20Z'
updated_date: '2026-12-31T02:46:55Z'
labels: []
dependencies:
  - TASK-47
priority: high
ordinal: 57100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Les colonnes propres au fichier quittent cvs pour une table files (id, user_id, original_name, size en octets, mime_type, extension, key), réutilisable par d'autres types de fichiers. cvs garde id, user_id, file_id (unique), name, is_default et extracted_text. La clé de stockage est <utilisateur>/cv/<fichier>, et son format est une constante dans app/core.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La table files porte les métadonnées et la clé complète ; cvs la référence par file_id, unique
- [ ] #2 La migration reprend les CV existants sans perte, et son retour arrière rétablit les anciennes colonnes
- [ ] #3 Les réponses de l'API sur les CV gardent les mêmes champs
- [ ] #4 Supprimer un CV, tous les CV ou un compte supprime aussi les lignes de files et les objets
- [ ] #5 Le format des clés est défini une seule fois, dans app/core
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Modèle File, CV réduit à ses champs propres, constante des clés dans app/core. 2. Envoi, suppressions et script de reprise sur files. 3. Migration avec reprise et retour arrière. 4. Tests, essai de la migration sur une base jetable et essai S3.
<!-- SECTION:PLAN:END -->
