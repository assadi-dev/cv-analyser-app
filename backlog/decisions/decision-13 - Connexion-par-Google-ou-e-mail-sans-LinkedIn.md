---
id: decision-13
title: Connexion par Google ou e-mail, sans LinkedIn
date: '2026-12-27T14:57:36Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Les pages actuelles proposent Google, LinkedIn et l'e-mail. Elles affichent aussi des témoignages non vérifiés et un lien « Mot de passe oublié » sans effet.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Google et l'e-mail seulement : la connexion par LinkedIn est supprimée. L'inscription demande quatre champs et l'accord aux conditions. Les règles du mot de passe se cochent pendant la saisie. Le formulaire est à gauche, un exemple de résultat à droite.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Retirer LinkedIn de lib/auth.ts, des deux pages et des variables d'environnement.
- Prévoir le cas des comptes déjà créés avec LinkedIn.
- Écrire les conditions d'utilisation et la politique de confidentialité.
- Sans « Mot de passe oublié », un compte par e-mail peut devenir inaccessible. À ajouter dès que l'application enverra des e-mails.
- Concerne TASK-5.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Garder LinkedIn, la confirmation du mot de passe et le titre professionnel à l'inscription.
<!-- SECTION:ALTERNATIVES:END -->

