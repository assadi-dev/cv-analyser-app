---
id: TASK-58
title: >-
  Analyse : signaler dans la barre de navigation le traitement en cours quand on
  change de page
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-30T00:16:20Z'
updated_date: '2026-12-30T20:22:30Z'
labels:
  - front
dependencies: []
references:
  - cv-analyser-app/src/components/layout/MainNav.tsx
  - cv-analyser-app/src/store/analyse.store.ts
  - cv-analyser-app/src/app/(dashboard)/analyser/_hooks/useRunAnalysis.ts
  - TASK-57
  - TASK-56
priority: medium
type: feature
ordinal: 50100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026 : pouvoir changer de page pendant une analyse, et voir dans la barre de navigation que le traitement est en cours.

Constaté dans le code le 30/12/2026 :
- La navigation interne ne coupe pas l'analyse : elle vit dans analyse.store, pas dans la page, et revenir sur /analyser la montre en cours.
- Rien ne la signale sur les autres pages, et sa réussite passe sous silence.
- Ouvrir une candidature ou une autre analyse pendant le traitement réinitialise le store : l'analyse en cours disparaît de l'écran, se termine sans prévenir, et une deuxième peut être lancée.
- Recharger ou fermer l'onglet coupe le flux, et l'API annule alors l'analyse.

Stockage souhaité : un store dédié à ce comportement, gardé en localStorage seulement pour ce qui doit survivre à la page.

Hors périmètre : faire continuer une analyse sur le serveur une fois la page fermée (TASK-57).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Pendant une analyse, toute page connectée le montre dans la barre de navigation, sur ordinateur comme sur mobile sans ouvrir le menu
- [ ] #2 Activer cet indicateur ramène à l'analyse en cours
- [ ] #3 Ouvrir une candidature ou une autre analyse ne fait pas perdre celle en cours, et aucune deuxième ne peut être lancée avant sa fin
- [ ] #4 Quand elle se termine hors de vue, l'indicateur dit si le résultat est prêt ou si elle a échoué, jusqu'à ce que l'utilisateur le consulte
- [ ] #5 Après un rechargement ou une fermeture d'onglet, l'indicateur ne la dit pas en cours : il annonce qu'elle a été interrompue
- [ ] #6 Ce qui est gardé en localStorage ne contient aucun texte du CV ni de l'offre et s'efface à la déconnexion
- [ ] #7 L'indicateur est annoncé aux lecteurs d'écran et son animation s'arrête quand les animations réduites sont demandées
- [ ] #8 Des tests couvrent le changement de page, la réussite, l'échec et le rechargement
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
30/12/2026 : TASK-57 fera continuer l'analyse quand la page est fermée. Le critère #5 (analyse annoncée comme interrompue après rechargement) vaut tant que TASK-57 n'est pas faite ; il sera à revoir avec elle.

30/12/2026 : choix revu sur TASK-57, fermer ou recharger la page interrompt toujours l'analyse. Le critère #5 reste valable ; la note précédente ne s'applique plus.

30/12/2026 : maquette proposée dans le canevas « MatchCV, refonte », écrans S75 à S83. En attente de validation avant de coder.

30/12/2026 : maquette validée. L'indicateur prend la place du logo et du nom pendant l'analyse, sur ordinateur comme sur mobile ; le logo revient une fois le résultat, l'échec ou l'interruption consulté.
<!-- SECTION:NOTES:END -->
