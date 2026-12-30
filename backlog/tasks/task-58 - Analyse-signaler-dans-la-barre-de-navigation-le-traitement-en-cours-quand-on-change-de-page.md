---
id: TASK-58
title: >-
  Analyse : signaler dans la barre de navigation le traitement en cours quand on
  change de page
status: Done
assignee:
  - '@claude'
created_date: '2026-12-30T00:16:20Z'
updated_date: '2026-12-30T21:09:45Z'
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
- [x] #1 Pendant une analyse, toute page connectée le montre dans la barre de navigation, sur ordinateur comme sur mobile sans ouvrir le menu
- [x] #2 Activer cet indicateur ramène à l'analyse en cours
- [x] #3 Ouvrir une candidature ou une autre analyse ne fait pas perdre celle en cours, et aucune deuxième ne peut être lancée avant sa fin
- [x] #4 Quand elle se termine hors de vue, l'indicateur dit si le résultat est prêt ou si elle a échoué, jusqu'à ce que l'utilisateur le consulte
- [x] #5 Après un rechargement ou une fermeture d'onglet, l'indicateur ne la dit pas en cours : il annonce qu'elle a été interrompue
- [x] #6 Ce qui est gardé en localStorage ne contient aucun texte du CV ni de l'offre et s'efface à la déconnexion
- [x] #7 L'indicateur est annoncé aux lecteurs d'écran et son animation s'arrête quand les animations réduites sont demandées
- [x] #8 Des tests couvrent le changement de page, la réussite, l'échec et le rechargement
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. analyse.store : garder de côté l'analyse en cours quand une autre candidature s'ouvre, la retrouver à son retour, et adresser chaque étape du flux à la bonne analyse par son id.
2. Store dédié analysisTracker.store, en localStorage : id de l'analyse, état, id de la candidature et du CV, code d'échec. Aucun texte. Une analyse en cours au rechargement devient interrompue, sauf si un autre onglet la fait tourner (Web Locks).
3. Barre de navigation : l'indicateur remplace le logo, quatre états, annonce aux lecteurs d'écran.
4. Page Analyser : lancement bloqué tant qu'une autre analyse tourne, message après une interruption, état effacé une fois consulté.
5. Effacement à la déconnexion, y compris quand la session expire.
6. Tests : changement de page, réussite, échec, rechargement, deuxième analyse, déconnexion. Puis essai dans le navigateur, sur ordinateur et mobile.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
30/12/2026 : TASK-57 fera continuer l'analyse quand la page est fermée. Le critère #5 (analyse annoncée comme interrompue après rechargement) vaut tant que TASK-57 n'est pas faite ; il sera à revoir avec elle.

30/12/2026 : choix revu sur TASK-57, fermer ou recharger la page interrompt toujours l'analyse. Le critère #5 reste valable ; la note précédente ne s'applique plus.

30/12/2026 : maquette proposée dans le canevas « MatchCV, refonte », écrans S75 à S83. En attente de validation avant de coder.

30/12/2026 : maquette validée. L'indicateur prend la place du logo et du nom pendant l'analyse, sur ordinateur comme sur mobile ; le logo revient une fois le résultat, l'échec ou l'interruption consulté.

30/12/2026 : codé et vérifié. 726 tests passent, dont 23 nouveaux. Essai dans Chrome sur une copie de l'app avec une API simulée : changement de page, résultat, échec, rechargement, deuxième onglet, déconnexion, de 320 à 1440 px. Trouvé pendant l'essai et corrigé : au rechargement, le navigateur coupe le flux avant que la page parte, ce qui passait pour un échec déjà consulté. Corrigé aussi : après le résultat d'une candidature, le lien Analyser rouvrait cette candidature.

Reste à vérifier : un vrai lecteur d'écran, un vrai téléphone, une analyse réelle, Firefox et Safari. Limite connue : une analyse interrompue peut être annoncée une seconde fois dans un autre onglet resté ouvert.

30/12/2026 : confettis ajoutés à la demande, autour du bouton quand le résultat est prêt, puis depuis la note à sa première consultation. Une seule fois par analyse réussie, aucun en cas d'échec ni quand les animations réduites sont demandées. Lanceur partagé avec le tableau des candidatures (src/lib/confetti.ts).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Pendant une analyse, un indicateur prend la place du logo sur toutes les pages : en cours avec son pourcentage, résultat prêt, échec ou interrompue. Il ramène à l'analyse et s'efface une fois la fin consultée. Ouvrir une autre candidature ne fait plus perdre l'analyse en cours, et une deuxième ne part pas avant sa fin. Le navigateur ne garde que des identifiants, l'état et un code d'erreur, effacés à la déconnexion.

Ajouté dans la même livraison, à la demande : confettis à la réussite, titre « Résultat de l'analyse », notes en pourcentage, mots trouvés affichés un par un.

Vérifié le 30/12/2026 : 729 tests ; essai dans Chrome avec une API simulée, de 320 à 1440 px ; testé et validé par l'utilisateur.

Limite connue : une analyse interrompue peut être annoncée une seconde fois dans un autre onglet resté ouvert.

Livraison : cv-analyser-app#10, sans changement de l'API.
<!-- SECTION:FINAL_SUMMARY:END -->
