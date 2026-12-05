import type { Product } from "../types/marketplace";

export function getProductSlug(product: Pick<Product, "title" | "slug">) {
  if (product.slug) return product.slug;

  return product.title
    .normalize("NFKD")
    .replace(/[®™]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getProductPath(product: Pick<Product, "title" | "slug">) {
  return `/product/${getProductSlug(product)}`;
}
