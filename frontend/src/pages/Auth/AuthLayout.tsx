import { useState, type ReactNode } from "react";
import { Header } from "../../components/header/Header";
import { HamburgerMenu } from "../../components/menu/HamburgerMenu";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  useBodyScrollLock(menuOpen);

  return (
    <div className="app-shell auth-shell">
      <Header cartCount={0} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <main className="auth-main">{children}</main>
      <HamburgerMenu cartCount={0} open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}
