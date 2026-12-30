# Inspection UI/UX de cv-analyser-app

Date : 26 décembre 2026. Objet : préparer la refonte visuelle sur la version courante de shadcn/ui en conservant les couleurs.

Les chemins sont relatifs à `src/`. `D/` désigne `app/(dashboard)/`.
**[V]** = vu ou mesuré (navigateur ou calcul). **[C]** = déduit du code.

**Méthode.** Copie temporaire du projet, sans `.env`, authentification du layout contournée et 4 routes API remplacées par des données fictives. Contrôle à 1440 et 375 px.

**Non vérifié :** backend réel, connexion, résultats d'analyse et chat avec messages, section IA des paramètres (la copie renvoyait vers /login), glisser-déposer du kanban, lecteur d'écran, performance des animations. `tsc` et `vitest` non lancés, aucun code n'ayant changé.

## 1. Problèmes

### Critiques (une tâche est bloquée)
1. **Mobile inutilisable** [V]. La barre latérale fait 220 px à toutes les largeurs ; à 375 px le contenu est tronqué et les titres se chevauchent. `components/layout/Sidebar.tsx:28-33`, `D/layout.tsx:26`.
2. **Inscription impossible au clavier** [V]. La case des conditions est un `div` cliquable, absent de l'ordre de tabulation. `app/(auth)/register/page.tsx:443-461`. « Conditions d'utilisation » et « Politique de confidentialité » (`:457,459`) ne sont pas des liens.
3. **Import d'un nouveau CV impossible au clavier sur Analyser** [V] pour `display:none`. `D/analyser/_components/CvUploadCard.tsx:84-102`. Même défaut sur la zone du formulaire de candidature, un `div onClick` : `D/candidatures/_components/forms/CandidatureForm/CVUploadZone.tsx:115-128` [C].
4. **Modales non accessibles.** `components/ui/Modal.tsx:57-111` : pas de `role="dialog"`, le focus reste sur le bouton déclencheur, 36 éléments restent focalisables derrière [V]. Échap ferme même avec `lockBackdrop` (`:42-49`), donc la saisie de l'assistant de candidature peut être perdue, contrairement à `CLAUDE.md` [C].

### Élevés
5. **Styles shadcn absents ou cassés.**
   - Une `border` sans couleur prend la couleur du texte, `#0F172A` [V] (popover, select, menus).
   - `--card-spacing` et `--radius` ne sont pas définis [V] : le pied du chat a un padding de 0 (`components/ui/Card.tsx:105,115`).
   - `animate-in` et `zoom-in-95` n'existent pas dans le CSS [V] (`tw-animate-css` absent).
   - `bg-secondary` et `bg-card` ne sont pas générés [V].
6. **Contrastes sous WCAG AA** (ratios calculés ; corrections proposées, non appliquées).

| Couple | Ratio | Où | Proposition |
|---|---|---|---|
| `#94A3B8` sur blanc / `#F8FAFC` | 2,56 / 2,45 | métadonnées, placeholders, en-têtes de table | `#64748B` (4,76 / 4,55) |
| `#64748B` sur `#F1F5F9` | 4,34 | fonds gris | `#475569` |
| `#D97706` sur `#FEF3C7` / blanc | 2,86 / 3,19 | scores et alertes | `#B45309` (4,51 / 5,02) |
| `#059669` sur `#D1FAE5` / blanc | 3,32 / 3,77 | succès, mots-clés | `#047857` (4,84 sur clair) |
| `#F87171` sur `#FEE2E2` / `#FEF2F2` | 2,26 / 2,53 | `DataSection.tsx:33,57`, `DeleteAccountModal.tsx:55` | `#B91C1C` |
| `#EF4444` sur blanc / blanc sur `#EF4444` | 3,76 | force du mot de passe, `destructive` | `#B91C1C` (6,47) |
| `#FBBF24` / `#10B981` sur blanc | 1,67 / 2,54 | libellés « Moyen » et « Fort », `register/page.tsx:27,39` | tons texte ci-dessus |
| `#64748B` sur le dégradé sombre | 3,55 à 4,19 | panneaux login et inscription | `#94A3B8` (6,84) |
| Blanc sur violet + blanc 20 % | 3,98 | compteur « Toutes » | pastille blanche, texte `#7C3AED` |
| Bordure `#E2E8F0` sur blanc (3:1 requis) | 1,23 | champs, interrupteur éteint | `#64748B` (4,76), à arbitrer |
| Anneau de focus violet à 30 % | 1,59 | champs des formulaires | violet plein (5,70) |
| Blanc sur les couleurs fournisseurs | 2,54 à 4,47 | `ProviderBadge.tsx:15` | texte `#0F172A` sauf Ollama |

7. **Contrôles sans effet** [C].
   - `D/parametres/_components/DataSection.tsx:37` : Exporter, Supprimer les analyses, Réinitialiser.
   - `D/parametres/_components/Profil/ProfilAvatar.tsx:18` : Changer la photo.
   - `D/candidatures/_components/FilterBar/FilterBar.tsx:14-19` : Trier, Filtres.
   - `app/(auth)/login/page.tsx:210` : Mot de passe oublié.
   - `D/dashboard/_components/DashboardClient.tsx:30-33` : « Revoir ».
   - `D/candidatures/_components/CandidaturesClient.tsx:53-55` : « Voir ».
   - `.../CandidatureForm/SourceSection.tsx:103` : ouvrir le lien.
   - `D/analyser/_components/ChatBot/ChatPanel.tsx:79` : « Agrandir » ferme le chat.
   - `D/parametres/_components/ParametresClient.tsx:21` : favoris jamais enregistrés.
8. **Formulaires sans noms accessibles.**
   - Les 6 champs texte de l'inscription ont un `label` non associé [V] ; même chose au login (`:179,207`).
   - Les champs entreprise, poste, contacts, lien et fiche de poste n'ont qu'un placeholder ou un titre en `<p>` [C].
   - Boutons icône sans nom : afficher le mot de passe [V] (`login:229`, `register:381,417`), `ApiKeyField.tsx:36`, `ContactsSection.tsx:86`.
9. **Focus supprimé ou trop faible** [C] : `Topbar.tsx:72` (`focus:outline-none`), `SearchInput.tsx:16`, `components/ui/combobox.tsx:97`, `ContactsSection.tsx:78`, `SourceSection.tsx:101`. Login et inscription ne changent que la couleur de bordure [V].
10. **États d'erreur trompeurs ou absents.** Les compteurs du dashboard affichent 0 quand le chargement échoue [V]. Pas d'état d'erreur sur la liste des candidatures, les CV ni le profil [C].
11. **Liste des candidatures.**
    - Valeur brute « hybrid » affichée [V] (`CandidaturesTableRow.tsx:38`).
    - Aucun onglet « Refusée » [V] (`_lib/status-tabs.config.ts:3-8`).
    - « Toutes » affiche le total du filtre actif (`StatusTabs.tsx:28-37`) [C].
    - Colonnes Score et ATS toujours vides.
    - Grille de `div` sans sémantique de tableau, largeur minimale de 1100 px (`CandidaturesTable.tsx:58`).
    - La pagination s'arrête aux 5 premiers numéros (`CandidaturesPagination.tsx:17`).
12. **Chat.**
    - À l'ouverture le focus tombe sur `body` [V].
    - Sur mobile le panneau s'ajoute en bas de page (`AnalyserClient.tsx:107-164`) [C].
    - Le panneau mesure 299 px et une seule suggestion est visible [V].
    - La fenêtre flottante de `ChatBot.tsx:21-55` n'est jamais rendue [C].

### Moyens
13. **Mouvement réduit** [C]. Seul `StepTransition.tsx:39` le respecte avec motion. Non couverts : `ChatThread.tsx:98-102` (translation), `CandidatureStepper.tsx:75`, les boucles `animate-spin`, `animate-pulse` et `pulse-soft` (`globals.css:209`), sans variante `motion-reduce:`.
14. **Couleurs hors tokens.** `app/layout.tsx:21` : `richColors` de Sonner impose sa propre palette. Palette Tailwind par défaut dans `D/dashboard/_lib/columns.config.ts:42-81`, `BoardCard.tsx:55-65`, `Topbar.tsx:110`, `CvUploadCard.tsx:85,116`. Nombreux hex en dur dans les formulaires [C].
15. **Sémantique** [C] : pas d'`aria-current` (navigation, onglets, pagination), titres de carte en `span` (`Card.tsx:49`), pas de lien d'évitement, menu utilisateur sans Échap ni flèches (`Topbar.tsx:69-121`).
16. **Kanban** [C] : instructions et annonces en anglais, avec les identifiants internes comme `to_send` (`components/ui/kanban.tsx:479-640`). Aucune alternative au glissement pour la souris ou le tactile (WCAG 2.5.7).
17. **Cibles et tailles** : actions de ligne à 28 px (`RowActionButton.tsx:41`), icônes œil à 14 px, texte de 9 à 11 px fréquent.
18. **Double envoi** [C] : `components/ui/Button.tsx:34` (`disabled ?? loading`) laisse le bouton actif pendant le chargement dès que `disabled={false}`, par exemple sur la suppression de compte.
19. **Icône écrasée** [V] sur « Données & Confidentialité » (`SettingsNav.tsx:32`).

### Textes
- Tutoiement et vouvoiement mêlés [V] : `Topbar.tsx:10-11`.
- « Offres enregistrées » et « offres analysées » se contredisent (`StatsSection.tsx:14-16`).
- La couleur verte dépend de la présence du mot « cours » (`StatsCard.tsx:45`).
- « Sauvegarder » et « Enregistrer » coexistent ; « Providers » à traduire ; « Revoir » est ambigu.
- Limite de CV à 5 Mo sur Analyser, 2 Mo dans les candidatures.
- « Glisser-déposez » annoncé sur Analyser sans gestionnaire de dépôt [C].
- « Karim B., ingénieur recruté chez Airbus » (`register/page.tsx:216-219`) : témoignage à confirmer ou retirer.

### Hors périmètre, à signaler
- La recherche ne filtre que la page chargée (`CandidaturesClient.tsx:32-41`).
- Toute erreur d'inscription contenant « email » devient « un compte existe déjà » (`register/page.tsx:138-139`).

## 2. Proposition

### Direction
Même identité, plus calme et plus lisible. Barre latérale sombre, fond `#F8FAFC`, cartes blanches. Le dégradé est réservé à l'action principale, à la navigation active et au logo. Une seule recette par élément (champ, carte, badge, état vide, erreur), à la place des classes recopiées par écran.

### Tokens hors couleurs
- **Typographie** : Inter via `next/font`. Échelle 12 / 13 / 14 / 16 / 18 / 22 px, 12 au minimum, champs à 16 px sur mobile. Graisses 400 à 700, 800 ou 900 pour le score seulement. Chiffres tabulaires.
- **Espacements** : grille de 4. Marge de page 16 / 24 / 32, cartes 20, sections 24.
- **Rayons** : tokens actuels conservés, `--radius: 8px`. Contrôles 8, éléments internes 10, cartes 14, modales 16.
- **Ombres** : `card`, `md` au survol et pour les menus, `modal`, `primary`.
- **Cibles** : 40 px au bureau, 44 px au tactile.
- **Focus** : contour violet de 2 px, décalé de 2 px.
- **Mouvement** : 150 à 200 ms, `MotionConfig reducedMotion="user"` global, `motion-reduce:` sur les boucles.
- **Variables shadcn** : `card`, `secondary`, `sidebar-*` définies comme alias `var(...)` des tokens existants, sans nouvel hex.

### shadcn/ui
Version courante 4.24.1, déjà dans les dépendances. **Ne pas lancer `add` tel quel** [V] : un `--dry-run` sur la copie annonce 9 fichiers écrasés, dont `Button`, `Card`, `Badge` et `Switch` (le disque ignore la casse), et 16 variables CSS ajoutées à `globals.css`. Chaque composant passera par `--diff`, avec report manuel.

Je propose de **rester sur Radix**, même si Base UI est le défaut depuis juillet 2026 : les composants existants reposent dessus.

| Actuel | Cible |
|---|---|
| `Modal` | `dialog` et `alert-dialog`, `useModal` conservé |
| Sidebar maison | `sidebar` avec `sheet` sur mobile |
| Menu utilisateur | `dropdown-menu` |
| Champs en HTML brut | `field`, `input`, `input-group`, `checkbox` |
| `Button`, `Card`, `Badge`, `Switch` | versions courantes avec variantes actuelles |
| Table en `div` | `table` et `pagination`, TanStack conservé |
| Onglets de statut | `toggle-group` |
| Barres, squelettes, chargeurs, alertes, états vides | `progress`, `skeleton`, `spinner`, `alert`, `empty` |

### Lots, dans l'ordre
0. **Fondations** : alias de tokens, bordure et focus par défaut, variables manquantes, police, mouvement réduit, Sonner, corrections de contraste validées.
1. **Primitives** : bouton (avec le correctif du point 18), champs, case, select, badge, carte.
2. **Superpositions** : dialog, alert-dialog, menu, popover, tooltip (critique 4).
3. **Layout** : barre latérale mobile et barre du haut (critique 1).
4. **Authentification** (critique 2).
5. **Dashboard** : statistiques, kanban, annonces en français.
6. **Candidatures** : table, cartes sur mobile, assistant (critique 3, côté formulaire).
7. **Analyser et chat** (critique 3).
8. **Paramètres**.
9. **Nettoyage** et mise à jour de `.claude/design.md`. Aucun import applicatif trouvé pour `Switch`, `tabs`, `dropdown-menu`, `marker`, `scroll-area`, `attachment`, `CvUploadCardUi` (seul utilisateur de `file-upload`), `kokonutui/file-upload`, `pulsating-dots`.

Décision du 26 décembre 2026 : les critiques 1 à 4 sont corrigées dans la refonte, sans correctif séparé.

## 3. Décisions attendues
1. Appliquer les corrections de contraste ? La bordure des champs est à décider à part, car elle change nettement l'aspect. `#B45309` et `#047857` sont de nouvelles valeurs, qui dérogent à « aucun hex modifié ».
2. Kanban : garder les teintes Tailwind actuelles ou passer aux hex de `design.md`, légèrement différents ?
3. Radix conservé ?
4. Inter, ou police système ?
5. Contrôles sans effet : les masquer, ou les désactiver avec « bientôt disponible » ? Les implémenter sort du périmètre.
6. Vouvoiement partout ?
7. Le témoignage « Karim B. » est-il réel ?
8. Accord pour installer `tw-animate-css` et les dépendances des composants shadcn ?
9. L'onglet « Refusée », le menu « Déplacer vers » et les états d'erreur font-ils partie de la refonte ?
10. Supprimer les composants inutilisés après vérification des tests ?

## Captures

Données fictives. La pastille « N » en bas à gauche est l'outil de développement de Next.js.

- [Dashboard, 1440 px](captures/dashboard-1440.png)
- [Analyser, 1440 px](captures/analyser-1440.png)
- [Modale d'ajout de candidature](captures/modale-candidature.png)
- [Candidatures, 375 px](captures/candidatures-375.png) : critique 1
- [Inscription, 375 px](captures/inscription-375.png)
