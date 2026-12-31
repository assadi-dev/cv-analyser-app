---
id: TASK-66
title: Séparer les métadonnées des fichiers dans une table files
status: Done
assignee:
  - '@claude'
created_date: '2026-12-31T02:44:20Z'
updated_date: '2026-12-31T20:19:17Z'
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
- [x] #1 La table files porte les métadonnées et la clé complète ; cvs la référence par file_id, unique
- [x] #2 La migration reprend les CV existants sans perte, et son retour arrière rétablit les anciennes colonnes
- [x] #3 Les réponses de l'API sur les CV gardent les mêmes champs
- [x] #4 Supprimer un CV, tous les CV ou un compte supprime aussi les lignes de files et les objets
- [x] #5 Le format des clés est défini une seule fois, dans app/core
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Modèle File, CV réduit à ses champs propres, constante des clés dans app/core. 2. Envoi, suppressions et script de reprise sur files. 3. Migration avec reprise et retour arrière. 4. Tests, essai de la migration sur une base jetable et essai S3.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Code fusionné dans main de l'API par la PR #10 (5ccc510). La clé complète est dans files.key, son format dans app/core/storage_keys.py. Les réponses sur les CV gardent leurs champs ; la valeur de key porte désormais l'identifiant du propriétaire (le front ne la lit pas). Migration a9d4c2e7f518 jouée dans les deux sens sur une base jetable avec des lignes, et alembic check sans écart. Pour les CV existants, la migration lit la taille exacte du fichier (disque, puis bucket) et ne la déduit des Ko que si le fichier est illisible ; le nom d'origine est le nom affiché. Tests et essai S3 réussis. Reste à vérifier la migration après le déploiement.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les métadonnées des fichiers sont dans une table files (nom d'origine, taille en octets, type, extension, clé) ; cvs la référence par file_id. Le format des clés est dans app/core/storage_keys.py. Fusionné dans main de l'API (PR #10).
Vérifié : tests unitaires et d'intégration ; migration jouée dans les deux sens sur une base jetable avec des lignes ; base de développement migrée, clés et tailles conformes aux fichiers. En production, les anciens CV s'ouvrent (vérifié par le responsable le 31/12/2026).
<!-- SECTION:FINAL_SUMMARY:END -->
