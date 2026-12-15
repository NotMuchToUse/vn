import { httpClient } from "@/lib/httpClient.js";

function normalizeSizeEntry(size) {
  return {
    us: String(size.us ?? size.size ?? "").trim(),
    eu: String(size.eu ?? "").trim(),
    cm: String(size.cm ?? "").trim(),
    stock: Math.max(0, Number(size.stock) || 0),
  };
}

export function aggregateSizesFromColors(colors = [], fallbackSizes = []) {
  const map = new Map();
  const hasColorSizes = colors.some(
    (color) => Array.isArray(color.sizes) && color.sizes.length > 0,
  );

  if (hasColorSizes) {
    for (const color of colors) {
      for (const rawSize of color.sizes ?? []) {
        const size = normalizeSizeEntry(rawSize);
        if (!size.us && !size.eu) continue;
        const key = `${size.us}|${size.eu}`;
        const existing = map.get(key);
        if (existing) {
          existing.stock += size.stock;
        } else {
          map.set(key, { ...size });
        }
      }
    }
    return Array.from(map.values());
  }

  return (fallbackSizes ?? []).map(normalizeSizeEntry);
}

export function normalizeProduct(product) {
  const discountPercent =
    product.discountPercent ??
    (product.originalPrice > 0
      ? Math.round((1 - product.salePrice / product.originalPrice) * 100)
      : 0);

  const fallbackSizes = (product.sizes ?? []).map(normalizeSizeEntry);
  const colors = (product.colors ?? []).map((color) => {
    const colorSizes =
      Array.isArray(color.sizes) && color.sizes.length > 0
        ? color.sizes.map(normalizeSizeEntry)
        : fallbackSizes.map((s) => ({ ...s }));
    const colorStock = colorSizes.reduce((sum, s) => sum + s.stock, 0);
    return {
      ...color,
      images: Array.isArray(color.images) ? color.images : [],
      sizes: colorSizes,
      totalStock: colorStock,
    };
  });

  const sizes = aggregateSizesFromColors(colors, fallbackSizes);
  const totalStock = sizes.reduce((sum, size) => sum + size.stock, 0);

  return {
    ...product,
    discountPercent,
    colors,
    sizes,
    totalStock,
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
  const normalized = normalizeProduct(product);
  const createdProduct = await httpClient.post("products", normalized);
  return normalizeProduct(createdProduct);
}

export async function updateProduct(id, product) {
  const normalized = normalizeProduct(product);
  const updatedProduct = await httpClient.patch(
    `products/${encodeURIComponent(id)}`,
    normalized,
  );
  return normalizeProduct(updatedProduct);
}

export function deleteProduct(id) {
  return httpClient.delete(`products/${encodeURIComponent(id)}`);
}

export async function adjustProductStockForOrder(items, direction = -1) {
  if (!Array.isArray(items) || items.length === 0) return;

  const grouped = new Map();
  for (const item of items) {
    const key = String(item.productId);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  }

  const updates = [];

  for (const [productId, productItems] of grouped.entries()) {
    const rawProduct = await httpClient.get(`products/${encodeURIComponent(productId)}`);
    if (!rawProduct) continue;

    const product = normalizeProduct(rawProduct);

    for (const item of productItems) {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const targetColor =
        product.colors.find(
          (c) =>
            (item.colorCode && c.colorCode === item.colorCode) ||
            (item.colorName && c.colorName === item.colorName),
        ) ?? product.colors[0];

      if (!targetColor) continue;

      const targetSize = targetColor.sizes.find(
        (s) =>
          (item.size?.us && s.us === item.size.us) ||
          (item.size?.eu && s.eu === item.size.eu),
      );

      if (!targetSize) continue;

      if (direction < 0 && targetSize.stock < qty) {
        throw new Error(
          `Sản phẩm "${product.name}" (${targetColor.colorName} - ${targetSize.us}) chỉ còn ${targetSize.stock} đôi trong kho.`,
        );
      }

      targetSize.stock = Math.max(0, targetSize.stock + direction * qty);
      targetColor.totalStock = targetColor.sizes.reduce((sum, s) => sum + s.stock, 0);
    }

    const updatedSizes = aggregateSizesFromColors(product.colors, product.sizes);
    const updatedTotalStock = updatedSizes.reduce((sum, s) => sum + s.stock, 0);

    updates.push({
      id: product.id,
      payload: {
        colors: product.colors,
        sizes: updatedSizes,
        totalStock: updatedTotalStock,
      },
    });
  }

  for (const entry of updates) {
    await httpClient.patch(`products/${encodeURIComponent(entry.id)}`, entry.payload);
  }
}
