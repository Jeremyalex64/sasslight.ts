import ProductCard from "./ProductCard";

export default function RelatedProducts({ products = [] }) {
  const activeProducts = products.filter((product) => product?.active);
  if (!activeProducts.length) return null;

  return (
    <section aria-labelledby="related-products-heading" className="space-y-4">
      <h2
        id="related-products-heading"
        className="text-2xl font-bold text-white"
      >
        Recommended Products
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {activeProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
