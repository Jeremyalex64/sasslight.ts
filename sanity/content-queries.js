import { cache } from "react";
import { client } from "./client";

const ARTICLE_CARD_FIELDS = `
  _id,
  title,
  "slug": slug.current,
  publishedAt,
  _updatedAt,
  excerpt,
  coverImage,
  featured,
  primaryNiche->{_id, title, "slug": slug.current}
`;

const PUBLISHED_ARTICLE_FILTER = `
  _type == "blog" &&
  defined(slug.current) &&
  (publicationStatus == "published" || !defined(publicationStatus))
`;

export const ARTICLE_BY_SLUG_QUERY = `
  *[_type == "blog" && slug.current == $slug &&
    (publicationStatus == "published" || !defined(publicationStatus))][0] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    _createdAt,
    _updatedAt,
    excerpt,
    coverImage,
    author,
    categories,
    featured,
    primaryNiche->{_id, title, "slug": slug.current, description},
    relatedNiches[]->{_id, title, "slug": slug.current},
    relatedProducts[]->{
      _id,
      name,
      "slug": slug.current,
      shortDescription,
      description,
      affiliateUrl,
      landingPageSlug,
      productImage,
      vendorName,
      pricing,
      active,
      _createdAt,
      _updatedAt,
      niche->{_id, title, "slug": slug.current}
    },
    content[]{...},
    seo {
      metaTitle,
      metaDescription,
      canonicalUrl,
      noIndex,
      ogTitle,
      ogDescription,
      ogImage,
      keywords
    }
  }
`;

export const NICHE_ID_BY_SLUG_QUERY = `
  *[_type == "niche" && slug.current == $slug][0]._id
`;

export const ARTICLE_SLUGS_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER}].slug.current
`;

export const PUBLISHED_ARTICLES_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER}]
    | order(publishedAt desc)[0...48] {
    ${ARTICLE_CARD_FIELDS}
  }
`;

export const NICHE_PAGE_BY_SLUG_QUERY = `
  *[_type == "niche" && slug.current == $slug && active == true][0] {
    _id,
    title,
    "slug": slug.current,
    description,
    seoTitle,
    seoDescription,
    featuredImage,
    noIndex,
    "articles": *[${PUBLISHED_ARTICLE_FILTER} && (
      primaryNiche._ref == ^._id ||
      ^._id in relatedNiches[]._ref
    )] | order(featured desc, publishedAt desc)[0...24] {
      ${ARTICLE_CARD_FIELDS}
    },
    "products": *[
      _type == "affiliateProduct" &&
      active == true &&
      niche._ref == ^._id
    ] | order(name asc)[0...24] {
      _id,
      name,
      "slug": slug.current,
      shortDescription,
      affiliateUrl,
      productImage,
      vendorName,
      pricing,
      _createdAt,
      _updatedAt
    }
  }
`;

export const PUBLISHED_ARTICLES_BY_NICHE_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER} && (
    primaryNiche._ref == $nicheId ||
    $nicheId in relatedNiches[]._ref
  )] | order(publishedAt desc)[0...48] {
    ${ARTICLE_CARD_FIELDS}
  }
`;

export const ACTIVE_PRODUCTS_BY_NICHE_QUERY = `
  *[_type == "affiliateProduct" && active == true && niche._ref == $nicheId]
    | order(name asc)[0...48] {
    _id,
    name,
    "slug": slug.current,
    shortDescription,
    affiliateUrl,
    productImage,
    vendorName,
    pricing,
    _createdAt,
    _updatedAt,
    niche->{_id, title, "slug": slug.current}
  }
`;

export const ARTICLES_BY_PRODUCT_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER} && $productId in relatedProducts[]._ref]
    | order(publishedAt desc)[0...48] {
    ${ARTICLE_CARD_FIELDS}
  }
`;

export const RELATED_ARTICLES_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER} && slug.current != $slug && (
    primaryNiche._ref == $nicheId ||
    $nicheId in relatedNiches[]._ref ||
    count(relatedProducts[_ref in $productIds]) > 0
  )] | order(featured desc, publishedAt desc)[0...3] {
    ${ARTICLE_CARD_FIELDS}
  }
`;

export const FEATURED_ARTICLES_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER} && featured == true]
    | order(publishedAt desc)[0...6] {
    ${ARTICLE_CARD_FIELDS}
  }
`;

export const ACTIVE_NICHES_QUERY = `
  *[_type == "niche" && active == true && defined(slug.current)]
    | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    _updatedAt,
    description,
    featuredImage,
    noIndex
  }
`;

export const SITEMAP_ARTICLES_QUERY = `
  *[${PUBLISHED_ARTICLE_FILTER} && !(seo.noIndex == true)] {
    "slug": slug.current,
    publishedAt,
    _updatedAt
  }
`;

export const getArticleBySlug = cache(async (slug) => {
  return client.fetch(ARTICLE_BY_SLUG_QUERY, { slug });
});

export async function getArticleSlugs() {
  return client.fetch(ARTICLE_SLUGS_QUERY);
}

export async function getPublishedArticles() {
  return client.fetch(PUBLISHED_ARTICLES_QUERY);
}

export const getNichePageData = cache(async (slug) => {
  return client.fetch(NICHE_PAGE_BY_SLUG_QUERY, { slug });
});

export async function getPublishedArticlesByNiche(nicheSlug) {
  const nicheId = await client.fetch(NICHE_ID_BY_SLUG_QUERY, {
    slug: nicheSlug,
  });
  if (!nicheId) return [];

  return client.fetch(PUBLISHED_ARTICLES_BY_NICHE_QUERY, { nicheId });
}

export async function getActiveProductsByNiche(nicheSlug) {
  const nicheId = await client.fetch(NICHE_ID_BY_SLUG_QUERY, {
    slug: nicheSlug,
  });
  if (!nicheId) return [];

  return client.fetch(ACTIVE_PRODUCTS_BY_NICHE_QUERY, { nicheId });
}

export async function getArticlesForProduct(productId) {
  return client.fetch(ARTICLES_BY_PRODUCT_QUERY, { productId });
}

export async function getRelatedArticles(article) {
  const productIds = (article.relatedProducts || [])
    .filter((product) => product?.active && product?._id)
    .map((product) => product._id);

  return client.fetch(RELATED_ARTICLES_QUERY, {
    slug: article.slug,
    nicheId: article.primaryNiche?._id || "",
    productIds,
  });
}

export async function getFeaturedArticles() {
  return client.fetch(FEATURED_ARTICLES_QUERY);
}

export async function getActiveNiches() {
  return client.fetch(ACTIVE_NICHES_QUERY);
}

export async function getSitemapArticles() {
  return client.fetch(SITEMAP_ARTICLES_QUERY);
}
