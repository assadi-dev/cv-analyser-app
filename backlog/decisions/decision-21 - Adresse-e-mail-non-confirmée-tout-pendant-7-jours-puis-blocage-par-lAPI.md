---
id: decision-21
title: 'Adresse e-mail non confirmée : tout pendant 7 jours, puis blocage par l''API'
date: '2026-12-29T14:28:03Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Rien ne prouve qu'une personne possède l'adresse avec laquelle elle s'inscrit. Il faut décider ce qu'elle peut faire avant de l'avoir confirmée (TASK-29).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Un compte créé par e-mail utilise toute l'application pendant 7 jours. Un bandeau demande de confirmer l'adresse et permet de recevoir un nouveau lien.
- Passé 7 jours, l'API refuse tout (403 `EMAIL_NOT_VERIFIED`) sauf : lire son profil, redemander le lien, se connecter, se déconnecter et supprimer son compte.
- Le lien est valable 24 heures et ne sert qu'une fois. Il ouvre une page avec un bouton : certaines messageries ouvrent les liens toutes seules, ce qui confirmerait l'adresse à la place de la personne.
- Un compte Google est déjà confirmé. Choisir un nouveau mot de passe avec le lien reçu par e-mail confirme aussi l'adresse.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- La personne à qui appartient l'adresse peut reprendre un compte créé par quelqu'un d'autre, avec « Mot de passe oublié ».
- La date limite est dans le jeton d'accès : l'API ne relit la base que lorsqu'elle est dépassée.
- Une adresse mal saisie ne se corrige pas encore : il faut supprimer le compte et le recréer.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Rien avant la confirmation : bloque dès le départ une personne dont l'e-mail tarde ou part dans les indésirables.
- Tout sauf les analyses : bloque la première analyse, la raison principale de s'inscrire.
- Tout, sans limite : laisse des comptes avec de fausses adresses.
<!-- SECTION:ALTERNATIVES:END -->

