import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { formatDate } from "../../lib/news";
import { decodeArticle } from "../../lib/article-codec";
import { getArticleAnalysis } from "../../lib/analysis";
import type { Article } from "../../lib/news";

// NewsAPI (plan gratuit) ne fournit qu'un extrait du contenu, tronqué et
// suffixé par "[+1234 chars]". On retire ce suffixe pour ne pas l'afficher.
function cleanContent(content: string | null): string | null {
  if (!content) return null;
  return content.replace(/\s*\[\+\d+ chars\]$/, "").trim();
}

// Composant séparé + Suspense : le reste de la page s'affiche tout de suite,
// pendant que l'appel à Claude (potentiellement plusieurs secondes) se
// termine en arrière-plan et remplace le fallback une fois prêt.
async function AnalysisSection({ article }: { article: Article }) {
  const analysis = await getArticleAnalysis(article);

  if (analysis.text) {
    return (
      <div className="analysis">
        <h2 className="analysis-title">Contexte &amp; analyse</h2>
        <p className="analysis-text">{analysis.text}</p>
        <p className="analysis-disclaimer">
          Généré par Claude (Anthropic) à partir des connaissances du modèle
          — peut contenir des imprécisions, notamment sur les événements
          très récents.
        </p>
      </div>
    );
  }

  if (analysis.error) {
    return (
      <div className="notice analysis-notice">
        <p>{analysis.error}</p>
      </div>
    );
  }

  return null;
}

function AnalysisLoading() {
  return (
    <div className="analysis analysis--loading">
      <h2 className="analysis-title">Contexte &amp; analyse</h2>
      <div className="analysis-loading-row">
        <span className="analysis-spinner" aria-hidden="true" />
        <p>Génération du commentaire par Claude…</p>
      </div>
    </div>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = decodeArticle(slug);

  if (!article) {
    notFound();
  }

  const content = cleanContent(article.content);

  return (
    <main className="page">
      <Link href="/" className="back-link">
        ← Retour aux dépêches
      </Link>

      <article className="article">
        {article.urlToImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="article-image"
            src={article.urlToImage}
            alt=""
          />
        )}

        <div className="article-meta">
          <span className="card-source">{article.source.name}</span>
          <time dateTime={article.publishedAt}>
            {formatDate(article.publishedAt)}
          </time>
        </div>

        <h1 className="article-title">{article.title}</h1>

        {article.author && (
          <p className="article-author">Par {article.author}</p>
        )}

        {article.description && (
          <p className="article-desc">{article.description}</p>
        )}

        {content && <p className="article-content">{content}</p>}

        <Suspense fallback={<AnalysisLoading />}>
          <AnalysisSection article={article} />
        </Suspense>

        <div className="notice article-notice">
          <p>
            NewsAPI (plan gratuit) ne fournit qu'un extrait de l'article, pas
            le texte intégral.{" "}
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              Lire l'article complet sur {article.source.name}
            </a>
            .
          </p>
        </div>
      </article>
    </main>
  );
}
