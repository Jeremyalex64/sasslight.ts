import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ArticleCard from "@/components/ArticleCard";
import AffiliateDisclosure from "@/components/AffiliateDisclosure";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import SanityImage from "@/components/SanityImage";
import { urlFor } from "@/sanity/image-url";
import {
  getActiveNiches,
  getNichePageData,
} from "@/sanity/content-queries";

const siteUrl = "https://sasslight.com";

export async function generateStaticParams() {
  const niches = await getActiveNiches();
  return niches.map((niche) => ({ slug: niche.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const niche = await getNichePageData(slug);

  if (!niche) {
    return {
      title: "Niche Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = niche.seoTitle || `${niche.title} | Sasslight`;
  const description =
    niche.seoDescription ||
    niche.description ||
    `Explore articles and products in ${niche.title} from Sasslight.`;
  const canonicalUrl = `${siteUrl}/niches/${niche.slug}`;
  const imageUrl = niche.featuredImage
    ? urlFor(niche.featuredImage).width(1200).height(630).url()
    : undefined;

  return {
    title,
    description,
    robots: niche.noIndex
      ? { index: false, follow: true }
      : { index: true, follow: true },
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      siteName: "Sasslight",
      images: imageUrl ? [{ url: imageUrl }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function NichePage({ params }) {
  const { slug } = await params;
  const niche = await getNichePageData(slug);

  if (!niche) notFound();

  const products = niche.products || [];
  const articles = niche.articles || [];
  const hasAffiliateLinks = products.some(
    (product) => product.affiliateUrl,
  );
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: niche.title, href: `/niches/${niche.slug}` },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-gray-900">
      <Navigation />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <Breadcrumbs items={breadcrumbs} />
          <header className="mb-10">
            {niche.featuredImage ? (
              <SanityImage
                value={niche.featuredImage}
                width={1200}
                height={480}
                sizes="(max-width: 768px) 100vw, 1200px"
                className="mb-6 max-h-96 w-full rounded-lg object-cover"
              />
            ) : null}
            <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              {niche.title}
            </h1>
            {niche.description ? (
              <p className="max-w-3xl text-lg leading-relaxed text-gray-300">
                {niche.description}
              </p>
            ) : null}
          </header>

          {hasAffiliateLinks ? (
            <div className="mb-8">
              <AffiliateDisclosure />
            </div>
          ) : null}

          {products.length ? (
            <section aria-labelledby="niche-products-heading" className="mb-12">
              <h2
                id="niche-products-heading"
                className="mb-5 text-2xl font-bold text-white"
              >
                Products
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </section>
          ) : null}

          {articles.length ? (
            <section aria-labelledby="niche-articles-heading">
              <h2
                id="niche-articles-heading"
                className="mb-5 text-2xl font-bold text-white"
              >
                Articles
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <ArticleCard key={article._id} article={article} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
