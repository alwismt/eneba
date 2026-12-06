import battlefield from "../assets/images/battlefield.jpg";
import cod from "../assets/images/cod.jpg";
import cyberpunk from "../assets/images/cyberpunk.jpg";
import eldenring from "../assets/images/eldenring.jpg";
import fc26 from "../assets/images/fc26.jpg";
import gta from "../assets/images/gta.jpg";
import heroDesktop from "../assets/images/hero-desktop.jpg";
import heroMobile from "../assets/images/hero-mobile.jpg";
import promoPs from "../assets/images/promo-ps.jpg";
import promoXbox from "../assets/images/promo-xbox.jpg";
import type { UserProfile } from "../types/auth";
import type { Cart, CartItem } from "../types/cart";
import type { ProductListResponse, SearchResponse } from "../types/catalog";
import type { HomeContent } from "../types/home";
import type { Order } from "../types/order";
import type { Product, ProductDetails } from "../types/marketplace";
import {
  benefits,
  bestDeals,
  desktopCategories,
  mobileCategories,
  trendingGames,
} from "./marketplace";

export const mockHomeContent: HomeContent = {
  banners: [
    {
      id: "featured",
      desktopImage: heroDesktop,
      mobileImage: heroMobile,
      alt: "Featured marketplace promotion",
    },
    { id: "playstation", desktopImage: promoPs, alt: "PlayStation Store gift cards" },
    { id: "xbox", desktopImage: promoXbox, alt: "Xbox Game Pass Ultimate" },
  ],
  desktopCategories,
  mobileCategories,
  featuredProducts: bestDeals,
  trendingProducts: trendingGames,
  benefits,
};

export const mockStoreProducts: Product[] = [
  ...bestDeals,
  trendingGames[2],
  trendingGames[1],
  trendingGames[4],
  trendingGames[3],
].map((product, index) => ({ ...product, id: `store-${index + 1}`, platform: "Global" }));

export const mockProductList: ProductListResponse = {
  items: mockStoreProducts,
  page: 1,
  pageSize: 10,
  totalItems: 28750,
  totalPages: 144,
};

export const mockProductDetails: ProductDetails = {
  ...bestDeals[1],
  id: "black-ops-6",
  slug: "call-of-duty-black-ops-6",
  description:
    "The next chapter of Call of Duty® brings players into the high-stakes Gulf War of the 1990s, with a gripping campaign, multiplayer action, and the return of round-based Zombies.",
  gallery: [cod, battlefield, gta, eldenring, cyberpunk],
  platformName: "PC",
  region: "Global",
  releaseDate: "25 Oct 2024",
  offers: [
    {
      id: "gameplanet",
      seller: "GamePlanet",
      discount: "-67%",
      price: "€19.99",
      oldPrice: "€59.99",
      mark: "game",
      inStock: true,
      qnt: 3,
      currency: "EUR",
      platform: "PC",
      region: "Global",
    },
    {
      id: "kinguin",
      seller: "Kinguin",
      discount: "-65%",
      price: "€21.39",
      oldPrice: "€59.99",
      mark: "K",
      inStock: false,
      qnt: 0,
      currency: "EUR",
      platform: "PC",
      region: "Global",
    },
    {
      id: "instant-gaming",
      seller: "Instant Gaming",
      discount: "-64%",
      price: "€22.49",
      oldPrice: "€62.99",
      mark: "IG",
      inStock: true,
      qnt: 4,
      currency: "EUR",
      platform: "PC",
      region: "Global",
    },
  ],
  relatedProducts: [
    {
      title: "EA SPORTS FC™ 25",
      image: fc26,
      platform: "EA App",
      discount: "-45%",
      oldPrice: "€69.99",
      price: "€38.49",
    },
    trendingGames[1],
    bestDeals[4],
    bestDeals[3],
  ],
};

export const mockCartItems: CartItem[] = [
  {
    id: "black-ops-6",
    title: "Call of Duty®: Black Ops 6",
    image: cod,
    discount: "-67%",
    price: 19.99,
    oldPrice: 59.99,
    quantity: 1,
    selected: true,
    offerId: "gameplanet",
    platform: "Steam",
    region: "Global",
    availableQuantity: 3,
    availabilityStatus: "available",
  },
  {
    id: "elden-ring",
    title: "ELDEN RING",
    image: eldenring,
    discount: "-50%",
    price: 29.99,
    oldPrice: 59.99,
    quantity: 1,
    selected: false,
    offerId: "kinguin",
    platform: "Steam",
    region: "Europe",
    availableQuantity: 0,
    availabilityStatus: "out_of_stock",
  },
  {
    id: "cyberpunk-2077",
    title: "Cyberpunk 2077",
    image: cyberpunk,
    discount: "-60%",
    price: 23.99,
    oldPrice: 59.99,
    quantity: 1,
    selected: true,
    offerId: "instant-gaming",
    platform: "Steam",
    region: "Global",
    availableQuantity: 4,
    availabilityStatus: "available",
  },
];

function calculateTotals(items: CartItem[]) {
  const selected = items.filter((item) => item.selected);
  const subtotal = selected.reduce((sum, item) => sum + item.oldPrice * item.quantity, 0);
  const total = selected.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { subtotal, discount: subtotal - total, total };
}

export const mockCart: Cart = {
  id: "mock-cart",
  items: mockCartItems,
  totals: calculateTotals(mockCartItems),
};

export const mockOrder: Order = {
  id: "mock-order",
  displayId: "#ENB8937264",
  customerName: "Alwis",
  customerEmail: "alwis@example.com",
  createdAtLabel: "Dec 5, 2026, 14:27",
  items: [
    {
      id: "black-ops-6",
      title: "Call of Duty®: Black Ops 6",
      image: cod,
      key: "7H3K9-XDF2P-M8QW6-4ZV1T",
    },
    { id: "elden-ring", title: "ELDEN RING", image: eldenring, key: "K8M4J-7QZ2P-NV9F6-RD3YT" },
    {
      id: "cyberpunk-2077",
      title: "Cyberpunk 2077",
      image: cyberpunk,
      key: "4ZP6N-9H7KD-TW8Q2-MF3VL",
    },
  ],
};

export const mockUser: UserProfile = {
  id: "mock-user",
  name: "Alwis",
  email: "alwis@example.com",
  initials: "WA",
  emailVerified: true,
};

const grandTheftAutoProducts: Product[] = [
  {
    title: "Grand Theft Auto V: Premium Online Edition Rockstar Games Launcher Key GLOBAL",
    image: gta,
    oldPrice: "€29.98",
    price: "€9.47",
    platform: "Rockstar",
    discount: "",
  },
  {
    title: "GTA IV: Complete Edition Rockstar Games Launcher Key GLOBAL",
    image: gta,
    oldPrice: "€19.99",
    price: "€9.10",
    platform: "Rockstar",
    discount: "",
  },
  {
    title:
      "Grand Theft Auto Online: Great White Shark Cash Card (PC) Rockstar Games Launcher Key GLOBAL",
    image: gta,
    oldPrice: "€14.99",
    price: "€12.15",
    platform: "Rockstar",
    discount: "",
  },
  {
    title: "Grand Theft Auto IV (Complete Edition) Steam Key GLOBAL",
    image: gta,
    oldPrice: "",
    price: "€23.28",
    platform: "Steam",
    discount: "",
  },
  {
    title: "Grand Theft Auto Online: Red Shark Cash Card (PC) Rockstar Games Launcher Key GLOBAL",
    image: gta,
    oldPrice: "",
    price: "€10.00",
    platform: "Rockstar",
    discount: "",
  },
  {
    title:
      "Grand Theft Auto Online: Megalodon Shark Cash Card (PC) Rockstar Games Launcher Key GLOBAL",
    image: gta,
    oldPrice: "",
    price: "€84.99",
    platform: "Rockstar",
    discount: "",
  },
];

export const mockSearchProducts = [...grandTheftAutoProducts, ...bestDeals, ...trendingGames];
export const mockTrendingSearches = [
  "grand theft auto vi",
  "gta6",
  "gta grand theft auto vi",
  "minecraft",
  "robux",
  "fortnite",
  "gta 5",
  "cyberpunk",
  "nba 2k27",
  "red dead redemption 2",
];

export function createMockSearchResponse(query: string, limit = 6): SearchResponse {
  const normalized = query.trim().toLowerCase();
  const items = normalized
    ? mockSearchProducts
        .filter((product) => product.title.toLowerCase().includes(normalized))
        .slice(0, limit)
    : [];
  return {
    items,
    totalItems: normalized.includes("grand") ? 964 : items.length ? items.length * 37 : 0,
  };
}

export function resolveMock<T>(value: T): Promise<T> {
  return Promise.resolve(structuredClone(value));
}
