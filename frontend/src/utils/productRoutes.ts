import type { Product } from "../types/marketplace";

export function getProductSlug(product: Pick<Product, "title">) {
  return product.title
    .normalize("NFKD")
    .replace(/[®™]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getProductPath(product: Pick<Product, "title">) {
  return `/product/${getProductSlug(product)}`;
}
