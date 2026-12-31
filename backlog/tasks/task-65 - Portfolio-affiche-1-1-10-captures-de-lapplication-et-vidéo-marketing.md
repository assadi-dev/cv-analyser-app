---
id: TASK-65
title: 'Portfolio : affiche 1:1, 10 captures de l''application et vidéo marketing'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-31T01:46:42Z'
updated_date: '2026-12-31T22:29:06Z'
labels:
  - front
dependencies: []
references:
  - public/logo
  - scripts/logo.mjs
  - .claude/design.md
  - backlog/decisions/decision-29 - Nom-du-produit-Micandido.md
  - ../maquettes
priority: high
type: task
ordinal: 56100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 31/12/2026 : préparer les visuels qui présentent Micandido dans un portfolio, puis une vidéo marketing.

Ordre de réalisation :
1. Une affiche de l'application, au format carré 1:1.
2. Dix captures d'écran de l'application.
3. La vidéo, qui réutilise l'affiche et les captures.

Message à faire passer : s'organiser, postuler avec précision, obtenir un entretien et être prêt à décrocher le job. Slogans déjà validés : « Moins de désordre, plus d'entretiens. » et « Chaque candidature compte. Suivez-la. »

Captures proposées, à confirmer avec le responsable du projet :
1. Dashboard
2. Candidatures en tableau (kanban)
3. Candidatures en liste
4. Fiche d'une candidature
5. Ajout d'une candidature
6. Analyser : préparation (CV et offre)
7. Analyser : résultats
8. Analyser : conseils et échange avec l'IA
9. Paramètres : choix du service d'IA
10. Vue mobile (dashboard ou candidatures)

À savoir :
- Les visuels portent le nom Micandido : le renommage (TASK-63) passe avant les captures.
- Le dépôt est public et les visuels seront diffusés : compte de démonstration et données fictives uniquement.
- Les textes de l'affiche et de la vidéo sont composés par le code ou un outil de montage, pas par un modèle d'image, pour rester exacts.
- Durée, format, voix off et musique de la vidéo ne sont pas encore décidés.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 L'affiche existe en 1:1, au moins 2160x2160 px, avec le logo, le nom MatchCV, un slogan validé et un aperçu réel de l'application
- [x] #2 La liste des dix écrans est validée par le responsable du projet avant les captures
- [x] #3 Les dix captures montrent l'application réelle, en haute définition, avec un cadrage et un thème homogènes, dont au moins une vue mobile
- [x] #4 Aucun visuel ne montre de donnée personnelle, de clé d'API ni d'outil de développement
- [x] #5 Le scénario, la durée, le format et le choix de la voix et de la musique sont validés avant la production de la vidéo
- [x] #6 La vidéo présente le produit et suit le parcours : s'organiser, postuler avec précision, obtenir un entretien, être prêt à décrocher le job
- [x] #7 La vidéo ne montre que des fonctions existantes et ne promet ni entretien ni embauche garantis
- [x] #8 La vidéo est livrée en MP4, en 1080p au moins, et se comprend sans le son
- [x] #9 Les droits d'usage de la musique, des sons, des polices et des images permettent une diffusion publique
- [x] #10 L'affiche, les captures et la vidéo sont validées par le responsable du projet et rangées à un emplacement choisi avec lui
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Environnement de démonstration isolé : base séparée, données fictives, application compilée. 2. Affiche 1:1 composée en HTML et rendue en 2160x2160, avec un aperçu réel. 3. Liste des écrans ajustée et validée, puis les dix captures par un script rejouable. 4. Scénario de la vidéo à valider, puis montage.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Décision du 31/12/2026 : les visuels gardent le nom actuel, MatchCV, sans attendre le renommage (TASK-63) ; cela remplace les mentions de Micandido dans la description. Thème clair, slogan de l'affiche : « Chaque candidature compte. Suivez-la. ». La liste des écrans reste à ajuster.

Affiche 2160x2160 produite, en attente de validation, rangée hors dépôts dans ../maquettes/portfolio/affiche (source HTML comprise). Scripts de démonstration et de capture dans ../maquettes/portfolio/outils : compte et données fictifs, base séparée. Les dix captures attendent les ajustements de la liste.

Affiche validée et liste des dix écrans confirmée le 31/12/2026. Les dix captures sont dans ../maquettes/portfolio/captures (ordinateur 2880x1800, mobile 1290x2796), en attente de validation. Analyses et réponse de l'IA du compte de démonstration écrites à la main. Capture des paramètres prise sur un compte sans service choisi, avec Anthropic sélectionné. Reste : le scénario de la vidéo à valider.

Scénario validé le 31/12/2026 : environ 45 s, 16:9 en 1080p, sans voix off, textes à l'écran, musique instrumentale. Parcours : accroche, organiser (dashboard, kanban), postuler avec précision (préparation, résultats), préparer l'entretien (fiche, échange avec l'IA), affiche et « Suivez-la. ».

Vidéo rendue (45 s, 1920x1080, MP4, sans voix off) en deux versions, mêmes images et musiques différentes. Contrôles HyperFrames sans erreur, niveau sonore mesuré à -14 LUFS, son non écouté par l'agent. Droits : captures, logo et affiche du projet ; polices Shantell Sans et Nunito (OFL) ; musique générée en local avec ACE-Step v1 3.5B (Apache 2.0 selon sa fiche, qui demande de signaler l'usage de l'IA et de vérifier l'originalité). La capture d'analyse montre le titre de l'application « Décrochez l'entretien ». Reste : validation par le responsable du projet, choix de la musique et emplacement de rangement (AC 10).

Nouveau montage à la demande du responsable du projet : musique rock fournie par lui, 54,7 s, transitions et animations calées sur le tempo, scènes « entretien décroché » et « candidature acceptée » avec effets de célébration (mise en scène des statuts existants, sans promesse d'embauche). Droits de ce morceau : origine Pixabay déduite du nom de fichier, à confirmer. Ce montage remplace la version de 45 s, conservée. Reste l'AC 10.

Ouverture de la vidéo refaite : les étiquettes flottantes sont remplacées par un tableau de suivi fictif, plein écran. Rendu matchcv-presentation-rock-v2.mp4. « Postulez » devient « Candidatez » dans la vidéo et sur l'affiche ; la ligne de fin dit « Préparer votre entretien ».

Vidéo matchcv-presentation-rock-v2.mp4 validée par le responsable du projet. Sous-titre de l'affiche : « Organisez votre recherche, candidatez avec précision, préparez vos entretiens. » Reste à choisir l'emplacement final des fichiers.

Livraison le 31/12/2026, emplacement choisi avec le responsable du projet : ../maquettes/portfolio/livraison, hors des deux dépôts (affiche, dix captures, vidéo matchcv-presentation.mp4, copie du rendu rock-v2). Réserve sur le critère 9 : l'origine Pixabay du morceau n'est pas prouvée par le fichier ; confirmer la source et garder une preuve de téléchargement avant de publier la vidéo.

Après livraison, le responsable du projet a préféré l'ouverture avec les cartes au tableur. Rendu matchcv-presentation-rock-v3.mp4 : cartes rétablies, projetées vers les bords pour ne plus masquer le titre. C'est la version copiée dans livraison/matchcv-presentation.mp4.

Version finale validée par le responsable du projet : cartes sans bordure gauche (rendu matchcv-presentation-rock-v3.mp4, copié dans livraison/matchcv-presentation.mp4).

Onzième capture ajoutée à la demande du responsable du projet : 11-connexion.png (page de connexion, 2880x1800, champs vides), rangée dans livraison/captures.

Origine de la musique confirmée par le responsable du projet : Pixabay. D'après le résumé de la licence, usage gratuit et modification permis, attribution non obligatoire, pas de redistribution du morceau seul. La réserve sur le critère 9 est levée.
<!-- SECTION:NOTES:END -->
