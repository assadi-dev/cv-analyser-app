---
id: TASK-24
title: Préparer la mise en ligne des deux dépôts
status: To Do
assignee: []
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-29T13:00:22Z'
labels:
  - config
  - api
  - front
  - mise-en-ligne
milestone: m-0
dependencies:
  - TASK-22
  - TASK-23
  - TASK-25
  - TASK-28
  - TASK-29
priority: medium
type: task
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
L'API garde les CV sur le disque : chez un hébergeur sans disque durable, ils disparaîtraient au redémarrage. Ses clés secrètes ne sont pas dans git et doivent être fournies par l'hébergeur. Ollama en local n'est pas accessible depuis un serveur. L'application et l'API doivent être déployées ensemble.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 L'hébergement des deux parties est choisi et noté dans une décision
- [ ] #2 Les clés secrètes des deux parties sont fournies sans fichier dans les dépôts, et diffèrent de celles utilisées en local
- [ ] #3 Les CV importés survivent à un redémarrage
- [ ] #4 Les migrations des deux côtés passent au déploiement
- [ ] #5 Les adresses de retour Google et les origines autorisées sont celles du site en ligne
- [ ] #6 Le sort des anciens comptes LinkedIn est décidé
- [ ] #7 La licence du son de réussite est vérifiée
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vu dans TASK-27 : le Procfile de l'API lance uvicorn avec --forwarded-allow-ips="*", qui prend la première adresse de X-Forwarded-For. Un visiteur peut l'écrire lui-même et échapper à la limite de tentatives. À restreindre au mandataire de l'hébergeur. Côté web, better-auth n'accepte qu'une adresse unique dans X-Forwarded-For, ou exige advanced.ipAddress.trustedProxies. WEB_SERVER_KEY est à régler sur les deux services.

E-mails (repris de TASK-25) : choisir le fournisseur SMTP, renseigner SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD, MAIL_FROM et WEB_APP_URL (adresse https du site), puis vérifier un envoi réel avec scripts/try_email.py.
<!-- SECTION:NOTES:END -->
