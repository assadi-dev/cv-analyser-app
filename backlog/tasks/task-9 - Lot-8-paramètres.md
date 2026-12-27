---
id: TASK-9
title: 'Lot 8 : paramètres'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:14Z'
updated_date: '2026-12-27T22:36:26Z'
labels:
  - refonte
dependencies:
  - TASK-3
  - TASK-4
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: medium
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La page actuelle présente des boutons sans effet et des libellés trop techniques. La maquette la réorganise en cinq rubriques : Profil, CV, IA, Candidatures, Compte.

L'API exige aujourd'hui la clé à chaque enregistrement du service d'IA, même pour changer de modèle. Les plateformes favorites et le son de réussite ne sont enregistrés nulle part.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Aucun contrôle sans effet n'est présenté comme actif
- [x] #2 Les cinq rubriques sont accessibles au clavier et restent lisibles à 360 px
- [x] #3 Une saisie non enregistrée est signalée et conservée quand on change de rubrique
- [x] #4 Un CV peut être importé, renommé, supprimé et mis par défaut
- [x] #5 Changer de modèle ne demande pas de ressaisir la clé, et changer de service prévient que la clé actuelle sera effacée
- [x] #6 Le résultat du test de connexion s'affiche en français, en cas de succès comme d'échec
- [x] #7 La langue des analyses et le niveau des conseils sont modifiables
- [x] #8 La suppression du compte demande d'écrire SUPPRIMER
- [x] #9 Chargement et erreur de chargement ont chacun leur écran
- [x] #10 Un service personnalisé se règle avec un endpoint, une clé API facultative et un modèle saisi librement
- [x] #11 Changer l'endpoint demande de ressaisir la clé
- [x] #12 En production, l'API refuse un endpoint privé ou local
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API, service d'IA : garder la clé enregistrée quand seul le modèle change (keep_ai_key), la refuser pour un autre service ou une autre adresse. Ne plus renvoyer la clé, même chiffrée, seulement has_ai_key.
2. API, préférences : la route des analyses ne change que la langue et le niveau des conseils, la route du profil que le nom et le titre.
3. API, CV : renommer et supprimer vérifient le propriétaire. Le premier CV importé devient celui par défaut, et le plus récent prend la place d'un CV par défaut supprimé.
4. Application : cinq rubriques dans l'adresse, saisies gardées et signalées d'une rubrique à l'autre, écrans de chargement et d'erreur.
5. Rubrique IA : champs de src/components/ai-provider partagés avec /bienvenue, clé enregistrée avec Remplacer, enregistrer et tester, langue et niveau des conseils.
6. Plateformes favorites et son de réussite gardés dans le navigateur, appliqués à l'ajout d'une candidature et au tableau.
7. Compte : mode de connexion, déconnexion, effacement des candidatures, suppression du compte.
8. Retirer les composants remplacés, tests, contrôle dans Chrome de 360 à 1440, mise à jour de audit/maquette.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vu pendant TASK-3 : le champ Modèle s'ouvre déjà filtré par la valeur choisie, donc la liste ne montre que ce modèle tant qu'on n'efface pas la recherche.

Reporté de TASK-4 : déplacer la déconnexion de « Données & Confidentialité » vers la rubrique Compte.

Réutiliser src/components/ai-provider (services, adresse, clé, modèle), déjà en place sur /bienvenue. L'API accepte déjà custom et le test d'un réglage non enregistré ; le formulaire actuel des Paramètres n'a reçu qu'une adaptation minimale.

Vérifié : 554 tests côté application, 588 côté API, build, puis Chrome à 1440, 1024, 820, 390 et 360 px (aucun débordement, aucune erreur en console, zones tactiles de 44 px).

Corrigé pendant le contrôle : boutons d'un CV qui dépassaient de la ligne à 360 px, extension .pdf retirée des noms affichés partout, avertissement quand un changement d'adresse fait perdre la clé, focus gardé après « Réessayer », fond rouge de l'icône des fenêtres de suppression.

L'API et l'application se déploient ensemble. Plateformes favorites et son restent dans le navigateur. Le niveau des conseils n'était lu par aucun prompt : il change maintenant la longueur des recommandations. Effacer les candidatures laisse les analyses.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Page Paramètres refaite selon la maquette : cinq rubriques dans l'adresse, saisies gardées et signalées, CV importés, renommés, supprimés et mis par défaut, service d'IA réglé sans ressaisir la clé quand seul le modèle change, langue et niveau des conseils, plateformes favorites et son, compte. L'API ne renvoie plus la clé, vérifie le propriétaire d'un CV et refuse de garder une clé pour un autre service ou une autre adresse.
<!-- SECTION:FINAL_SUMMARY:END -->
