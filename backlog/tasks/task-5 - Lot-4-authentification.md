---
id: TASK-5
title: 'Lot 4 : authentification'
status: To Do
assignee: []
created_date: '2026-12-26T21:19:12Z'
updated_date: '2026-12-27T16:10:43Z'
labels:
  - refonte
dependencies:
  - TASK-2
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: high
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Les pages de connexion et d'inscription ne sont pas utilisables au clavier et affichent des contenus non vérifiés. La maquette les simplifie : Google ou e-mail, sans LinkedIn, et quatre champs à l'inscription.

À régler avant la mise en ligne : le sort des comptes créés avec LinkedIn, et les deux pages liées aux conditions, qui n'existent pas.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Critique 2 : la case des conditions fonctionne au clavier
- [ ] #2 Tous les champs ont un nom accessible
- [ ] #3 LinkedIn n'est plus proposé et son fournisseur est retiré de la configuration
- [ ] #4 Les règles du mot de passe se cochent pendant la saisie
- [ ] #5 Les erreurs s'affichent sous chaque champ et le focus va au premier champ à corriger
- [ ] #6 Une adresse déjà utilisée renvoie vers la connexion, et les autres erreurs ne sont pas présentées comme un compte existant
- [ ] #7 Les conditions d'utilisation et la politique de confidentialité sont de vrais liens
- [ ] #8 Une session expirée est expliquée sur la page de connexion
- [ ] #9 Après l'inscription, une page propose de régler le service d'IA, avec Plus tard pour passer
- [ ] #10 Ollama est présélectionné en développement et masqué en production
- [ ] #11 À la première connexion, rien n'est enregistré tant que le test de connexion échoue
<!-- AC:END -->
