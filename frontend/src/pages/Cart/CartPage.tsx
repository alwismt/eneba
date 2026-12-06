import { Fragment, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Icon, type IconName } from "../../components/common/Icon";
import AsyncState from "../../components/common/AsyncState";
import { useCart } from "../../hooks/useCart";
import { useCheckoutSubmission } from "../../hooks/useCheckout";
import { MainLayout } from "../../layouts/MainLayout";

const cartBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your product right away" },
  { icon: "shield", title: "Safe payments", description: "Trusted, secure checkout" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Big deals", description: "Great games at better prices" },
];

const formatPrice = (value: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);

export default function CartPage() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useCart();
  const checkout = useCheckoutSubmission();
  const { items, selectedItems } = cart;

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const allSelected =
    cart.selectableItems.length > 0 && cart.selectableItems.every((item) => item.selected);

  const proceedToCheckout = async () => {
    if (!cart.canCheckout || cart.isMutating || checkout.loading) return;

    try {
      const order = await checkout.execute({
        cartItemIds: selectedItems.map((item) => item.id),
      });
      navigate(`/checkout?order_id=${encodeURIComponent(order.id)}`);
    } catch {
      return;
    }
  };

  if ((cart.loading || cart.error) && !items.length) {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={cart.error ? "error" : "loading"}
          message={cart.error ?? undefined}
          onRetry={cart.retry}
        />
      </MainLayout>
    );
  }

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="cart-page">
        {cart.error && <AsyncState type="error" message={cart.error} onRetry={cart.retry} />}
        {cart.actionError && <AsyncState type="error" message={cart.actionError} />}
        {checkout.error && <AsyncState type="error" message={checkout.error} />}
        {cart.isRefreshing && items.length > 0 && (
          <p className="cart-availability-notice" role="status">
            Checking current offer availability…
          </p>
        )}
        {cart.hasInsufficientAvailability && (
          <p className="cart-availability-notice" role="alert">
            A cart quantity exceeds the current available stock. Reduce the quantity before
            checkout.
          </p>
        )}
        {cart.hasUnknownAvailability && !cart.isRefreshing && (
          <AsyncState
            type="error"
            message="Some offer availability could not be verified. Refresh the cart before checkout."
            onRetry={cart.retry}
          />
        )}
        {cart.successMessage && <p role="status">{cart.successMessage}</p>}
        <h1>
          Your Cart <span>({itemCount})</span>
        </h1>

        <div className="cart-layout">
          <section className="cart-items-panel" aria-label="Shopping cart items">
            <div className="cart-selection-bar">
              <button
                className="cart-select-action"
                onClick={() => cart.toggleAll(!allSelected)}
                disabled={!cart.selectableItems.length}
              >
                <span className={`cart-checkbox ${allSelected ? "is-selected" : ""}`}>
                  {allSelected && <Icon name="check" size={16} />}
                </span>
                Select all
              </button>
              <button
                className="cart-remove-selected"
                onClick={cart.removeSelected}
                disabled={!selectedItems.length || cart.isMutating}
              >
                <Icon name="trash" size={19} /> Remove selected
              </button>
            </div>

            {items.length ? (
              <div className="cart-item-list">
                {items.map((item) => (
                  <article className="cart-item" key={item.id}>
                    <button
                      className={`cart-checkbox ${item.selected ? "is-selected" : ""}`}
                      onClick={() => cart.toggleItem(item.id)}
                      disabled={
                        item.availabilityStatus === "out_of_stock" ||
                        item.availabilityStatus === "unknown" ||
                        cart.isRefreshing
                      }
                      aria-label={`${item.selected ? "Deselect" : "Select"} ${item.title}`}
                    >
                      {item.selected && <Icon name="check" size={16} />}
                    </button>
                    {item.image && <img src={item.image} alt="" />}
                    <div className="cart-item-copy">
                      <h2>{item.title}</h2>
                      <p>
                        <Icon name="monitor" size={17} /> {item.platform || "Digital"} <i />{" "}
                        <Icon name="globe" size={14} /> {item.region || "Region unavailable"}
                      </p>
                      {cart.isRefreshing ? (
                        <small className="cart-stock-status">Checking availability…</small>
                      ) : item.availabilityStatus === "out_of_stock" ? (
                        <strong className="cart-stock-status" role="status">
                          Out of stock
                        </strong>
                      ) : item.availabilityStatus === "unknown" ? (
                        <strong className="cart-stock-status" role="status">
                          Availability unavailable
                        </strong>
                      ) : item.availableQuantity !== undefined ? (
                        <small className="cart-stock-available">
                          {item.availableQuantity} available
                        </small>
                      ) : (
                        <small>
                          <Icon name="lightning" size={17} /> Instant Delivery
                        </small>
                      )}
                    </div>
                    <div className="cart-item-price">
                      {item.discount && <span>{item.discount}</span>}
                      <strong>{formatPrice(item.price, item.currency ?? cart.currency)}</strong>
                      {item.oldPrice > item.price && (
                        <del>{formatPrice(item.oldPrice, item.currency ?? cart.currency)}</del>
                      )}
                    </div>
                    <div className="cart-quantity" aria-label={`Quantity for ${item.title}`}>
                      <button
                        onClick={() => cart.changeQuantity(item.id, -1)}
                        disabled={
                          item.quantity <= 1 ||
                          cart.isMutating ||
                          cart.isRefreshing ||
                          item.availabilityStatus === "out_of_stock" ||
                          item.availabilityStatus === "unknown"
                        }
                        aria-label={`Decrease ${item.title} quantity`}
                      >
                        −
                      </button>
                      <b>{item.quantity}</b>
                      <button
                        onClick={() => cart.changeQuantity(item.id, 1)}
                        disabled={
                          item.quantity >= 99 ||
                          (item.availableQuantity !== undefined &&
                            item.quantity >= item.availableQuantity) ||
                          cart.isMutating ||
                          cart.isRefreshing ||
                          item.availabilityStatus === "out_of_stock" ||
                          item.availabilityStatus === "unknown"
                        }
                        aria-label={`Increase ${item.title} quantity`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="cart-remove-item"
                      onClick={() => cart.removeItem(item.id)}
                      disabled={cart.isMutating}
                      aria-label={`Remove ${item.title}`}
                    >
                      <Icon name="trash" size={20} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="cart-empty">
                <Icon name="cart" size={42} />
                <h2>Your cart is empty</h2>
                <Link to="/store">Explore the Store</Link>
              </div>
            )}
          </section>

          <aside className="cart-summary">
            <h2>Order summary</h2>
            <dl>
              {cart.totalsByCurrency.map((currencyTotals) => (
                <Fragment key={currencyTotals.currency}>
                  <div>
                    <dt>Subtotal ({currencyTotals.quantity})</dt>
                    <dd>{formatPrice(currencyTotals.subtotal, currencyTotals.currency)}</dd>
                  </div>
                  <div>
                    <dt>Discount</dt>
                    <dd className="cart-discount">
                      −{formatPrice(currencyTotals.discount, currencyTotals.currency)}
                    </dd>
                  </div>
                  <div className="cart-summary-total">
                    <dt>Total</dt>
                    <dd>{formatPrice(currencyTotals.total, currencyTotals.currency)}</dd>
                  </div>
                </Fragment>
              ))}
            </dl>
            <button
              className="cart-checkout"
              disabled={!cart.canCheckout || cart.isMutating || checkout.loading}
              aria-busy={checkout.loading || cart.isMutating}
              onClick={() => void proceedToCheckout()}
            >
              {checkout.loading ? "Creating order…" : "Proceed to Checkout"}
            </button>
            <button className="cart-paypal" disabled={!cart.canCheckout}>
              Pay with <strong>PayPal</strong>
            </button>
            <div className="cart-security">
              <strong>
                <Icon name="lock" size={17} /> Secure checkout
              </strong>
              <p>Your payment information is protected by industry-standard encryption.</p>
            </div>
          </aside>
        </div>

        <Link className="continue-shopping" to="/store">
          <Icon name="arrowLeft" size={18} /> Continue shopping
        </Link>

        <section className="cart-benefits" aria-label="Shopping benefits">
          {cartBenefits.map((benefit) => (
            <article key={benefit.title}>
              <Icon name={benefit.icon} size={31} />
              <span>
                <strong>{benefit.title}</strong>
                <small>{benefit.description}</small>
              </span>
            </article>
          ))}
        </section>
      </div>
    </MainLayout>
  );
}
