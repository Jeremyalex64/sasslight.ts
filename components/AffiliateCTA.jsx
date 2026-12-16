function getAffiliateHref(value) {
  if (typeof value !== "string" || !value.trim()) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export default function AffiliateCTA({
  product,
  children = "Visit Vendor",
  className = "",
}) {
  const href = getAffiliateHref(product?.affiliateUrl);
  if (!product?.active || !href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      className={className}
      aria-label={`${children} for ${product.name} (opens in a new tab)`}
    >
      {children}
    </a>
  );
}
