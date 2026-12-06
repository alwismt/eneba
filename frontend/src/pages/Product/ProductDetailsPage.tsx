import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import { useProduct } from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import type { Product, SellerOffer } from "../../types/marketplace";
import { sanitizeHtml } from "../../utils/sanitizeHtml";
import { getProductPath } from "../../utils/productRoutes";

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const { productSlug = "" } = useParams();
  const productState = useProduct(productSlug);
  const productDescription = useMemo(
    () => sanitizeHtml(productState.data?.description ?? ""),
    [productState.data?.description],
  );
  const cart = useCartActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState("Product Information");
  const [heroImage, setHeroImage] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const availableRegions = useMemo(
    () =>
      Array.from(
        new Set(
          (productState.data?.offers ?? [])
            .map((offer) => offer.region)
            .filter((region): region is string => Boolean(region)),
        ),
      ),
    [productState.data?.offers],
  );
  const regionOffers =
    productState.data?.offers.filter(
      (offer) => !selectedRegion || offer.region === selectedRegion,
    ) ?? [];
  const selectedOffer = regionOffers[0];

  useEffect(() => {
    setHeroImage(productState.data?.gallery[0] ?? "");
  }, [productState.data]);

  useEffect(() => {
    setSelectedRegion((current) =>
      availableRegions.includes(current) ? current : (availableRegions[0] ?? ""),
    );
  }, [availableRegions]);

  const addToCart = async (offer?: SellerOffer, navigateToCart = true) => {
    if (!productState.data) return;
    const selectedProductOffer = offer ?? selectedOffer;
    const product: Product = selectedProductOffer
      ? {
          ...productState.data,
          offerId: selectedProductOffer.id,
          price: selectedProductOffer.price,
          priceValue: selectedProductOffer.priceValue,
          currency: selectedProductOffer.currency ?? productState.data.currency,
          platform: selectedProductOffer.platform ?? productState.data.platform,
          region: selectedProductOffer.region ?? productState.data.region,
          canAddToCart: selectedProductOffer.inStock,
        }
      : productState.data;
    const added = await cart.addProduct(product);
    if (added && navigateToCart) navigate("/cart");
  };

  if (!productState.data) {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={productState.error ? "error" : productState.loading ? "loading" : "empty"}
          message={productState.error ?? undefined}
          onRetry={productState.retry}
        />
      </MainLayout>
    );
  }
  const product = productState.data;

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="product-page">
        {cart.actionError && <p role="alert">{cart.actionError}</p>}
        {cart.successMessage && <p role="status">{cart.successMessage}</p>}
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" aria-label="Home">
            <Icon name="home" size={17} />
          </Link>
          <Icon name="chevronRight" size={12} />
          <Link to="/store">Games</Link>
          <Icon name="chevronRight" size={12} />
          <strong>{product.title}</strong>
        </nav>

        <section className="product-hero">
          <div className="product-media">
            <div className="product-main-art">
              {(heroImage || product.image) && (
                <img src={heroImage || product.image} alt={product.title} />
              )}
            </div>
            <div className="product-gallery" aria-label="Product gallery">
              {product.gallery.map((image, index) => (
                <button
                  className={image === heroImage ? "active" : ""}
                  key={`${image}-${index}`}
                  onClick={() => setHeroImage(image)}
                >
                  <img src={image} alt={`Product preview ${index + 1}`} />
                  {index === 1 && <Icon name="play" size={22} />}
                </button>
              ))}
            </div>
          </div>

          <div className="product-summary">
            <h1>{product.title}</h1>
            <div className="product-platform">
              <Icon name="windows" size={20} />
              <span>
                {selectedOffer?.platform ||
                  product.platformName ||
                  product.platform ||
                  "Platform unavailable"}
              </span>
            </div>
            {availableRegions.length > 0 && (
              <label className="product-region-select">
                <span>Region</span>
                <span className="product-region-control">
                  <Icon name="globe" size={20} />
                  <select
                    value={selectedRegion}
                    onChange={(event) => setSelectedRegion(event.target.value)}
                    aria-label="Choose product region"
                  >
                    {availableRegions.map((region) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevronDown" size={18} />
                </span>
              </label>
            )}
            <div className="product-benefit-pills">
              <span>
                <Icon name="lightning" size={18} /> Instant Delivery
              </span>
              <span>
                <Icon name="shield" size={18} /> Official Activation
              </span>
              <span>
                <Icon name="globe" size={18} />
                {selectedRegion || product.region || "Region details unavailable"}
              </span>
            </div>
          </div>

          <aside className="purchase-card">
            <div className="purchase-price">
              {selectedOffer?.discount && <span>{selectedOffer.discount}</span>}
              <strong>{selectedOffer?.price ?? product.price}</strong>
              {selectedOffer?.oldPrice && <del>{selectedOffer.oldPrice}</del>}
            </div>
            <button
              className="purchase-cart"
              disabled={!selectedOffer?.inStock || cart.isAdding || cart.isCheckingSession}
              onClick={() => void addToCart(selectedOffer)}
            >
              <Icon name="cart" size={22} /> {cart.isAdding ? "Adding…" : "Add to Cart"}
            </button>
            <button
              className="purchase-buy"
              disabled={!selectedOffer?.inStock || cart.isAdding || cart.isCheckingSession}
              onClick={() => void addToCart(selectedOffer)}
            >
              <Icon name="lightning" size={21} /> Buy Now
            </button>
            <button
              className={`purchase-wish ${wishlisted ? "active" : ""}`}
              onClick={() => setWishlisted(!wishlisted)}
            >
              <Icon name="heart" size={21} /> {wishlisted ? "Wishlisted" : "Add to Wishlist"}
            </button>
          </aside>
        </section>

        <section className="offers-section">
          <div className="offers-heading">
            <h2>Available Offers ({regionOffers.length})</h2>
          </div>
          <div className="offer-list">
            {regionOffers.map((offer) => (
              <article className="offer-row" key={offer.id}>
                <span
                  className={`seller-mark offer-seller-mark seller-${offer.mark.toLowerCase().replace(" ", "-")}`}
                >
                  {offer.mark === "game" ? <Icon name="games" size={32} /> : offer.mark}
                </span>
                <strong className="seller-name">
                  {offer.seller}
                  {offer.verified && (
                    <span className="seller-verified" title="Verified store">
                      <Icon name="shield" size={15} />
                      Verified store
                    </span>
                  )}
                </strong>
                {offer.discount ? (
                  <span className="offer-discount">{offer.discount}</span>
                ) : (
                  <span className="offer-discount-placeholder" />
                )}
                <div className="offer-price">
                  <strong>{offer.price}</strong>
                  {offer.oldPrice && <del>{offer.oldPrice}</del>}
                </div>
                <b className="offer-stock">{offer.inStock ? "In stock" : "Unavailable"}</b>
                <div className="offer-actions">
                  <button
                    className="offer-add-cart"
                    disabled={!offer.inStock || cart.isAdding || cart.isCheckingSession}
                    onClick={() => void addToCart(offer, false)}
                  >
                    {cart.isAdding ? "Adding…" : "Add to Cart"}
                  </button>
                  <button
                    className="offer-buy-now"
                    disabled={!offer.inStock || cart.isAdding || cart.isCheckingSession}
                    onClick={() => void addToCart(offer)}
                  >
                    Buy Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="product-lower">
          <div className="product-tabs" role="tablist">
            {["Product Information", "Activation Instructions"].map((tab) => (
              <button
                className={activeTab === tab ? "active" : ""}
                key={tab}
                onClick={() => setActiveTab(tab)}
                role="tab"
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="product-lower-grid">
            <article className="product-information">
              <h2>
                {activeTab === "Product Information"
                  ? "About this product"
                  : "Activation Instructions"}
              </h2>
              {activeTab === "Product Information" ? (
                <>
                  {productDescription ? (
                    <div
                      className="product-description-html"
                      dangerouslySetInnerHTML={{ __html: productDescription }}
                    />
                  ) : (
                    <p>No product description is available.</p>
                  )}
                  <dl>
                    <div>
                      <dt>
                        <Icon name="monitor" size={19} /> Platform
                      </dt>
                      <dd>{product.platformName}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="mapPin" size={19} /> Activation region
                      </dt>
                      <dd>{selectedRegion || product.region || "Region unavailable"}</dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="calendar" size={19} /> Release date
                      </dt>
                      <dd>{product.releaseDate}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p>Activation instructions are not available for this product.</p>
              )}
            </article>

            {product.relatedProducts.length > 0 && (
              <aside className="related-products">
                <div>
                  <h2>Related Products</h2>
                  <Link to="/store">
                    See all <Icon name="arrowRight" size={16} />
                  </Link>
                </div>
                <div className="related-grid">
                  {product.relatedProducts.map((relatedProduct) => (
                    <Link to={getProductPath(relatedProduct)} key={relatedProduct.title}>
                      <img src={relatedProduct.image} alt={relatedProduct.title} />
                      <span>{relatedProduct.title}</span>
                    </Link>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
