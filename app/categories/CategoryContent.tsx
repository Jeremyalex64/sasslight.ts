"use client";

import { useState } from "react";
import CategoryFilter from "../components/CategoryFilter";
import ProductsList from "../components/ProductsList";
import type { Product } from "@/lib/products";

export default function CategoryContent({ products }: { products: Product[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  return (
    <>
      <CategoryFilter
        onCategoryChange={setSelectedCategory}
        selectedCategory={selectedCategory}
      />
      <ProductsList products={products} categoryFilter={selectedCategory} />
    </>
  );
}
