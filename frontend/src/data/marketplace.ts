import type { Benefit } from "../types/marketplace";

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
