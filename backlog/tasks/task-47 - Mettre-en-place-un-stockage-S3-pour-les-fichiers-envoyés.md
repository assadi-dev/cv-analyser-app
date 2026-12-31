---
id: TASK-47
title: Mettre en place un stockage S3 pour les fichiers envoyés
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-28T23:19:25Z'
updated_date: '2026-12-31T10:58:55Z'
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
- [x] #1 Le stockage (disque ou S3) se choisit par l'environnement ; le disque reste possible en développement
- [x] #2 L'envoi, le téléchargement, le remplacement et la suppression d'un CV fonctionnent avec S3, sans rendre le bucket public
- [x] #3 Supprimer un compte efface tous ses fichiers du bucket
- [x] #4 Les CV déjà sur disque sont repris dans le bucket sans perte
- [x] #5 Les réglages sont décrits dans .env.example et le README, et les tests passent sans compte S3 réel
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Une interface de stockage unique (disque par défaut, S3 quand S3_BUCKET est renseigné), mêmes clés <utilisateur>/cv/<fichier> des deux côtés.
2. Envoi, lecture et suppressions passent par elle ; une panne après l'écriture en base est journalisée sans faire échouer la demande ; les copies de travail restent temporaires.
3. Script de reprise des CV du disque vers le bucket : relançable, vérifie chaque copie, n'efface rien.
4. Tests avec un faux S3 (moto), essai réel contre RustFS, .env.example et README.
Serveur retenu : RustFS auto-hébergé (MinIO n'est plus maintenu). Remplacer un CV = le supprimer puis le renvoyer.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Code écrit sur la branche feat/task-47-s3-storage de l'API, non commité : stockage disque ou S3 choisi par S3_BUCKET, script scripts/move_cvs_to_storage, .env.example et README. Tests unitaires et d'intégration réussis sans serveur S3 (moto). Essai réel contre un RustFS 1.1.0 jetable : envoi, lecture, suppression d'un CV et d'un compte, accès anonyme refusé.
Reste : essai sur le serveur de développement du responsable, reprise des CV existants, revue puis commit.

Essai d'envoi, lecture et suppression réussi sur le serveur de développement. Les CV existants en développement sont copiés dans le bucket et identiques aux fichiers du disque.
Reste : revue, commit, et à la mise en ligne créer le bucket, renseigner les variables S3_* puis copier les CV déjà présents.

Au 31/12/2026 : le code est commité et poussé sur feat/task-47-s3-storage, avec la PR assadi-dev/cv-analyser-api#9 ouverte, pas encore fusionnée. Cela remplace les mentions « non commité » et « reste : revue, commit » ci-dessus.
Corrections après revue : les suppressions effacent aussi les copies restées sur le disque ; un CV supprimé pendant la reprise n'est pas recopié dans le bucket ; le fichier d'un envoi n'est effacé que si la base confirme que le CV n'est pas enregistré ; les fichiers sont lus un par un (PyMuPDF ne gère pas plusieurs threads) ; un fichier envoyé sans type le tient de son nom ; un réglage S3 refusé par boto3 est signalé comme une erreur de stockage. 942 tests réussis ; l'essai contre RustFS n'a pas été rejoué après ces corrections.
Reste : fusionner la PR ; à la mise en ligne, créer le bucket, renseigner les variables S3_*, lancer scripts/move_cvs_to_storage, puis, une fois le bucket vérifié et sauvegardé, supprimer le volume des fichiers, qui garde une copie de tous les CV.

Au 31/12/2026 : assadi-dev/cv-analyser-api#9 est fusionnée dans main (f61c2c0), ce qui remplace « pas encore fusionnée » et « reste : fusionner la PR » ci-dessus. La tâche reste ouverte jusqu'à la mise en ligne du bucket : le créer, renseigner les variables S3_*, lancer scripts/move_cvs_to_storage, puis, une fois le bucket vérifié et sauvegardé, supprimer le volume des fichiers.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Les fichiers vont dans un bucket compatible S3 quand S3_BUCKET est renseigné, sinon sur le disque comme avant, avec les mêmes clés : la base ne change pas. Le service d'envoi ne dépend pas des CV. Code sur la branche feat/task-47-s3-storage de l'API.
Vérifié : tests unitaires et d'intégration sans serveur S3 ; envoi, lecture, suppression d'un CV et d'un compte contre RustFS, accès anonyme refusé ; CV de développement repris et identiques à ceux du disque. Remplacer un CV = le supprimer puis le renvoyer.
Reste à la mise en ligne : créer le bucket, renseigner les variables S3_*, lancer scripts/move_cvs_to_storage avant de retirer le montage des fichiers.
<!-- SECTION:FINAL_SUMMARY:END -->
