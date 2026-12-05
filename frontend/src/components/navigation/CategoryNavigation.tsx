import type { Category } from "../../types/marketplace";
import { Icon } from "../common/Icon";

export function CategoryNavigation({
  desktopCategories,
  mobileCategories,
}: {
  desktopCategories: Category[];
  mobileCategories: Category[];
}) {
  return (
    <>
      <nav className="desktop-only category-nav" aria-label="Popular categories">
        {desktopCategories.map((item) => (
          <a href="#" key={item.label}>
            <Icon name={item.icon} size={28} />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      <nav className="mobile-only mobile-categories" aria-label="Popular categories">
        {mobileCategories.map((item) => (
          <a href="#" key={item.label}>
            <Icon name={item.icon} size={39} />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
