import { Link, useNavigate } from "react-router";
import type { Product } from "../../types/marketplace";
import type { CheckoutResult } from "../../types/checkout";
import { getProductPath } from "../../utils/productRoutes";
import { Icon } from "../common/Icon";

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => Promise<boolean>;
  onBuyNow: (product: Product) => Promise<CheckoutResult | null>;
  isAdding?: boolean;
  isCheckingSession?: boolean;
  isBuying?: boolean;
}

export function ProductCard({
  product,
  onAdd,
  onBuyNow,
  isAdding = false,
  isCheckingSession = false,
  isBuying = false,
}: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <article className="product-card">
      <Link
        className="product-card-link"
        to={getProductPath(product)}
        aria-label={`View ${product.title}`}
      />
      <div className="product-image">
        {product.image && <img src={product.image} alt={product.title} />}
        {product.discount && <span>{product.discount}</span>}
      </div>
      <div className="product-copy">
        <h3>{product.title}</h3>
        <p>
          {product.platform ? (
            <>
              PC <i>•</i> {product.platform}
            </>
          ) : (
            productTypeLabel(product.productType)
          )}
        </p>
      </div>
      <div className="product-card-footer">
        <div className="prices">
          {product.discountPercent !== undefined && product.oldPrice ? (
            <span className="prices-original">
              <del>{product.oldPrice}</del>
              <b className="discount-percent">-{Math.round(product.discountPercent)}%</b>
            </span>
          ) : (
            product.oldPrice && <del>{product.oldPrice}</del>
          )}
          {product.price && <strong>{product.price}</strong>}
        </div>
        <button
          className="buy-now-card"
          disabled={product.canAddToCart === false || !product.offerId || isBuying}
          aria-busy={isBuying}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (product.canAddToCart === false || !product.offerId || isBuying) return;
            void onBuyNow(product).then((order) => {
              if (order) navigate(`/checkout?order_id=${encodeURIComponent(order.id)}`);
            });
          }}
          aria-label={
            isBuying ? `Starting purchase for ${product.title}` : `Buy ${product.title} now`
          }
        >
          {isBuying ? "…" : <Icon name="lightning" size={18} />}
        </button>
        <button
          className="add-cart"
          disabled={product.canAddToCart === false || isAdding || isCheckingSession}
          aria-busy={isAdding || isCheckingSession}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (product.canAddToCart === false || isAdding || isCheckingSession) return;
            void onAdd(product).then((added) => {
              if (added) navigate("/cart");
            });
          }}
          aria-label={
            isAdding || isCheckingSession
              ? `Adding ${product.title} to cart`
              : `Add ${product.title} to cart`
          }
        >
          {isAdding || isCheckingSession ? "…" : <Icon name="cart" size={21} />}
        </button>
      </div>
    </article>
  );
}

function productTypeLabel(productType?: string) {
  switch (productType) {
    case "game":
      return "Game";
    case "gift_card":
      return "Gift card";
    case "subscription":
      return "Subscription";
    default:
      return "Digital product";
  }
}
