import type { Article } from "./news";

// Sujets génériques toujours proposés, même si aucun article chargé ne les
// mentionne (ils déclenchent une vraie recherche NewsAPI au clic).
const GENERAL_TOPICS = [
  "Politique",
  "Économie",
  "International",
  "Sport",
  "Technologie",
  "Santé",
  "Environnement",
  "Culture",
];

// Un mot est un candidat "entité" (lieu, personne, organisation...) s'il
// commence par une majuscule et n'est pas le premier mot de la phrase
// (sinon on capterait juste la majuscule de début de titre).
const ENTITY_WORD = /^[A-ZÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ][a-zà-ÿ'-]{2,}$/;

/**
 * Propose des suggestions de recherche à partir des titres déjà chargés
 * (entités nommées probables) complétées par des sujets génériques.
 * Purement côté client : pas d'appel NewsAPI supplémentaire (le plan
 * gratuit a un quota de requêtes/jour limité, on ne veut pas le consommer
 * à chaque frappe clavier).
 */
export function buildSuggestions(articles: Article[]): string[] {
  const counts = new Map<string, number>();

  for (const article of articles) {
    const words = article.title.split(/\s+/);
    for (let i = 1; i < words.length; i++) {
      const word = words[i].replace(/^[«"'(]+|[»"'.,!?:;)]+$/g, "");
      if (ENTITY_WORD.test(word)) {
        counts.set(word, (counts.get(word) ?? 0) + 1);
      }
    }
  }

  const entities = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word)
    .slice(0, 12);

  const seen = new Set<string>();
  const suggestions: string[] = [];
  for (const s of [...entities, ...GENERAL_TOPICS]) {
    const key = s.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      suggestions.push(s);
    }
  }

  return suggestions;
}
