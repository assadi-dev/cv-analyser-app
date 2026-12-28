---
id: TASK-24
title: Préparer la mise en ligne des deux dépôts
status: To Do
assignee: []
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-28T00:12:26Z'
labels:
  - config
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-14
  - TASK-22
  - TASK-23
priority: medium
type: task
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'API lit sa clé privée et garde les CV sur le disque. Ces fichiers ne sont pas dans git : chez un hébergeur sans disque durable, la connexion ne marcherait pas et les CV disparaîtraient au redémarrage. Ollama en local n'est pas accessible depuis un serveur. L'application et l'API doivent être déployées ensemble.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'hébergement des deux parties est choisi et noté dans une décision
- [ ] #2 La clé privée est fournie à l'API sans fichier dans le dépôt
- [ ] #3 Les CV importés survivent à un redémarrage
- [ ] #4 Les migrations des deux côtés passent au déploiement
- [ ] #5 Les adresses de retour Google et les origines autorisées sont celles du site en ligne
- [ ] #6 Le sort des anciens comptes LinkedIn est décidé
- [ ] #7 La licence du son de réussite est vérifiée
<!-- AC:END -->
