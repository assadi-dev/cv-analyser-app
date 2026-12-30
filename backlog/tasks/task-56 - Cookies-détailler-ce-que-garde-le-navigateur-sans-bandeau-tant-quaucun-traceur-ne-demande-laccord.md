---
id: TASK-56
title: >-
  Cookies : détailler ce que garde le navigateur, sans bandeau tant qu'aucun
  traceur ne demande l'accord
status: To Do
assignee: []
created_date: '2026-12-30T00:01:42Z'
labels:
  - front
  - mise-en-ligne
dependencies: []
references:
  - TASK-23
documentation:
  - >-
    https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/que-dit-la-loi
priority: low
type: docs
ordinal: 48100
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Demande du 30/12/2026 : faut-il gérer le consentement aux cookies ? Aujourd'hui, non. L'application n'a ni publicité, ni mesure d'audience, ni contenu tiers intégré, et les pages ouvertes aux visiteurs ne déposent aucun cookie. Après connexion, il reste les cookies de session (et celui du parcours Google), et dans le stockage local le choix « Rester connecté », le son des candidatures et les réponses données aux mots manquants d'une analyse. La CNIL exempte de consentement les traceurs d'authentification, de sa sécurité et de personnalisation d'interface attendue, et recommande d'informer de leur existence. La page de confidentialité le dit, mais en trois phrases, sans liste.

Un bandeau deviendrait nécessaire avec une mesure d'audience non exemptée, de la publicité ou un contenu tiers qui dépose des traceurs : la demande d'accord se ferait alors avant tout dépôt, avec un refus aussi simple que l'acceptation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La page de confidentialité liste chaque cookie et chaque élément du stockage local, avec son rôle et sa durée, d'après ce qui est constaté dans le navigateur
- [ ] #2 Une décision note l'absence de bandeau et ce qui obligerait à en ajouter un
- [ ] #3 Le texte est validé par le responsable du projet
<!-- AC:END -->
