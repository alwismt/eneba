import { ProductCard } from "../../../components/product/ProductCard";
import type { Product } from "../../../types/marketplace";

interface StoreProductGridProps {
  products: Product[];
  onAdd: (product: Product) => void;
  hasNext: boolean;
  onNextPage: () => void;
}

export function StoreProductGrid({ products, onAdd, hasNext, onNextPage }: StoreProductGridProps) {
  return (
    <>
      <div className="store-product-grid">
        {products.map((product) => (
          <ProductCard key={product.title} product={product} onAdd={onAdd} onWish={() => {}} />
        ))}
      </div>
      {hasNext && (
        <button className="mobile-only store-see-more" onClick={onNextPage}>
          See more results
          <span>⌄</span>
        </button>
      )}
    </>
  );
}
