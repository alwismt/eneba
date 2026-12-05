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
      <Header menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <main className="auth-main">{children}</main>
      <HamburgerMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}
