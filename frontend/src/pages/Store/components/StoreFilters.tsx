import { Icon } from "../../../components/common/Icon";

export interface StoreFilterState {
  platforms: string[];
  regions: string[];
  productTypes: string[];
  genres: string[];
}

interface StoreFiltersProps {
  filters: StoreFilterState;
  mobileOpen: boolean;
  onChange: (group: keyof StoreFilterState, value: string) => void;
  onClear: () => void;
  onClose: () => void;
}

const sections: Array<{
  key: keyof StoreFilterState;
  title: string;
  options: Array<[string, string]>;
  showMore?: boolean;
}> = [
  {
    key: "platforms",
    title: "Platform",
    options: [
      ["PC", "12,480"],
      ["PlayStation", "8,932"],
      ["Xbox", "7,406"],
      ["Nintendo", "3,284"],
    ],
  },
  {
    key: "regions",
    title: "Region",
    options: [
      ["Global", "18,230"],
      ["Europe", "6,981"],
      ["United States", "4,203"],
      ["United Kingdom", "2,389"],
    ],
    showMore: true,
  },
  {
    key: "productTypes",
    title: "Product type",
    options: [
      ["Game", "24,108"],
      ["DLC", "6,340"],
      ["Game Card", "1,204"],
      ["Subscription", "1,098"],
    ],
  },
  {
    key: "genres",
    title: "Genre",
    options: [
      ["Action", "8,923"],
      ["Adventure", "4,291"],
      ["RPG", "3,987"],
      ["Simulation", "2,410"],
      ["Sports", "2,306"],
    ],
    showMore: true,
  },
];

export function StoreFilters({
  filters,
  mobileOpen,
  onChange,
  onClear,
  onClose,
}: StoreFiltersProps) {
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
        {sections.slice(0, 2).map((section) => (
          <FilterSection
            key={section.key}
            section={section}
            filters={filters}
            onChange={onChange}
          />
        ))}
        {sections.slice(2).map((section) => (
          <FilterSection
            key={section.key}
            section={section}
            filters={filters}
            onChange={onChange}
          />
        ))}
        <button className="apply-filters" onClick={onClose}>
          Show 28,750 results
        </button>
      </aside>
    </>
  );
}

function FilterSection({
  section,
  filters,
  onChange,
}: {
  section: (typeof sections)[number];
  filters: StoreFilterState;
  onChange: (group: keyof StoreFilterState, value: string) => void;
}) {
  return (
    <section className="filter-section">
      <div className="filter-title">
        <strong>{section.title}</strong>
        <Icon name="chevronDown" size={16} />
      </div>
      <div className="filter-options">
        {section.options.map(([label, count]) => (
          <label key={label}>
            <input
              type="checkbox"
              checked={filters[section.key].includes(label)}
              onChange={() => onChange(section.key, label)}
            />
            <span className="checkmark" />
            <span>
              {label} <small>({count})</small>
            </span>
          </label>
        ))}
      </div>
      {section.showMore && (
        <button className="show-more-filter">
          Show more <Icon name="chevronDown" size={13} />
        </button>
      )}
    </section>
  );
}
