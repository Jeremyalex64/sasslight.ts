import Link from "next/link";
import dynamic from "next/dynamic";
import ArticleCard from "@/components/ArticleCard";
import { getPublishedArticles } from "@/sanity/content-queries";

const Navigation = dynamic(() => import("@/components/Navigation"), {
  ssr: true,
  loading: () => <nav className="h-16 bg-white shadow-sm" />,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  ssr: true,
  loading: () => <footer className="h-16 bg-gray-900" />,
});

export const revalidate = 3600;

export const metadata = {
  title: "Blog - Sasslight Affiliate Marketing Insights",
  description:
    "Discover expert tips, strategies, and insights on affiliate marketing, digital products, and business growth from the Sasslight team.",
  alternates: { canonical: "/blogs" },
  robots: { index: true, follow: true },
};

export default async function Blogs() {
  const articles = await getPublishedArticles();

  return (
    <div className="flex min-h-screen flex-col bg-gray-900">
      <Navigation />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h1 className="mb-8 text-4xl font-bold text-white">Blog</h1>

          {articles.length === 0 ? (
            <p className="text-gray-400">
              No published articles yet. Create one in{" "}
              <Link href="/studio" className="text-amber-500 hover:underline">
                Sanity Studio
              </Link>
              .
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article) => (
                <ArticleCard key={article._id} article={article} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
