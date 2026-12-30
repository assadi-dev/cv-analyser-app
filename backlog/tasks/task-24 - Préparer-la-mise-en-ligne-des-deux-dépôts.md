---
id: TASK-24
title: Préparer la mise en ligne des deux dépôts
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-28T00:12:02Z'
updated_date: '2026-12-29T20:27:14Z'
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
references:
  - decision-22
  - decision-23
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
- [x] #1 L'hébergement des deux parties est choisi et noté dans une décision
- [x] #2 Les clés secrètes des deux parties sont fournies sans fichier dans les dépôts, et diffèrent de celles utilisées en local
- [x] #3 Les CV importés survivent à un redémarrage
- [x] #4 Les migrations des deux côtés passent au déploiement
- [x] #5 Les adresses de retour Google et les origines autorisées sont celles du site en ligne
- [x] #6 Le sort des anciens comptes LinkedIn est décidé
- [x] #7 La licence du son de réussite est vérifiée
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vu dans TASK-27 : le Procfile de l'API lance uvicorn avec --forwarded-allow-ips="*", qui prend la première adresse de X-Forwarded-For. Un visiteur peut l'écrire lui-même et échapper à la limite de tentatives. À restreindre au mandataire de l'hébergeur. Côté web, better-auth n'accepte qu'une adresse unique dans X-Forwarded-For, ou exige advanced.ipAddress.trustedProxies. WEB_SERVER_KEY est à régler sur les deux services.

E-mails (repris de TASK-25) : choisir le fournisseur SMTP, renseigner SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD, MAIL_FROM et WEB_APP_URL (adresse https du site), puis vérifier un envoi réel avec scripts/try_email.py.

État de la v1 (29/12/2026) : Dokploy, build Heroku, branche main ; API sur une adresse temporaire sslip.io, /health répond en version 0.1.0.

À vérifier sur le VPS : montage pour uploads et secrets, base PostgreSQL utilisée, déploiement automatique de main. Ne pas fusionner feat/redesign avant.

Comptes v1 : ceux créés par e-mail passent par « Mot de passe oublié » ; le délai de confirmation part de created_at, donc les anciens comptes non confirmés seraient mis en pause dès la mise en ligne.

Dockerfile écrits (non commités) : API dans cv-analyser-api/docker/Dockerfile (contexte = racine du dépôt, Tesseract fra+eng), web à la racine de cv-analyser-app (sortie standalone, scripts/migrate.mjs au démarrage). Testés en local (arm64) avec une base jetable : migrations des deux côtés au démarrage, inscription via le site, pages en 200, volume uploads conservé après redémarrage. Corrigé au passage : next build échouait sur /confirmer-adresse et /nouveau-mot-de-passe (Suspense manquant). Section « Deploying » dans les deux README. Restent à vérifier sur le VPS : construction sur son architecture, base et journal de migration drizzle de la v1, montages, déploiement automatique, domaines.

Décision du 29/12/2026 (decision-23) : mise en ligne sur une base neuve, sans reprise de données. La répétition des migrations sur une copie et le sort des comptes existants, LinkedIn compris, n'ont plus d'objet.

E-mails en production : SMTP de Gmail (smtp.gmail.com, port 587, STARTTLS) avec un mot de passe d'application, saisi dans Dokploy. MAIL_FROM est la même adresse Gmail que SMTP_USERNAME.

Son de réussite (candidature-acceptee.mp3) : vient de Pixabay, d'après le propriétaire du projet. Licence lue le 29/12/2026 (https://pixabay.com/service/license-summary/) : usage commercial permis, sans crédit obligatoire ; redistribution du fichier seul interdite. Page d'origine du son à noter.

Clés de production différentes de celles en local (confirmé par le responsable du projet). Conservation d'un CV après redéploiement vérifiée.

Migrations des deux côtés passées au déploiement (confirmé par le responsable du projet).

Connexion Google vérifiée sur le site en ligne par le responsable du projet.
<!-- SECTION:NOTES:END -->
