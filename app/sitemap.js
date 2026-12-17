import { getActiveNiches, getSitemapArticles } from "@/sanity/content-queries";
import { seoCategories } from "@/lib/seo-categories";

export const revalidate = 300;

export default async function sitemap() {
  const baseUrl = "https://sasslight.com";
  const [articles, niches] = await Promise.all([
    getSitemapArticles(),
    getActiveNiches(),
  ]);

  const articleEntries = articles.map((article) => ({
    url: `${baseUrl}/blogs/${article.slug}`,
    lastModified: article._updatedAt
      ? new Date(article._updatedAt)
      : article.publishedAt
        ? new Date(article.publishedAt)
        : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const nicheEntries = niches
    .filter((niche) => niche.noIndex !== true)
    .map((niche) => ({
      url: `${baseUrl}/niches/${niche.slug}`,
      lastModified: niche._updatedAt
        ? new Date(niche._updatedAt)
        : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const categoryEntries = seoCategories.map((category) => ({
    url: `${baseUrl}/categories/${category.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.9,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...categoryEntries,
    ...nicheEntries,
    ...articleEntries,
  ];
}
