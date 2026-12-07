import { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";
import { productQueryKey } from "../../api/queryKeys";
import AsyncState from "../../components/common/AsyncState";
import { Icon, type IconName } from "../../components/common/Icon";
import { useOrderDetails, useOrderKeys } from "../../hooks/useOrder";
import { MainLayout } from "../../layouts/MainLayout";
import { productsService } from "../../services/products.service";
import { useAuthStore } from "../../stores/authStore";
import type { OrderItemDetails, OrderKey } from "../../types/order";

const confirmationBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your products right away" },
  { icon: "shield", title: "Secure payments", description: "Trusted and encrypted" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Official keys", description: "100% legitimate products" },
];

export default function OrderConfirmationPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";
  const orderState = useOrderDetails(orderId);
  const order = orderState.data;
  const keysState = useOrderKeys(orderId, order?.paymentStatus.toLowerCase() === "paid");
  const customer = useAuthStore((state) => state.user);
  const productImageQueries = useQueries({
    queries: (order?.items ?? []).map((item) => ({
      queryKey: productQueryKey(`id:${item.productId}`),
      queryFn: ({ signal }) => productsService.getById(item.productId, { signal }),
      enabled: Boolean(item.productId),
      staleTime: 5 * 60 * 1000,
    })),
  });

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
    if (!order || !keysState.data?.length) return;
    const contents = confirmationItems
      .filter((item) => item.key)
      .map((item) => `${item.title}: ${item.key}`)
      .join("\n");
    const url = URL.createObjectURL(new Blob([contents], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "eneba-digital-keys.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (!orderId || orderState.loading || orderState.error || !order) {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState
          type={
            orderState.error
              ? "error"
              : !orderId
                ? "empty"
                : orderState.loading
                  ? "loading"
                  : "empty"
          }
          message={
            !orderId ? "No order was selected for confirmation." : (orderState.error ?? undefined)
          }
          onRetry={orderState.error ? orderState.retry : undefined}
        />
      </MainLayout>
    );
  }

  if (order.paymentStatus.toLowerCase() !== "paid") {
    return (
      <MainLayout
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
        onOpenMenu={() => setMenuOpen(true)}
      >
        <AsyncState type="error" message="Payment is not confirmed for this order yet." />
      </MainLayout>
    );
  }

  const confirmationItems = keysState.data
    ? mapConfirmationItems(
        order.items,
        keysState.data,
        productImageQueries.map((query) => query.data?.image),
      )
    : [];
  const displayOrderId = order.id.slice(0, 8).toUpperCase();
  const createdAt = new Date(order.createdAt);
  const createdAtLabel = Number.isNaN(createdAt.getTime())
    ? order.createdAt
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
        createdAt,
      );

  return (
    <MainLayout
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
                Thank you for your purchase, <strong>{customer?.name || "there"}.</strong>
                <br />
                {keysState.data?.length
                  ? "Your order has been completed and your digital keys are ready to use."
                  : "Your order has been completed. Your digital keys will appear here when available."}
              </p>
              <div className="confirmation-order-meta">
                <span>
                  Order ID: <strong>{displayOrderId}</strong>
                  <button onClick={() => copyText(order.id)} aria-label="Copy order number">
                    <Icon name={copiedKey === order.id ? "check" : "copy"} size={17} />
                  </button>
                </span>
                <i />
                <span>
                  <Icon name="calendar" size={17} /> {createdAtLabel}
                </span>
              </div>
            </div>

            <div className="digital-items">
              <div className="digital-items-heading">
                <h2>
                  Your digital items <span>({confirmationItems.length})</span>
                </h2>
                <button type="button" onClick={downloadKeys} disabled={!keysState.data?.length}>
                  <Icon name="download" size={17} /> Download all keys
                </button>
              </div>
              {keysState.loading && <p role="status">Loading your digital keys…</p>}
              {keysState.error && (
                <p role="alert">
                  Could not load your digital keys. {keysState.error}{" "}
                  <button type="button" onClick={keysState.retry}>
                    Retry
                  </button>
                </p>
              )}
              {!keysState.loading && !keysState.error && keysState.data?.length === 0 && (
                <p role="status">No digital keys are available for this order yet.</p>
              )}
              {confirmationItems.map((item) => (
                <article key={item.id}>
                  {item.image && <img src={item.image} alt="" />}
                  <div className="digital-item-copy">
                    <h3>{item.title}</h3>
                    <p>
                      <Icon name="games" size={14} /> {item.platformName} <i /> {item.regionName}
                    </p>
                  </div>
                  {item.key ? (
                    <>
                      <div className="digital-key">
                        <span>{item.key}</span>
                        <button
                          onClick={() => copyText(item.key!)}
                          aria-label={`Copy key for ${item.title}`}
                        >
                          <Icon name={copiedKey === item.key ? "check" : "copy"} size={18} />
                        </button>
                      </div>
                      <button className="copy-key-button" onClick={() => copyText(item.key!)}>
                        <Icon name={copiedKey === item.key ? "check" : "copy"} size={17} />
                        {copiedKey === item.key ? "Copied" : "Copy"}
                      </button>
                    </>
                  ) : (
                    <div className="digital-key">
                      <span>Digital key will be available soon.</span>
                    </div>
                  )}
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
                  <strong>{customer?.email ?? ""}</strong>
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

interface ConfirmationItem {
  id: string;
  title: string;
  image?: string;
  platformName: string;
  regionName: string;
  key: string | null;
}

function mapConfirmationItems(
  orderItems: OrderItemDetails[],
  keys: OrderKey[],
  productImages: Array<string | undefined>,
): ConfirmationItem[] {
  return orderItems.flatMap((orderItem, index) => {
    const itemKeys = keys.filter((key) => key.orderItemId === orderItem.id);
    const image = productImages[index];
    const purchasedKeys: ConfirmationItem[] = itemKeys.map((key) => ({
      id: key.id,
      title: orderItem.productName,
      image,
      platformName: orderItem.platformName,
      regionName: orderItem.regionName,
      key: key.key,
    }));
    const missingKeyCount = Math.max(0, orderItem.quantity - itemKeys.length);
    const missingKeys = Array.from({ length: missingKeyCount }, (_, keyIndex) => ({
      id: `${orderItem.id}-missing-${keyIndex}`,
      title: orderItem.productName,
      image,
      platformName: orderItem.platformName,
      regionName: orderItem.regionName,
      key: null,
    }));

    return [...purchasedKeys, ...missingKeys];
  });
}
