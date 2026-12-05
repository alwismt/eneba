import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, useSearchParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import { USE_BACKEND_STORE } from "../../api/config";
import {
  useProducts,
  useStoreCategory,
  useStorePlatforms,
  useStoreRegions,
} from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import type {
  ProductListRequest,
  ProductListResponse,
  StoreSortBy,
  StoreSortOrder,
} from "../../types/catalog";
import type { Product } from "../../types/marketplace";
import { StoreFilters, type StoreFilterState } from "./components/StoreFilters";
import { StoreProductGrid } from "./components/StoreProductGrid";

const initialFilters: StoreFilterState = {
  platform: "",
  region: "",
  productTypes: [],
};

const productTypeLabels: Record<string, string> = {
  game: "Games",
  gift_card: "Gift Cards",
  subscription: "Subscriptions",
};

const sortOptions: Record<string, { by: StoreSortBy; order: StoreSortOrder }> = {
  newest: { by: "created_at", order: "desc" },
  "name-asc": { by: "name", order: "asc" },
  "name-desc": { by: "name", order: "desc" },
};

export default function StorePage() {
  const navigate = useNavigate();
  const { categorySlug } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q")?.trim() ?? "";
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<StoreFilterState>(initialFilters);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const queryClient = useQueryClient();
  const cart = useCartActions();
  const platforms = useStorePlatforms();
  const regions = useStoreRegions();
  const category = useStoreCategory(categorySlug);

  const regionCode = regions.data?.find(
    (region) => region.value === filters.region || region.label === filters.region,
  )?.value;
  const productRequest: ProductListRequest = {
    category: categorySlug,
    page,
    pageSize: 20,
    filters: {
      platform: filters.platform || undefined,
      region: regionCode,
      productTypes: filters.productTypes,
    },
    sort: sortOptions[sort],
  };
  const catalogsError = platforms.error ?? regions.error;
  const showSearchUnavailable = USE_BACKEND_STORE && Boolean(searchQuery);
  const products = useProducts(productRequest, !showSearchUnavailable);
  const isCategoryPage = Boolean(categorySlug);

  useEffect(() => {
    setPage(1);
  }, [categorySlug, searchQuery]);

  useEffect(() => {
    if (!platforms.data || !regions.data) return;
    const platformOptions = platforms.data;
    const regionOptions = regions.data;

    setFilters((current) => {
      const platform = platformOptions.find(
        (option) => option.value === current.platform || option.label === current.platform,
      );
      const region = regionOptions.find(
        (option) => option.value === current.region || option.label === current.region,
      );

      return {
        ...current,
        platform: current.platform && platform ? platform.value : "",
        region: current.region && region ? region.value : "",
      };
    });
  }, [platforms.data, regions.data]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 900px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  const displayedProducts = useMemo(() => {
    const platformOptions = platforms.data ?? [];
    const pageItems =
      isMobile && USE_BACKEND_STORE
        ? Array.from({ length: page }, (_, index) => {
            const pageRequest = { ...productRequest, page: index + 1 };
            return (
              queryClient.getQueryData<ProductListResponse>(["store", "products", pageRequest])
                ?.items ?? []
            );
          }).flat()
        : (products.data?.items ?? []);

    return pageItems.map((product) => {
      if (!product.platformId) return product;
      const selectedPlatform = platformOptions.find(
        (option) => option.id === product.platformId || option.value === product.platformId,
      );
      return selectedPlatform ? { ...product, platform: selectedPlatform.label } : product;
    });
  }, [isMobile, page, productRequest, products.data, platforms.data, queryClient]);

  const filterChips = [
    ...(filters.region
      ? [
          {
            key: "region" as const,
            value: filters.region,
            label:
              regions.data?.find(
                (option) => option.value === filters.region || option.label === filters.region,
              )?.label ?? filters.region,
          },
        ]
      : []),
    ...(filters.platform
      ? [
          {
            key: "platform" as const,
            value: filters.platform,
            label:
              platforms.data?.find((option) => option.value === filters.platform)?.label ??
              filters.platform,
          },
        ]
      : []),
    ...filters.productTypes.map((value) => ({
      key: "productTypes" as const,
      value,
      label: productTypeLabels[value] ?? value,
    })),
  ];

  const changeFilter = (group: keyof StoreFilterState, value: string) => {
    setPage(1);
    setFilters((current) => {
      if (group === "productTypes") {
        const values = current.productTypes.includes(value)
          ? current.productTypes.filter((item) => item !== value)
          : [...current.productTypes, value];
        return { ...current, productTypes: values };
      }
      return { ...current, [group]: current[group] === value ? "" : value };
    });
  };

  const clearFilters = () => {
    setPage(1);
    setFilters({ platform: "", region: "", productTypes: [] });
  };

  const removeChip = (key: keyof StoreFilterState, value: string) => {
    if (key === "productTypes") {
      setPage(1);
      setFilters((current) => ({
        ...current,
        productTypes: current.productTypes.filter((item) => item !== value),
      }));
      return;
    }
    setPage(1);
    setFilters((current) => ({ ...current, [key]: "" }));
  };

  const updateSort = (value: string) => {
    setPage(1);
    setSort(value);
  };

  const backToShop = () => {
    setFilters(initialFilters);
    setSort("newest");
    setPage(1);
    setFilterOpen(false);
    navigate("/store");
  };

  const totalPages = products.data?.totalPages ?? 0;
  const hasPrevious = products.data?.hasPrevious ?? page > 1;
  const hasNext = products.data?.hasNext ?? page < totalPages;
  const visiblePages = useMemo(() => {
    if (!totalPages) return [];
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }, [page, totalPages]);

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="store-page">
        <div className="store-intro">
          <h1>{category.data?.name ?? "Games, Gift Cards, Top-Ups & More | Best Deals"}</h1>
        </div>

        <div className="store-mobile-controls mobile-only">
          <button onClick={() => setFilterOpen(true)} disabled={isCategoryPage}>
            <Icon name="filter" size={20} />
            Filters
            <b>{filterChips.length}</b>
          </button>
          <label>
            <Icon name="sort" size={22} />
            <span>
              <small>Sort by</small>
              <select
                value={sort}
                disabled={isCategoryPage}
                onChange={(event) => updateSort(event.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="name-asc">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
              </select>
            </span>
          </label>
        </div>

        <div className="store-layout">
          <StoreFilters
            filters={filters}
            platforms={platforms.data ?? []}
            regions={regions.data ?? []}
            disabled={isCategoryPage}
            mobileOpen={filterOpen}
            onChange={changeFilter}
            onClear={clearFilters}
            onClose={() => setFilterOpen(false)}
          />
          <section className="store-results">
            <div className="results-bar">
              <strong>{(products.data?.totalItems ?? 0).toLocaleString()} results</strong>
              <label className="desktop-only">
                Sort by:
                <select
                  value={sort}
                  disabled={isCategoryPage}
                  onChange={(event) => updateSort(event.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="name-asc">Name A–Z</option>
                  <option value="name-desc">Name Z–A</option>
                </select>
              </label>
            </div>
            <div className="active-filters">
              {filterChips.map((chip) => (
                <button
                  key={`${chip.key}-${chip.value}`}
                  disabled={isCategoryPage}
                  onClick={() => removeChip(chip.key, chip.value)}
                >
                  {chip.label} <Icon name="close" size={13} />
                </button>
              ))}
              {filterChips.length > 0 && (
                <button className="clear-active" onClick={clearFilters} disabled={isCategoryPage}>
                  Clear all
                </button>
              )}
            </div>
            {catalogsError && (
              <AsyncState
                type="error"
                message={`Filters could not be loaded: ${catalogsError.message}`}
                onRetry={() => {
                  void platforms.refetch();
                  void regions.refetch();
                }}
              />
            )}
            {showSearchUnavailable ? (
              <AsyncState type="empty" message="Search is not available in the catalog API yet." />
            ) : products.isPending ? (
              <AsyncState type="loading" />
            ) : products.error && !products.data ? (
              <div className="store-error-state" role="status">
                <h2>No products found</h2>
                <p>We couldn’t load products for this selection.</p>
                <button onClick={backToShop}>Back to shop</button>
              </div>
            ) : displayedProducts.length ? (
              <StoreProductGrid
                products={displayedProducts}
                onAdd={cart.addProduct}
                hasNext={hasNext}
                onNextPage={() => setPage((current) => current + 1)}
              />
            ) : (
              <AsyncState type="empty" message="No products match these filters." />
            )}
            {products.data && (
              <nav className="desktop-only pagination" aria-label="Pagination">
                <button
                  aria-label="Previous page"
                  disabled={!hasPrevious}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  <Icon name="chevronRight" size={17} />
                </button>
                {visiblePages.map((pageNumber) => (
                  <button
                    className={pageNumber === page ? "active" : ""}
                    key={pageNumber}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
                {totalPages > 5 && page < totalPages - 2 && <span>…</span>}
                {totalPages > 5 && !visiblePages.includes(totalPages) && (
                  <button onClick={() => setPage(totalPages)}>{totalPages}</button>
                )}
                <button
                  aria-label="Next page"
                  disabled={!hasNext}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                >
                  <Icon name="chevronRight" size={17} />
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
