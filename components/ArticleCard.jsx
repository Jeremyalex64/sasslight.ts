import Link from "next/link";
import SanityImage from "./SanityImage";

function getArticleHref(slug) {
  const value = typeof slug === "string" ? slug : slug?.current;
  return value ? `/blogs/${value}` : null;
}

export default function ArticleCard({ article }) {
  const href = getArticleHref(article?.slug);
  if (!href) return null;

  return (
    <article className="overflow-hidden rounded-lg bg-gray-800 shadow-md">
      {article.coverImage ? (
        <Link href={href} aria-label={`Read ${article.title}`}>
          <SanityImage
            value={article.coverImage}
            width={600}
            height={338}
            sizes="(max-width: 768px) 100vw, 33vw"
            className="h-48 w-full object-cover"
          />
        </Link>
      ) : null}
      <div className="space-y-3 p-5">
        {article.primaryNiche?.title ? (
          <p className="text-xs font-medium uppercase tracking-wide text-amber-400">
            {article.primaryNiche.title}
          </p>
        ) : null}
        <h3 className="text-lg font-semibold text-white">
          <Link href={href} className="transition hover:text-amber-400">
            {article.title}
          </Link>
        </h3>
        {article.excerpt ? (
          <p className="text-sm text-gray-300">{article.excerpt}</p>
        ) : null}
        {article.publishedAt ? (
          <time
            dateTime={article.publishedAt}
            className="block text-xs text-gray-400"
          >
            {new Date(article.publishedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </time>
        ) : null}
      </div>
    </article>
  );
}
