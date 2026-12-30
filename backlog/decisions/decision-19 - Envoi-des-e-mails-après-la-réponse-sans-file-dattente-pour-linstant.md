---
updated_date: '2026-12-28T23:41:54Z'
id: decision-19
title: Envoi des e-mails après la réponse, sans file d'attente pour l'instant
date: '2026-12-28T23:41:34Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Un serveur SMTP peut mettre plusieurs secondes à répondre. La personne ne doit pas attendre l'envoi de l'e-mail. TASK-40 fournit l'envoi (MailService), mais aucun parcours ne l'utilise encore.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- L'API vérifie la demande, répond, puis envoie l'e-mail en arrière-plan avec `BackgroundTasks` de FastAPI, en deux ou trois essais.
- Quand la demande n'a pas d'autre résultat que l'e-mail, la réponse est `202 Accepted` avec un message qui dit qu'elle est prise en charge.
- Les messages de l'API sont toujours en anglais. L'application web affiche son propre texte en français.
- Le message ne dit jamais si un compte existe. Pour « mot de passe oublié » : `If an account exists for this email, a reset link will be sent.` La recherche du compte se fait elle aussi en arrière-plan, pour que le temps de réponse ne le révèle pas.
- Plus tard, Celery avec Redis remplacera `BackgroundTasks`. Le moment reste à fixer. Les réponses de l'API ne changeront pas.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Seules les erreurs connues avant la réponse sont renvoyées : demande invalide (422), trop de demandes (429), base indisponible (500). Un échec du SMTP n'apparaît que dans les logs.
- Jusqu'à Celery, un e-mail en cours d'envoi est perdu si le serveur redémarre. C'est acceptable pour un lien que la personne peut redemander, moins pour l'alerte « mot de passe modifié ».
- Celery demandera d'héberger un Redis persistant et un worker en plus de l'API. Les analyses de CV pourront aussi y passer.
- Redis ne devra jamais contenir le lien de réinitialisation : seulement le type d'e-mail et l'utilisateur, le lien étant créé au moment de l'envoi.
- Concerne TASK-25, TASK-29 et TASK-24.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Attendre l'envoi dans la requête : plus de 10 secondes possibles si le SMTP est lent.
- Répondre 200 : laisserait croire que l'e-mail est parti.
- Celery et Redis dès maintenant : deux services à héberger pour peu d'e-mails.
- File d'attente dans une table Postgres : pas de service en plus, mais une boucle d'envoi maison à maintenir, et Celery servirait aussi à d'autres traitements.
<!-- SECTION:ALTERNATIVES:END -->

