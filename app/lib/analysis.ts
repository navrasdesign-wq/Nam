import Anthropic from "@anthropic-ai/sdk";
import type { Article } from "./news";

export type ArticleAnalysis = {
  text: string;
  error: string | null;
};

// Cache en mémoire (process du serveur) pour ne jamais repayer un appel
// Claude pour le même article.
const cache = new Map<string, ArticleAnalysis>();

let client: Anthropic | null = null;
function getClient(): Anthropic | null {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  if (!client) client = new Anthropic({ apiKey });
  return client;
}

/**
 * Demande à Claude une mise en contexte de l'article : ce qu'il faut en
 * retenir et comment il se rattache à l'actualité mondiale du moment.
 * Pas de recherche web (coût maîtrisé) : le lien avec l'actualité s'appuie
 * sur les connaissances du modèle jusqu'à sa date de coupure, pas sur des
 * faits vérifiés en temps réel.
 */
export async function getArticleAnalysis(
  article: Article,
): Promise<ArticleAnalysis> {
  const cached = cache.get(article.url);
  if (cached) return cached;

  const anthropic = getClient();
  if (!anthropic) {
    return {
      text: "",
      error:
        "Clé API manquante. Renseignez ANTHROPIC_API_KEY dans le fichier .env.local.",
    };
  }

  try {
    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5",
      max_tokens: 700,
      messages: [
        {
          role: "user",
          content: `Voici une dépêche de presse francophone :

Titre : ${article.title}
Source : ${article.source.name}
Date : ${article.publishedAt}
Description : ${article.description ?? "(non fournie)"}
Extrait : ${article.content ?? "(non fourni)"}

Rédige en français un court commentaire (150-250 mots) qui :
1. Replace cet événement dans son contexte plus large (pourquoi ça arrive maintenant, quel enjeu de fond).
2. Fait le lien avec d'autres événements ou tendances dans le monde qui l'éclairent ou y font écho.
3. Reste factuel et nuancé, sans opinion politique tranchée. Si tu n'es pas certain d'un fait récent, formule-le avec prudence plutôt que de l'affirmer.

Réponds uniquement avec le commentaire, en texte brut (pas de Markdown : pas de "#", pas de "**", pas de listes à puces), sans titre ni préambule ("Voici...", "Ce commentaire..."). Commence directement par la première phrase de l'analyse.`,
        },
      ],
    });

    if (response.stop_reason === "refusal") {
      const result: ArticleAnalysis = {
        text: "",
        error: "Claude n'a pas pu générer d'analyse pour cet article.",
      };
      cache.set(article.url, result);
      return result;
    }

    const rawText = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n\n")
      .trim();

    // Filet de sécurité si le modèle ajoute quand même un titre Markdown ou
    // du gras, malgré la consigne de texte brut.
    const text = rawText
      .replace(/^#{1,6}\s+.*\n+/, "")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .trim();

    const result: ArticleAnalysis = {
      text,
      error: text ? null : "Aucune analyse n'a été générée.",
    };
    cache.set(article.url, result);
    return result;
  } catch {
    return {
      text: "",
      error: "Impossible de contacter Claude pour générer l'analyse.",
    };
  }
}
