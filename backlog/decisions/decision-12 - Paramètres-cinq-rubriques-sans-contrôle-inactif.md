---
id: decision-12
title: 'Paramètres : cinq rubriques, sans contrôle inactif'
date: '2026-12-27T14:33:03Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
La page actuelle affiche des boutons sans effet : changer la photo, exporter, supprimer toutes les analyses, réinitialiser. D'autres réglages gérés par l'API n'y figurent pas.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Cinq rubriques : Profil, CV, IA, Candidatures, Compte. Les boutons sans effet sont retirés. La langue des analyses, le niveau des conseils, le renommage d'un CV et l'effacement des candidatures sont ajoutés. Un interrupteur coupe le son de réussite.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- La déconnexion passe dans Compte, car la nouvelle barre n'a plus de menu utilisateur.
- Changer de modèle ne doit plus exiger de ressaisir la clé : l'API est à adapter.
- Les plateformes favorites et le son ne sont enregistrés nulle part aujourd'hui.
- Concerne TASK-9.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Garder les boutons inactifs en les grisant.
<!-- SECTION:ALTERNATIVES:END -->

