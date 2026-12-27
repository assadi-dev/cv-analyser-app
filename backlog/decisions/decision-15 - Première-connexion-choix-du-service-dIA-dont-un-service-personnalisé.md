---
id: decision-15
title: 'Première connexion : choix du service d''IA, dont un service personnalisé'
date: '2026-12-27T16:10:43Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Un nouveau compte arrive sans service d'IA réglé. L'API prend Ollama en local par défaut, ce qui échoue sur un serveur sans Ollama. Elle connaît six services et n'accepte pas d'autre adresse.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Après l'inscription, une page invite à régler le service d'IA. « Plus tard » mène au dashboard du premier jour.
- En développement, Ollama est présélectionné avec http://localhost:11434. En production, rien n'est présélectionné et Ollama est masqué.
- Un service « Personnalisé » est proposé ici et dans les Paramètres : endpoint, clé API facultative et modèle.
- Le modèle du service personnalisé se saisit librement. Les modèles annoncés par l'adresse ne sont que des suggestions.
- À la première connexion, rien n'est enregistré tant que le test échoue.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Un seul composant pour les champs de cette page et ceux des Paramètres.
- L'API doit accepter un service custom compatible avec OpenAI, et tout nom de modèle.
- En production, l'API doit refuser les adresses privées et locales, et ne pas suivre les redirections vers elles.
- Changer l'endpoint oblige à ressaisir la clé, pour ne pas l'envoyer à un autre serveur.
- L'application doit connaître l'environnement et savoir si un service est réglé.
- Concerne TASK-5, TASK-6 et TASK-9.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Choisir le modèle du service personnalisé dans une liste fermée, ou laisser l'utilisateur découvrir le réglage dans les Paramètres.
<!-- SECTION:ALTERNATIVES:END -->

