---
updated_date: '2026-12-28T02:11:32Z'
title: 'Première connexion : métier et service d''IA proposés, jamais imposés'
id: decision-15
date: '2026-12-27T16:10:43Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Un nouveau compte arrive sans service d'IA réglé. L'API prend Ollama en local par défaut, ce qui échoue sur un serveur sans Ollama. Elle connaît six services et n'accepte pas d'autre adresse.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
- Un nouveau compte n'a aucun service d'IA, ni modèle, ni adresse, en développement comme en production.
- À l'arrivée sur le dashboard, une fenêtre propose le métier s'il n'est pas renseigné, puis le service d'IA. Chaque étape peut être passée ; une fois passée, la fenêtre ne revient pas toute seule.
- Le modèle et la clé API sont facultatifs. Un service auquel il manque un modèle, ou une clé nécessaire, est signalé comme incomplet.
- En production, Ollama est masqué.
- Un service « Personnalisé » est proposé ici et dans les Paramètres : endpoint, clé API facultative et modèle.
- Le modèle du service personnalisé se saisit librement. Les modèles annoncés par l'adresse ne sont que des suggestions.
- Tant que le service d'IA est absent ou incomplet, un bandeau l'indique en haut du dashboard et de Candidatures. Il ne se masque pas, et le contenu de la page reste affiché.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Un seul composant pour les champs de cette fenêtre et ceux des Paramètres.
- L'API doit accepter un service custom compatible avec OpenAI, et tout nom de modèle.
- En production, l'API doit refuser les adresses privées et locales, et ne pas suivre les redirections vers elles.
- Changer l'endpoint oblige à ressaisir la clé, pour ne pas l'envoyer à un autre serveur.
- L'analyse et le chat doivent dire ce qui manque quand le service n'est pas réglé.
- Concerne TASK-5, TASK-6, TASK-9, TASK-31 et TASK-32.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Choisir le modèle du service personnalisé dans une liste fermée, ou laisser l'utilisateur découvrir le réglage dans les Paramètres.

Version du 27 décembre 2026, remplacée le 28 : une page /bienvenue après l'inscription, Ollama présélectionné en développement, et rien d'enregistré tant que le test échoue.
<!-- SECTION:ALTERNATIVES:END -->

