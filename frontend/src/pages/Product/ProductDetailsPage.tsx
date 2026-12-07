import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import { useProduct } from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { useBuyNow } from "../../hooks/useCheckout";
import { MainLayout } from "../../layouts/MainLayout";
import type { Product, SellerOffer } from "../../types/marketplace";
import { sanitizeHtml } from "../../utils/sanitizeHtml";
import { getProductPath } from "../../utils/productRoutes";

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const { productSlug = "" } = useParams();
  const cart = useCartActions();
  const buyNow = useBuyNow();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Product Information");
  const [heroImage, setHeroImage] = useState("");
  const [platformFilter, setPlatformFilter] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const productState = useProduct(productSlug, {
    platform: platformFilter,
    region: selectedRegion,
  });
  const productDescription = useMemo(
    () => sanitizeHtml(productState.data?.description ?? ""),
    [productState.data?.description],
  );
  const regionLabel =
    productState.regions.find((region) => region.code === productState.selectedRegion)?.name ??
    productState.data?.region ??
    "";
  const offers = productState.data?.offers ?? [];
  const selectedOffer = offers[0];

  useEffect(() => {
    setHeroImage(productState.data?.gallery[0] ?? "");
  }, [productState.data]);

  const addToCart = async (offer?: SellerOffer, navigateToCart = true) => {
    if (!productState.data) return;
    const selectedProductOffer = offer ?? selectedOffer;
    if (!selectedProductOffer?.inStock || productState.offersLoading || productState.offersError) {
      return;
    }
    const product: Product = selectedProductOffer
      ? {
          ...productState.data,
          offerId: selectedProductOffer.id,
          price: selectedProductOffer.price,
          priceValue: selectedProductOffer.priceValue,
          currency: selectedProductOffer.currency ?? productState.data.currency,
          platform: selectedProductOffer.platform ?? productState.data.platform,
          region: selectedProductOffer.region ?? productState.data.region,
          qnt: selectedProductOffer.qnt,
          canAddToCart:
            selectedProductOffer.inStock &&
            !productState.offersLoading &&
            !productState.offersError,
        }
      : productState.data;
    const added = await cart.addProduct(product);
    if (added && navigateToCart) navigate("/cart");
  };

  const buyOfferNow = async (offer?: SellerOffer) => {
    const selectedProductOffer = offer ?? selectedOffer;
    if (!selectedProductOffer?.inStock || productState.offersLoading || productState.offersError)
      return;
    try {
      const buyProduct: Product = {
        ...productState.data!,
        offerId: selectedProductOffer.id,
        price: selectedProductOffer.price,
        priceValue: selectedProductOffer.priceValue,
        currency: selectedProductOffer.currency ?? productState.data!.currency,
        platform: selectedProductOffer.platform ?? productState.data!.platform,
        region: selectedProductOffer.region ?? productState.data!.region,
        qnt: selectedProductOffer.qnt,
        canAddToCart: selectedProductOffer.inStock,
      };
      const order = await buyNow.execute(
        { offerId: selectedProductOffer.id, quantity: 1 },
        buyProduct,
      );
      if (order) navigate(`/checkout?order_id=${encodeURIComponent(order.id)}`);
    } catch {
      // The action hook exposes the error to the page for a visible message.
    }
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
        {buyNow.error && <p role="alert">{buyNow.error}</p>}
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
              {productState.platforms.length > 0 ? (
                <label className="product-region-select">
                  <span>Platform</span>
                  <span className="product-region-control">
                    <Icon name="windows" size={20} />
                    <select
                      value={productState.selectedPlatform}
                      onChange={(event) => setPlatformFilter(event.target.value)}
                      aria-label="Choose product platform"
                    >
                      {productState.platforms.map((platform) => (
                        <option key={platform.id} value={platform.name}>
                          {platform.name}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevronDown" size={18} />
                  </span>
                </label>
              ) : (
                <span>{product.platformName || product.platform || "Platform unavailable"}</span>
              )}
            </div>
            {productState.regions.length > 0 && (
              <label className="product-region-select">
                <span>Region</span>
                <span className="product-region-control">
                  <Icon name="globe" size={20} />
                  <select
                    value={productState.selectedRegion}
                    onChange={(event) => setSelectedRegion(event.target.value)}
                    aria-label="Choose product region"
                  >
                    {productState.regions.map((region) => (
                      <option key={region.id} value={region.code}>
                        {region.name}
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
                {regionLabel || "Region details unavailable"}
              </span>
            </div>
          </div>

          <aside className="purchase-card">
            <div className="purchase-price">
              {selectedOffer?.discount && <span>{selectedOffer.discount}</span>}
              <strong>{selectedOffer?.price ?? product.price}</strong>
              {selectedOffer?.oldPrice && <del>{selectedOffer.oldPrice}</del>}
            </div>
            {selectedOffer?.qnt === 0 && (
              <p className="product-availability out-of-stock" role="status">
                Out of stock
              </p>
            )}
            <button
              className="purchase-cart"
              disabled={
                !selectedOffer?.inStock ||
                productState.offersLoading ||
                Boolean(productState.offersError) ||
                cart.isAdding ||
                cart.isCheckingSession
              }
              onClick={() => void addToCart(selectedOffer)}
            >
              <Icon name="cart" size={22} /> {cart.isAdding ? "Adding…" : "Add to Cart"}
            </button>
            <button
              className="purchase-buy"
              disabled={
                !selectedOffer?.inStock ||
                productState.offersLoading ||
                Boolean(productState.offersError) ||
                cart.isAdding ||
                cart.isCheckingSession ||
                buyNow.loading
              }
              onClick={() => void buyOfferNow(selectedOffer)}
            >
              <Icon name="lightning" size={21} /> {buyNow.loading ? "Processing…" : "Buy Now"}
            </button>
          </aside>
        </section>

        <section className="offers-section">
          <div className="offers-heading">
            <h2>Available Offers ({offers.length})</h2>
          </div>
          <div className="offer-list">
            {productState.offersError ? (
              <AsyncState
                type="error"
                message={productState.offersError}
                onRetry={productState.retryOffers}
              />
            ) : productState.offersLoading ? (
              <AsyncState type="loading" />
            ) : offers.length === 0 ? (
              <AsyncState type="empty" message="No offers are available for this selection." />
            ) : (
              offers.map((offer) => (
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
                  <b className="offer-stock">
                    {offer.qnt === 0 || (offer.qnt === undefined && !offer.inStock)
                      ? "Out of stock"
                      : "Available"}
                  </b>
                  <div className="offer-actions">
                    <button
                      className="offer-add-cart"
                      disabled={
                        !offer.inStock ||
                        productState.offersLoading ||
                        Boolean(productState.offersError) ||
                        cart.isAdding ||
                        cart.isCheckingSession
                      }
                      onClick={() => void addToCart(offer, false)}
                    >
                      {cart.isAdding ? "Adding…" : "Add to Cart"}
                    </button>
                    <button
                      className="offer-buy-now"
                      disabled={
                        !offer.inStock ||
                        productState.offersLoading ||
                        Boolean(productState.offersError) ||
                        cart.isAdding ||
                        cart.isCheckingSession ||
                        buyNow.loading
                      }
                      onClick={() => void buyOfferNow(offer)}
                    >
                      {buyNow.loading ? "Processing…" : "Buy Now"}
                    </button>
                  </div>
                </article>
              ))
            )}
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
                      <dd>
                        {productState.selectedPlatform ||
                          product.platformName ||
                          "Platform unavailable"}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <Icon name="mapPin" size={19} /> Activation region
                      </dt>
                      <dd>{regionLabel || "Region unavailable"}</dd>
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
