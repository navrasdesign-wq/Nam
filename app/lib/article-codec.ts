import type { Article } from "./news";

// Encode/décode un article dans un segment d'URL, pour afficher une page
// dédiée sans base de données ni second appel à NewsAPI (qui n'a pas de
// point d'accès "récupérer un article par URL").

export function encodeArticle(article: Article): string {
  return Buffer.from(JSON.stringify(article), "utf-8").toString("base64url");
}

export function decodeArticle(slug: string): Article | null {
  try {
    const json = Buffer.from(slug, "base64url").toString("utf-8");
    return JSON.parse(json) as Article;
  } catch {
    return null;
  }
}
