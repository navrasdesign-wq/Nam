import Link from "next/link";
import { getTopFrenchNews, formatDate, type Article } from "./lib/news";
import { encodeArticle } from "./lib/article-codec";
import { buildSuggestions } from "./lib/suggestions";
import SearchBar from "./components/SearchBar";

// Rendu dynamique : les dépêches sont récupérées à chaque requête (pas au build).
export const dynamic = "force-dynamic";

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="card">
      <Link href={`/article/${encodeArticle(article)}`}>
        {article.urlToImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="card-image"
            src={article.urlToImage}
            alt=""
            loading="lazy"
          />
        ) : (
          <div className="card-image card-image--placeholder" aria-hidden="true">
            📰
          </div>
        )}
        <div className="card-body">
          <div className="card-meta">
            <span className="card-source">{article.source.name}</span>
            <time dateTime={article.publishedAt}>
              {formatDate(article.publishedAt)}
            </time>
          </div>
          <h2 className="card-title">{article.title}</h2>
          {article.description && (
            <p className="card-desc">{article.description}</p>
          )}
        </div>
      </Link>
    </article>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const { articles, error } = await getTopFrenchNews(q);

  return (
    <main className="page">
      <header className="hero">
        <h1>Dépêches francophones</h1>
        <p>
          {q
            ? `Résultats pour « ${q} », triés par pertinence.`
            : "Les actualités les plus récentes, mises à jour en direct."}
        </p>
        <SearchBar
          initialQuery={q ?? ""}
          suggestions={buildSuggestions(articles)}
        />
      </header>

      {error ? (
        <div className="notice notice--error">
          <strong>Impossible de charger les dépêches.</strong>
          <p>{error}</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="notice">
          <p>
            {q
              ? `Aucun résultat pour « ${q} ».`
              : "Aucune dépêche disponible pour le moment."}
          </p>
        </div>
      ) : (
        <section className="grid">
          {articles.map((article) => (
            <ArticleCard key={article.url} article={article} />
          ))}
        </section>
      )}

      <footer className="footer">
        <p>
          Source des données :{" "}
          <a href="https://newsapi.org" target="_blank" rel="noopener noreferrer">
            NewsAPI.org
          </a>
        </p>
      </footer>
    </main>
  );
}
