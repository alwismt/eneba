import { useEffect, useState } from "react";
import type { Banner } from "../../types/marketplace";

export function HeroBanner({ banners }: { banners: Banner[] }) {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setSlide((current) => (current + 1) % banners.length),
      6000,
    );
    return () => window.clearInterval(id);
  }, [banners.length]);

  const activeBanner = banners[slide] ?? banners[0];
  if (!activeBanner) return null;

  return (
    <section className="hero-grid">
      <div className="hero">
        <picture>
          <source
            media="(max-width: 900px)"
            srcSet={activeBanner.mobileImage ?? activeBanner.desktopImage}
          />
          <img src={activeBanner.desktopImage} alt={activeBanner.alt} />
        </picture>
        <button
          className="hero-arrow left"
          onClick={() => setSlide((slide - 1 + banners.length) % banners.length)}
          aria-label="Previous promotion"
        >
          ‹
        </button>
        <button
          className="hero-arrow right"
          onClick={() => setSlide((slide + 1) % banners.length)}
          aria-label="Next promotion"
        >
          ›
        </button>
        <div className="dots">
          {banners.map((banner, index) => (
            <button
              key={banner.id}
              className={slide === index ? "active" : ""}
              onClick={() => setSlide(index)}
              aria-label={`Promotion ${index + 1}`}
            />
          ))}
        </div>
      </div>
      <div className="desktop-only side-promos">
        {banners.slice(1, 3).map((banner) => (
          <img key={banner.id} src={banner.desktopImage} alt={banner.alt} />
        ))}
      </div>
    </section>
  );
}
