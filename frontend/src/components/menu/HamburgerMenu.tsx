import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";

interface HamburgerMenuProps {
  cartCount: number;
  open: boolean;
  onClose: () => void;
}

interface MenuItem {
  label: string;
  slug?: string;
  submenu?: "mobile-games" | "games";
  chevron?: boolean;
}

const marketplaceItems: MenuItem[] = [
  { label: "All offers", slug: "all-offers" },
  { label: "Mobile games", submenu: "mobile-games", chevron: true },
  { label: "Games", submenu: "games", chevron: true },
  { label: "Steam Accounts", slug: "steam-accounts" },
  { label: "Gaming eCards", slug: "gaming-ecards", chevron: true },
  { label: "eGift Cards", slug: "egift-cards", chevron: true },
  { label: "E-money cards", slug: "e-money-cards", chevron: true },
  { label: "Xbox", slug: "xbox", chevron: true },
  { label: "PSN", slug: "psn", chevron: true },
  { label: "Nintendo", slug: "nintendo", chevron: true },
  { label: "Software", slug: "software", chevron: true },
  { label: "Mobile recharges", slug: "mobile-recharges" },
  { label: "eSIM", slug: "esim", chevron: true },
  { label: "Gift Guide", slug: "gift-guide" },
];

const submenuItems = {
  "mobile-games": {
    title: "Mobile games",
    defaultSelection: "pubg-uc",
    items: [
      { label: "All offers", slug: "mobile-games" },
      { label: "PUBG UC", slug: "pubg-uc" },
      { label: "Free Fire", slug: "free-fire" },
      { label: "Call of Duty: Mobile", slug: "call-of-duty-mobile" },
      { label: "Mobile Legends", slug: "mobile-legends" },
      { label: "Genshin Impact", slug: "genshin-impact" },
      { label: "Honkai: Star Rail", slug: "honkai-star-rail" },
      { label: "League of Legends: Wild Rift", slug: "league-of-legends-wild-rift" },
      { label: "Brawl Stars", slug: "brawl-stars" },
      { label: "Clash of Clans", slug: "clash-of-clans" },
      { label: "Clash Royale", slug: "clash-royale" },
      { label: "Roblox", slug: "roblox" },
    ],
  },
  games: {
    title: "Games",
    defaultSelection: "",
    items: [
      { label: "All games", slug: "games" },
      { label: "PC games", slug: "pc-games" },
      { label: "PlayStation games", slug: "playstation-games" },
      { label: "Xbox games", slug: "xbox-games" },
      { label: "Nintendo games", slug: "nintendo-games" },
      { label: "VR games", slug: "vr-games" },
      { label: "Indie games", slug: "indie-games" },
      { label: "Pre-orders", slug: "pre-orders" },
    ],
  },
};

export function HamburgerMenu({ open, onClose }: HamburgerMenuProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSubmenu, setActiveSubmenu] = useState<"mobile-games" | "games" | null>(null);
  const [selectedMainItem, setSelectedMainItem] = useState("mobile-games");
  const selectedCategory = new URLSearchParams(location.search).get("category");
  const submenu = activeSubmenu ? submenuItems[activeSubmenu] : null;

  const closeMenu = () => {
    setActiveSubmenu(null);
    onClose();
  };

  const navigateToCategory = (slug: string) => {
    navigate(`/store?category=${slug}`);
  };

  const openCart = () => {
    navigate("/cart");
    closeMenu();
  };

  const chooseMainItem = (item: MenuItem) => {
    if (item.submenu) {
      setSelectedMainItem(item.submenu);
      setActiveSubmenu(item.submenu);
      return;
    }

    if (item.slug) {
      setSelectedMainItem(item.slug);
      navigateToCategory(item.slug);
    }
  };

  return (
    <div className={`menu-layer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button className="menu-backdrop" aria-label="Close menu" onClick={closeMenu} />
      <aside className="drawer marketplace-menu" aria-label="Marketplace menu">
        {submenu ? (
          <>
            <header className="marketplace-submenu-head">
              <button onClick={() => setActiveSubmenu(null)} aria-label="Back to main menu">
                <Icon name="arrowLeft" size={21} />
              </button>
              <h2>{submenu.title}</h2>
              <button onClick={closeMenu} aria-label="Close menu">
                <Icon name="close" size={24} />
              </button>
            </header>
            <nav className="marketplace-submenu-options" aria-label={`${submenu.title} categories`}>
              {submenu.items.map((item) => (
                <button
                  className={
                    (selectedCategory ?? submenu.defaultSelection) === item.slug
                      ? "is-selected"
                      : ""
                  }
                  key={item.slug}
                  onClick={() => navigateToCategory(item.slug)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </>
        ) : (
          <>
            <header className="marketplace-menu-head">
              <Logo />
              <button onClick={closeMenu} aria-label="Close menu">
                <Icon name="close" size={26} />
              </button>
            </header>
            <nav className="marketplace-menu-options" aria-label="Marketplace categories">
              {marketplaceItems.map((item) => (
                <button
                  className={selectedMainItem === (item.submenu ?? item.slug) ? "is-selected" : ""}
                  key={item.label}
                  onClick={() => chooseMainItem(item)}
                >
                  <span>{item.label}</span>
                  {item.chevron && <Icon name="chevronRight" size={17} />}
                </button>
              ))}
            </nav>
            <div className="marketplace-menu-divider" />
            <nav className="marketplace-menu-links" aria-label="Shopping">
              <button>Wishlist</button>
              <button onClick={openCart}>Cart</button>
            </nav>
            <div className="marketplace-menu-divider" />
            <nav className="marketplace-menu-links" aria-label="Support">
              <button>Help</button>
              <button>About Eneba</button>
            </nav>
          </>
        )}
      </aside>
    </div>
  );
}
