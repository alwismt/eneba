import { useState } from "react";
import { Link } from "react-router";
import { MainLayout } from "../../layouts/MainLayout";
import illustration from "../../assets/images/not-found-illustration.svg";

export default function NotFoundPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <section className="not-found-page" aria-labelledby="not-found-title">
        <div className="not-found-content">
          <img
            className="not-found-illustration"
            src={illustration}
            alt="A sad marketplace box beneath the number 404"
          />
          <h1 id="not-found-title">Page not found</h1>
          <p>The page you're looking for doesn't exist or has been moved.</p>
          <div className="not-found-actions">
            <Link className="not-found-home" to="/">
              Go to Home
            </Link>
            <Link className="not-found-store" to="/store">
              Browse games
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
