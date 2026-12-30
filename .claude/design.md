# Design de MatchCV

Ce document décrit le design livré par la refonte de décembre 2026. Le code fait foi : chaque section renvoie au fichier où se change la valeur. Les textes et le comportement de chaque page sont dans `audit/maquette.md`, les choix et leurs raisons dans `backlog/decisions`.

## En bref

- Interface claire et ludique : fond lavande en dégradé, titres manuscrits, accent violet `#7C3AED`. Il n'y a pas de thème sombre.
- shadcn/ui posé sur **Base UI** (`@base-ui/react`). Radix n'est plus installé.
- Tous les boutons sont en relief. Une seule exception : le bouton du menu mobile.
- Icônes Lucide, coches rondes.
- Pas de 3D, de pâte à modeler, d'expérience à gagner ni de décor illustré : ces pistes ont été écartées.

## Logo

Deux triangles arrondis qui se touchent et se lisent comme un M, avec la tranche violet foncé des boutons. La forme est écrite dans `src/lib/logo.ts`. Après un changement, redessiner les fichiers : `node scripts/logo.mjs`.

| Besoin | Fichier |
|---|---|
| Dans l'interface, avec le nom | `layout/Logo` (le symbole seul : `layout/LogoMark`) |
| Fond clair, transparent | `public/logo/logo.svg` et `.png` |
| Fond sombre ou violet, transparent | `public/logo/logo-clair.svg` et `.png` |
| Onglet, application installée | `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `public/icons/` |
| Lien partagé | `src/app/opengraph-image.tsx`, avec les polices de `src/assets/fonts` |

## Couleurs

Source : `:root` et `@theme` dans `src/app/globals.css`. Une teinte se change là, une seule fois. Dans les composants, utiliser les noms Tailwind, jamais un code hexadécimal.

| Classe | Valeur | Usage |
|---|---|---|
| `primary` / `primary-hover` | `#7C3AED` / `#6D28D9` | Action principale, icône de carte, coche |
| `secondary` / `secondary-foreground` | `#EDE9FE` / `#5B21B6` | Fond d'un choix actif, page courante |
| `foreground` | `#0F172A` | Texte |
| `muted-foreground` | `#5B6478` | Texte secondaire, texte d'exemple d'un champ |
| `muted` | `#F5F3FF` | Fond discret, survol d'un bouton blanc |
| `card`, `popover` | `#FFFFFF` | Cartes, listes, modales |
| `border` | `#E4DFFA` | Ce qui sépare |
| `input` | `#8F80D0` | Bordure d'un champ : 3,4 pour 1 sur blanc |
| `contour` | `#D5CDF6` | Bordure d'un bouton blanc |
| `ring` | `#8B5CF6` | Anneau de focus |
| `destructive` | `#E7000B` | Erreur d'un champ |

**Tons.** Six tons existent en trois versions, `bg-*` (point), `bg-*-light` (fond) et `text-*-text` (texte) : `neutral`, `info`, `purple`, `success`, `warning`, `danger`. Le point ne porte jamais seul une information. L'ambre signale ce qui reste à faire ou ce qui a échoué, il ne décore pas.

**Statuts d'une candidature** (`candidatures/_lib/statuses.ts`) :

| Statut | Ton | Fond de colonne |
|---|---|---|
| À envoyer | `neutral` | `bg-kanban-to-send` |
| Envoyée | `info` | `bg-kanban-sent` |
| Entretien | `purple` | `bg-kanban-interview` |
| Acceptée | `success` | `bg-kanban-accepted` |
| Refusée | `danger` | `bg-kanban-rejected` |

**Fond de page.** `--fond-page` est peint sur `body`. `WarmBackground` fait monter une lumière chaude derrière la page selon la progression, de 0 à 1.

Les contrastes sont vérifiés par `src/__tests__/styles/foundations.test.ts` : 4,5 pour 1 pour un texte, 3 pour 1 pour une bordure de champ et le focus. Y ajouter tout nouveau couple de texte et de fond.

## Typographie

Source : `src/app/fonts.ts`.

- **Shantell Sans** pour `h1`, `h2`, `h3` et les grands chiffres (`font-heading`).
- **Nunito** pour le reste (`font-sans`). Boutons en `font-extrabold`.

| Élément | Taille |
|---|---|
| Titre de page | `text-3xl`, puis `md:text-4xl` |
| Titre d'une carte de connexion, son texte | `text-2xl` puis `md:text-3xl`, `text-sm` |
| Titre de carte | `text-lg` |
| Texte courant | 16 px |
| Texte dans une carte, aide | `text-sm` |
| Champ | 15 px, 16 px au doigt : en dessous, iOS agrandit la page |

## Mise en page

- `AppShell` : barre en haut, contenu de 1 240 px au plus, marges de 16 px puis 32 px à partir de 768 px. C'est la page qui défile.
- Barre toujours visible. Un fond blanc descend derrière elle au défilement.
- Sous 1 024 px, les liens passent dans un menu. Le logo est à gauche, le bouton du menu tout à droite. Le menu glisse de la gauche vers la droite et le bouton devient la croix qui le referme.
- 16 px entre les cartes, 24 px entre les grandes zones.
- Aucune page ne défile en largeur, de 360 à 1 440 px. Seul le tableau des candidatures défile dans son cadre.

## Boutons

Source : `src/components/ui/button-variants.ts`, utilisé par `Button`.

Le relief est une ombre pleine sous le bouton : `--tranche` donne sa hauteur, `--relief` sa couleur. Le bouton la recouvre quand on l'enfonce.

| Variante | Usage |
|---|---|
| `primary` | L'action principale. Une seule par zone |
| `outline`, `ghost` | Bouton blanc, pour tout le reste |
| `secondary` | Fond lavande |
| `danger` | Suppression |

| Taille | Hauteur |
|---|---|
| `sm`, `icon-sm` | 40 px, 44 px au doigt |
| `md`, `icon` | 44 px |
| `lg` | 52 px |
| `icon-xs` | 32 px, pour l'intérieur d'un champ. Seule sa zone tactile grandit |

- `loading` montre une icône qui tourne et désactive le bouton.
- Laisser au moins 12 px entre deux boutons empilés : la tranche dépasse en dessous.
- Un lien qui a l'allure d'un bouton reste un lien : `<Link className={buttonVariants({ size: "lg" })}>`.
- L'icône `Zap` est réservée à l'analyse d'une offre.

## Composants

Chercher ici avant d'en écrire un.

| Besoin | Composant |
|---|---|
| Carte simple, carte avec titre | `ui/Card`, `layout/SectionCard` |
| Titre de page | `layout/PageHeader` |
| Page vide ou en erreur | `layout/PageMessage` |
| Bloc qui n'a pas chargé | `layout/LoadError`, avec « Réessayer » |
| Chargement | `ui/skeleton`, visible après 200 ms seulement |
| Modale | `ui/Modal` avec `useModal` |
| Panneau à droite | `ui/sheet` |
| Message en bas de l'écran | `useToast`, avec « Annuler » si le geste est réversible |
| Champ de formulaire | `ui/form` avec `input`, `textarea`, `select`, `checkbox`, `switch`, `slider` |
| Champ avec suggestions, valeur libre | `ui/suggest-input` |
| Bouton dans un champ | `ui/input-group` |
| Changer de vue | `ui/segmented`, plat : il ne déclenche rien |
| Choix court | `ui/pills`, en relief |
| Choix illustré par une coche | `ui/toggle-tiles` |
| Étapes d'un formulaire | `steps/Stepper`, `steps/StepTransition` |
| Import d'un CV | `cv/CvDropzone` |
| Offre en Markdown | `offer/OfferText` |
| Étiquette | `ui/Badge` |
| Part d'un total | `ui/meter-bar`, avec le chiffre écrit à côté |
| Conversation | `ui/message-scroller`, `ui/message`, `ui/bubble`, `ui/trace` |

**Modale.** `locked` bloque le clic à côté et Échap. `locked="outside"` laisse Échap, pour une modale qui demande avant de perdre une saisie. `alert` sert à une question à laquelle il faut répondre : Échap vaut non.

**Arrondis.** 15 px pour un champ ou un bouton, 14 px pour une carte (`rounded-xl`), 16 px pour une modale (`rounded-2xl`), rond complet pour une étiquette.

**Ajouter un composant shadcn.** `components.json` garde le style `new-york-v4`, qui livre des versions Radix. Prendre la version Base UI du composant, ou l'écrire sur `@base-ui/react`, puis reprendre les classes de cette page.

## Mouvement

- Bouton : 100 ms. Menu et fiche : 240 ms. Barre du haut : 320 ms. Fond chaud : 1,2 s.
- Page de connexion : les deux slogans se suivent, 6 s chacun, avec le bouton pause de l'exemple. Sans l'animation, le premier reste seul.
- Le système peut demander moins de mouvement. `globals.css` coupe alors les animations CSS et `MotionProvider` celles de `motion/react`.
- Confettis en passant une candidature à Entretien, trois salves et un son à Acceptée. Le son se coupe dans les paramètres.

## Accessibilité

- Sous 1 024 px ou au doigt, une cible fait au moins 44 px. La variante `doigt:` agrandit le contrôle, `zone-tactile` agrandit seulement la zone qui répond (l'élément doit être positionné).
- Le focus se voit partout : la règle est globale, ne pas la retirer d'un composant sans la remplacer.
- Quand le contenu change sans changer de page, déplacer le focus avec `focusVisible` (`src/lib/focus.ts`).
- Un bouton sans texte a un `aria-label`. Une icône décorative a `aria-hidden`.
- Une erreur dit ce qui s'est passé et comment en sortir.

## Textes

- Français, vouvoiement, phrases courtes. Un bouton nomme son action : « Lancer l'analyse », « Ajouter une candidature ».
- Pas de « lumières à allumer » ni d'autre image à décoder.
- Un état vide donne le bouton qui permet d'en sortir.
