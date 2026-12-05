import type { ReactNode } from "react";

export type IconName =
  | "menu"
  | "search"
  | "heart"
  | "cart"
  | "user"
  | "globe"
  | "home"
  | "games"
  | "gift"
  | "giftCard"
  | "ecard"
  | "wallet"
  | "layers"
  | "tag"
  | "help"
  | "info"
  | "business"
  | "close"
  | "shield"
  | "trophy"
  | "headset"
  | "fire"
  | "lightning"
  | "windows"
  | "playstation"
  | "xbox"
  | "nintendo"
  | "percent"
  | "filter"
  | "sort"
  | "play"
  | "mapPin"
  | "calendar"
  | "monitor"
  | "check"
  | "trash"
  | "lock"
  | "mail"
  | "eye"
  | "copy"
  | "download"
  | "arrowLeft"
  | "chevronDown"
  | "chevronRight"
  | "arrowRight"
  | "discord"
  | "youtube"
  | "instagram"
  | "facebook";

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export function Icon({ name, size = 24, className }: IconProps) {
  const paths: Record<IconName, ReactNode> = {
    menu: <path d="M3 6.5h18M3 12h18M3 17.5h18" />,
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="7.2" />
        <path d="m16.2 16.2 4.3 4.3" />
      </>
    ),
    heart: (
      <path d="M20.4 5.8a5.1 5.1 0 0 0-7.3 0L12 6.9l-1.1-1.1a5.1 5.1 0 0 0-7.3 7.3L12 21.4l8.4-8.3a5.1 5.1 0 0 0 0-7.3Z" />
    ),
    cart: (
      <>
        <path d="M2.5 3.5h2.7l2.2 11.3a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6l1.7-7.6H6" />
        <circle cx="9.5" cy="20.5" r="1.1" />
        <circle cx="18.5" cy="20.5" r="1.1" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4.1" />
        <path d="M4 21.5c.5-4.8 3.2-7.2 8-7.2s7.5 2.4 8 7.2" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9.2" />
        <path d="M2.8 12h18.4M12 2.8c2.3 2.6 3.4 5.7 3.4 9.2S14.3 18.6 12 21.2C9.7 18.6 8.6 15.5 8.6 12S9.7 5.4 12 2.8Z" />
      </>
    ),
    home: (
      <>
        <path d="m3 10.8 9-8 9 8" />
        <path d="M5 9.6v11h14v-11M9.3 20.6v-6.8h5.4v6.8" />
      </>
    ),
    games: (
      <>
        <path d="M7.2 7.8h9.6a5.1 5.1 0 0 1 4.8 6.8l-1.1 3.1a2.6 2.6 0 0 1-4.4 1l-1.7-1.8H9.6l-1.7 1.8a2.6 2.6 0 0 1-4.4-1l-1.1-3.1a5.1 5.1 0 0 1 4.8-6.8Z" />
        <path d="M7 10.8v4.1M5 12.9h4M16.8 11.8h.1M19 14h.1" />
      </>
    ),
    ecard: (
      <>
        <rect x="2.4" y="7.2" width="19.2" height="12.6" rx="2" />
        <path d="M6.5 7.2V4.3h14.2v11.5M6 12h6M6 15.5h3" />
      </>
    ),
    gift: (
      <>
        <path d="M3 9.5h18v11.8H3zM2 6h20v3.5H2zM12 6v15.3" />
        <path d="M12 6H7.5a2.4 2.4 0 1 1 0-4.8C10.8 1.2 12 6 12 6Zm0 0h4.5a2.4 2.4 0 1 0 0-4.8C13.2 1.2 12 6 12 6Z" />
      </>
    ),
    giftCard: (
      <>
        <rect x="2.2" y="7.5" width="19.6" height="13.2" rx="2" />
        <path d="M13.8 7.5V3.2M13.8 7.5H10a2.2 2.2 0 1 1 0-4.3c2.8 0 3.8 4.3 3.8 4.3Zm0 0h3.8a2.2 2.2 0 1 0 0-4.3c-2.8 0-3.8 4.3-3.8 4.3ZM13.8 7.5v13.2" />
      </>
    ),
    wallet: (
      <>
        <path d="M3 6h16a2 2 0 0 1 2 2v11H3a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h14" />
        <path d="M15 11h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
      </>
    ),
    layers: (
      <>
        <path d="m12 2.2 9.7 4.9-9.7 4.8-9.7-4.8L12 2.2Z" />
        <path d="m2.3 12 9.7 4.9 9.7-4.9M2.3 16.9l9.7 4.9 9.7-4.9" />
      </>
    ),
    tag: (
      <>
        <path d="M20.2 13.1 13 20.3a2 2 0 0 1-2.9 0l-7.4-7.4V2.7h10.2l7.3 7.4a2 2 0 0 1 0 3Z" />
        <circle cx="8" cy="8" r="1" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9.7" />
        <path d="M9.2 9.1a2.9 2.9 0 1 1 4.8 2.2c-1.3.9-2 1.5-2 3M12 18.2h.01" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9.7" />
        <path d="M12 10.8v6.4M12 6.8h.01" />
      </>
    ),
    business: (
      <>
        <rect x="2.7" y="7.2" width="18.6" height="13.5" rx="1.5" />
        <path d="M8 7.2V4h8v3.2M2.7 12h18.6M9.7 12v2.2h4.6V12" />
      </>
    ),
    close: <path d="m4.8 4.8 14.4 14.4M19.2 4.8 4.8 19.2" />,
    shield: (
      <>
        <path d="M12 21.8s8-4 8-10V5l-8-3-8 3v6.8c0 6 8 10 8 10Z" />
        <path d="m8.8 11.8 2.1 2.1 4.6-4.6" />
      </>
    ),
    trophy: (
      <>
        <path d="M8 3.5h8v5.8a4 4 0 0 1-8 0V3.5ZM12 13.3v5M8 21.5h8M9 18.3h6M4 5H2v2a4 4 0 0 0 4 4M20 5h2v2a4 4 0 0 1-4 4" />
      </>
    ),
    headset: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14H2v5h4v-5H4ZM20 14h2v5h-4v-5h2ZM18 19c0 2-2 3-5 3" />
      </>
    ),
    fire: (
      <path d="M13 22c4.5-.8 7-3.8 7-8 0-3.5-2-6.5-5-9 .2 3-1.2 5-3 6-1-4-3.7-6-3.7-6C7 9 4 11.3 4 15c0 3.8 3 6.4 6.8 7-1.8-1.3-2.2-3.4-.8-5.2 1.2-1.5 2-2.8 2-4.8 2.8 2.2 3.7 6.7 1 10Z" />
    ),
    lightning: <path d="m13.5 1.8-9 12h7l-1 8.4 9-12h-7l1-8.4Z" />,
    windows: (
      <path
        fill="currentColor"
        stroke="none"
        d="M2.5 4.1 11 2.9v8.3H2.5V4.1Zm9.6-1.4 9.4-1.3v9.8h-9.4V2.7ZM2.5 12.3H11v8.4l-8.5-1.2v-7.2Zm9.6 0h9.4V22l-9.4-1.3v-8.4Z"
      />
    ),
    playstation: (
      <path
        fill="currentColor"
        stroke="none"
        d="M9.7 2c4.8.8 6.5 1.8 6.5 4.7v7.1l-3.2-1V6.4c0-.8-.3-1.4-1-1.6-.6-.2-1 .4-1 1.2v16l-4-1.3V4.3c0-1.2.9-2.5 2.7-2.3Zm1.9 16.7 5.2-1.9c.6-.2.7-.6.2-.8-.6-.2-1.7-.2-2.3 0l-3.1 1.1v-2l.2-.1s.9-.3 2.2-.5c1.4-.2 3-.1 4.3.4 1.5.5 1.7 1.3 1.3 1.9-.4.6-1.5 1.1-1.5 1.1l-6.5 2.4v-1.6ZM4.1 14.2c-1.5.5-1.7 1.3-1.3 1.9.4.6 1.5 1.1 1.5 1.1l4.3 1.5v-1.8l-3-1.1c-.6-.2-.7-.6-.2-.8.6-.2 1.7-.2 2.3 0l.9.3v-2l-.4-.1c-1.3-.2-2.8.3-4.1 1Z"
      />
    ),
    xbox: (
      <>
        <circle cx="12" cy="12" r="9.6" />
        <path d="M5.2 18.8c2.2-4.3 4.4-6.9 6.8-8.9 2.4 2 4.6 4.6 6.8 8.9M6.6 4.6c2.2.5 4 1.6 5.4 3.3 1.4-1.7 3.2-2.8 5.4-3.3" />
      </>
    ),
    nintendo: (
      <>
        <rect x="2.5" y="2.3" width="19" height="19.4" rx="5" />
        <path d="M10 2.3v19.4M7 7.5v3M15.5 13.5h.01M18.5 10.5h.01" />
      </>
    ),
    percent: (
      <>
        <circle cx="7" cy="7" r="2.5" />
        <circle cx="17" cy="17" r="2.5" />
        <path d="m19.5 4.5-15 15" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
        <circle cx="9" cy="6" r="2" fill="currentColor" stroke="none" />
        <circle cx="15" cy="12" r="2" fill="currentColor" stroke="none" />
        <circle cx="8" cy="18" r="2" fill="currentColor" stroke="none" />
      </>
    ),
    sort: (
      <>
        <path d="M8 4v16m0-16L4.5 7.5M8 4l3.5 3.5M16 20V4m0 16-3.5-3.5M16 20l3.5-3.5" />
      </>
    ),
    play: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path fill="currentColor" stroke="none" d="m10 8 6 4-6 4V8Z" />
      </>
    ),
    mapPin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M7 2v6M17 2v6M3 10h18" />
      </>
    ),
    monitor: (
      <>
        <rect x="2.5" y="3.5" width="19" height="14" rx="1.5" />
        <path d="M8 21h8M12 17.5V21" />
      </>
    ),
    check: <path d="m4.5 12.5 4.7 4.7L19.8 6.8" />,
    trash: (
      <>
        <path d="M4 7h16M9 3h6l1 4H8l1-4ZM6.5 7l.8 14h9.4l.8-14M10 11v6M14 11v6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
      </>
    ),
    mail: (
      <>
        <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
        <path d="m3.5 6 8.5 7 8.5-7" />
      </>
    ),
    eye: (
      <>
        <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="7" width="12" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2" />
      </>
    ),
    download: <path d="M12 3v12m0 0 5-5m-5 5-5-5M4 20h16" />,
    arrowLeft: <path d="M20 12H4M10 6l-6 6 6 6" />,
    chevronDown: <path d="m5 9 7 7 7-7" />,
    chevronRight: <path d="m9 5 7 7-7 7" />,
    arrowRight: <path d="M4 12h16M14 6l6 6-6 6" />,
    discord: (
      <>
        <path d="M7 7c3.4-1 6.6-1 10 0 2 2.8 2.8 5.7 2.8 8.7-2.7 2-5.2 2.3-5.2 2.3l-1.2-1.5M17 7l-1-2M7 7l1-2M10 13h.01M14 13h.01" />
      </>
    ),
    youtube: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path fill="currentColor" stroke="none" d="m10 9 6 3-6 3V9Z" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
      </>
    ),
    facebook: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M14.5 7.5H13c-1 0-1.5.6-1.5 1.5v10M9 12h6" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
      width={size}
    >
      {paths[name]}
    </svg>
  );
}
