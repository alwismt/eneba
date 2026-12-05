import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import { MainLayout } from "../../layouts/MainLayout";
import { useProducts } from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { StoreFilters, type StoreFilterState } from "./components/StoreFilters";
import { StoreProductGrid } from "./components/StoreProductGrid";

const initialFilters: StoreFilterState = {
  platforms: ["PC"],
  regions: ["Global"],
  productTypes: ["Game"],
  genres: [],
};

export default function StorePage() {
  const [searchParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [cartCount, setCartCount] = useState(3);
  const [filters, setFilters] = useState<StoreFilterState>(initialFilters);
  const [sort, setSort] = useState("Popularity");
  const [page, setPage] = useState(1);
  const cart = useCartActions();
  const products = useProducts({
    category: searchParams.get("category") ?? undefined,
    query: searchParams.get("q") ?? undefined,
    sort,
    filters,
    page,
  });

  const displayedProducts = useMemo(
    () =>
      sort === "Price: Low to high"
        ? [...(products.data?.items ?? [])].sort(
            (a, b) =>
              Number(a.price.replace(/[^\d.]/g, "")) - Number(b.price.replace(/[^\d.]/g, "")),
          )
        : (products.data?.items ?? []),
    [products.data, sort],
  );

  const toggleFilter = (group: keyof StoreFilterState, value: string) => {
    setFilters((current) => ({
      ...current,
      [group]: current[group].includes(value)
        ? current[group].filter((item) => item !== value)
        : [...current[group], value],
    }));
  };

  const clearFilters = () =>
    setFilters({ platforms: [], regions: [], productTypes: [], genres: [] });

  const chips = [
    ...filters.regions,
    ...filters.platforms,
    ...filters.productTypes,
    ...(filters.genres.length ? ["More"] : []),
  ];

  const removeChip = (chip: string) => {
    const group = (Object.keys(filters) as Array<keyof StoreFilterState>).find((key) =>
      filters[key].includes(chip),
    );
    if (group) toggleFilter(group, chip);
  };

  return (
    <MainLayout
      cartCount={cartCount}
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="store-page">
        <div className="store-intro">
          <h1>Games, Gift Cards, Top-Ups &amp; More | Best Deals</h1>
        </div>

        <div className="store-mobile-controls mobile-only">
          <button onClick={() => setFilterOpen(true)}>
            <Icon name="filter" size={20} />
            Filters
            <b>{chips.length}</b>
          </button>
          <label>
            <Icon name="sort" size={22} />
            <span>
              <small>Sort by</small>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option>Popularity</option>
                <option>Price: Low to high</option>
                <option>Newest</option>
              </select>
            </span>
          </label>
        </div>

        <div className="store-layout">
          <StoreFilters
            filters={filters}
            mobileOpen={filterOpen}
            onChange={toggleFilter}
            onClear={clearFilters}
            onClose={() => setFilterOpen(false)}
          />
          <section className="store-results">
            <div className="results-bar">
              <strong>{(products.data?.totalItems ?? 0).toLocaleString()} results</strong>
              <label className="desktop-only">
                Sort by:
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option>Popularity</option>
                  <option>Price: Low to high</option>
                  <option>Newest</option>
                </select>
              </label>
            </div>
            <div className="active-filters">
              {chips.map((chip) => (
                <button key={chip} onClick={() => removeChip(chip)}>
                  {chip} <Icon name="close" size={13} />
                </button>
              ))}
              {filters.platforms.length + filters.regions.length + filters.productTypes.length >
                0 && (
                <button className="clear-active" onClick={clearFilters}>
                  Clear all
                </button>
              )}
            </div>
            {products.loading && !products.data ? (
              <AsyncState type="loading" />
            ) : products.error && !products.data ? (
              <AsyncState type="error" message={products.error} onRetry={products.retry} />
            ) : displayedProducts.length ? (
              <StoreProductGrid
                products={displayedProducts}
                onAdd={(product) => {
                  void cart.addProduct(product);
                  setCartCount((n) => n + 1);
                }}
              />
            ) : (
              <AsyncState type="empty" message="No products match these filters." />
            )}
            <nav className="desktop-only pagination" aria-label="Pagination">
              <button
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <Icon name="chevronRight" size={17} />
              </button>
              {[1, 2, 3, 4, 5].map((pageNumber) => (
                <button
                  className={pageNumber === page ? "active" : ""}
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}
              <span>…</span>
              <button onClick={() => setPage(products.data?.totalPages ?? 144)}>
                {products.data?.totalPages ?? 144}
              </button>
              <button
                aria-label="Next page"
                disabled={page === (products.data?.totalPages ?? 144)}
                onClick={() =>
                  setPage((current) => Math.min(products.data?.totalPages ?? 144, current + 1))
                }
              >
                <Icon name="chevronRight" size={17} />
              </button>
            </nav>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
