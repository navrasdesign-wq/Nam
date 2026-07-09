# CLAUDE.md

Guide pour les assistants IA (Claude Code et autres) travaillant sur ce dépôt.
_Rédigé en français car le projet et son contenu sont francophones._

## Le projet

**Nam Thaï Food** — site vitrine du traiteur thaï. Objectifs :

- Présenter l'activité de traiteur (plats, formules, événements, contact/commande).
- **Navigation fluide sans rechargement complet** de la page à chaque clic
  (transitions côté client).
- **Bon référencement** (SEO) : le site doit être trouvable sur les moteurs de
  recherche, notamment en recherche locale.

### Pile technique

- **[Astro](https://astro.build/)** — framework retenu. Rendu statique (SSG) par
  défaut : des pages HTML pré-générées, rapides et faciles à indexer.
- **Navigation sans rechargement** via les **View Transitions** d'Astro
  (`astro:transitions`). On ajoute `<ClientRouter />` (anciennement
  `<ViewTransitions />`) dans le `<head>` du layout commun : Astro intercepte les
  clics sur les liens internes et remplace le contenu sans recharger toute la page,
  tout en gardant des URL réelles et indexables (pas une SPA opaque).
- **JavaScript minimal** : privilégier le HTML/CSS statique. N'ajouter de
  l'interactivité (îlots avec `client:*`) que là où c'est nécessaire, pour ne pas
  alourdir les pages ni pénaliser le SEO.

> Le dépôt part d'un état quasi vide. Au fur et à mesure que le code arrive,
> remplacer les sections « à venir » par les détails réels. Ne pas inventer de
> commandes ou de structure qui n'existent pas encore dans l'arborescence.

## Structure cible du projet

Arborescence Astro classique à mettre en place (adapter en la construisant) :

```
.
├── astro.config.mjs        # Config Astro : site (URL de prod), intégrations (sitemap…)
├── package.json            # Dépendances et scripts
├── public/                 # Fichiers servis tels quels : favicon, images, robots.txt
├── src/
│   ├── layouts/
│   │   └── BaseLayout.astro # <head> commun, SEO, <ClientRouter /> pour les View Transitions
│   ├── components/         # Composants réutilisables (Header, Footer, Menu, Carte…)
│   ├── pages/              # Une page = une route (index.astro, menu.astro, contact.astro…)
│   └── styles/             # CSS global / variables de thème
└── CLAUDE.md               # Ce fichier
```

Mettre à jour cette arborescence à mesure que les dossiers/fichiers sont créés.

## SEO — exigences (priorité du projet)

Le référencement est un objectif explicite. Pour chaque page :

- **Balises `<title>` et `<meta name="description">`** uniques et descriptives,
  gérées via des props du layout de base.
- **HTML sémantique** : `<header>`, `<main>`, `<nav>`, `<footer>`, un seul `<h1>`
  par page, hiérarchie de titres correcte, `alt` sur toutes les images.
- **Open Graph / Twitter Cards** pour un partage propre sur les réseaux.
- **Sitemap** : ajouter l'intégration [`@astrojs/sitemap`](https://docs.astro.build/en/guides/integrations-guide/sitemap/)
  et renseigner `site` (l'URL de production) dans `astro.config.mjs` — sans quoi le
  sitemap n'est pas généré.
- **`robots.txt`** dans `public/` référençant le sitemap.
- **Données structurées JSON-LD** de type `Restaurant` / `LocalBusiness` :
  nom, adresse, zone de service, téléphone, horaires, cuisine (`servesCuisine: "Thai"`).
  Essentiel pour le référencement local et les rich results Google.
- **URL propres et stables**, une langue principale déclarée (`<html lang="fr">`).
- Vérifier que les pages restent indexables : les View Transitions ne doivent pas
  masquer le contenu — chaque page a bien son URL et son HTML complet.

## Développement

### Commandes

> À confirmer une fois `package.json` créé. Commandes Astro standard (npm ; adapter
> si pnpm/yarn/bun est choisi) :

```bash
npm install       # Installer les dépendances
npm run dev       # Serveur de dev avec rechargement à chaud (http://localhost:4321)
npm run build     # Build de production dans ./dist
npm run preview   # Prévisualiser le build de production en local
```

Un nouveau projet peut être initialisé avec `npm create astro@latest`.

### Conventions de code

- Composants et layouts en `.astro` ; nommage **PascalCase** pour les fichiers de
  composants (`Header.astro`), **kebab-case** pour les routes/pages.
- Garder les pages statiques par défaut ; n'hydrater un composant (`client:load`,
  `client:visible`…) que si une réelle interactivité l'exige.
- Centraliser le `<head>` et le SEO dans le layout de base pour éviter la
  duplication ; passer titre/description en props.
- Contenu et libellés visibles **en français**.
- Images optimisées (formats modernes, dimensions adaptées) ; utiliser le composant
  `<Image />` d'Astro quand c'est pertinent.

## Workflow Git

- Branche par défaut : `main`. Pas de commit direct sur `main` — travailler sur une
  branche de fonctionnalité et ouvrir une pull request.
- Quand une session a une branche de travail assignée, ne pousser que sur elle :
  ```bash
  git push -u origin <nom-de-branche>
  ```
  Réessayer les échecs réseau avec backoff exponentiel (2s, 4s, 8s, 16s).
- **Ne pas** ouvrir de pull request sans demande explicite de l'utilisateur.
- Commits petits et ciblés, messages à l'impératif.

## Maintenir ce fichier

CLAUDE.md est une documentation vivante. Le mettre à jour dès que la forme du projet
évolue : arrivée effective d'Astro et des scripts (`package.json`), nouvelles pages
ou sections, intégrations SEO ajoutées (sitemap, JSON-LD), conventions établies.
Supprimer toute section devenue inexacte plutôt que de la laisser dériver.
