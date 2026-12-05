import { ProductCard } from "../../../components/product/ProductCard";
import type { Product } from "../../../types/marketplace";

interface StoreProductGridProps {
  products: Product[];
  onAdd: (product: Product) => void;
}

export function StoreProductGrid({ products, onAdd }: StoreProductGridProps) {
  return (
    <>
      <div className="store-product-grid">
        {products.map((product) => (
          <ProductCard key={product.title} product={product} onAdd={onAdd} onWish={() => {}} />
        ))}
      </div>
      <button className="mobile-only store-see-more">
        See more results
        <span>⌄</span>
      </button>
    </>
  );
}
