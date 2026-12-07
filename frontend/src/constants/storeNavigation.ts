import type { IconName } from "../components/common/Icon";

export interface StoreNavigationItem {
  label: string;
  icon: IconName;
  to: string;
}

export const storeNavigationItems: StoreNavigationItem[] = [
  { label: "PS5", icon: "playstation", to: "/store/platform/ps5" },
  { label: "Steam", icon: "games", to: "/store/platform/steam" },
  { label: "Windows", icon: "windows", to: "/store/platform/windows" },
  { label: "Xbox", icon: "xbox", to: "/store/platform/xbox" },
  { label: "Games", icon: "games", to: "/store/type/games" },
  { label: "Gift Cards", icon: "giftCard", to: "/store/type/gift-cards" },
  { label: "Subscriptions", icon: "layers", to: "/store/type/subscriptions" },
];

export const bestDealsNavigationItem: StoreNavigationItem = {
  label: "Best Deals",
  icon: "percent",
  to: "/store?sort=best-deals",
};
