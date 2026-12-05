import fc26 from "../assets/images/fc26.jpg";
import cod from "../assets/images/cod.jpg";
import rdr2 from "../assets/images/rdr2.jpg";
import cyberpunk from "../assets/images/cyberpunk.jpg";
import eldenring from "../assets/images/eldenring.jpg";
import hogwarts from "../assets/images/hogwarts.jpg";
import battlefield from "../assets/images/battlefield.jpg";
import gta from "../assets/images/gta.jpg";
import baldurs from "../assets/images/baldurs.jpg";
import resident from "../assets/images/resident.jpg";
import forza from "../assets/images/forza.jpg";
import starfield from "../assets/images/starfield.jpg";
import type { Benefit, Category, Product } from "../types/marketplace";

export const bestDeals: Product[] = [
  {
    title: "EA SPORTS FC™ 26",
    platform: "EA App",
    oldPrice: "€79.99",
    price: "€50.99",
    discount: "-36%",
    image: fc26,
  },
  {
    title: "Call of Duty®: Black Ops 6",
    platform: "Battle.net",
    oldPrice: "€69.99",
    price: "€40.49",
    discount: "-42%",
    image: cod,
  },
  {
    title: "Red Dead Redemption 2",
    platform: "Rockstar",
    oldPrice: "€59.99",
    price: "€19.99",
    discount: "-67%",
    image: rdr2,
  },
  {
    title: "Cyberpunk 2077",
    platform: "GOG",
    oldPrice: "€59.99",
    price: "€23.99",
    discount: "-60%",
    image: cyberpunk,
  },
  {
    title: "ELDEN RING",
    platform: "Steam",
    oldPrice: "€59.99",
    price: "€29.99",
    discount: "-50%",
    image: eldenring,
  },
  {
    title: "Hogwarts Legacy",
    platform: "Steam",
    oldPrice: "€59.99",
    price: "€17.99",
    discount: "-70%",
    image: hogwarts,
  },
];

export const trendingGames: Product[] = [
  {
    title: "Battlefield 6",
    platform: "EA App",
    oldPrice: "€69.99",
    price: "€55.99",
    discount: "-20%",
    image: battlefield,
  },
  {
    title: "Grand Theft Auto V",
    platform: "Rockstar",
    oldPrice: "€39.99",
    price: "€14.99",
    discount: "-63%",
    image: gta,
  },
  {
    title: "Baldur's Gate 3",
    platform: "Steam",
    oldPrice: "€59.99",
    price: "€24.99",
    discount: "-58%",
    image: baldurs,
  },
  {
    title: "Resident Evil 4",
    platform: "Steam",
    oldPrice: "€39.99",
    price: "€19.99",
    discount: "-50%",
    image: resident,
  },
  {
    title: "Forza Horizon 5",
    platform: "Steam",
    oldPrice: "€59.99",
    price: "€19.99",
    discount: "-67%",
    image: forza,
  },
  {
    title: "Starfield",
    platform: "Steam",
    oldPrice: "€69.99",
    price: "€27.99",
    discount: "-60%",
    image: starfield,
  },
];

export const desktopCategories: Category[] = [
  { label: "PC Games", icon: "windows" },
  { label: "PlayStation", icon: "playstation" },
  { label: "Xbox", icon: "xbox" },
  { label: "Nintendo", icon: "nintendo" },
  { label: "Gift Cards", icon: "gift" },
  { label: "Subscriptions", icon: "layers" },
  { label: "Deals", icon: "percent" },
  { label: "Bestsellers", icon: "fire" },
];

export const mobileCategories: Category[] = [
  { label: "Games", icon: "games" },
  { label: "Gaming eCards", icon: "ecard" },
  { label: "eGift Cards", icon: "giftCard" },
  { label: "E-money", icon: "wallet" },
  { label: "Subscriptions", icon: "layers" },
];

export const benefits: Benefit[] = [
  { title: "Instant delivery", description: "Get your key in seconds", icon: "lightning" },
  { title: "Safe payments", description: "Trusted and secure", icon: "shield" },
  { title: "Great prices", description: "New deals every day", icon: "trophy" },
  { title: "Huge selection", description: "Games, gift cards, subscriptions", icon: "games" },
  { title: "24/7 support", description: "We're here to help", icon: "headset" },
];

export const footerColumns = [
  { title: "About Eneba", links: ["About us", "Careers", "Contact us", "Press", "Blog"] },
  {
    title: "Help",
    links: ["Help center", "How to buy", "Refund policy", "Terms of service", "Privacy policy"],
  },
  { title: "For business", links: ["Sell on Eneba", "Business solutions", "Affiliate program"] },
];
