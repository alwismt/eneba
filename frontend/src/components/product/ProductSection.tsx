import { Link } from "react-router";
import type { Product } from "../../types/marketplace";
import { Icon } from "../common/Icon";
import { ProductCard } from "./ProductCard";

interface ProductSectionProps {
  kind?: "default" | "trending";
  linkText: string;
  onAdd: (product: Product) => Promise<boolean>;
  onWish: () => void;
  isAdding?: boolean;
  isCheckingSession?: boolean;
  products: Product[];
  title: string;
}

export function ProductSection({
  kind = "default",
  linkText,
  onAdd,
  onWish,
  products,
  title,
  isAdding,
  isCheckingSession,
}: ProductSectionProps) {
  return (
    <section className={`product-section ${kind === "trending" ? "trending-section" : ""}`}>
      <div className="section-heading">
        <h2>{title}</h2>
        <Link to="/store" className="desktop-only">
          {linkText}
          <Icon name="arrowRight" size={17} />
        </Link>
      </div>
      <div className="products">
        {products.map((product) => (
          <ProductCard
            key={product.title}
            product={product}
            onAdd={onAdd}
            onWish={onWish}
            isAdding={isAdding}
            isCheckingSession={isCheckingSession}
          />
        ))}
      </div>
      <Link to="/store" className="mobile-only see-all">
        See all
      </Link>
    </section>
  );
}
