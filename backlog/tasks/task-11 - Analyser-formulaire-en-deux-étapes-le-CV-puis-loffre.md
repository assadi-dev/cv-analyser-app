---
id: TASK-11
title: 'Analyser : formulaire en deux étapes, le CV puis l''offre'
status: To Do
assignee: []
created_date: '2026-12-27T22:07:48Z'
updated_date: '2026-12-27T22:36:26Z'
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
- [ ] #1 La carte présente une étape CV puis une étape Offre, avec l'étape en cours visible et un retour possible sans rien perdre
- [ ] #2 L'étape CV propose de choisir un CV enregistré ; ce choix n'apparaît pas quand il n'y en a aucun
- [ ] #3 L'étape CV accepte un PDF glissé, choisi dans les fichiers ou collé
- [ ] #4 Un fichier qui n'est pas un PDF ou qui dépasse 5 Mo est refusé avec un message clair
- [ ] #5 L'étape Offre accepte le Markdown et permet d'en voir le rendu
- [ ] #6 On ne passe pas à l'offre sans CV, et l'analyse ne se lance pas sans offre ; le message désigne le champ manquant
- [ ] #7 La saisie est conservée si l'on quitte la page puis y revient, comme aujourd'hui
- [ ] #8 Les deux étapes s'utilisent au clavier et restent lisibles à 360 px
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Décision de l'utilisateur du 27/12/2026 : un PDF déposé dans Analyser est enregistré dans ses CV, comme à l'ajout d'une candidature.
<!-- SECTION:NOTES:END -->
