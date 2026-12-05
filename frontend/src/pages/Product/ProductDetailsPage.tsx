import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon } from "../../components/common/Icon";
import { useProduct } from "../../hooks/useCatalog";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import { getProductPath } from "../../utils/productRoutes";

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const { productSlug = "" } = useParams();
  const productState = useProduct(productSlug);
  const cart = useCartActions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(3);
  const [wishlisted, setWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState("Product Information");
  const [heroImage, setHeroImage] = useState("");

  useEffect(() => {
    if (productState.data?.gallery[0]) setHeroImage(productState.data.gallery[0]);
  }, [productState.data]);

  const addToCart = () => {
    if (productState.data) void cart.addProduct(productState.data);
    setCartCount((count) => count + 1);
    navigate("/cart");
  };

  if (!productState.data) {
    return (
      <MainLayout
        cartCount={cartCount}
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
      cartCount={cartCount}
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="product-page">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" aria-label="Home">
            <Icon name="home" size={17} />
          </Link>
          <Icon name="chevronRight" size={12} />
          <Link to="/store">Games</Link>
          <Icon name="chevronRight" size={12} />
          <span>Call of Duty</span>
          <Icon name="chevronRight" size={12} />
          <strong>{product.title}</strong>
        </nav>

        <section className="product-hero">
          <div className="product-media">
            <div className="product-main-art">
              <img src={heroImage || product.image} alt={product.title} />
              <button className="trailer-button">
                <Icon name="play" size={19} /> Trailer
              </button>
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
              <Icon name="windows" size={20} /> <span>{product.platformName}</span>
              <i />
              <Icon name="games" size={19} /> <span>{product.platform}</span>
            </div>
            <p>{product.description}</p>
            <div className="product-benefit-pills">
              <span>
                <Icon name="lightning" size={18} /> Instant Delivery
              </span>
              <span>
                <Icon name="shield" size={18} /> Official Activation
              </span>
              <span>
                <Icon name="globe" size={18} /> {product.region}
              </span>
            </div>
          </div>

          <aside className="purchase-card">
            <div className="purchase-price">
              <span>{product.discount}</span>
              <strong>{product.price}</strong>
              <del>{product.oldPrice}</del>
            </div>
            <button className="purchase-cart" onClick={addToCart}>
              <Icon name="cart" size={22} /> Add to Cart
            </button>
            <button className="purchase-buy">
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
            <h2>Available Offers ({product.offers.length})</h2>
            <label>
              Sort by:
              <select defaultValue="Best Deals">
                <option>Best Deals</option>
                <option>Lowest Price</option>
              </select>
            </label>
          </div>
          <div className="offer-list">
            {product.offers.map((offer) => (
              <article className="offer-row" key={offer.id}>
                <span
                  className={`seller-mark seller-${offer.mark.toLowerCase().replace(" ", "-")}`}
                >
                  {offer.mark === "game" ? <Icon name="games" size={32} /> : offer.mark}
                </span>
                <strong className="seller-name">{offer.seller}</strong>
                <span className="offer-discount">{offer.discount}</span>
                <div className="offer-price">
                  <strong>{offer.price}</strong>
                  <del>{offer.oldPrice}</del>
                </div>
                <b className="offer-stock">{offer.inStock ? "In stock" : "Unavailable"}</b>
                <button>Buy Now</button>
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
                  ? "About this game"
                  : "Activation Instructions"}
              </h2>
              {activeTab === "Product Information" ? (
                <>
                  <p>
                    Call of Duty®: Black Ops 6 is a thrilling first-person shooter set in the 1990s,
                    featuring a gripping campaign, state-of-the-art multiplayer, and the return of
                    round-based Zombies.
                  </p>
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
                      <dd>{product.region}</dd>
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
                <p>
                  Redeem your key in the Battle.net launcher and follow the on-screen instructions.
                </p>
              )}
            </article>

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
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
