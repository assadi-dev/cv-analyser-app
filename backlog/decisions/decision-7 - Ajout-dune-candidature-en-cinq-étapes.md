---
id: decision-7
title: Ajout d'une candidature en cinq étapes
date: '2026-12-27T11:06:47Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
L'application a déjà un assistant en trois étapes. Une modale à une seule étape a été essayée en maquette, puis refusée.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Cinq étapes : L'offre, Votre CV, Entreprise, Contacts, Notes. L'étape CV propose la liste des CV enregistrés et une zone de dépôt. Les notes sont facultatives.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Le code de CandidatureWizardModal est conservé et complété.
- Taille maximale du CV proposée : 5 Mo, contre 2 Mo dans cette modale aujourd'hui.
- Quitter avec une saisie en cours demande confirmation.
- Concerne TASK-7.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Une seule étape. Trois étapes, avec le CV à côté de l'offre.
<!-- SECTION:ALTERNATIVES:END -->

