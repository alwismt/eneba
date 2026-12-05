import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";
import { useStoreCategories } from "../../hooks/useCatalog";
import type { StoreCategory } from "../../types/catalog";

interface HamburgerMenuProps {
  open: boolean;
  onClose: () => void;
}

const emptyCategories: StoreCategory[] = [];

export function HamburgerMenu({ open, onClose }: HamburgerMenuProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const categories = useStoreCategories(open);
  const [activeCategoryPath, setActiveCategoryPath] = useState<StoreCategory[]>([]);
  const rootCategories = categories.data ?? emptyCategories;
  const activeCategory = activeCategoryPath[activeCategoryPath.length - 1];
  const selectedCategorySlug = location.pathname.startsWith("/store/")
    ? location.pathname.slice("/store/".length).split("/")[0]
    : "";
  const selectedCategoryPath = useMemo(
    () => findCategoryPath(rootCategories, selectedCategorySlug),
    [rootCategories, selectedCategorySlug],
  );

  useEffect(() => {
    if (!open) return;
    if (selectedCategoryPath.length > 1) {
      setActiveCategoryPath(selectedCategoryPath.slice(0, -1));
      return;
    }
    if (selectedCategoryPath[0]?.children.length) {
      setActiveCategoryPath([selectedCategoryPath[0]]);
      return;
    }
    setActiveCategoryPath([]);
  }, [open, selectedCategoryPath]);

  const closeMenu = () => {
    setActiveCategoryPath([]);
    onClose();
  };

  const navigateToCategory = (slug: string) => {
    navigate(slug ? `/store/${encodeURIComponent(slug)}` : "/store");
    closeMenu();
  };

  const chooseCategory = (category: StoreCategory) => {
    if (category.children.length) {
      setActiveCategoryPath([category]);
      return;
    }
    navigateToCategory(category.slug);
  };

  const chooseSubcategory = (category: StoreCategory) => {
    if (category.children.length) {
      setActiveCategoryPath((current) => [...current, category]);
      return;
    }
    navigateToCategory(category.slug);
  };

  const openCart = () => {
    navigate("/cart");
    closeMenu();
  };

  return (
    <div className={`menu-layer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <button className="menu-backdrop" aria-label="Close menu" onClick={closeMenu} />
      <aside className="drawer marketplace-menu" aria-label="Marketplace menu">
        {activeCategory ? (
          <>
            <header className="marketplace-submenu-head">
              <button
                onClick={() => setActiveCategoryPath((current) => current.slice(0, -1))}
                aria-label="Back to previous category"
              >
                <Icon name="arrowLeft" size={21} />
              </button>
              <h2>{activeCategory.name}</h2>
              <button onClick={closeMenu} aria-label="Close menu">
                <Icon name="close" size={24} />
              </button>
            </header>
            <nav
              className="marketplace-submenu-options"
              aria-label={`${activeCategory.name} categories`}
            >
              <button
                className={selectedCategorySlug === activeCategory.slug ? "is-selected" : ""}
                onClick={() => navigateToCategory(activeCategory.slug)}
              >
                All {activeCategory.name}
              </button>
              {activeCategory.children.map((category) => (
                <button
                  className={selectedCategorySlug === category.slug ? "is-selected" : ""}
                  key={category.id}
                  onClick={() => chooseSubcategory(category)}
                >
                  <span>{category.name}</span>
                  {category.children.length > 0 && <Icon name="chevronRight" size={17} />}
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
              <button
                className={location.pathname === "/store" ? "is-selected" : ""}
                onClick={() => navigateToCategory("")}
              >
                <span>All offers</span>
              </button>
              {categories.isPending && (
                <div className="menu-categories-state">Loading categories…</div>
              )}
              {categories.error && (
                <div className="menu-categories-state" role="alert">
                  <span>Categories unavailable</span>
                  <button onClick={() => void categories.refetch()}>Try again</button>
                </div>
              )}
              {rootCategories.map((category) => (
                <button
                  className={selectedCategoryPath[0]?.slug === category.slug ? "is-selected" : ""}
                  key={category.id}
                  onClick={() => chooseCategory(category)}
                >
                  <span>{category.name}</span>
                  {category.children.length > 0 && <Icon name="chevronRight" size={17} />}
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

function findCategoryPath(
  categories: StoreCategory[],
  slug: string,
  parents: StoreCategory[] = [],
): StoreCategory[] {
  if (!slug) return [];

  for (const category of categories) {
    const path = [...parents, category];
    if (category.slug === slug) return path;

    const childPath = findCategoryPath(category.children, slug, path);
    if (childPath.length) return childPath;
  }

  return [];
}
