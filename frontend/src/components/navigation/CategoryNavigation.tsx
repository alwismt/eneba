import { Link } from "react-router";
import { bestDealsNavigationItem, storeNavigationItems } from "../../constants/storeNavigation";
import { Icon } from "../common/Icon";

const categoryNavigationItems = [...storeNavigationItems, bestDealsNavigationItem];

export function CategoryNavigation() {
  return (
    <>
      <nav className="desktop-only category-nav" aria-label="Popular categories">
        {categoryNavigationItems.map((item) => (
          <Link to={item.to} key={item.label}>
            <Icon name={item.icon} size={28} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <nav className="mobile-only mobile-categories" aria-label="Popular categories">
        {categoryNavigationItems.map((item) => (
          <Link to={item.to} key={item.label}>
            <Icon name={item.icon} size={39} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
