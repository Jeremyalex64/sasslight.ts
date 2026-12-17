import { notFound, permanentRedirect } from "next/navigation";
import { getArticleBySlug, getArticleSlugs } from "@/sanity/content-queries";

export const revalidate = 300;

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function LegacyBlogSlugRedirect({ params }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  permanentRedirect(`/blogs/${article.slug}`);
}
