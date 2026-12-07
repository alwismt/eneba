import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams, useSearchParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import {
  useProducts,
  useStoreCategory,
  useStorePlatforms,
  useStoreRegions,
} from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { useBuyNow } from "../../hooks/useCheckout";
import { MainLayout } from "../../layouts/MainLayout";
import type {
  ProductListRequest,
  ProductListResponse,
  StoreCatalogOption,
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
  minPrice: "",
  maxPrice: "",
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
  "best-deals": { by: "best_deals", order: "desc" },
};

const platformNavigation = {
  ps5: { value: "PS5", label: "PlayStation 5 Games & Deals", aliases: ["playstation5"] },
  steam: { value: "Steam", label: "Steam Games & Deals", aliases: [] },
  windows: { value: "Windows", label: "Windows Games & Deals", aliases: [] },
  xbox: { value: "Xbox", label: "Xbox Games & Deals", aliases: [] },
} as const;

const productTypeNavigation = {
  games: "game",
  "gift-cards": "gift_card",
  subscriptions: "subscription",
} as const;

const generalStoreHeading = "Games, Gift Cards, Top-Ups & More | Best Deals";

function normalizePlatformSlug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function platformValueForSlug(slug?: string, options: StoreCatalogOption[] = []) {
  if (!slug || !(slug in platformNavigation)) return "";
  const platform = platformNavigation[slug as keyof typeof platformNavigation];
  const names = [slug, platform.value, ...platform.aliases].map(normalizePlatformSlug);
  const match = options.find((option) =>
    [option.id, option.value, option.label].some((value) =>
      names.includes(normalizePlatformSlug(value)),
    ),
  );
  return match?.value ?? platform.value;
}

function platformSlugForValue(value: string) {
  return Object.entries(platformNavigation).find(([, platform]) => {
    const names = [platform.value, ...platform.aliases].map(normalizePlatformSlug);
    return names.includes(normalizePlatformSlug(value));
  })?.[0];
}

function productTypeSlugForValue(value: string) {
  return Object.entries(productTypeNavigation).find(
    ([, productType]) => productType === value,
  )?.[0];
}

export default function StorePage() {
  const navigate = useNavigate();
  const { categorySlug, platformSlug, typeSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("q")?.trim() ?? "";
  const routePlatform = platformValueForSlug(platformSlug);
  const routeProductType = typeSlug
    ? productTypeNavigation[typeSlug as keyof typeof productTypeNavigation]
    : undefined;
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<StoreFilterState>(() => ({
    platform: routePlatform || searchParams.get("platform") || "",
    region: searchParams.get("region") ?? "",
    productTypes: Array.from(
      new Set([...searchParams.getAll("type"), routeProductType].filter(Boolean)),
    ) as string[],
    minPrice: searchParams.get("min_price") ?? "",
    maxPrice: searchParams.get("max_price") ?? "",
  }));
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [isMobile, setIsMobile] = useState(false);
  const queryClient = useQueryClient();
  const cart = useCartActions();
  const buyNow = useBuyNow();
  const platforms = useStorePlatforms();
  const regions = useStoreRegions();
  const category = useStoreCategory(categorySlug);

  const handleBuyNow = async (product: Product) => {
    if (!product.offerId) return null;
    try {
      return await buyNow.execute({ offerId: product.offerId, quantity: 1 }, product);
    } catch {
      return null;
    }
  };

  const updateUrl = (updates: Record<string, string | string[] | undefined>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      next.delete(key);
      if (Array.isArray(value)) value.forEach((item) => next.append(key, item));
      else if (value) next.set(key, value);
    });
    setSearchParams(next);
  };

  const navigateWithFilters = (
    nextFilters: StoreFilterState,
    preferredGroup?: "platform" | "productTypes",
  ) => {
    let targetPlatformSlug = platformSlug;
    let targetTypeSlug = typeSlug;

    if (
      targetPlatformSlug &&
      nextFilters.platform !== platformValueForSlug(targetPlatformSlug, platforms.data)
    ) {
      targetPlatformSlug = undefined;
    }
    if (
      targetTypeSlug &&
      !nextFilters.productTypes.includes(
        productTypeNavigation[targetTypeSlug as keyof typeof productTypeNavigation],
      )
    ) {
      targetTypeSlug = undefined;
    }
    if (
      !targetPlatformSlug &&
      !targetTypeSlug &&
      preferredGroup === "platform" &&
      nextFilters.platform
    ) {
      targetPlatformSlug = platformSlugForValue(nextFilters.platform);
    }
    if (!targetPlatformSlug && !targetTypeSlug && preferredGroup === "productTypes") {
      const selectedType = [...nextFilters.productTypes]
        .reverse()
        .map(productTypeSlugForValue)
        .find((slug) => slug !== undefined);
      targetTypeSlug = selectedType;
    }
    if (!targetPlatformSlug && !targetTypeSlug && nextFilters.platform) {
      targetPlatformSlug = platformSlugForValue(nextFilters.platform);
    }
    if (!targetPlatformSlug && !targetTypeSlug && nextFilters.productTypes.length) {
      targetTypeSlug = [...nextFilters.productTypes]
        .reverse()
        .map(productTypeSlugForValue)
        .find((slug) => slug !== undefined);
    }

    const path = targetPlatformSlug
      ? `/store/platform/${targetPlatformSlug}`
      : targetTypeSlug
        ? `/store/type/${targetTypeSlug}`
        : categorySlug
          ? `/store/${categorySlug}`
          : "/store";
    const params = new URLSearchParams(searchParams);
    ["platform", "type", "region", "min_price", "max_price", "page"].forEach((key) =>
      params.delete(key),
    );
    const pathPlatformValue = platformValueForSlug(targetPlatformSlug, platforms.data);
    if (nextFilters.platform && nextFilters.platform !== pathPlatformValue) {
      params.set("platform", nextFilters.platform);
    }
    const pathProductType = targetTypeSlug
      ? productTypeNavigation[targetTypeSlug as keyof typeof productTypeNavigation]
      : undefined;
    nextFilters.productTypes
      .filter((productType) => productType !== pathProductType)
      .forEach((productType) => params.append("type", productType));
    if (nextFilters.region) params.set("region", nextFilters.region);
    if (nextFilters.minPrice) params.set("min_price", nextFilters.minPrice);
    if (nextFilters.maxPrice) params.set("max_price", nextFilters.maxPrice);

    const query = params.toString();
    navigate(query ? `${path}?${query}` : path);
  };

  useEffect(() => {
    setFilters({
      platform: routePlatform || searchParams.get("platform") || "",
      region: searchParams.get("region") ?? "",
      productTypes: Array.from(
        new Set([...searchParams.getAll("type"), routeProductType].filter(Boolean)),
      ) as string[],
      minPrice: searchParams.get("min_price") ?? "",
      maxPrice: searchParams.get("max_price") ?? "",
    });
    setSort(searchParams.get("sort") ?? "newest");
    setPage(Number(searchParams.get("page")) || 1);
  }, [routePlatform, routeProductType, searchParams]);

  const regionCode = regions.data?.find(
    (region) => region.value === filters.region || region.label === filters.region,
  )?.value;
  const productRequest: ProductListRequest = {
    query: searchQuery || undefined,
    category: categorySlug,
    categoryId: searchQuery ? category.data?.id : undefined,
    page,
    pageSize: 15,
    filters: {
      platform: filters.platform || undefined,
      region: regionCode,
      productTypes: filters.productTypes,
      priceMin:
        filters.minPrice && Number.isFinite(Number(filters.minPrice))
          ? Number(filters.minPrice)
          : undefined,
      priceMax:
        filters.maxPrice && Number.isFinite(Number(filters.maxPrice))
          ? Number(filters.maxPrice)
          : undefined,
    },
    sort: sortOptions[sort],
  };
  const catalogsError = platforms.error ?? regions.error;
  const products = useProducts(productRequest);

  useEffect(() => {
    if (!platforms.data || !regions.data) return;
    const platformOptions = platforms.data;
    const regionOptions = regions.data;

    setFilters((current) => {
      const platform =
        platformOptions.find(
          (option) => option.value === current.platform || option.label === current.platform,
        ) ??
        platformOptions.find(
          (option) => option.value === platformValueForSlug(platformSlug, platformOptions),
        );
      const region = regionOptions.find(
        (option) => option.value === current.region || option.label === current.region,
      );

      return {
        ...current,
        platform: current.platform
          ? (platform?.value ??
            (platformSlug ? platformValueForSlug(platformSlug, platformOptions) : ""))
          : "",
        region: current.region && region ? region.value : "",
      };
    });
  }, [platforms.data, regions.data, platformSlug]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 900px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  const displayedProducts = useMemo(() => {
    const platformOptions = platforms.data ?? [];
    const pageItems = isMobile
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
    const nextFilters =
      group === "productTypes"
        ? {
            ...filters,
            productTypes: filters.productTypes.includes(value)
              ? filters.productTypes.filter((item) => item !== value)
              : [...filters.productTypes, value],
          }
        : { ...filters, [group]: filters[group] === value ? "" : value };
    setFilters(nextFilters);
    navigateWithFilters(nextFilters, group === "platform" ? "platform" : "productTypes");
  };

  const clearFilters = () => {
    setPage(1);
    setFilters(initialFilters);
    const clearBestDealsSort = sort === "best-deals";
    if (clearBestDealsSort) setSort("newest");
    const path = categorySlug ? `/store/${categorySlug}` : "/store";
    const params = new URLSearchParams(searchParams);
    ["platform", "type", "region", "min_price", "max_price", "page"].forEach((key) =>
      params.delete(key),
    );
    if (clearBestDealsSort) params.delete("sort");
    const query = params.toString();
    navigate(query ? `${path}?${query}` : path);
  };

  const changePrice = (key: "minPrice" | "maxPrice", value: string) => {
    const nextFilters = { ...filters, [key]: value };
    setFilters(nextFilters);
    setPage(1);
    updateUrl({
      min_price: nextFilters.minPrice || undefined,
      max_price: nextFilters.maxPrice || undefined,
      page: undefined,
    });
  };

  const removeChip = (key: keyof StoreFilterState, value: string) => {
    if (key === "productTypes") {
      setPage(1);
      const nextFilters = {
        ...filters,
        productTypes: filters.productTypes.filter((item) => item !== value),
      };
      setFilters(nextFilters);
      navigateWithFilters(nextFilters, "productTypes");
      return;
    }
    if (key === "platform") {
      const nextFilters = { ...filters, platform: "" };
      setPage(1);
      setFilters(nextFilters);
      navigateWithFilters(nextFilters, "platform");
      return;
    }
    if (key === "region") {
      setPage(1);
      setFilters((current) => ({ ...current, region: "" }));
      updateUrl({ region: undefined, page: undefined });
    }
  };

  const updateSort = (value: string) => {
    setPage(1);
    setSort(value);
    updateUrl({ sort: value === "newest" ? undefined : value, page: undefined });
  };

  const changePage = (value: number) => {
    setPage(value);
    updateUrl({ page: value > 1 ? String(value) : undefined });
  };

  const backToShop = () => {
    setFilters(initialFilters);
    setSort("newest");
    setPage(1);
    setFilterOpen(false);
    navigate("/store");
  };

  const totalPages = products.data?.totalPages ?? 0;
  const activePlatformSlug = platformSlugForValue(filters.platform);
  const platformHeading = activePlatformSlug
    ? platformNavigation[activePlatformSlug as keyof typeof platformNavigation].label
    : undefined;
  const productTypeHeading = filters.productTypes.includes("gift_card")
    ? "Gift Cards & Deals"
    : filters.productTypes.includes("subscription")
      ? "Subscriptions & Deals"
      : generalStoreHeading;
  const sortHeading =
    sort === "best-deals"
      ? "Best Deals"
      : searchParams.get("sort") === "newest" && !filters.productTypes.length
        ? "New Releases"
        : productTypeHeading;
  const storeHeading = searchQuery
    ? `Search results for “${searchQuery}”`
    : categorySlug && !platformSlug && !typeSlug
      ? (category.data?.name ?? generalStoreHeading)
      : (platformHeading ?? sortHeading);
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
          <h1>{storeHeading}</h1>
        </div>
        {cart.actionError && <AsyncState type="error" message={cart.actionError} />}
        {cart.successMessage && <p role="status">{cart.successMessage}</p>}
        {buyNow.error && <AsyncState type="error" message={buyNow.error} />}

        <div className="store-mobile-controls mobile-only">
          <button onClick={() => setFilterOpen(true)}>
            <Icon name="filter" size={20} />
            Filters
            <b>{filterChips.length + (filters.minPrice || filters.maxPrice ? 1 : 0)}</b>
          </button>
          <label>
            <Icon name="sort" size={22} />
            <span>
              <small>Sort by</small>
              <select value={sort} onChange={(event) => updateSort(event.target.value)}>
                <option value="newest">Newest</option>
                <option value="name-asc">Name A–Z</option>
                <option value="name-desc">Name Z–A</option>
                <option value="best-deals">Best Deals</option>
              </select>
            </span>
          </label>
        </div>

        <div className="store-layout">
          <StoreFilters
            filters={filters}
            platforms={platforms.data ?? []}
            regions={regions.data ?? []}
            mobileOpen={filterOpen}
            onChange={changeFilter}
            onPriceChange={changePrice}
            onClear={clearFilters}
            onClose={() => setFilterOpen(false)}
          />
          <section className="store-results">
            <div className="results-bar">
              <strong>{(products.data?.totalItems ?? 0).toLocaleString()} results</strong>
              <label className="desktop-only">
                Sort by:
                <select value={sort} onChange={(event) => updateSort(event.target.value)}>
                  <option value="newest">Newest</option>
                  <option value="name-asc">Name A–Z</option>
                  <option value="name-desc">Name Z–A</option>
                  <option value="best-deals">Best Deals</option>
                </select>
              </label>
            </div>
            <div className="active-filters">
              {filterChips.map((chip) => (
                <button
                  key={`${chip.key}-${chip.value}`}
                  onClick={() => removeChip(chip.key, chip.value)}
                >
                  {chip.label} <Icon name="close" size={13} />
                </button>
              ))}
              {filterChips.length > 0 && (
                <button className="clear-active" onClick={clearFilters}>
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
            {products.isPending ? (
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
                onBuyNow={handleBuyNow}
                isAdding={cart.isAdding}
                isCheckingSession={cart.isCheckingSession}
                isBuying={buyNow.loading}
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
                  onClick={() => changePage(Math.max(1, page - 1))}
                >
                  <Icon name="chevronRight" size={17} />
                </button>
                {visiblePages.map((pageNumber) => (
                  <button
                    className={pageNumber === page ? "active" : ""}
                    key={pageNumber}
                    onClick={() => changePage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
                {totalPages > 5 && page < totalPages - 2 && <span>…</span>}
                {totalPages > 5 && !visiblePages.includes(totalPages) && (
                  <button onClick={() => changePage(totalPages)}>{totalPages}</button>
                )}
                <button
                  aria-label="Next page"
                  disabled={!hasNext}
                  onClick={() => changePage(Math.min(totalPages, page + 1))}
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
