import ArticleCard from "./ArticleCard";

export default function RelatedArticles({ articles = [] }) {
  if (!articles.length) return null;

  return (
    <section aria-labelledby="related-articles-heading" className="space-y-4">
      <h2
        id="related-articles-heading"
        className="text-2xl font-bold text-white"
      >
        Related Articles
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article._id} article={article} />
        ))}
      </div>
    </section>
  );
}
