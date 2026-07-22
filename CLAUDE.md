# newsfr (Dépêches francophones)

App Next.js (App Router, TypeScript) affichant des dépêches francophones
via NewsAPI.org.

## Limitations connues

### `top-headlines?country=fr` renvoie 0 résultat
NewsAPI a une liste de sources vide pour `country=fr` sur `/v2/top-headlines`
(vérifié le 2026-07-22 avec une clé valide : `{"status":"ok","totalResults":0,"articles":[]}`).
`app/lib/news.ts` utilise donc `/v2/everything` avec `language=fr` et une
liste de `domains` (lemonde.fr, lefigaro.fr, franceinfo.fr, liberation.fr,
lepoint.fr, ouest-france.fr, 20minutes.fr, francetvinfo.fr) triée par
`publishedAt`. Si NewsAPI corrige `country=fr` un jour, on pourrait revenir
à `top-headlines`, mais `/everything` fonctionne bien et n'a pas besoin de
correctif.

### Pas de texte intégral disponible
NewsAPI (plan gratuit) ne fournit **jamais** le texte complet d'un article :
- `description` : résumé complet.
- `content` : extrait tronqué (~200 caractères), suffixé par `[+N chars]`.

Il n'existe pas de point d'accès NewsAPI pour récupérer le texte intégral.
Obtenir le texte complet nécessiterait soit :
- un scraping du site source (risque : contraire aux CGU de la plupart des
  médias, fragile, pas mis en place ici) ;
- un plan NewsAPI payant plus complet (à vérifier — non confirmé que la
  version payante donne le texte intégral) ;
- une autre API dédiée au texte intégral d'articles de presse.

La page dédiée `/article/[slug]` (voir `app/article/[slug]/page.tsx`)
affiche donc tout ce que NewsAPI fournit (image, titre, auteur, description,
extrait de contenu nettoyé du `[+N chars]`) sans rediriger l'utilisateur au
clic depuis la liste, avec en bas de page un lien explicite et optionnel
« Lire l'article complet sur {source} » vers la source originale — c'est
la seule façon d'accéder au texte intégral avec l'API actuelle.

## Architecture

- `app/lib/news.ts` — appel NewsAPI côté serveur, clé jamais exposée au
  client, `NEWS_API_KEY` dans `.env.local`.
- `app/lib/article-codec.ts` — encode l'article en base64url dans le
  segment d'URL `/article/[slug]` (pas de DB, pas de second appel API :
  NewsAPI n'a pas de point d'accès « récupérer un article par URL »).
- `app/page.tsx` — liste des dépêches, chaque carte pointe vers
  `/article/[slug]` (navigation interne, plus de `target="_blank"` vers
  la source).
- `app/article/[slug]/page.tsx` — page dédiée par article.
