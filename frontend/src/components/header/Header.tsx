import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";
import { SearchBox } from "../search/SearchBox";
import { useAuthStore } from "../../stores/authStore";
import { useLogout } from "../../hooks/useAuthentication";
import { useCartQuery } from "../../hooks/useCart";
import { getErrorMessage } from "../../api/errors";

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
}

export function Header({ menuOpen, onOpenMenu }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const authStatus = useAuthStore((state) => state.status);
  const authenticatedUser = useAuthStore((state) => state.user);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const logout = useLogout();
  const cart = useCartQuery();
  const cartCount =
    authStatus === "authenticated"
      ? (cart.data?.items.reduce((total, item) => total + item.quantity, 0) ?? 0)
      : 0;
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <>
      <header className="header">
        <button
          className="mobile-only icon-button menu-trigger"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          <Icon name="menu" size={34} />
        </button>
        <Logo />
        <SearchBox
          menuOpen={menuOpen}
          mobileOpen={mobileSearchOpen}
          onMobileClose={() => setMobileSearchOpen(false)}
        />
        <div className="header-actions">
          <button className="desktop-only language-action">
            <Icon name="globe" size={19} /> EN <Icon name="chevronDown" size={11} />
          </button>
          <button
            aria-label="Search"
            className="mobile-only"
            onClick={() => setMobileSearchOpen(true)}
          >
            <Icon name="search" />
          </button>
          <button aria-label="Wishlist">
            <Icon name="heart" />
            <span className="desktop-only">Wishlist</span>
          </button>
          <button
            className="cart-head"
            aria-label={`Cart with ${cartCount} items`}
            onClick={() => navigate("/cart")}
          >
            <Icon name="cart" />
            <b>{cartCount}</b>
            <span className="desktop-only">Cart</span>
          </button>
          <span className="desktop-only header-divider" />
          {authStatus === "initializing" ? (
            <span className="account-pending" role="status" aria-label="Checking account" />
          ) : authenticatedUser ? (
            <div className="account-menu">
              <button
                className="profile-action"
                aria-label={`Account for ${authenticatedUser.name}`}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <span className="profile-avatar">{authenticatedUser.initials}</span>
                <span className="desktop-only">{authenticatedUser.name}</span>
                <Icon className="desktop-only" name="chevronDown" size={12} />
              </button>
              {accountMenuOpen && (
                <div className="account-menu-panel" role="menu">
                  <span>{authenticatedUser.email}</span>
                  {logout.error && <p role="alert">{getErrorMessage(logout.error)}</p>}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={logout.isPending}
                    onClick={() => {
                      void logout
                        .mutateAsync()
                        .then(() => {
                          setAccountMenuOpen(false);
                          navigate("/");
                        })
                        .catch(() => undefined);
                    }}
                  >
                    {logout.isPending ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              aria-label="Account"
              onClick={() => navigate("/login", { state: { from: location } })}
            >
              <Icon name="user" />
              <span className="desktop-only account-text">
                Sign in<small>Create account</small>
              </span>
            </button>
          )}
        </div>
      </header>
      <nav className="desktop-only main-nav" aria-label="Marketplace categories">
        <button onClick={onOpenMenu}>
          <Icon name="menu" size={21} /> Categories
        </button>
        <Link to="/store">
          <Icon name="windows" />
          PC
        </Link>
        <Link to="/store">
          <Icon name="playstation" />
          PlayStation
        </Link>
        <Link to="/store">
          <Icon name="xbox" />
          Xbox
        </Link>
        <Link to="/store">
          <Icon name="nintendo" />
          Nintendo
        </Link>
        <Link to="/store">
          <Icon name="gift" />
          Gift Cards
        </Link>
        <Link to="/store">
          <Icon name="layers" />
          Subscriptions
        </Link>
      </nav>
    </>
  );
}
