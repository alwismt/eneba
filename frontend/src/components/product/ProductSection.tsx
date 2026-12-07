import { Link } from "react-router";
import type { ReactNode } from "react";
import type { Product } from "../../types/marketplace";
import type { CheckoutResult } from "../../types/checkout";
import { Icon } from "../common/Icon";
import { ProductCard } from "./ProductCard";

interface ProductSectionProps {
  kind?: "default" | "trending";
  linkText: string;
  linkTo?: string;
  onAdd: (product: Product) => Promise<boolean>;
  onBuyNow: (product: Product) => Promise<CheckoutResult | null>;
  isAdding?: boolean;
  isCheckingSession?: boolean;
  isBuying?: boolean;
  showSixProductsOnMobile?: boolean;
  products: Product[];
  status?: ReactNode;
  title: string;
}

export function ProductSection({
  kind = "default",
  linkText,
  linkTo = "/store",
  onAdd,
  onBuyNow,
  products,
  status,
  title,
  isAdding,
  isCheckingSession,
  isBuying,
  showSixProductsOnMobile = false,
}: ProductSectionProps) {
  return (
    <section
      className={`product-section${kind === "trending" ? " trending-section" : ""}${
        showSixProductsOnMobile ? " show-six-products-on-mobile" : ""
      }`}
    >
      <div className="section-heading">
        <h2>{title}</h2>
        <Link to={linkTo} className="desktop-only">
          {linkText}
          <Icon name="arrowRight" size={17} />
        </Link>
      </div>
      <div className="products">
        {status ??
          products.map((product) => (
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
      <Link to={linkTo} className="mobile-only see-all">
        See all
      </Link>
    </section>
  );
}
