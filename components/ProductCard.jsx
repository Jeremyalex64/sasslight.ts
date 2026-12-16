import AffiliateCTA from "./AffiliateCTA";
import SanityImage from "./SanityImage";

function getVerifiedPrice(pricing) {
  if (
    !pricing?.verifiedAt ||
    !Number.isFinite(pricing.amount) ||
    !/^[A-Z]{3}$/.test(pricing.currency || "")
  ) {
    return null;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: pricing.currency,
  }).format(pricing.amount);
}

export default function ProductCard({ product }) {
  if (!product?.active) return null;

  const price = getVerifiedPrice(product.pricing);

  return (
    <article className="overflow-hidden rounded-lg bg-gray-800 shadow-md">
      {product.productImage ? (
        <SanityImage
          value={product.productImage}
          width={600}
          height={360}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="h-48 w-full object-cover"
        />
      ) : null}
      <div className="space-y-3 p-5">
        <h3 className="text-lg font-semibold text-white">{product.name}</h3>
        {product.vendorName ? (
          <p className="text-sm text-gray-400">{product.vendorName}</p>
        ) : null}
        {product.shortDescription ? (
          <p className="text-sm text-gray-300">{product.shortDescription}</p>
        ) : null}
        {price ? (
          <p className="font-semibold text-green-400">
            {price}
            {product.pricing.billingPeriod
              ? ` / ${product.pricing.billingPeriod}`
              : ""}
          </p>
        ) : null}
        <AffiliateCTA
          product={product}
          className="inline-flex rounded-md bg-amber-600 px-4 py-2 font-semibold text-white transition hover:bg-amber-500"
        />
      </div>
    </article>
  );
}
