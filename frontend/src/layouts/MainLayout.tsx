import type { ReactNode } from "react";
import { Header } from "../components/header/Header";
import { HamburgerMenu } from "../components/menu/HamburgerMenu";
import { Footer } from "../components/footer/Footer";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";

interface MainLayoutProps {
  authenticatedUser?: {
    initials: string;
    name: string;
  };
  cartCount: number;
  children: ReactNode;
  menuOpen: boolean;
  onCloseMenu: () => void;
  onOpenMenu: () => void;
}

export function MainLayout({
  authenticatedUser,
  cartCount,
  children,
  menuOpen,
  onCloseMenu,
  onOpenMenu,
}: MainLayoutProps) {
  useBodyScrollLock(menuOpen);

  return (
    <div className="app-shell">
      <Header
        authenticatedUser={authenticatedUser}
        cartCount={cartCount}
        menuOpen={menuOpen}
        onOpenMenu={onOpenMenu}
      />
      <main>{children}</main>
      <Footer />
      <HamburgerMenu cartCount={cartCount} open={menuOpen} onClose={onCloseMenu} />
    </div>
  );
}
