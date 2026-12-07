import { useState } from "react";
import { footerColumns } from "../../data/marketplace";
import { Icon } from "../common/Icon";
import { Logo } from "../common/Logo";

export function Footer() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-grid">
          <div className="brand-footer">
            <Logo />
            <p>
              The fastest growing
              <br />
              marketplace for gamers.
            </p>
            <div className="socials" aria-label="Social media">
              <a href="#" aria-label="Discord">
                <Icon name="discord" />
              </a>
              <a href="#" aria-label="TikTok" className="tiktok">
                ♪
              </a>
              <a href="#" aria-label="YouTube">
                <Icon name="youtube" />
              </a>
              <a href="#" aria-label="Instagram">
                <Icon name="instagram" />
              </a>
              <a href="#" aria-label="X">
                𝕏
              </a>
              <a href="#" aria-label="Facebook">
                <Icon name="facebook" />
              </a>
            </div>
          </div>
          {footerColumns.map((column) => (
            <div
              className={`footer-column ${open === column.title ? "open" : ""}`}
              key={column.title}
            >
              <button onClick={() => setOpen(open === column.title ? null : column.title)}>
                <strong>{column.title}</strong>
                <Icon className="mobile-only" name="chevronDown" size={18} />
              </button>
              <ul>
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="desktop-only apps">
            <strong>Download our app</strong>
            <button>
              <span>●</span>
              <small>Download on the</small>
              <b>App Store</b>
            </button>
            <button>
              <span>▶</span>
              <small>GET IT ON</small>
              <b>Google Play</b>
            </button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Eneba. All rights reserved.</span>
          <span>
            <Icon name="globe" size={20} /> EN <Icon name="chevronDown" size={13} />
            <i /> EUR (€) <Icon name="chevronDown" size={13} />
          </span>
        </div>
      </div>
    </footer>
  );
}
