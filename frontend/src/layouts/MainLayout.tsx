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
  children: ReactNode;
  menuOpen: boolean;
  onCloseMenu: () => void;
  onOpenMenu: () => void;
}

export function MainLayout({
  authenticatedUser,
  children,
  menuOpen,
  onCloseMenu,
  onOpenMenu,
}: MainLayoutProps) {
  useBodyScrollLock(menuOpen);

  return (
    <div className="app-shell">
      <Header authenticatedUser={authenticatedUser} menuOpen={menuOpen} onOpenMenu={onOpenMenu} />
      <main>{children}</main>
      <Footer />
      <HamburgerMenu open={menuOpen} onClose={onCloseMenu} />
    </div>
  );
}
