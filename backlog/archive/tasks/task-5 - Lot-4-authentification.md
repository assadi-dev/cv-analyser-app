---
id: TASK-5
title: 'Lot 4 : authentification'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:12Z'
updated_date: '2026-12-27T20:14:12Z'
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
- [x] #1 Critique 2 : la case des conditions fonctionne au clavier
- [x] #2 Tous les champs ont un nom accessible
- [x] #3 LinkedIn n'est plus proposé et son fournisseur est retiré de la configuration
- [x] #4 Les règles du mot de passe se cochent pendant la saisie
- [x] #5 Les erreurs s'affichent sous chaque champ et le focus va au premier champ à corriger
- [x] #6 Une adresse déjà utilisée renvoie vers la connexion, et les autres erreurs ne sont pas présentées comme un compte existant
- [x] #7 Les conditions d'utilisation et la politique de confidentialité sont de vrais liens
- [x] #8 Une session expirée est expliquée sur la page de connexion
- [x] #9 Après l'inscription, une page propose de régler le service d'IA, avec Plus tard pour passer
- [x] #10 Ollama est présélectionné en développement et masqué en production
- [x] #11 À la première connexion, rien n'est enregistré tant que le test de connexion échoue
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pages connexion et inscription refaites selon S31 à S36 : pages serveur, formulaires dans (auth)/_components, erreurs traduites depuis les codes de better-auth.
2. LinkedIn retiré de lib/auth.ts, des pages et de .env.local.example.
3. Session expirée : les routes de l'app renvoient le 401 de l'API, puis /login?session=expiree. L'adresse de retour n'accepte que les pages de l'application.
4. Compte créé avant la synchronisation avec l'API, et non l'inverse.
5. Page /bienvenue selon S59 à S66, champs partagés avec les Paramètres (TASK-9).
6. API, branche à part : tester un réglage sans l'enregistrer, service custom compatible OpenAI, adresses privées refusées en production.
7. Pages /conditions et /confidentialite : textes attendus du propriétaire du projet.
8. Tests, puis contrôle dans Chrome de 360 à 1440 px.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Contrôles : Chrome 360, 375, 820, 1024 et 1440 px (aucun débordement, aucun champ sans nom, cibles tactiles), construction de production et mode développement, 120 chargements sans erreur d hydratation, 472 tests réussis sur 474 (2 échecs useSSE antérieurs, sous Node 26). Faux serveur : ni la vraie API, ni Google, ni un téléphone réel.

Trouvé en route : react-hook-form watch() reste figé avec le compilateur React hors du composant qui appelle useForm. useWatch partout dans ce lot, gardé par src/__tests__/lib/form-watch.test.ts.

Reste avant la mise en ligne : textes de /conditions et /confidentialite, sort des comptes LinkedIn, déployer l application avant ou avec l API.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Connexion et inscription refaites selon la maquette, sans LinkedIn, utilisables au clavier. Page /bienvenue pour régler le service d'IA (test avant enregistrement, Ollama en développement seulement). Session expirée expliquée. API, branche feat/custom-ai-provider : service personnalisé, test d'un réglage non enregistré, adresses privées refusées en production, adresse du serveur transmise aux analyses. Vérifié dans Chrome de 360 à 1440 px avec un faux serveur ; 472 tests sur 474 (2 échecs useSSE antérieurs). Reste : textes légaux, comptes LinkedIn, déploiement de l'application avant ou avec l'API.
<!-- SECTION:FINAL_SUMMARY:END -->
