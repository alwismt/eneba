import { useState } from "react";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import { HomeContent } from "./components/HomeContent";

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishCount, setWishCount] = useState(0);
  const cart = useCartActions();

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <HomeContent
        onAdd={(product) => {
          cart.addProduct(product);
        }}
        onWish={() => setWishCount((count) => count + 1)}
      />
      <div className="sr-only" aria-live="polite">
        {wishCount} wishlist items
      </div>
    </MainLayout>
  );
}
