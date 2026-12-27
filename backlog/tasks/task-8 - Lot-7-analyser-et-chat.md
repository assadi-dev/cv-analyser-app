---
id: TASK-8
title: 'Lot 7 : analyser et chat'
status: Done
assignee:
  - '@claude'
created_date: '2026-12-26T21:19:14Z'
updated_date: '2026-12-27T22:00:46Z'
labels:
  - refonte
dependencies:
  - TASK-3
  - TASK-4
references:
  - audit/inspection.md
  - audit/maquette.md
documentation:
  - doc-1
priority: high
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Page Analyser et assistant IA.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Critique 3 : import du CV au clavier sur Analyser
- [x] #2 Le focus entre dans le chat à son ouverture
- [x] #3 Une analyse interrompue garde le CV et l'offre et peut être relancée
- [x] #4 Une clé d'IA refusée mène au réglage de la clé
- [x] #5 Un PDF illisible est signalé sous le champ CV
- [x] #6 Une réponse du chat perdue peut être redemandée sans ressaisir la question
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. API : une panne du service d'IA arrête l'analyse au lieu d'afficher des scores et des conseils inventés. L'événement error donne le code (clé refusée, service injoignable, etc.), le service et l'étape. L'analyse arrêtée est effacée et la candidature garde la précédente.
2. API : les mots manquants sont classés par fréquence dans l'offre avant la coupe à 15. Une question reposée au chat après une réponse perdue n'est pas enregistrée deux fois.
3. Application : un seul store pour le CV, l'offre, l'analyse en cours et la panne. Il survit au passage par Paramètres.
4. Écrans : préparer, en cours, panne, ouverture, résultats, chat (vue dans l'adresse, le bouton Retour du navigateur ramène aux résultats).
5. Conseil d'une demande : tiré de la recommandation IA qui cite le mot, sinon un texte neutre. L'API ne donne pas de conseil par mot. Les réponses (ajouté, pas pratiqué) sont gardées dans le navigateur, par analyse.
6. Chat : focus, réponse perdue redemandée sans ressaisie, ligne proposée avec Copier la ligne.
7. Retirer les composants remplacés et file-upload.tsx. Tests, contrôle dans Chrome de 360 à 1440, mise à jour de audit/maquette.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Vérifications :
- API : 575 tests passent. Application : 536 tests passent, compilation réussie.
- Chrome avec une fausse API : parcours complets à 1440 et 390, écrans à 1440, 1024, 820 et 360. Aucun débordement horizontal, zones tactiles de 44 px au moins.
- AC1 : Tab va de la liste des CV au champ de fichier, avec un contour visible.
- AC2 : focus dans la question sur ordinateur, sur le titre au doigt.
- AC3 et AC4 : clé refusée, lien vers /parametres?section=ai, retour, relance avec le même fichier et la même offre.
- AC5 : message sous le champ CV, focus sur le champ, même fichier refusé.
- AC6 : la question repart telle quelle avec la conversation en cours, une seule bulle.

Corrigé au passage : une conversation rouverte ne chargeait que ses 20 premiers messages.

Reste : src/components/kokonutui/file-upload.tsx n'est plus utilisé mais appartient à root, sa suppression est refusée.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
La page Analyser et le chat suivent la maquette, de 360 à 1440 px.

Une panne du service d'IA arrête l'analyse et dit pourquoi, au lieu d'afficher des scores inventés. Le CV et l'offre sont gardés, y compris après un passage par les Paramètres. Une réponse du chat perdue se redemande d'un bouton.

Limites : l'API ne donne pas de conseil par mot, il est repris des recommandations IA. Les réponses aux demandes restent dans le navigateur. L'API et l'application doivent être déployées ensemble.
<!-- SECTION:FINAL_SUMMARY:END -->
