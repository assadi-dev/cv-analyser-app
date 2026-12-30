---
id: TASK-57
title: >-
  Notifications push, désactivées par défaut, activables depuis le menu du
  compte et les Paramètres
status: To Do
assignee: []
created_date: '2026-12-30T00:03:55Z'
updated_date: '2026-12-30T00:24:46Z'
labels:
  - front
  - api
dependencies: []
references:
  - cv-analyser-app/src/components/layout/UserMenu.tsx
  - cv-analyser-api/app/api/v1/analyses.py
  - decision-19
  - TASK-56
  - decision-28
priority: medium
type: feature
ordinal: 49100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026 : un système de notifications push, désactivé tant que l'utilisateur ne l'active pas, avec un réglage dans le menu de l'avatar (UserMenu) et dans les Paramètres. Il prévient de la fin d'une analyse, réussie ou en erreur (decision-28).

Précisé le 30/12/2026 : fermer la page n'arrête pas l'analyse, et la notification part quand la page d'analyse n'est pas à l'écran ou n'a pas le focus. Une analyse s'arrête par le bouton prévu dans TASK-59.

Constaté le 30/12/2026 :
- Aucun service worker ni manifeste d'application n'existe.
- Fermer la page pendant une analyse annule aujourd'hui celle-ci dans l'API (analyses.py) : elle doit continuer côté serveur.
- Sur iPhone et iPad, les notifications du web ne marchent que pour un site ajouté à l'écran d'accueil (iOS 16.4 ou plus), ce qui demande un manifeste.
- Les envois passent par le service de notification du navigateur (Google, Apple, Mozilla) : la page de confidentialité est à compléter.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Les événements notifiés sont choisis par le responsable du projet et notés dans une décision avant le développement
- [ ] #2 Les notifications sont désactivées par défaut et le navigateur ne demande l'autorisation qu'au moment où l'utilisateur les active
- [ ] #3 Elles s'activent et se désactivent depuis le menu de l'avatar et depuis les Paramètres, qui affichent toujours le même état, propre à chaque appareil
- [ ] #4 Quand le navigateur ne les permet pas ou que l'autorisation est refusée, le réglage le dit et explique quoi faire
- [ ] #5 Le texte d'une notification ne contient ni extrait du CV ou de l'offre ni donnée sensible, puisqu'il s'affiche sur l'écran verrouillé
- [ ] #6 Désactiver, se déconnecter ou supprimer le compte arrête les envois vers l'appareil
- [ ] #7 La page de confidentialité décrit ce qui est gardé et par où passent les envois avant la mise en production
- [ ] #8 Des tests couvrent l'activation, le refus et l'envoi, sans service réel
- [ ] #9 Un clic sur la notification ouvre le résultat, ou en cas d'erreur la page d'analyse avec la cause et la possibilité de relancer
- [ ] #10 Fermer ou recharger la page n'arrête pas l'analyse : elle va à son terme, s'enregistre, et son résultat se retrouve à la réouverture
- [ ] #11 La fin d'une analyse, réussie ou en erreur, est notifiée quand la page d'analyse n'est pas à l'écran ou n'a pas le focus (autre page, autre onglet ou application, page fermée), et pas quand l'utilisateur la regarde
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
30/12/2026 : le responsable du projet indique que fermer la page annule l'analyse (voir la tâche sur l'interruption). À confirmer avant de développer : cela contredit les critères #9 et #10, qui prévoient une notification page fermée.

30/12/2026 : point tranché, fermer la page n'arrête pas l'analyse. La note précédente ne s'applique plus.
<!-- SECTION:NOTES:END -->
