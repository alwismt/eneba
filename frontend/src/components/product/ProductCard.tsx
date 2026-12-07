import { Link, useNavigate } from "react-router";
import type { Product } from "../../types/marketplace";
import { getProductPath } from "../../utils/productRoutes";
import { Icon } from "../common/Icon";

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => Promise<boolean>;
  onWish: () => void;
  isAdding?: boolean;
  isCheckingSession?: boolean;
}

export function ProductCard({
  product,
  onAdd,
  onWish,
  isAdding = false,
  isCheckingSession = false,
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
        {product.vendor?.name && product.qnt !== undefined && (
          <p className="product-card-offer-meta">
            {product.vendor.name} <i>•</i>{" "}
            {product.qnt > 0 ? `${product.qnt} available` : "Out of stock"}
          </p>
        )}
      </div>
      <button
        className="wish mobile-only"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onWish();
        }}
        aria-label={`Add ${product.title} to wishlist`}
      >
        <Icon name="heart" />
      </button>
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
