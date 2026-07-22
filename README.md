# Dépêches francophones

Application **Next.js** (App Router, TypeScript) affichant les dépêches
francophones les plus pertinentes à la une, via [NewsAPI.org](https://newsapi.org).

Les articles sont récupérés **côté serveur** (la clé API n'est jamais exposée au
navigateur) sur le point d'accès `top-headlines` (pays : France), puis présentés
sous forme de cartes.

## Démarrage

1. Installer les dépendances :

   ```bash
   npm install
   ```

2. Configurer la clé API. Copier l'exemple et y mettre votre clé NewsAPI :

   ```bash
   cp .env.example .env.local
   # puis éditer .env.local :
   # NEWS_API_KEY=votre_cle_ici
   ```

   > La clé est déjà présente dans `.env.local` en local. Ce fichier est **ignoré
   > par Git** (`.gitignore`) : la clé n'est jamais poussée sur GitHub.

3. Lancer le serveur de développement :

   ```bash
   npm run dev
   ```

   Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts

| Commande        | Rôle                                    |
| --------------- | --------------------------------------- |
| `npm run dev`   | Serveur de développement                |
| `npm run build` | Build de production                     |
| `npm run start` | Sert le build de production             |
| `npm run lint`  | Lint                                    |

## Structure

```
app/
├── layout.tsx      # Layout racine (metadata, <html lang="fr">)
├── page.tsx        # Page d'accueil (Server Component) : liste des dépêches
├── globals.css     # Styles (grille de cartes, thème clair/sombre)
└── lib/
    └── news.ts     # Appel serveur à NewsAPI (getTopFrenchNews)
```

## Notes NewsAPI

- Le plan **gratuit (Developer)** de NewsAPI n'autorise les requêtes que depuis
  `localhost` (développement) et est limité à ~100 requêtes/jour. Pour un
  déploiement en production, un plan payant est nécessaire.
- Pour élargir aux contenus francophones au sens large (pas seulement la France),
  on peut remplacer l'appel par `everything?language=fr&sortBy=relevancy&q=...`
  dans `app/lib/news.ts`.
