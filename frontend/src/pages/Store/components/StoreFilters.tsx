import { Icon } from "../../../components/common/Icon";
import type { StoreCatalogOption } from "../../../types/catalog";

export interface StoreFilterState {
  platform: string;
  region: string;
  productTypes: string[];
  minPrice: string;
  maxPrice: string;
}

type StoreFilterKey = keyof StoreFilterState;

interface StoreFiltersProps {
  filters: StoreFilterState;
  platforms: StoreCatalogOption[];
  regions: StoreCatalogOption[];
  mobileOpen: boolean;
  onChange: (group: StoreFilterKey, value: string) => void;
  onPriceChange: (key: "minPrice" | "maxPrice", value: string) => void;
  onClear: () => void;
  onClose: () => void;
}

const productTypeOptions: StoreCatalogOption[] = [
  { id: "game", value: "game", label: "Games", count: 0 },
  { id: "gift_card", value: "gift_card", label: "Gift Cards", count: 0 },
  { id: "subscription", value: "subscription", label: "Subscriptions", count: 0 },
];

export function StoreFilters({
  filters,
  platforms,
  regions,
  mobileOpen,
  onChange,
  onPriceChange,
  onClear,
  onClose,
}: StoreFiltersProps) {
  const sections: Array<{
    key: StoreFilterKey;
    title: string;
    options: StoreCatalogOption[];
  }> = [
    { key: "platform", title: "Platform", options: platforms },
    { key: "region", title: "Region", options: regions },
    { key: "productTypes", title: "Product type", options: productTypeOptions },
  ];

  return (
    <>
      <button
        className={`store-filter-backdrop ${mobileOpen ? "is-visible" : ""}`}
        onClick={onClose}
        aria-label="Close filters"
      />
      <aside
        className={`store-filters ${mobileOpen ? "is-open" : ""}`}
        aria-label="Product filters"
      >
        <div className="filter-heading">
          <h2>Filters</h2>
          <button onClick={onClear}>Clear all</button>
          <button className="filter-close" onClick={onClose} aria-label="Close filters">
            <Icon name="close" size={21} />
          </button>
        </div>
        {sections.map((section) => (
          <section className="filter-section" key={section.key}>
            <div className="filter-title">
              <strong>{section.title}</strong>
              <Icon name="chevronDown" size={16} />
            </div>
            <div className="filter-options">
              {section.options.map((option) => {
                const checked =
                  section.key === "productTypes"
                    ? filters.productTypes.includes(option.value)
                    : filters[section.key] === option.value ||
                      filters[section.key] === option.label;

                return (
                  <label key={option.id}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onChange(section.key, option.value)}
                    />
                    <span className="checkmark" />
                    <span>
                      {option.label} {option.count > 0 && <small>({option.count})</small>}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
        <section className="filter-section">
          <div className="filter-title">
            <strong>Price range</strong>
            <Icon name="chevronDown" size={16} />
          </div>
          <div className="price-range-fields">
            <label>
              <span>Min</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.minPrice}
                onChange={(event) => onPriceChange("minPrice", event.target.value)}
                aria-label="Minimum price"
              />
            </label>
            <label>
              <span>Max</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={filters.maxPrice}
                onChange={(event) => onPriceChange("maxPrice", event.target.value)}
                aria-label="Maximum price"
              />
            </label>
          </div>
        </section>
        <button className="apply-filters" onClick={onClose}>
          Show results
        </button>
      </aside>
    </>
  );
}
