# CLAUDE.md

Guide pour les assistants IA (Claude Code et autres) travaillant sur ce dépôt.
_Rédigé en français car le projet et son contenu sont francophones._

## Le projet

**Nam Thaï Food** — site vitrine du traiteur thaï. Objectifs :

- Présenter l'activité de traiteur (plats, formules, événements, contact/devis).
- **Navigation fluide sans rechargement complet** de la page (View Transitions).
- **Bon référencement** (SEO), notamment en recherche locale.

### Pile technique

- **[Astro](https://astro.build/) v5** — rendu statique (SSG). Pages HTML
  pré-générées, rapides et faciles à indexer.
- **Navigation sans rechargement** : le composant `<ClientRouter />`
  (`astro:transitions`) est monté dans le `<head>` de `BaseLayout.astro`. Astro
  intercepte les clics sur les liens internes et remplace le contenu sans recharger
  toute la page, tout en gardant des URL réelles et indexables.
- **[@astrojs/sitemap](https://docs.astro.build/en/guides/integrations-guide/sitemap/)**
  — génère `sitemap-index.xml` au build.
- **JavaScript minimal** : pages statiques par défaut. Le seul JS embarqué est
  celui du routeur client (View Transitions).

## Structure du projet

```
.
├── .github/workflows/
│   └── deploy.yml            # CI : build + déploiement GitHub Pages
├── astro.config.mjs          # Config Astro : `site`, `base`, intégration sitemap
├── package.json              # Dépendances et scripts (npm)
├── tsconfig.json             # Config TypeScript (preset strict d'Astro)
├── public/                   # Servis tels quels : favicon.svg, robots.txt, (og-image.jpg à ajouter)
├── src/
│   ├── data/
│   │   └── business.ts       # ⚠️ SOURCE UNIQUE des infos entreprise (coordonnées, horaires…)
│   ├── utils/
│   │   └── url.ts            # withBase() : préfixe les liens/assets par le `base` du site
│   ├── layouts/
│   │   └── BaseLayout.astro  # <head> commun : SEO, Open Graph, JSON-LD, <ClientRouter />
│   ├── components/
│   │   ├── Header.astro       # En-tête + navigation principale
│   │   └── Footer.astro       # Pied de page (coordonnées)
│   ├── pages/                # Une page = une route
│   │   ├── index.astro        # Accueil (hero, prestations, CTA)
│   │   ├── menu.astro         # Notre carte (contenu provisoire)
│   │   └── contact.astro      # Contact + formulaire de devis (non relié à un backend)
│   └── styles/
│       └── global.css        # Styles globaux + variables de thème
└── CLAUDE.md
```

## Commandes

```bash
npm install       # Installer les dépendances
npm run dev       # Serveur de dev, rechargement à chaud → http://localhost:4321
npm run build     # Build de production dans ./dist (génère aussi le sitemap)
npm run preview   # Prévisualiser le build de production
```

## Déploiement (GitHub Pages)

Le site est déployé sur **GitHub Pages** via `.github/workflows/deploy.yml`
(action `withastro/action` → `actions/deploy-pages`). Comme c'est une *project
page*, le site vit sous le sous-chemin **`/Nam/`**.

- URL publique : `https://navrasdesign-wq.github.io/Nam/`
- Prérequis (une fois) : dans **Settings → Pages**, choisir **Source = GitHub
  Actions**.
- Déclencheurs : push sur `main`, push sur la branche de travail (à retirer après
  fusion), ou lancement manuel (`workflow_dispatch`).

### ⚠️ Le sous-chemin `base` et `withBase()`
`astro.config.mjs` définit `base: "/Nam"`. **Astro n'ajoute PAS automatiquement le
`base` aux `href`/`src` en dur.** Tout lien interne ou chemin d'asset doit donc
passer par `withBase()` (`src/utils/url.ts`) :

```astro
<a href={withBase("/menu")}>…</a>
<link rel="icon" href={withBase("/favicon.svg")} />
```

Oublier `withBase` ⇒ liens/images cassés en production (mais OK en local à la
racine). Si un domaine perso est branché plus tard : remettre `site` sur ce domaine
et **supprimer `base`** (ou le mettre à `"/"`) dans `astro.config.mjs` — `withBase`
devient alors neutre, rien d'autre à changer. Penser aussi à mettre à jour l'URL du
sitemap dans `public/robots.txt`.

## Points importants pour contribuer

### Infos entreprise — `src/data/business.ts`
C'est la **source unique de vérité** : nom, coordonnées, adresse, horaires, zone de
service, réseaux sociaux. Header, Footer, page Contact ET le JSON-LD SEO lisent ce
fichier. **Les valeurs actuelles sont PROVISOIRES** (téléphone, adresse, horaires à
`00`/« à renseigner ») — les remplacer par les vraies données. Ne pas dupliquer ces
infos en dur ailleurs.

### SEO (priorité du projet)
Géré de façon centralisée dans `BaseLayout.astro` :
- `<title>` et `<meta name="description">` par page (props `title` / `description`).
- URL canonique, Open Graph et Twitter Cards.
- **JSON-LD `Restaurant`** (schema.org) construit à partir de `business.ts` —
  crucial pour le référencement local. Compléter adresse/horaires pour qu'il soit
  pleinement utile.
- Sitemap via `@astrojs/sitemap` ; `robots.txt` dans `public/`.
- **`site` dans `astro.config.mjs` doit être l'URL de production réelle** — sans quoi
  canoniques et sitemap sont faux. Mettre aussi à jour l'URL dans `public/robots.txt`.

Toute nouvelle page doit utiliser `BaseLayout` avec des `title`/`description`
uniques, un seul `<h1>`, du HTML sémantique et des `alt` sur les images.

### À faire / connu
- Formulaire de contact **non fonctionnel** (pas de backend) : brancher un service
  (Formspree, Netlify Forms) ou une route API Astro (nécessite un adaptateur SSR).
- Ajouter `public/og-image.jpg` (image de partage réseaux sociaux).
- Remplacer le contenu provisoire de la carte (`menu.astro`) par la vraie offre.

## Conventions de code

- Composants/layouts en `.astro` ; fichiers de composants en **PascalCase**
  (`Header.astro`), routes en **kebab-case**.
- Garder les pages statiques ; n'hydrater un composant (`client:*`) que si une
  interactivité réelle l'exige.
- Contenu et libellés visibles **en français**.
- Réutiliser les variables CSS de `global.css` (couleurs, rayons, espacements)
  plutôt que des valeurs en dur.

## Workflow Git

- Branche par défaut : `main`. Pas de commit direct — brancher et ouvrir une PR.
- Quand une branche de travail est assignée, ne pousser que sur elle :
  `git push -u origin <branche>` (retries avec backoff 2s/4s/8s/16s en cas d'échec
  réseau).
- **Ne pas** ouvrir de pull request sans demande explicite.
- Commits petits et ciblés, messages à l'impératif.

## Maintenir ce fichier

Documentation vivante : la mettre à jour à chaque évolution notable (nouvelles pages,
intégrations, conventions, passage en SSR, branchement du formulaire). Supprimer
toute section devenue inexacte plutôt que de la laisser dériver.
