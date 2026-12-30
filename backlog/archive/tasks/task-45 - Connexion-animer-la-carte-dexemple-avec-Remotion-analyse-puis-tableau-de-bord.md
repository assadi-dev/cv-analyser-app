---
id: TASK-45
title: >-
  Connexion : animer la carte d'exemple avec Remotion (analyse puis tableau de
  bord)
status: Done
assignee:
  - '@claude'
created_date: '2026-12-28T23:08:09Z'
updated_date: '2026-12-29T21:46:58Z'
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
  - https://claude.ai/artifact/8qZdNzH4trwRVghnuF8gmq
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
- [x] #1 Le storyboard des cinq scènes est validé par le propriétaire avant le développement
- [x] #2 Sur /login et /register, dès 1 024 px, l'animation occupe la place de la carte d'exemple et enchaîne préparer, analyse, résultat, chat et tableau de bord en boucle, sans son
- [x] #3 Les scènes reprennent les libellés, couleurs et polices de l'application, avec des données fictives signalées « Exemple »
- [x] #4 Un bouton visible et utilisable au clavier met l'animation en pause et la relance
- [x] #5 Quand le système demande moins d'animations, la carte d'exemple fixe est affichée et rien ne bouge
- [x] #6 Le formulaire est utilisable avant le chargement de l'animation, et la carte fixe tient sa place sans saut de mise en page jusque-là ou en cas d'échec
- [x] #7 Sous 1 024 px, le code de Remotion n'est pas téléchargé
- [x] #8 Les lecteurs d'écran reçoivent un résumé textuel de l'exemple, et les images animées leur sont masquées
- [x] #9 Des tests couvrent la réduction des animations, la pause et le repli sur la carte fixe
- [x] #10 Dans la scène du chat, la réponse s'écrit et le fil défile tout seul pour suivre le dernier message
- [x] #11 Entre le chat et le tableau de bord, une carte de candidature glisse d'« Envoyée » à « Entretien », puis à « Acceptée », et chaque dépôt déclenche des confettis, sans son
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Storyboard dans la maquette (A1 à A11), validé par le propriétaire le 29/12/2026.
2. Ajouter @remotion/player et remotion, en version exacte et identique.
3. Scènes : une composition à la taille mesurée de la carte fixe, à 30 images par seconde, 23 s, dont chaque valeur se déduit de l'image courante. Les calculs de temps vont dans un fichier _lib, testé à part.
4. Libellés repris du code existant (étapes, demandes, suggestions et accueil du chat), données fictives dans un seul fichier, partagé avec la carte fixe.
5. ResultExample reste rendu par le serveur. Un composant client charge le lecteur à la demande, seulement dès 1 024 px et sans réduction des animations. Le lecteur démarre sur le résultat, identique à la carte fixe.
6. Bouton pause sous la carte, en position absolue pour ne pas décaler la page. Images masquées aux lecteurs d'écran, résumé textuel à côté.
7. En cas d'échec du chargement ou du rendu : la carte fixe reste.
8. Tests : réduction des animations, pause, repli, aucun chargement sous 1 024 px. Puis contrôle dans le navigateur sur /login et /register.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Storyboard ajouté à la maquette, sous les écrans S31 à S36, en attente de validation. 16 s au lieu de 15 : le conseil a besoin de 3 s de lecture.

À la demande du propriétaire, une scène de chat est ajoutée entre le résultat et le tableau de bord. La boucle passe à 23 s.

Demande du propriétaire : « 78 % » au lieu de « 78 sur 100 » dans la carte animée et dans la carte fixe (ResultExample). Le reste de l'application garde « sur 100 ».

À traiter au développement : sous 1 200 px environ, la carte fixe est plus étroite et plus haute (416 x 487 à 1 024 px, contre 576 x 362). L'animation, prévue pour 576 px, doit garder cette hauteur ou s'y adapter pour ne pas décaler la page.

Storyboard validé par le propriétaire, qui a demandé le développement avec Remotion.

Point des petites largeurs réglé : le film prend la taille mesurée de la carte fixe et s'adapte, au lieu d'être réduit. À 1 024, 1 120 et 1 440 px, les 17 textes de la première image sont exactement à la place de ceux de la carte fixe.

Contrôles sur la version de production : Remotion absent des téléchargements à 390 et 1 023 px et avec les animations réduites ; carte fixe conservée quand son fichier est bloqué ; décalage de mise en page nul au chargement, 0,0003 après une boucle ; pause et reprise à la barre d'espace.

Licence : la propriété acknowledgeRemotionLicense n'est pas posée. Elle déclare que l'on a le droit d'utiliser Remotion, c'est au propriétaire de le confirmer. Sans elle, un avertissement s'affiche dans la console du navigateur, y compris en production.

Demande du propriétaire : une scène de candidature entre le chat et le tableau de bord. La carte glisse d'« Envoyée » à « Entretien » et lance les confettis, sans son. La boucle passe à 28 s, sur six scènes. Les confettis se calculent à partir du temps, avec les couleurs de ceux de l'application : ils se figent avec la pause. Leurs couleurs sont sorties de celebration.ts dans confetti-colors.ts, pour ne pas charger les réglages des candidatures sur la connexion.

Demande du propriétaire : dans la même scène, la carte repart d'« Entretien » vers « Acceptée ». La boucle passe à 31 s. Les confettis de l'acceptation reprennent les trois départs de l'application (colonne et deux côtés). Quand la carte d'exemple est trop étroite pour trois colonnes, le tableau défile pendant le second glissement.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La carte d'exemple de la connexion devient un film muet de 31 s en boucle, lu par @remotion/player : préparer, analyse, résultat, chat qui défile seul, candidature qui passe en entretien puis acceptée avec des confettis, tableau de bord. Bouton pause sous la carte.

La carte fixe reste dessous. Elle s'affiche seule sous réduction des animations ou en cas de panne. Remotion (environ 130 Ko compressés) n'est téléchargé qu'à partir de 1 024 px.

Vérifié : suite de tests complète, dont 21 nouveaux tests, types, lint, version de production dans Chrome sur /login et /register.

Reste à décider : la licence de Remotion (gratuite jusqu'à 3 personnes) et son avertissement dans la console. Le film apparaît aussi sur les pages de mot de passe oublié, qui partagent la même mise en page.
<!-- SECTION:FINAL_SUMMARY:END -->
