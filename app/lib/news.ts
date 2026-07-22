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

/**
 * Récupère les dépêches francophones les plus pertinentes.
 * Utilise les « top headlines » France (dépêches à la une, triées par
 * pertinence par NewsAPI). Fetch à chaque requête pour rester à jour.
 */
export async function getTopFrenchNews(): Promise<NewsResult> {
  const apiKey = process.env.NEWS_API_KEY;

  if (!apiKey) {
    return {
      articles: [],
      error:
        "Clé API manquante. Renseignez NEWS_API_KEY dans le fichier .env.local.",
    };
  }

  const url = new URL("https://newsapi.org/v2/top-headlines");
  url.searchParams.set("country", "fr");
  url.searchParams.set("pageSize", "30");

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

    // On écarte les articles supprimés ou sans titre.
    const articles = data.articles.filter(
      (a) => a.title && a.title !== "[Removed]",
    );

    return { articles, error: null };
  } catch {
    return {
      articles: [],
      error: "Impossible de contacter NewsAPI. Vérifiez votre connexion.",
    };
  }
}
