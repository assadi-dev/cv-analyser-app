---
id: TASK-9
title: 'Lot 8 : paramètres'
status: To Do
assignee: []
created_date: '2026-12-26T21:19:14Z'
updated_date: '2026-12-27T19:46:39Z'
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
- [ ] #1 Aucun contrôle sans effet n'est présenté comme actif
- [ ] #2 Les cinq rubriques sont accessibles au clavier et restent lisibles à 360 px
- [ ] #3 Une saisie non enregistrée est signalée et conservée quand on change de rubrique
- [ ] #4 Un CV peut être importé, renommé, supprimé et mis par défaut
- [ ] #5 Changer de modèle ne demande pas de ressaisir la clé, et changer de service prévient que la clé actuelle sera effacée
- [ ] #6 Le résultat du test de connexion s'affiche en français, en cas de succès comme d'échec
- [ ] #7 La langue des analyses et le niveau des conseils sont modifiables
- [ ] #8 La suppression du compte demande d'écrire SUPPRIMER
- [ ] #9 Chargement et erreur de chargement ont chacun leur écran
- [ ] #10 Un service personnalisé se règle avec un endpoint, une clé API facultative et un modèle saisi librement
- [ ] #11 Changer l'endpoint demande de ressaisir la clé
- [ ] #12 En production, l'API refuse un endpoint privé ou local
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vu pendant TASK-3 : le champ Modèle s'ouvre déjà filtré par la valeur choisie, donc la liste ne montre que ce modèle tant qu'on n'efface pas la recherche.

Reporté de TASK-4 : déplacer la déconnexion de « Données & Confidentialité » vers la rubrique Compte.

Réutiliser src/components/ai-provider (services, adresse, clé, modèle), déjà en place sur /bienvenue. L'API accepte déjà custom et le test d'un réglage non enregistré ; le formulaire actuel des Paramètres n'a reçu qu'une adaptation minimale.
<!-- SECTION:NOTES:END -->
