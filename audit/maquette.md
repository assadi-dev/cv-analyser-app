# Maquette de la refonte : directions et décisions

Ce document sert à reproduire la maquette en code. Il consigne ce qui a été validé, ce qui a été écarté et ce qui reste à décider.

- **Maquette** : [MatchCV, refonte](https://claude.ai/artifact/8qZdNzH4trwRVghnuF8gmq) (privée, visible par son propriétaire)
- **Dernière mise à jour** : 31 décembre 2026
- **Voir aussi** : [inspection UI/UX](inspection.md), qui liste les défauts à corriger pendant la refonte
- **Suivi** : les décisions et l'état des vues sont aussi dans Backlog (`backlog decision list`, `backlog doc view doc-1`)

## État des pages

| Page | État | Écrans de référence |
|---|---|---|
| Analyser, résultats, chat | Contenu validé sur la première version. Version shadcn affichée, sans validation explicite | S1 à S4, S7 |
| Dashboard | **Validé**, vue B | S9, S10, S6 pour la modale |
| Candidatures | **Validé** | S11 à S22 |
| Paramètres | **Validé** | S23 à S30 |
| Connexion, inscription | **Validé** | S31 à S36 |
| Chargement, erreurs, premier jour | **Validé** | S37 à S58 |
| Fenêtre d'accueil, service d'IA à compléter | **Validé** | S67 à S74 |
| Suivi de l'analyse dans la barre | **Validé** | S75 à S83 |
| Service d'IA personnalisé | **Validé** | S63, S25 et S30 |

Les écrans S5 et S8 montrent la vue A du dashboard, non retenue. Les écrans 1 à 11, sans « S », sont la première version : ne pas les reproduire. Les écrans S59 à S62, S65 et S66 montrent la page « Première connexion », remplacée le 28 décembre 2026 par la fenêtre d'accueil.

## Direction retenue

Une interface chaleureuse et un peu ludique, construite avec les composants shadcn/ui sur Base UI.

- Fond clair en dégradé doux, sans image ni décor.
- Tous les boutons en relief, qui s'enfoncent au clic.
- Progression montrée par des checks circulaires.
- Icônes Lucide uniquement.
- Vouvoiement, phrases courtes.

### Ce qui a été écarté

| Piste | Décision |
|---|---|
| Pâte à modeler, points d'expérience | Refusés |
| 3D animée | Refusée |
| Décor illustré, bougies, image de fond | Refusés, remplacés par un dégradé et des checks circulaires |
| Vocabulaire des « lumières » | Retiré de tous les textes |
| Radix dans la maquette | Remplacé par Base UI |
| Kanban sur le dashboard | Déplacé dans Candidatures. Le dashboard est réservé aux statistiques |
| Blocs « Vos CV » et compétences manquantes sur le dashboard | Retirés : une offre peut recevoir un nouveau CV. Remplacés par la répartition des offres |

## Fondations

### Couleurs

En place dans `src/app/globals.css` depuis TASK-1. Les teintes de marque reprennent celles de l'application.

- Les pastilles et colonnes de statut utilisent `neutral`, `info`, `purple`, `danger` et `success`, chacun avec `-light` (pastille) et `-text`.
- Dans l'application, `bg-warning` est l'ambre vif des points (`#FBBF24`). L'ambre clair de la maquette s'écrit `bg-warning-light text-warning-text`.

```css
:root {
  --radius: .625rem;
  --background: #FFFFFF;
  --foreground: #0F172A;
  --card: #FFFFFF;
  --card-foreground: #0F172A;
  --popover: #FFFFFF;
  --popover-foreground: #0F172A;
  --primary: #7C3AED;
  --primary-hover: #6D28D9;
  --primary-foreground: #FFFFFF;
  --secondary: #EDE9FE;
  --secondary-foreground: #5B21B6;
  --muted: #F5F3FF;
  --muted-foreground: #5B6478;
  --accent: #EDE9FE;
  --accent-foreground: #5B21B6;
  --border: #E4DFFA;
  --input: #8F80D0;   /* bordure des champs */
  --contour: #D5CDF6; /* bordure des boutons blancs et des éléments décoratifs */
  --ring: #8B5CF6;
  --destructive: oklch(.577 .245 27.325);
  --warning: #FEF3C7;
  --warning-foreground: #92400E;
  --relief-fort: #4C1D95; /* tranche du bouton principal */
  --relief-doux: #C4B5FD; /* tranche des boutons blancs */
}
```

`--contour` s'ajoute aux variables shadcn : la déclarer dans `@theme inline` avec `--color-contour: var(--contour)`. `--input` donne 3,4 pour 1 sur blanc, au-dessus du minimum de 3 pour un contrôle.

L'ambre (`--warning`) signale ce qui reste à ajouter au CV. Il ne sert pas de décoration.

**Statuts de candidature**

| Statut | Libellé | Point | Texte | Pastille | Fond de colonne |
|---|---|---|---|---|---|
| `to_send` | À envoyer | `#64748B` | `#334155` | `#E8ECF2` | `#E9EDF4` |
| `sent` | Envoyée | `#3B82F6` | `#1D4ED8` | `#DBEAFE` | `#E0ECFF` |
| `interview` | Entretien | `#8B5CF6` | `#5B21B6` | `#EDE9FE` | `#E6DEFF` |
| `accepted` | Acceptée | `#10B981` | `#065F46` | `#D1FAE5` | `#DBF7E9` |
| `rejected` | Refusée | `#EF4444` | `#B91C1C` | `#FEE2E2` | `#FFE6E6` |

Les couples texte et fond mesurés vont de 4,6 à 8,7 pour 1, au-dessus du minimum de 4,5.

### Fond de page

Deux couches derrière le contenu, sur toute la hauteur de la page :

```css
.page  { background: linear-gradient(180deg, #F8F7FF 0%, #EFEBFF 55%, #E3E9FF 100%); }
.chaud { background: linear-gradient(180deg, rgba(253,232,243,0) 0%, #FDE8F1 34%, #FFE9D9 62%, #FEF3C7 100%);
         transition: transform 1.2s cubic-bezier(.3,.8,.3,1); }
```

La couche chaude monte quand l'utilisateur progresse : demandes couvertes sur Analyser, objectif de la semaine sur Dashboard et Candidatures. Elle se déplace avec `translateY`, de 100 % (rien de fait) à 30 % (objectif tenu).

### Typographie

- **Titres et grands chiffres** : Shantell Sans, 700.
- **Texte** : Nunito, 400 à 800. Boutons en 800.
- À charger avec `next/font/google`.
- Titre de page 30 px sur mobile, 36 px à partir de 768 px. Titre de carte 18 px. Texte courant 16 px, texte de carte 14 px.
- Chiffres en `tabular-nums`.

### Mise en page

- Largeur maximale de 1 240 px, marges de 16 px sur mobile et 32 px à partir de 768 px.
- 16 px entre les cartes.
- Vérifiée de 360 à 1 440 px, sans défilement horizontal de la page.

### Taille des contrôles

Sous 1 024 px, ou sur un écran tactile, tout contrôle offre une zone d'au moins 44 sur 44 px. Seuls les liens placés dans une phrase font exception. Sur ordinateur, les tailles ne changent pas.

```css
@custom-variant doigt { @media (width < 64rem), (pointer: coarse) { @slot; } }
```

- **Le contrôle grandit** : petits boutons, pastille de statut, onglets, choix segmentés, bouton « Déplacer ».
- **Seule la zone tactile grandit**, avec un `::after` invisible : nom d'une entreprise, étapes de l'ajout, œil du mot de passe, cases à cocher.

### Mouvement

Validé le 31 décembre 2026 sur la [maquette du mouvement](https://claude.ai/artifact/GhxHnM5xQM2wBoHb7bmG7H) (privée), puis complété à l'écran pour les résultats et le dashboard.

Les durées et les courbes sont définies une seule fois, dans `src/app/globals.css`, et reprises par `src/lib/motion.ts` pour motion/react. Un test vérifie que les deux restent égaux.

| Durée | Classe | Usage |
|---|---|---|
| 100 ms | `duration-appui` | Un bouton qui s'enfonce |
| 160 ms | `duration-bref` | Tout ce qui se ferme, les menus |
| 240 ms | `duration-moyen` | Page, contenu, modale, fiche, onglet, ligne de liste |
| 320 ms | `duration-ample` | Barre du haut, graphiques, carte du kanban |
| 800 ms | `duration-compte` | Un score qui compte, avec sa barre |

- Courbe « douce » pour tout ce qui bouge. Courbe « rebond » pour les petites récompenses seulement (objectif coché, mot trouvé).
- **Page** : « Montée ». La nouvelle page remplace l'ancienne d'un coup, puis ses blocs montent à 40 ms d'écart, six au plus. La barre de navigation ne bouge pas.
- **Chargement** : le squelette s'efface sur place, sans que rien ne bouge une seconde fois. Il ne se joue qu'une fois : au premier chargement, pas en revenant sur une page déjà vue.
- **Données rafraîchies** : aucune animation ne se rejoue.
- **Listes et kanban** : ajouter, retirer, déplacer et trier se voient. Chercher et filtrer changent la liste sans mouvement. Une carte déposée à la souris reste où la main l'a posée.
- **Résultats, « Les demandes de l'offre »** : les pastilles montent l'une après l'autre, à 30 ms d'écart.
- **Résultats, carte du conseil** : l'étiquette, le titre et le texte entrent par la gauche, à 60 ms d'écart, puis les boutons apparaissent en fondu, l'un après l'autre, sans bouger. Le tout se rejoue à chaque clic sur une demande, même déjà choisie, et à chaque réponse.
- **Résultats, « Recommandations IA »** : la carte monte avec la page, ses conseils n'ont pas de mouvement propre.
- **Pages d'erreur, page introuvable, contenu qui ne se charge pas** : la carte monte, puis l'icône, le titre, le texte et les boutons montent l'un après l'autre, à 60 ms d'écart.
- **Scores** : ceux des résultats, et les trois chiffres de l'aperçu du dashboard seulement, comptent depuis 0.
- **Aucune attente** : un élément est tout de suite à sa place finale, on peut cliquer pendant qu'il arrive.
- `prefers-reduced-motion` coupe toutes les animations et transitions.

## Composants

### Bouton en relief

Style unique pour **tous** les boutons. L'effet vient d'une ombre pleine sous le bouton (`--tranche`), qui disparaît quand il descend au clic.

```tsx
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center font-extrabold whitespace-nowrap shadow-[0_var(--tranche)_0_var(--relief)] transition-[translate,box-shadow,background-color] duration-appui outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/60 active:translate-y-(--tranche) active:shadow-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [--relief:var(--relief-fort)] hover:bg-primary-hover",
        outline: "border-2 border-contour bg-card text-accent-foreground [--relief:var(--relief-doux)] hover:bg-muted",
        secondary: "bg-secondary text-secondary-foreground [--relief:var(--relief-doux)] hover:bg-contour",
        ghost: "border-2 border-contour bg-card text-accent-foreground [--relief:var(--relief-doux)] hover:bg-muted",
        destructive: "border-2 border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] [--relief:#FCA5A5] hover:bg-[#FEE2E2]",
        link: "text-primary shadow-none underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 gap-2 rounded-[15px] px-4 text-[15px] [--tranche:4px] [&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-8 gap-1.5 rounded-[11px] px-2.5 text-xs [--tranche:2px] doigt:h-11 doigt:rounded-[14px] doigt:px-3.5 doigt:text-sm doigt:[--tranche:3px] [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 doigt:h-11 gap-1.5 rounded-[14px] px-3.5 text-sm [--tranche:3px] [&_svg:not([class*='size-'])]:size-4",
        lg: "h-13 gap-2.5 rounded-[18px] px-5 text-[17px] [--tranche:5px] [&_svg:not([class*='size-'])]:size-5.5",
        icon: "size-11 rounded-[15px] [--tranche:4px] [&_svg:not([class*='size-'])]:size-5",
        "icon-xs": "size-8 doigt:size-11 rounded-[11px] [--tranche:2px] [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-10 doigt:size-11 rounded-[14px] [--tranche:3px] [&_svg:not([class*='size-'])]:size-4.5",
        "icon-lg": "size-11 rounded-[15px] [--tranche:4px] [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)
```

- Une seule action principale violette par zone. Les autres boutons sont blancs.
- L'icône `Zap` est réservée à l'analyse d'une offre.
- Dans une pile, laisser au moins 12 px : la tranche dépasse sous le bouton.
- Dans l'application, les noms existants sont gardés : `primary` pour `default`, `danger` pour `destructive`, `md` pour `default`. Prop `loading` : icône qui tourne et bouton désactivé.
- Dans un champ (œil du mot de passe, ouvrir le lien), la taille `icon-xs` reste à 32 px et seule sa zone tactile grandit : à 44 px, le bouton dépassait du cadre.
- Un lien qui a l'allure d'un bouton reste un lien : `<Link className={buttonVariants({ size: "lg" })}>`. Ne pas passer par `Button` et `render` : Base UI l'annoncerait comme un bouton aux lecteurs d'écran.

### Autres éléments

| Élément | Règle |
|---|---|
| Champs et listes | 44 px de haut, coins de 15 px, bordure `--input` de 2 px, texte de 16 px dans Candidatures |
| Choix segmenté (Liste / Tableau, type de score) | `ToggleGroup` plat sur fond lavande, option active en blanc. Ce n'est pas un bouton d'action, donc pas de relief |
| Choix en pastilles (échéance, demandes de l'offre) | `ToggleGroup` en relief, enfoncé quand il est actif |
| Check circulaire | Plein violet avec `Check` si c'est fait, contour pointillé sinon. Sur Analyser, le pointillé est ambre |
| Carte | `Card` complet : en-tête, contenu, pied |
| Modale | `Dialog`. Échap et la croix la ferment, avec confirmation si une saisie est en cours dans l'ajout. Le focus revient au bouton d'origine |
| Modale dans le code | `Modal` (`src/components/ui/Modal.tsx`). `locked` : ni clic à côté ni Échap. `alert` : question à laquelle il faut répondre, Échap vaut non. La confirmation avant de perdre une saisie arrive avec TASK-7 |
| Fiche latérale | `Sheet` à droite, pleine largeur sur mobile |
| Confirmation d'un geste | Message en bas de l'écran, avec « Annuler » quand le geste est réversible |
| État vide | `Empty`, avec le bouton qui permet d'en sortir |

Dans la maquette, menus et modales reposent sur la balise `<dialog>`, à cause des limites de l'outil. En code, utiliser `Dialog` et `Sheet`.

## Navigation

- Barre horizontale en haut : Dashboard, Analyser, Candidatures, Paramètres. Elle remplace la barre latérale actuelle sur ordinateur.
- Elle reste visible au défilement. Un fond blanc descend derrière elle après 8 px et le logo rétrécit à 94 %.
- Sous 1 024 px, les liens passent dans un menu latéral qui s'ouvre depuis la gauche. Échap, un clic à côté ou un clic sur un lien le ferment. Le bouton du menu reste à sa place, tout à droite et au-dessus du voile : il se change en croix et referme le panneau. Le panneau n'a pas d'autre bouton de fermeture. En pied de panneau, « Se déconnecter » avec son icône, sans relief. Avec le bouton de l'avatar (bordure simple), ce sont les seuls boutons de l'application sans relief.
- L'avatar de l'utilisateur connecté (photo Google, sinon initiales) est dans la barre : à gauche du bouton du menu sous 1 024 px, tout à droite au-delà. Il ouvre un menu avec le nom, l'adresse et « Se déconnecter ».
- Dans le code : `AppShell` (barre et contenu), `PageHeader` (titre de page), `PageMessage` (page vide ou en erreur), dans `src/components/layout`. C'est la page qui défile, plus une zone à l'intérieur.
- Une seule page d'erreur, `src/app/error.tsx`. En ajouter une dans `(dashboard)` casse l'hydratation d'environ un chargement sur dix sans cache (Next 16.1.6).

**Suivi de l'analyse** (écrans S75 à S83, validés le 30 décembre 2026, TASK-58). Pendant une analyse, un indicateur prend la place du logo et du nom, sur toutes les pages. Le logo revient une fois la fin consultée.

| État | Aspect | Le clic mène |
|---|---|---|
| En cours | Blanc, sans relief, anneau et pourcentage | à l'analyse en cours |
| Résultat prêt | Violet en relief | au résultat |
| Échec | Ambre en relief | à l'écran qui en donne la cause |
| Interrompue, après un rechargement ou une fermeture de la page | Ambre en relief | au formulaire, avec une explication |

- Sur ordinateur, l'indicateur a la même largeur dans tous ses états : les liens ne bougent pas de l'un à l'autre. Sous 380 px, son texte raccourcit.
- Aucun message en bas de l'écran quand l'analyse se termine sur une autre page.
- **Confettis** (demandés le 30 décembre 2026), tons violets, une seule fois par analyse réussie : 60 autour du bouton quand « Résultat prêt » apparaît, puis 80 depuis la note quand le résultat s'affiche pour la première fois. Qui attend sur la page Analyser ne voit que ceux de la note. Aucun si le système demande moins d'animations.
- Une seule analyse à la fois. On peut préparer une autre offre pendant ce temps, mais pas la lancer.
- Après une interruption, le CV reste choisi et l'offre est à recoller. Elle revient d'elle-même si l'analyse partait d'une candidature.
- Le navigateur ne garde que des identifiants, l'état et un code d'erreur, effacés à la déconnexion.

## Pages

### Analyser

1. **Préparer** : choix d'un CV enregistré ou import d'un PDF, puis texte de l'offre. L'import fonctionne au clavier. Les erreurs s'affichent sous chaque champ.
2. **Analyse en cours** : quatre étapes, une barre de progression et les compétences trouvées au fur et à mesure.
3. **Résultats** :
   - score global, puis ATS, Compétences et Expérience ;
   - demandes de l'offre en pastilles. En choisir une affiche son conseil ;
   - deux réponses possibles : « C'est ajouté à mon CV » ou « Je ne l'ai pas pratiqué ». Les deux s'annulent ;
   - quatre recommandations IA, reprises de l'ancienne page de résultats ;
   - ajout de l'offre aux candidatures, et relance de l'analyse une fois tout traité.
4. **Chat** : sujet choisi parmi les demandes, questions suggérées, ligne de CV proposée avec « Copier la ligne », dictée et part de mémoire utilisée. Sur mobile, le bouton d'ouverture se réduit à son icône.

L'assistant ne pousse jamais à inventer une expérience : « Je ne l'ai pas pratiqué » est une réponse normale.

Précisions apportées en codant (TASK-8) :

- **Adresse** : l'analyse affichée et le chat sont dans l'adresse. Le bouton Retour du navigateur ramène du chat aux résultats.
- **Analyse arrêtée** : le CV et l'offre restent, même après un passage par les Paramètres. Le bouton principal dépend de la cause : vérifier la clé, régler le service d'IA, relancer ou changer de CV.
- **CV illisible** : signalé sous le champ CV, qui reçoit le focus. Le même fichier est refusé tant qu'un autre n'est pas choisi.
- **Focus à l'ouverture du chat** : dans la question sur ordinateur, sur le titre au doigt, pour que le clavier ne couvre pas les messages.
- **Réponse perdue** : « Réessayer » repose la même question, sans la ressaisir ni l'afficher deux fois.
- **Mots trouvés pendant l'analyse** : ils arrivent ensemble et apparaissent un par un, toutes les 80 ms, plus vite si la liste est longue (demandé le 30 décembre 2026). Leur place est réservée dès le début, pour que rien ne bouge.
- **Titre des résultats** : « Résultat de l'analyse », sans sous-titre, à la place du décompte des demandes (demandé le 30 décembre 2026).
- **Demandes nombreuses** : au-delà de huit demandes déjà couvertes, les autres attendent derrière « Voir les N autres ».

**Formulaire en deux étapes (TASK-11, demandé après la maquette).** Il remplace la carte unique dessinée au départ.

1. **Votre CV** : liste des CV enregistrés, absente s'il n'y en a pas, puis la zone de dépôt. Un PDF se glisse, se choisit ou se colle n'importe où dans la page. Il rejoint les CV enregistrés et devient celui de l'analyse.
2. **L'offre** : rappel du CV choisi, texte simple ou Markdown, bascule Écrire / Aperçu. La fiche d'une candidature affiche l'offre avec la même mise en forme.

Une candidature qui a déjà son CV ouvre directement la deuxième étape. Un CV illisible ramène à la première. L'étape, le CV et le texte restent si l'on quitte la page.

### Dashboard (vue B)

Page de statistiques, dans cet ordre :

1. **Bloc d'accueil** : une phrase sur la tendance et trois chiffres (envoyées, entretiens, score moyen). À droite, l'objectif et « Analyser une offre ».
2. **Évolution du score** : courbe par analyse, quatre scores au choix, ligne d'objectif. Se lit à la souris et avec les flèches gauche et droite.
3. **Rythme** : candidatures envoyées par semaine ou par mois, avec la ligne d'objectif.
4. **Parcours** : envoyées, entretiens, acceptées, et le taux de passage entre chaque étape.
5. **Répartition des offres** : zone géographique, plateforme, type de contrat. Les offres sans information sont comptées à part.

**Objectif**, défini dans une modale :

- un nombre de candidatures saisi au clavier ou avec + et −, par semaine (50 maximum) ou par mois (200 maximum) ;
- un score visé, de 50 à 100 ;
- une échéance : 1, 2 ou 3 mois, ou aucune ;
- une estimation du total et des entretiens attendus ;
- modification et suppression possibles.

Jusqu'à 8 candidatures, l'objectif s'affiche en checks circulaires. Au-delà, en barre.

### Candidatures

- **Deux affichages** des mêmes données : Liste (par défaut) et Tableau (kanban). La recherche et le contrat s'appliquent aux deux. Le tri n'existe que dans la Liste.
- **Liste** : entreprise, poste, score, date d'envoi, statut. Le statut se change sur la ligne. Sur mobile, chaque ligne devient un bloc.
- **Tableau** : cinq colonnes. L'ordre des cartes est manuel. Une carte se glisse vers une autre colonne ou à une autre place, et un trait montre où elle ira. Son bouton « Déplacer », utilisable au clavier et au doigt, propose les statuts, puis « Monter » et « Descendre ». Sur mobile, les colonnes défilent horizontalement.
- **Place d'une carte** : à l'endroit où on la dépose. Avec le bouton « Déplacer » ou à l'ajout, elle va en fin de colonne, comme le fait déjà l'API. Un changement de place s'annule et ne lance pas de confettis.
- **Fiche latérale** : ouverte par le nom de l'entreprise. Elle regroupe statut, score, documents, informations, modification et suppression, à la place des cinq icônes de chaque ligne.
- **Offre sans score** : le bouton « Analyser » prend la place du score.
- **Objectif de la semaine** repris en haut de page. Il avance quand une candidature passe à « Envoyée ».
- **Ajout en cinq étapes**, détaillé ci-dessous.
- **Confettis** quand une carte avance dans le tableau, détaillés ci-dessous.
- **Déplacement** annulable pendant 9 secondes. **Suppression** confirmée dans la fiche.
- **Déplacement refusé par le serveur** : la carte revient à sa place, et un message propose « Réessayer ». Il reste affiché jusqu'à la réponse.
- **Au doigt** : un appui de 250 ms prend la carte, un balayage fait défiler les colonnes.

#### Documents de la fiche

Trois lignes : L'offre, CV, Notes. Le texte est à gauche (titre et aperçu sur une ligne), le bouton tout à droite avec son icône.

| État | Bouton | Effet |
|---|---|---|
| Présent | « Voir », icône `Eye` | Le contenu s'ouvre dans la fiche, avec un bouton de retour |
| Absent | « Ajouter », icône `Plus` | Offre et CV : la modale s'ouvre sur la bonne étape. Notes : le champ s'ouvre dans la fiche |

- **Offre** : texte complet, « Modifier », et « Ouvrir l'annonce » si un lien est enregistré.
- **Lien de l'offre** (demandé le 31 décembre 2026) : une ligne dans les informations de la fiche. Le nom du site, qui ouvre l'annonce dans un nouvel onglet, ou « Ajouter le lien », qui ouvre la modale sur l'étape « L'offre ».
- **CV** : aperçu du PDF et « Changer de CV ». L'application affiche le vrai fichier. Si le navigateur n'affiche pas les PDF, comme sur la plupart des téléphones, elle montre son nom et « Ouvrir le fichier ».
- **Notes** : modifiables sur place, enregistrées pendant la saisie.
- Échap revient d'abord à la fiche, puis la ferme.
- Le texte de l'offre n'est renvoyé que par la lecture d'une seule candidature, pas par la liste. Le charger à l'ouverture de la fiche.

#### Modale d'ajout

L'assistant actuel (`CandidatureWizardModal`) est conservé, avec deux étapes de plus : le CV se sépare de l'offre, et les notes se séparent des contacts.

| Étape | Contenu | Obligatoire |
|---|---|---|
| 1. L'offre | Fiche de poste, lien de l'offre | Fiche de poste |
| 2. Votre CV | Liste des CV enregistrés, puis zone de dépôt | Rien |
| 3. Entreprise | Entreprise, ville, poste, statut, contrat, mode, plateforme, nom de l'offre | Entreprise et poste |
| 4. Contacts | Nom, puis téléphone ou e-mail. Plusieurs contacts possibles | Rien, mais un contact ajouté doit être complet |
| 5. Notes | Notes personnelles | Rien, étape facultative |

- **Étapes** : check circulaire si l'étape est faite, numéro sinon. On revient librement en arrière. « Suivant » vérifie l'étape avant d'avancer.
- **Zone de dépôt** : glisser, parcourir ou coller un PDF. Le fichier est importé aussitôt, rejoint les CV enregistrés et devient le CV choisi. Elle montre quatre états : repos, survol, import en cours, importé. Les erreurs de format ou de taille s'affichent dessous.
- **Clavier** : la zone de dépôt est un vrai champ de fichier, ce qui règle le critère 1 de TASK-7.
- **Taille maximale** : 5 Mo, comme sur Analyser. L'application limite cette modale à 2 Mo et l'API accepte 10 Mo par défaut.
- **Hauteur fixe** : la modale ne change pas de taille entre les étapes.
- **Quitter** : un clic à côté ne ferme rien. Échap, la croix ou « Annuler » demandent confirmation si une saisie est en cours.
- **Valeurs de départ** : contrat, mode et plateforme sur « À préciser ». CDI et LinkedIn choisis d'office fausseraient les statistiques.
- **Modification** : même modale, toutes les étapes accessibles, « Enregistrer » toujours visible. Elle s'ouvre sur « Entreprise ».

#### Confettis du tableau

Librairie : [`canvas-confetti`](https://github.com/catdad/canvas-confetti) 1.9.4, licence ISC, sans dépendance. Chargée au premier usage.

| Carte déposée dans | Effet |
|---|---|
| Entretien | Un tir de 80 confettis depuis la colonne, tons violets |
| Acceptée | Trois tirs espacés de 260 ms : 110 depuis la colonne, 90 depuis chaque bord, tons verts et violets. Un son l'accompagne |
| Autres colonnes | Rien |

- Les confettis partent quand le serveur a enregistré le changement, pas avant.
- Même effet avec le bouton « Déplacer », pour ne pas réserver la fête à la souris. Aucun effet depuis la vue Liste.
- « Annuler » arrête les confettis et le son.
- `disableForReducedMotion: true` coupe les confettis si le système demande moins d'animations.
- **Son** : [`sons/candidature-acceptee.mp3`](sons/candidature-acceptee.mp3), 1,8 s, 35 Ko, joué à 60 % du volume. Aucun minuteur : le fichier s'arrête seul. Une nouvelle carte acceptée le reprend au début. Le navigateur peut le bloquer avant la première interaction avec la page : ignorer cette erreur.
- Ce fichier est celui fourni par le propriétaire du projet (`freesound_community-tada-fanfare-a-6313.mp3`), sans modification.

### Paramètres

Cinq rubriques, une à la fois : Profil, CV, IA, Candidatures, Compte. Menu à gauche sur ordinateur, onglets en haut sous 1024 px. Un point violet signale une rubrique modifiée mais non enregistrée, et la saisie est gardée quand on change de rubrique.

- **Profil** : prénom, nom, titre professionnel (facultatif). « Enregistrer » s'active dès qu'un champ change.
- **CV** : liste avec « Mettre par défaut », renommer, supprimer (confirmation dans la ligne), et zone de dépôt (PDF, 5 Mo).
- **IA** :
  - choix du service, clé, modèle. La liste des modèles se filtre au clavier et accepte un nom libre ;
  - une clé enregistrée n'est jamais réaffichée : « Remplacer » ouvre un champ vide ;
  - changer de service prévient que la clé actuelle sera effacée ;
  - « Enregistrer et tester » remplace les deux boutons actuels. Sans modification, le bouton devient « Tester la connexion » ;
  - le modèle et la clé peuvent manquer : le service est enregistré, sa tuile porte « À compléter » et la page dit ce qui manque (S72) ;
  - langue des analyses et niveau des conseils, enregistrés au clic.
- **Candidatures** : plateformes favorites et son de réussite, enregistrés au clic.
- **Compte** : adresse et mode de connexion, déconnexion, effacement des candidatures, suppression du compte en écrivant SUPPRIMER.

La déconnexion est dans la rubrique Compte depuis TASK-9, et aussi dans le menu de l'avatar, dans la barre.

Contrôles actuels retirés, car ils n'ont aucun effet : « Changer la photo », export JSON et CSV, « Supprimer toutes les analyses », « Réinitialiser l'application ».

### Connexion et inscription

Deux colonnes sur ordinateur : le formulaire à gauche, un exemple de résultat à droite. L'exemple disparaît sous 1024 px. L'en-tête ne montre que le logo.

**L'exemple est animé** (écrans A1 à A11, validés le 29 décembre 2026, TASK-45). Six scènes en boucle de 31 s, sans son : préparer, analyse, résultat, chat, candidatures, dashboard. La scène des candidatures, demandée ensuite, n'a pas d'écran dans la maquette.

- Le film démarre sur le résultat, identique à la carte fixe : rien ne saute quand il prend sa place.
- Les éléments passent d'une scène à l'autre : les demandes trouvées montent former le résultat, le score va du résultat à l'en-tête du chat, puis à la carte de la candidature et à la courbe du dashboard.
- Dans le chat, le fil défile tout seul pour suivre le dernier message.
- Dans les candidatures, une carte glisse d'« Envoyée » à « Entretien », puis à « Acceptée ». Chaque dépôt lance les confettis de l'application, sans son. Sur une carte étroite, le tableau défile pour montrer la dernière colonne.
- Sous la carte : un bouton pause et le nom des scènes. Sur une carte étroite, seule la scène en cours est nommée.
- Le score s'écrit « 78 % », comme dans le reste de l'application depuis le 30 décembre 2026 (« sur 100 » auparavant).
- La carte fixe reste seule quand le système demande moins d'animations, ou si le film ne se charge pas.

- **Google ou e-mail**. La connexion par LinkedIn est supprimée, sur demande du propriétaire du projet : retirer aussi le fournisseur dans `lib/auth.ts` et ses variables d'environnement. Prévoir le cas des comptes déjà créés avec LinkedIn.
- **Connexion** : e-mail, mot de passe, « Rester connecté ». En cas de refus, le message ne dit pas lequel des deux est faux, et l'adresse saisie est conservée.
- **Inscription** : prénom, nom, e-mail, mot de passe, conditions. La confirmation du mot de passe laisse place au bouton qui l'affiche. Le titre professionnel se remplit dans Paramètres.
- **Règles du mot de passe** : 8 caractères, une majuscule, un chiffre. Chaque règle se coche pendant la saisie et remplace la barre de force.
- **Compte existant** : message avec un lien vers la connexion.
- **Erreurs** : sous chaque champ, après l'envoi. Le focus va au premier champ à corriger.
- **Conditions** : vraie case à cocher et vrais liens. Les deux pages liées restent à écrire.
- **Mot de passe oublié** : lien à droite de « Rester connecté ». On indique son adresse, puis l'écran répond la même chose que le compte existe ou non, et rappelle aux comptes Google qu'ils n'ont pas de mot de passe. Le lien reçu mène au choix du nouveau mot de passe, avec les mêmes règles qu'à l'inscription. Un lien expiré ou déjà utilisé propose d'en demander un autre.
- **Adresse à confirmer** : après une inscription par e-mail, un bandeau en haut de chaque page demande d'ouvrir le lien reçu, dit combien de jours il reste et permet de le renvoyer. Après 7 jours, un écran remplace les pages : recevoir un nouveau lien, se déconnecter ou supprimer le compte. Le lien ouvre une page avec un bouton « Confirmer mon adresse ».
- Retirés : le témoignage de « Karim B. » et la « note personnelle ».

### États de chargement, d'erreur et premier jour

Écrans S37 à S58. Règles communes :

- **Chargement** : des blocs `Skeleton` à la place des données seulement. Les titres et l'action principale s'affichent tout de suite. Les colonnes du graphique d'attente ont toutes la même hauteur, pour ne pas ressembler à un résultat. Teinte `--secondary`, car `--muted` ne se voit pas sur une carte blanche. En code, attendre 200 ms avant de les afficher.
- **Erreur** : composant `Empty` avec une icône, ce qui manque, puis « Réessayer ». Jamais 0 à la place d'un chiffre qui n'a pas pu être chargé.
- **Erreur partielle** : seule la carte concernée affiche le message. Le chiffre qui en dépend devient un tiret, avec la mention « indisponible ».
- **Focus** : après « Réessayer », il va au contenu de la page. Il ne doit pas se perdre avec le bouton qui disparaît.
- **Lecteurs d'écran** : `aria-busy` et un message de statut pendant le chargement, `role="alert"` pour une erreur.

| Cas | Comportement |
|---|---|
| Dashboard, premier jour | Trois étapes à cocher : service d'IA, CV, première offre. La suivante a le bouton plein. La carte Objectif est utilisable |
| Aucune candidature | Une invitation à ajouter la première. Recherche et filtres masqués |
| Statut non enregistré | La carte reste dans sa colonne d'origine. Le message ne se ferme pas seul et propose « Réessayer ». Les confettis attendent la confirmation du serveur |
| Analyse interrompue | L'étape en cause est marquée. Le CV et l'offre sont gardés |
| Clé d'IA refusée | L'action principale mène au réglage de la clé |
| PDF illisible | Retour au formulaire, erreur sous le champ CV, offre conservée |
| Réponse du chat perdue | La question reste dans la conversation, « Réessayer » redemande seulement la réponse |
| Session expirée | Message neutre sur la page de connexion |
| Page introuvable, page en erreur | `not-found.tsx` et `error.tsx`, absents de l'application aujourd'hui |

### Fenêtre d'accueil

Écrans S67 à S74, validés le 28 décembre 2026. Après l'inscription, on arrive directement sur le dashboard, où une fenêtre propose deux réglages : le métier, puis le service d'IA. Elle remplace la page « Première connexion » ; l'adresse `/welcome` mène au dashboard, comme l'ancienne, `/bienvenue`. Voir decision-15.

- **Étapes** : seulement ce qui manque. Quand il ne reste qu'un réglage, la fenêtre s'ouvre dessus, sans étapes numérotées.
- **Facultatif** : chaque étape a « Passer », et la croix ou Échap ferment la fenêtre. Ce qui est déjà validé est gardé. Un clic à côté ne ferme pas, pour ne pas perdre une clé qu'on vient de coller.
- **Une seule fois** : passée ou fermée, la fenêtre ne s'ouvre plus toute seule. L'étape 1 du premier jour et le bandeau la rouvrent.
- **Service d'IA** : mêmes champs que la rubrique IA des Paramètres. Rien n'est présélectionné. Sans clé ou sans modèle, le service est enregistré et la fenêtre dit ce qui manque.
- **Ollama** : masqué en production. L'appel part du serveur, où `localhost` désigne le serveur et non l'ordinateur de l'utilisateur. Un Ollama distant se règle avec « Personnalisé ».
- **Focus** : au champ ou à la première tuile à l'ouverture, à l'action suivante de la page à la fermeture.

**Bandeau jaune**, en haut du dashboard et de Candidatures tant que le service d'IA est absent ou incomplet. Il ne se masque pas. Le contenu de la page reste visible et utilisable dessous. Sur le dashboard, son bouton ouvre la fenêtre ; sur Candidatures, il mène à la rubrique IA des Paramètres. La maquette ne le montre que sur le dashboard rempli (S71) : sa présence le premier jour et sur Candidatures a été demandée ensuite et n'est pas dessinée.

**Analyse et chat** : ils disent ce qui manque (service, modèle ou clé) et mènent aux Paramètres.

**Service personnalisé**, ici et dans Paramètres :

- **Champs** : endpoint, clé API (facultative) et modèle. API compatible avec celle d'OpenAI.
- **Modèle** : champ de saisie, visible dès le choix du service. Le nom tapé est gardé tel quel, même s'il n'est pas annoncé par l'adresse. Une fois l'endpoint rempli, les modèles annoncés apparaissent en suggestions : Entrée garde le nom tapé, les flèches choisissent une suggestion.
- **Adresse** : `https` obligatoire, sauf pour `http://localhost` en développement. Changer l'adresse oblige à ressaisir la clé, pour ne pas l'envoyer à un autre serveur.

## Éléments natifs de la maquette

La maquette est du HTML figé, où le JavaScript de Base UI ne tourne pas. Ces éléments y sont refaits à la main. En code, prendre le composant shadcn et ne pas recopier le remplacement.

| Élément | Composant shadcn à utiliser |
|---|---|
| Modales d'ajout et d'objectif | `Dialog` |
| Suppression du compte, effacement des candidatures | `AlertDialog` |
| Fiche latérale, menu mobile | `Sheet` |
| Curseur du score visé | `Slider` |
| Interrupteur du son | `Switch` |
| Rester connecté, conditions | `Checkbox` |
| Recherche de modèle | `Combobox` |
| Messages en bas d'écran | `Toast` |
| Onglets de statut | `ToggleGroup` |
| Rubriques des Paramètres | Liens de navigation |

Le kanban et la zone de dépôt n'ont pas d'équivalent shadcn. Depuis TASK-7, le tableau est écrit avec `@dnd-kit/core` (`candidatures/_components/board`) et la zone de dépôt est un champ de fichier (`CvDropzone`). Analyser utilise la même zone depuis TASK-11 : `file-upload.tsx` n'est plus utilisé.

## Ce que l'API doit fournir

| Besoin de la maquette | Aujourd'hui |
|---|---|
| Statistiques du dashboard | Fait dans TASK-6 : `GET /stats/setup`, `/stats/applications`, `/stats/scores` |
| Date d'envoi et entretiens obtenus | Fait dans TASK-6 : chaque changement de statut est daté. Pour les candidatures d'avant, les dates sont estimées : envoi à la création, statut actuel à la dernière modification |
| Objectif de l'utilisateur | Fait dans TASK-6 : `GET`, `PUT` et `DELETE /goal` |
| Score dans la liste des candidatures | Fait dans TASK-7 : `GET /kanban` renvoie toutes les candidatures avec leur score et leur date d'envoi |
| Contrat et mode « À préciser » | Fait dans TASK-7 : `contract_type` et `work_mode` acceptent `null` |
| Recherche sur toutes les candidatures | Fait dans TASK-7 : les deux affichages lisent `GET /kanban` et filtrent sur place |
| Changer de modèle sans ressaisir la clé | Fait dans TASK-9. `PUT /preferences/ai-provider` accepte `keep_ai_key`, refusé pour un autre service ou une autre adresse. L'API ne renvoie plus la clé, même chiffrée, seulement `has_ai_key` |
| Plateformes favorites, son de réussite | Fait dans TASK-9, gardés dans le navigateur (`src/store/candidatureSettings.store.ts`). Ils ne suivent pas l'utilisateur d'un appareil à l'autre |
| CV par défaut après suppression de l'ancien | Fait dans TASK-9, côté API : le CV le plus récent prend sa place |
| Aperçu du CV dans la fiche | Fait dans TASK-7 : `GET /cvs/{id}/file`, réservé au propriétaire du CV |
| Cause d'une analyse interrompue | Fait dans TASK-8 : l'événement `error` donne `error_code`, `cause`, `provider` et `step`. Une panne du service d'IA arrête l'analyse, qui n'est pas enregistrée. Avant, elle affichait des scores et des conseils inventés |
| Conseil pour chaque demande | L'API n'en donne pas. L'application reprend la recommandation IA qui cite le mot, sinon un texte neutre. Un vrai conseil par mot demanderait de changer la consigne donnée à l'IA |
| Réponses aux demandes (ajoutée, pas pratiqué) | Gardées dans le navigateur depuis TASK-8, pour les 50 dernières analyses. Elles ne suivent pas sur un autre appareil |
| Première utilisation | Fait dans TASK-6 : `GET /stats/setup` dit si un service d'IA a été réglé, si un CV et une analyse existent |
| Service d'IA personnalisé | Fait dans TASK-5, dans une branche à part de l'API : `custom`, lecture des modèles sur `GET /models`, test d'un réglage sans l'enregistrer. En production, une adresse privée est refusée. L'écran des Paramètres reprend les mêmes champs (`src/components/ai-provider`) depuis TASK-9 |
| Protection de l'adresse saisie | Fait dans TASK-5 : en production, l'API refuse les adresses privées et locales, à l'enregistrement comme à l'appel (`app/core/endpoint_guard.py`) |
| Environnement connu de l'interface | Fait : les pages lisent `NODE_ENV` et ne proposent Ollama qu'en développement (`allowLocal`) |

L'historique des statuts existe depuis TASK-6. Les changements antérieurs ne sont pas récupérables : un entretien passé, suivi d'un refus, n'apparaît pas dans le parcours.

## Décisions prises avant de coder

Validées le 27 décembre 2026.

1. **Base UI dans l'application.** On migre, un composant à la fois. Radix et Base UI cohabitent jusqu'au dernier. Voir decision-11.
2. **Ordre du tableau.** Manuel, comme aujourd'hui. Voir decision-10.
3. **Bordure des champs.** `#8F80D0` au lieu de `#D5CDF6`. Voir decision-16.
4. **Contrôles au doigt.** 44 px au moins sur mobile et tablette. Voir decision-16.

## Correspondance avec les tâches

La maquette remplace quatre choix de l'inspection : Radix, la police (Inter), le rayon des boutons et la barre latérale sur ordinateur.

| Partie de ce document | Tâche |
|---|---|
| Fondations | TASK-1 |
| Bouton, champs, cartes | TASK-2 |
| Modales, menus, infobulles | TASK-3 |
| `Sheet` : menu mobile fait dans TASK-4, fiche latérale | TASK-7 |
| Navigation | TASK-4 |
| Connexion, inscription | TASK-5 |
| Dashboard | TASK-6 |
| Candidatures | TASK-7 |
| Analyser et chat | TASK-8, formulaire en deux étapes dans TASK-11 |
| Paramètres | TASK-9 |
| Fenêtre d'accueil, bandeau | TASK-32 |
| Suivi de l'analyse dans la barre | TASK-58 |
| Chargement, erreurs, premier jour | TASK-5 à TASK-9, selon la page. TASK-4 pour les pages introuvable et en erreur |

## Limites de la maquette

- Les données sont fictives.
- Les écrans ont été testés dans Chrome, sur ordinateur, à plusieurs largeurs. Ni téléphone réel ni lecteur d'écran.
- Les chargements sont simulés : 1,5 seconde après « Réessayer ».
