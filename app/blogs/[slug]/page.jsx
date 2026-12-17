import Link from "next/link";
import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import { getArticleBySlug, getArticleSlugs, getRelatedArticles } from "@/sanity/content-queries";
import { getRelatedPosts } from "@/sanity/queries";
import { urlFor } from "@/sanity/image-url";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import Breadcrumbs from "@/components/Breadcrumbs";
import NicheNavigation from "@/components/NicheNavigation";
import RelatedArticles from "@/components/RelatedArticles";
import RelatedProducts from "@/components/RelatedProducts";
import SanityImage from "@/components/SanityImage";
import PortableText from "@/components/PortableText";

const Navigation = dynamic(() => import("@/components/Navigation"), {
  ssr: true,
  loading: () => <nav className="h-16 bg-white shadow-sm" />,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  ssr: true,
  loading: () => <footer className="h-16 bg-gray-900" />,
});

export const revalidate = 300;

const siteUrl = "https://sasslight.com";

function isRecord(value) {
  return typeof value === "object" && value !== null;
}

function isAdSenseBlock(value) {
  return isRecord(value) && value._type === "adsense";
}

function getFaqQuestions(content) {
  if (!Array.isArray(content)) return [];

  return content.flatMap((block) => {
    if (!isRecord(block) || block._type !== "faq" || !Array.isArray(block.items)) {
      return [];
    }

    return block.items.flatMap((item) => {
      if (
        !isRecord(item) ||
        typeof item.question !== "string" ||
        typeof item.answer !== "string"
      ) {
        return [];
      }

      const question = item.question.trim();
      const answer = item.answer.trim();
      if (!question || !answer) return [];

      return [
        {
          "@type": "Question",
          name: question,
          acceptedAnswer: {
            "@type": "Answer",
            text: answer,
          },
        },
      ];
    });
  });
}

function getDescription(article) {
  return (
    article.seo?.metaDescription ||
    article.excerpt ||
    `Read ${article.title} on Sasslight.`
  );
}

function getCanonicalUrl(article) {
  const canonical = article.seo?.canonicalUrl || `/blogs/${article.slug}`;
  return new URL(canonical, siteUrl).toString();
}

function formatDate(value, options) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-US", options);
}

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = article.seo?.metaTitle || article.title;
  const description = getDescription(article);
  const openGraphTitle = article.seo?.ogTitle || title;
  const openGraphDescription = article.seo?.ogDescription || description;
  const socialImage = article.seo?.ogImage || article.coverImage;
  const imageUrl = socialImage
    ? urlFor(socialImage).width(1200).height(630).url()
    : undefined;
  const canonicalUrl = getCanonicalUrl(article);

  return {
    title,
    description,
    keywords: article.seo?.keywords,
    robots: article.seo?.noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: openGraphTitle,
      description: openGraphDescription,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article._updatedAt,
      url: canonicalUrl,
      siteName: "Sasslight",
      images: imageUrl
        ? [
            {
              url: imageUrl,
              width: 1200,
              height: 630,
              alt: socialImage?.alt || article.title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: openGraphTitle,
      description: openGraphDescription,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const relatedArticles = await getRelatedArticles(article);
  const legacyRelatedArticles = relatedArticles.length
    ? []
    : await getRelatedPosts(slug, article.categories || [], 3);
  const allRelatedArticles = relatedArticles.length
    ? relatedArticles
    : legacyRelatedArticles.map((related) => ({
        ...related,
        slug:
          typeof related.slug === "string"
            ? related.slug
            : related.slug?.current,
      }));
  const activeProducts = (article.relatedProducts || []).filter(
    (product) => product?.active,
  );
  const contentBlocks = Array.isArray(article.content)
    ? article.content.map((block) =>
        block?._type === "block" && block.style === "h1"
          ? { ...block, style: "h2" }
          : block,
      )
    : [];
  const sidebarAds = contentBlocks.filter(isAdSenseBlock);
  const firstSidebarAds = sidebarAds.slice(0, Math.ceil(sidebarAds.length / 2));
  const secondSidebarAds = sidebarAds.slice(firstSidebarAds.length);
  const faqQuestions = getFaqQuestions(article.content);
  const canonicalUrl = getCanonicalUrl(article);
  const socialImage = article.seo?.ogImage || article.coverImage;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: getDescription(article),
    image: socialImage
      ? [urlFor(socialImage).width(1200).height(630).url()]
      : undefined,
    datePublished: article.publishedAt,
    dateModified: article._updatedAt,
    author: {
      "@type": article.author ? "Person" : "Organization",
      name: article.author || "Sasslight",
    },
    publisher: {
      "@type": "Organization",
      name: "Sasslight",
      url: siteUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };
  const articleJsonLdString = JSON.stringify(articleJsonLd).replace(
    /</g,
    "\\u003c",
  );
  const faqJsonLdString =
    faqQuestions.length > 0
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqQuestions,
        }).replace(/</g, "\\u003c")
      : null;
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blogs" },
  ];

  if (article.primaryNiche?.slug) {
    breadcrumbItems.push({
      label: article.primaryNiche.title,
      href: `/niches/${article.primaryNiche.slug}`,
    });
  }

  breadcrumbItems.push({
    label: article.title,
    href: `/blogs/${article.slug}`,
  });

  return (
    <div className="flex min-h-screen flex-col bg-gray-900">
      <Navigation />
      <main className="flex-1">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: articleJsonLdString }}
        />
        {faqJsonLdString ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: faqJsonLdString }}
          />
        ) : null}
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
          <Breadcrumbs items={breadcrumbItems} />
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            <article className="w-full max-w-3xl flex-1">
              {article.coverImage ? (
                <div className="mb-6 overflow-hidden rounded-lg">
                  <SanityImage
                    value={article.coverImage}
                    width={1200}
                    height={675}
                    sizes="(max-width: 1024px) 100vw, 768px"
                    priority
                    className="h-auto max-h-96 w-full object-cover"
                  />
                </div>
              ) : null}

              <header className="mb-6 sm:mb-8">
                <div className="mb-3 flex flex-wrap items-center gap-2 sm:mb-4">
                  {article.primaryNiche ? (
                    <Link
                      href={
                        article.primaryNiche.slug
                          ? `/niches/${article.primaryNiche.slug}`
                          : "/blogs"
                      }
                      className="rounded bg-gray-800 px-2 py-1 text-xs font-medium text-amber-400 sm:text-sm"
                    >
                      {article.primaryNiche.title}
                    </Link>
                  ) : null}
                  {article.categories?.map((category) => (
                    <span
                      key={category}
                      className="rounded bg-gray-800 px-2 py-1 text-xs font-medium text-gray-300 sm:text-sm"
                    >
                      {category}
                    </span>
                  ))}
                </div>
                <h1 className="mb-3 text-2xl font-bold text-white sm:mb-4 sm:text-3xl md:text-4xl lg:text-5xl">
                  {article.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 sm:gap-4 sm:text-sm">
                  {article.author ? <span>By {article.author}</span> : null}
                  {article.author && article.publishedAt ? (
                    <span aria-hidden="true">•</span>
                  ) : null}
                  {article.publishedAt ? (
                    <time dateTime={article.publishedAt}>
                      {formatDate(article.publishedAt, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  ) : null}
                </div>
              </header>

              {article.excerpt ? (
                <p className="mb-6 text-base leading-relaxed text-gray-300 sm:mb-8 sm:text-lg md:text-xl">
                  {article.excerpt}
                </p>
              ) : null}

              {activeProducts.some((product) => product.affiliateUrl) ? (
                <div className="mb-6">
                  <AffiliateDisclosure />
                </div>
              ) : null}

              <div className="prose prose-invert prose-sm max-w-none prose-headings:text-white prose-p:text-gray-300 prose-a:text-amber-500 prose-strong:text-white sm:prose-base md:prose-lg">
                <PortableText value={contentBlocks} />
              </div>

              {activeProducts.length ? (
                <div className="mt-10">
                  <RelatedProducts products={activeProducts} />
                </div>
              ) : null}
            </article>

            <aside className="w-full space-y-4 sm:space-y-6 lg:w-80">
              {firstSidebarAds.length ? (
                <PortableText value={firstSidebarAds} adPlacement="sidebar" />
              ) : null}

              {article.primaryNiche || article.relatedNiches?.length ? (
                <div className="rounded-lg bg-gray-800 p-4 shadow-md sm:p-6">
                  <h2 className="mb-3 text-base font-semibold text-white sm:mb-4 sm:text-lg">
                    Niches
                  </h2>
                  <ul className="space-y-2">
                    {[article.primaryNiche, ...(article.relatedNiches || [])]
                      .filter((niche) => niche?.title)
                      .map((niche) => (
                        <li key={niche._id}>
                          <Link
                            href={
                              niche.slug ? `/niches/${niche.slug}` : "/blogs"
                            }
                            className="text-sm text-gray-300 transition hover:text-amber-400"
                          >
                            {niche.title}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ) : null}

              {article.categories?.length ? (
                <div className="rounded-lg bg-gray-800 p-4 shadow-md sm:p-6">
                  <h2 className="mb-3 text-base font-semibold text-white sm:mb-4 sm:text-lg">
                    Categories
                  </h2>
                  <ul className="space-y-2">
                    {article.categories.map((category) => (
                      <li key={category}>
                        <Link
                          href={`/blogs?category=${encodeURIComponent(category)}`}
                          className="text-sm text-gray-300 transition hover:text-amber-400"
                        >
                          {category}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <NicheNavigation />

              {secondSidebarAds.length ? (
                <PortableText value={secondSidebarAds} adPlacement="sidebar" />
              ) : null}
            </aside>
          </div>

          <div className="mt-12">
            <RelatedArticles articles={allRelatedArticles} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
