import { ProductCard } from "../../../components/product/ProductCard";
import type { Product } from "../../../types/marketplace";

interface StoreProductGridProps {
  products: Product[];
  onAdd: (product: Product) => Promise<boolean>;
  hasNext: boolean;
  onNextPage: () => void;
  isAdding?: boolean;
  isCheckingSession?: boolean;
}

export function StoreProductGrid({
  products,
  onAdd,
  hasNext,
  onNextPage,
  isAdding,
  isCheckingSession,
}: StoreProductGridProps) {
  return (
    <>
      <div className="store-product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.title}
            product={product}
            onAdd={onAdd}
            onWish={() => {}}
            isAdding={isAdding}
            isCheckingSession={isCheckingSession}
          />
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
