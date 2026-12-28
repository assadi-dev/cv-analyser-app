---
id: TASK-45
title: >-
  Connexion : animer la carte d'exemple avec Remotion (analyse puis tableau de
  bord)
status: To Do
assignee: []
created_date: '2026-12-28T23:08:09Z'
labels:
  - frontend
milestone: m-0
dependencies: []
references:
  - src/app/(auth)/_components/ResultExample.tsx
  - src/app/(auth)/layout.tsx
  - src/app/(dashboard)/analyser/_lib/analyse-steps.ts
  - src/app/(dashboard)/dashboard/_components/DashboardView.tsx
  - audit/maquette.md
  - https://www.remotion.dev/docs/player/player
priority: medium
ordinal: 39100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 29/12/2026. Sur les pages de connexion et de création de compte, la carte « Exemple » à droite du formulaire est fixe : elle montre un résultat, pas la façon d’y arriver ni le suivi qui vient après. À sa place, une animation en motion design, faite avec Remotion, doit dérouler le parcours du produit.

Scénario proposé, en boucle d’environ 15 secondes, sans son :
1. Préparer : un CV et une offre sont déposés.
2. Analyse : les quatre étapes réelles avancent (lecture des documents, score ATS, comparaison avec l’offre, conseils) et les demandes trouvées dans le CV s’affichent.
3. Résultat : le score monte à 78, « 5 demandes sur 8 couvertes », puis le conseil sur Airflow (contenu de la carte actuelle).
4. Tableau de bord : évolution du score, entonnoir et rythme des candidatures.

Choix proposés, à confirmer avec le storyboard : lecture directe dans la page avec @remotion/player, sans fichier vidéo ; données fictives et repère « Exemple » conservé ; titre « Voyez ce qu’il manque à votre CV avant de l’envoyer » inchangé ; même style que l’application (voir audit/maquette.md), sans 3D ni décor illustré.

Points à connaître : Remotion n’est pas open source. Sa licence est gratuite pour un particulier ou une équipe de 3 personnes au plus, payante au-delà (https://www.remotion.dev/docs/license/faq). Le Player ne respecte pas de lui-même la réduction des animations du système. La carte est masquée sous 1 024 px.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le storyboard des quatre scènes est validé par le propriétaire avant le développement
- [ ] #2 Sur /login et /register, dès 1 024 px, l'animation occupe la place de la carte d'exemple et enchaîne préparer, analyse, résultat et tableau de bord en boucle, sans son
- [ ] #3 Les scènes reprennent les libellés, couleurs et polices de l'application, avec des données fictives signalées « Exemple »
- [ ] #4 Un bouton visible et utilisable au clavier met l'animation en pause et la relance
- [ ] #5 Quand le système demande moins d'animations, la carte d'exemple fixe est affichée et rien ne bouge
- [ ] #6 Le formulaire est utilisable avant le chargement de l'animation, et la carte fixe tient sa place sans saut de mise en page jusque-là ou en cas d'échec
- [ ] #7 Sous 1 024 px, le code de Remotion n'est pas téléchargé
- [ ] #8 Les lecteurs d'écran reçoivent un résumé textuel de l'exemple, et les images animées leur sont masquées
- [ ] #9 Des tests couvrent la réduction des animations, la pause et le repli sur la carte fixe
<!-- AC:END -->
