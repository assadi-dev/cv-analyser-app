---
id: TASK-11
title: 'Analyser : formulaire en deux étapes, le CV puis l''offre'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-27T22:07:48Z'
updated_date: '2026-12-27T23:05:11Z'
labels:
  - refonte
dependencies:
  - TASK-8
  - TASK-9
references:
  - audit/maquette.md
documentation:
  - doc-1
priority: medium
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande de l'utilisateur du 27/12/2026, capture de la page Analyser à l'appui. La carte de départ réunit aujourd'hui le choix du CV et le texte de l'offre. Un nouveau CV s'importe par un simple bouton, sans dépôt ni collage, et rien n'indique que l'offre peut être écrite en Markdown. L'utilisateur veut une carte en plusieurs étapes : une pour le CV, une pour l'offre. À préciser avec lui au démarrage : un PDF importé ici ne sert aujourd'hui qu'à l'analyse en cours, alors que l'ajout d'une candidature l'enregistre dans ses CV.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La carte présente une étape CV puis une étape Offre, avec l'étape en cours visible et un retour possible sans rien perdre
- [x] #2 L'étape CV propose de choisir un CV enregistré ; ce choix n'apparaît pas quand il n'y en a aucun
- [x] #3 L'étape CV accepte un PDF glissé, choisi dans les fichiers ou collé
- [x] #4 Un fichier qui n'est pas un PDF ou qui dépasse 5 Mo est refusé avec un message clair
- [x] #5 L'étape Offre accepte le Markdown et permet d'en voir le rendu
- [x] #6 On ne passe pas à l'offre sans CV, et l'analyse ne se lance pas sans offre ; le message désigne le champ manquant
- [x] #7 La saisie est conservée si l'on quitte la page puis y revient, comme aujourd'hui
- [x] #8 Les deux étapes s'utilisent au clavier et restent lisibles à 360 px
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Mettre en commun les pastilles d'étapes et la transition de l'ajout d'une candidature (src/components/steps).
2. Garder l'étape en cours dans le magasin de l'analyse, avec le CV et l'offre. Une candidature qui a déjà son CV ouvre directement l'étape Offre, un CV illisible ramène à l'étape CV.
3. Étape CV : liste des CV enregistrés (absente s'il n'y en a pas) et zone de dépôt partagée. Le PDF est enregistré dans les CV de l'utilisateur. Le collage marche partout dans la page à cette étape.
4. Étape Offre : rappel du CV choisi, texte en Markdown, bascule Écrire / Aperçu. La fiche d'une candidature affiche l'offre avec la même mise en forme.
5. Retirer l'envoi d'un fichier avec l'analyse côté application, devenu inutile.
6. Tests, contrôle dans Chrome de 360 à 1440 px, mise à jour de audit/maquette.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Décision de l'utilisateur du 27/12/2026 : un PDF déposé dans Analyser est enregistré dans ses CV, comme à l'ajout d'une candidature.

Vérifié : 560 tests côté application, 590 côté API, build, puis Chrome à 1440, 820, 390 et 360 px : collage, dépôt, fichier refusé, import en panne, aucun CV, liste des CV en panne, clavier, retour sur la page, ouverture depuis une candidature.

Ajout côté API (branche feat/markdown-offers) : les adresses et les balises d'une offre ne comptent plus comme des mots-clés. Avant, un lien donnait « https » ou « utm_source » comme compétences absentes du CV et baissait le score.

Le second clic d'un double clic sur Suivant ne lance pas l'analyse. L'application n'envoie plus de fichier avec l'analyse ; l'API l'accepte toujours.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La carte d'Analyser a deux étapes : le CV, puis l'offre. Le CV se choisit dans la liste, se glisse, se choisit dans les fichiers ou se colle, et rejoint les CV de l'utilisateur. L'offre accepte le Markdown, avec un aperçu.
Vérifié : 561 tests côté application, 590 côté API, build, Chrome de 360 à 1440 px avec de fausses données. Pas testé avec un vrai service d'IA.
À savoir : l'application et l'API se déploient ensemble. Un PDF scanné, illisible, reste dans les CV enregistrés.
<!-- SECTION:FINAL_SUMMARY:END -->
