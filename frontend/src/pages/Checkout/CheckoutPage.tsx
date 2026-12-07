import { useCallback, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Link, useSearchParams } from "react-router";
import { productQueryKey } from "../../api/queryKeys";
import AsyncState from "../../components/common/AsyncState";
import { Icon, type IconName } from "../../components/common/Icon";
import { useOrderDetails } from "../../hooks/useOrder";
import { MainLayout } from "../../layouts/MainLayout";
import { productsService } from "../../services/products.service";
import StripeCheckoutLayout from "../../components/checkout/StripeCheckoutLayout";

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim() ?? "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

const checkoutBenefits: Array<{ icon: IconName; title: string; description: string }> = [
  { icon: "lightning", title: "Instant delivery", description: "Get your products right away" },
  { icon: "shield", title: "Secure payments", description: "Trusted and encrypted" },
  { icon: "headset", title: "24/7 support", description: "We're always here to help" },
  { icon: "trophy", title: "Official keys", description: "100% legitimate products" },
];

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pollForPayment, setPollForPayment] = useState(false);
  const orderId = searchParams.get("order_id") ?? "";
  const orderState = useOrderDetails(orderId, pollForPayment);
  const order = orderState.data;
  const startPaymentStatusPolling = useCallback(() => setPollForPayment(true), []);
  const stopPaymentStatusPolling = useCallback(() => setPollForPayment(false), []);
  const productImageQueries = useQueries({
    queries: (order?.items ?? []).map((item) => ({
      queryKey: productQueryKey(`id:${item.productId}`),
      queryFn: ({ signal }) => productsService.getById(item.productId, { signal }),
      enabled: Boolean(item.productId),
      staleTime: 5 * 60 * 1000,
    })),
  });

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
            !orderId ? "No order was selected for checkout." : (orderState.error ?? undefined)
          }
          onRetry={orderState.error ? orderState.retry : undefined}
        />
        <Link className="continue-shopping" to="/cart">
          <Icon name="arrowLeft" size={18} /> Return to cart
        </Link>
      </MainLayout>
    );
  }

  const formatPrice = (value: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: order.currency,
      }).format(value);
    } catch {
      return `${value.toFixed(2)} ${order.currency}`;
    }
  };

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <div className="checkout-page">
        <div className="checkout-topline">
          <h1>Checkout</h1>
          <ol className="checkout-progress" aria-label="Checkout progress">
            <li className="complete">
              <span>
                <Icon name="check" size={16} />
              </span>
              <b>Checkout</b>
            </li>
            <li className="active">
              <span>2</span>
              <b>Payment</b>
            </li>
            <li>
              <span>3</span>
              <b>
                <i className="desktop-only">Order </i>Confirmation
              </b>
            </li>
          </ol>
        </div>

        <Elements stripe={stripePromise}>
          <StripeCheckoutLayout
            order={order}
            productImages={productImageQueries.map((query) => query.data?.image)}
            stripeConfigured={Boolean(stripePublishableKey)}
            onStartPolling={startPaymentStatusPolling}
            onStopPolling={stopPaymentStatusPolling}
            formatPrice={formatPrice}
          />
        </Elements>

        <section className="checkout-benefits" aria-label="Checkout benefits">
          {checkoutBenefits.map((benefit) => (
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
