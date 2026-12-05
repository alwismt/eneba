import { useState } from "react";
import { Link } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { Icon, type IconName } from "../../components/common/Icon";
import { useOrder } from "../../hooks/useOrder";
import { MainLayout } from "../../layouts/MainLayout";

const confirmationBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your products right away" },
  { icon: "shield", title: "Secure payments", description: "Trusted and encrypted" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Official keys", description: "100% legitimate products" },
];

export default function OrderConfirmationPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const orderState = useOrder("mock-order");

  const copyText = async (value: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(value);
      } else {
        copyWithFallback(value);
      }
    } catch {
      copyWithFallback(value);
    }
    setCopiedKey(value);
    window.setTimeout(() => setCopiedKey((current) => (current === value ? null : current)), 1800);
  };

  const downloadKeys = () => {
    if (!orderState.data) return;
    const contents = orderState.data.items.map((item) => `${item.title}: ${item.key}`).join("\n");
    const url = URL.createObjectURL(new Blob([contents], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "eneba-digital-keys.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (!orderState.data) {
    return (
      <MainLayout
        authenticatedUser={{ initials: "WA", name: "Alwis" }}
        cartCount={3}
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={orderState.error ? "error" : orderState.loading ? "loading" : "empty"}
          message={orderState.error ?? undefined}
          onRetry={orderState.retry}
        />
      </MainLayout>
    );
  }
  const order = orderState.data;

  return (
    <MainLayout
      authenticatedUser={{ initials: "WA", name: "Alwis" }}
      cartCount={3}
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="confirmation-page">
        <div className="confirmation-topline">
          <h1>Checkout</h1>
          <ol className="checkout-progress" aria-label="Checkout progress">
            <li className="complete">
              <span>
                <Icon name="check" size={16} />
              </span>
              <b>Checkout</b>
            </li>
            <li className="complete">
              <span>
                <Icon name="check" size={16} />
              </span>
              <b>Payment</b>
            </li>
            <li className="active">
              <span>3</span>
              <b>Order confirmation</b>
            </li>
          </ol>
        </div>

        <div className="confirmation-layout">
          <section className="confirmation-main">
            <div className="confirmation-success">
              <span>
                <Icon name="check" size={30} />
              </span>
              <h2>Order confirmed!</h2>
              <p>
                Thank you for your purchase, <strong>{order.customerName}.</strong>
                <br />
                Your order has been completed and your digital keys are ready to use.
              </p>
              <div className="confirmation-order-meta">
                <span>
                  Order ID: <strong>{order.displayId}</strong>
                  <button onClick={() => copyText(order.displayId)} aria-label="Copy order number">
                    <Icon name={copiedKey === order.displayId ? "check" : "copy"} size={17} />
                  </button>
                </span>
                <i />
                <span>
                  <Icon name="calendar" size={17} /> {order.createdAtLabel}
                </span>
              </div>
            </div>

            <div className="digital-items">
              <div className="digital-items-heading">
                <h2>
                  Your digital items <span>({order.items.length})</span>
                </h2>
                <button type="button" onClick={downloadKeys}>
                  <Icon name="download" size={17} /> Download all keys
                </button>
              </div>
              {order.items.map((item) => (
                <article key={item.id}>
                  <img src={item.image} alt="" />
                  <div className="digital-item-copy">
                    <h3>{item.title}</h3>
                    <p>
                      <Icon name="games" size={14} /> PC <i /> Global
                    </p>
                  </div>
                  <div className="digital-key">
                    <span>{item.key}</span>
                    <button
                      onClick={() => copyText(item.key)}
                      aria-label={`Copy key for ${item.title}`}
                    >
                      <Icon name={copiedKey === item.key ? "check" : "copy"} size={18} />
                    </button>
                  </div>
                  <button className="copy-key-button" onClick={() => copyText(item.key)}>
                    <Icon name={copiedKey === item.key ? "check" : "copy"} size={17} />
                    {copiedKey === item.key ? "Copied" : "Copy"}
                  </button>
                </article>
              ))}
            </div>

            <div className="confirmation-actions">
              <button type="button">
                <Icon name="menu" size={18} /> View all orders
              </button>
              <Link to="/store">
                <Icon name="cart" size={19} /> Continue shopping
              </Link>
            </div>
          </section>

          <aside className="confirmation-sidebar">
            <section>
              <Icon name="mail" size={31} />
              <div>
                <h2>A confirmation email has been sent</h2>
                <p>
                  We&apos;ve sent the order details and digital keys to your email.
                  <strong>{order.customerEmail}</strong>
                </p>
              </div>
            </section>
            <section>
              <Icon name="games" size={31} />
              <div>
                <h2>How to use your key?</h2>
                <ol>
                  <li>Open the platform (e.g. Steam, Epic Games, Microsoft Store).</li>
                  <li>Go to Redeem a Code / Activate a Product.</li>
                  <li>Enter the digital key you received.</li>
                  <li>Follow the on-screen instructions to add the game to your library.</li>
                </ol>
              </div>
            </section>
            <section>
              <Icon name="help" size={31} />
              <div>
                <h2>Need help?</h2>
                <p>If you have any issues with your order, visit our Help Center.</p>
                <a href="#">
                  Go to Help Center <Icon name="arrowRight" size={15} />
                </a>
              </div>
            </section>
          </aside>
        </div>

        <section className="checkout-benefits confirmation-benefits" aria-label="Order benefits">
          {confirmationBenefits.map((benefit) => (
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

function copyWithFallback(value: string) {
  const input = document.createElement("textarea");
  input.value = value;
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  document.execCommand("copy");
  input.remove();
}
