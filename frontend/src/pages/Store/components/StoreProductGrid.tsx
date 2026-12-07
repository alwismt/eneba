import { ProductCard } from "../../../components/product/ProductCard";
import type { Product } from "../../../types/marketplace";
import type { CheckoutResult } from "../../../types/checkout";

interface StoreProductGridProps {
  products: Product[];
  onAdd: (product: Product) => Promise<boolean>;
  onBuyNow: (product: Product) => Promise<CheckoutResult | null>;
  hasNext: boolean;
  onNextPage: () => void;
  isAdding?: boolean;
  isCheckingSession?: boolean;
  isBuying?: boolean;
}

export function StoreProductGrid({
  products,
  onAdd,
  onBuyNow,
  hasNext,
  onNextPage,
  isAdding,
  isCheckingSession,
  isBuying,
}: StoreProductGridProps) {
  return (
    <>
      <div className="store-product-grid">
        {products.map((product) => (
          <ProductCard
            key={product.title}
            product={product}
            onAdd={onAdd}
            onBuyNow={onBuyNow}
            isAdding={isAdding}
            isCheckingSession={isCheckingSession}
            isBuying={isBuying}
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
