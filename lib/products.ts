import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  affiliateLink: string;
  price: string;
  categories: string[];
  createdAt: string;
}

const PRODUCTS_KEY = "products.json";

function getProductsBucket() {
  const bucket = getCloudflareContext().env.PRODUCTS_BUCKET;
  if (!bucket) {
    throw new Error("The PRODUCTS_BUCKET R2 binding is not configured");
  }
  return bucket;
}

export async function getProducts(): Promise<Product[]> {
  const object = await getProductsBucket().get(PRODUCTS_KEY);
  if (!object) {
    return [];
  }

  const products: unknown = await object.json();
  if (!Array.isArray(products)) {
    throw new Error(`Invalid product data in R2 object "${PRODUCTS_KEY}"`);
  }
  return products as Product[];
}

export async function saveProducts(products: Product[]): Promise<void> {
  await getProductsBucket().put(PRODUCTS_KEY, JSON.stringify(products), {
    httpMetadata: { contentType: "application/json" },
  });
}

export async function addProduct(
  product: Omit<Product, "id" | "createdAt">,
): Promise<Product> {
  const products = await getProducts();
  const newProduct: Product = {
    ...product,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  await saveProducts(products);
  return newProduct;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await saveProducts(filtered);
  return true;
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>,
): Promise<Product | null> {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates };
  await saveProducts(products);
  return products[index];
}
