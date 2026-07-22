// Accès à NewsAPI.org — exécuté côté serveur uniquement (la clé n'est jamais
// envoyée au navigateur).

export type Article = {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
};

type NewsApiResponse =
  | { status: "ok"; totalResults: number; articles: Article[] }
  | { status: "error"; code: string; message: string };

export type NewsResult = {
  articles: Article[];
  error: string | null;
};

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

/**
 * Récupère les dépêches francophones.
 * Sans terme de recherche : les plus récentes parmi des domaines
 * francophones majeurs. Avec un terme de recherche : filtré par sujet et
 * trié par pertinence NewsAPI (le tri par pertinence n'a de sens qu'avec
 * une requête textuelle).
 */
export async function getTopFrenchNews(query?: string): Promise<NewsResult> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    return {
      articles: [],
      error:
        "Clé API manquante. Renseignez NEWS_API_KEY dans le fichier .env.local.",
    };
  }

  // NewsAPI ne renvoie aucun résultat pour top-headlines?country=fr (la
  // liste de sources France est vide côté NewsAPI). On utilise donc
  // /v2/everything filtré sur des domaines francophones majeurs.
  const url = new URL("https://newsapi.org/v2/everything");
  url.searchParams.set(
    "domains",
    "lemonde.fr,lefigaro.fr,franceinfo.fr,liberation.fr,lepoint.fr,ouest-france.fr,20minutes.fr,francetvinfo.fr",
  );
  url.searchParams.set("language", "fr");
  url.searchParams.set("pageSize", "30");

  const trimmedQuery = query?.trim();
  if (trimmedQuery) {
    url.searchParams.set("q", trimmedQuery);
    url.searchParams.set("sortBy", "relevancy");
  } else {
    url.searchParams.set("sortBy", "publishedAt");
  }

  try {
    const res = await fetch(url, {
      headers: { "X-Api-Key": apiKey },
      // Données fraîches à chaque affichage.
      cache: "no-store",
    });

    const data = (await res.json()) as NewsApiResponse;

    if (data.status !== "ok") {
      return {
        articles: [],
        error: data.message ?? "Erreur inconnue renvoyée par NewsAPI.",
      };
    }

    // On écarte les articles supprimés ou sans titre, et on déduplique par
    // URL (NewsAPI renvoie parfois le même article plusieurs fois).
    const seen = new Set<string>();
    const articles = data.articles.filter((a) => {
      if (!a.title || a.title === "[Removed]") return false;
      if (seen.has(a.url)) return false;
      seen.add(a.url);
      return true;
    });

    return { articles, error: null };
  } catch {
    return {
      articles: [],
      error: "Impossible de contacter NewsAPI. Vérifiez votre connexion.",
    };
  }
}
