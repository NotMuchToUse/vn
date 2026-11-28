import { httpClient } from "@/lib/httpClient.js";

function normalizeProduct(product) {
  const discountPercent =
    product.discountPercent ??
    (product.originalPrice > 0
      ? Math.round((1 - product.salePrice / product.originalPrice) * 100)
      : 0);

  return {
    ...product,
    discountPercent,
    totalStock: (product.sizes ?? []).reduce(
      (total, size) => total + Math.max(0, Number(size.stock) || 0),
      0,
    ),
    sizes: (product.sizes ?? []).map((size) => ({
      ...size,
      us: size.us ?? size.size ?? "",
      eu: size.eu ?? "",
      cm: size.cm ?? "",
      stock: Math.max(0, Number(size.stock) || 0),
    })),
    colors: (product.colors ?? []).map((color) => ({
      ...color,
      images: Array.isArray(color.images) ? color.images : [],
    })),
  };
}

export async function getProducts() {
  const products = await httpClient.get("products");
  return products.map(normalizeProduct);
}

export async function getProductById(id) {
  try {
    const product = await httpClient.get(`products/${encodeURIComponent(id)}`);
    return normalizeProduct(product);
  } catch (error) {
    if (error instanceof Error && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function createProduct(product) {
  const createdProduct = await httpClient.post("products", product);
  return normalizeProduct(createdProduct);
}

export async function updateProduct(id, product) {
  const updatedProduct = await httpClient.patch(
    `products/${encodeURIComponent(id)}`,
    product,
  );
  return normalizeProduct(updatedProduct);
}

export function deleteProduct(id) {
  return httpClient.delete(`products/${encodeURIComponent(id)}`);
}
