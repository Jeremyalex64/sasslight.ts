import Link from "next/link";
import { getActiveNiches } from "@/sanity/content-queries";

export default async function NicheNavigation() {
  const niches = await getActiveNiches();
  if (!niches.length) return null;

  return (
    <nav
      aria-label="Browse niches"
      className="rounded-lg bg-gray-800 p-5 text-white"
    >
      <h2 className="mb-3 text-lg font-semibold">Explore Niches</h2>
      <ul className="space-y-2">
        {niches.map((niche) => (
          <li key={niche._id}>
            <Link
              href={`/niches/${niche.slug}`}
              className="text-gray-300 transition hover:text-amber-400"
            >
              {niche.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
