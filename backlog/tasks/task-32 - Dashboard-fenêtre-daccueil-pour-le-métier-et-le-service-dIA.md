---
id: TASK-32
title: 'Dashboard : fenêtre d''accueil pour le métier et le service d''IA'
status: To Do
assignee: []
created_date: '2026-12-28T01:24:04Z'
labels:
  - front
milestone: m-0
dependencies:
  - TASK-31
priority: high
type: feature
ordinal: 14060
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Après l'inscription, la page /bienvenue demande seulement le service d'IA, et le métier n'est demandé nulle part. L'utilisateur préfère arriver directement sur le dashboard, où une fenêtre lui propose de compléter ces réglages sans l'y obliger. Elle remplace la page /bienvenue (decision-15).

Les champs du service d'IA existent déjà dans `src/components/ai-provider` et servent aussi aux Paramètres.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Après une inscription, on arrive sur le dashboard et la fenêtre s'ouvre
- [ ] #2 La première étape demande le métier, seulement s'il n'est pas renseigné ; la seconde le service d'IA, seulement s'il n'est pas réglé
- [ ] #3 Le modèle et la clé sont facultatifs
- [ ] #4 Chaque étape peut être passée, et la croix ferme la fenêtre ; ce qui est déjà validé est gardé
- [ ] #5 Une fenêtre passée ne revient pas toute seule ; l'étape du dashboard sur le service d'IA la rouvre
- [ ] #6 Un service incomplet est signalé sur le dashboard et dans les Paramètres, qui montrent ce qui est déjà enregistré
- [ ] #7 L'analyse et le chat disent quoi compléter et y mènent
- [ ] #8 La page /bienvenue n'existe plus et son adresse mène au dashboard
- [ ] #9 La fenêtre s'utilise au clavier et sur mobile
<!-- AC:END -->
