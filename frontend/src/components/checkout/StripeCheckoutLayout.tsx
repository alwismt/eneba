import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useNavigate } from "react-router";
import type { OrderDetails } from "../../types/order";
import { usePaymentInitiation } from "../../hooks/useCheckout";
import { Icon } from "../common/Icon";

interface StripeCheckoutLayoutProps {
  order: OrderDetails;
  productImages: Array<string | undefined>;
  stripeConfigured: boolean;
  onStartPolling: () => void;
  onStopPolling: () => void;
  formatPrice: (value: number) => string;
}

export default function StripeCheckoutLayout({
  order,
  productImages,
  stripeConfigured,
  onStartPolling,
  onStopPolling,
  formatPrice,
}: StripeCheckoutLayoutProps) {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const paymentInitiation = usePaymentInitiation();
  const submittingRef = useRef(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [cardComplete, setCardComplete] = useState(false);
  const [cardholderName, setCardholderName] = useState("");
  const [cardError, setCardError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [awaitingOrderStatus, setAwaitingOrderStatus] = useState(false);
  const [paymentLocked, setPaymentLocked] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const paymentStatus = order.paymentStatus.toLowerCase();
  const isPaid = paymentStatus === "paid";

  useEffect(() => {
    if (isPaid) {
      setAwaitingOrderStatus(false);
      setPaymentLocked(true);
      setPaymentMessage("Payment confirmed. Your order is paid.");
      onStopPolling();
      navigate(`/order-confirmation?order_id=${encodeURIComponent(order.id)}`, { replace: true });
      return;
    }

    if (paymentStatus === "failed" && awaitingOrderStatus) {
      setAwaitingOrderStatus(false);
      setPaymentLocked(false);
      setClientSecret(null);
      setPaymentError("The payment was declined. Check your card details and try again.");
      onStopPolling();
    }
  }, [awaitingOrderStatus, isPaid, navigate, onStopPolling, order.id, paymentStatus]);

  useEffect(() => {
    if (!awaitingOrderStatus) return;

    const timeout = window.setTimeout(() => {
      setAwaitingOrderStatus(false);
      setPaymentMessage("Payment received. The order status is still being updated.");
      onStopPolling();
    }, 30_000);

    return () => window.clearTimeout(timeout);
  }, [awaitingOrderStatus, onStopPolling]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || isPaid || paymentLocked) return;

    const cardElement = elements?.getElement(CardElement);
    if (!stripe || !cardElement) {
      setPaymentError("The secure card form is still loading. Please try again.");
      return;
    }
    if (!cardComplete) {
      setCardError("Enter complete card details to continue.");
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setPaymentError(null);
    setPaymentMessage(null);
    paymentInitiation.resetError();

    try {
      let activeClientSecret = paymentStatus === "failed" ? null : clientSecret;

      if (!activeClientSecret) {
        const payment = await paymentInitiation.initiate(order.id);
        activeClientSecret = payment.clientSecret;
        if (!activeClientSecret)
          throw new Error("The payment service did not return a client secret.");
        setClientSecret(activeClientSecret);
      }

      const result = await stripe.confirmCardPayment(activeClientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: { name: cardholderName.trim() || undefined },
        },
      });

      if (result.error) {
        setPaymentError(result.error.message ?? "Your payment could not be completed.");
        if (result.error.payment_intent) {
          setAwaitingOrderStatus(true);
          setPaymentMessage("Payment failed. Checking the order status…");
          onStartPolling();
        }
        return;
      }

      if (
        result.paymentIntent?.status === "succeeded" ||
        result.paymentIntent?.status === "processing"
      ) {
        setPaymentLocked(true);
        setAwaitingOrderStatus(true);
        setPaymentMessage("Payment received. Confirming your order status…");
        onStartPolling();
        return;
      }

      setPaymentError(
        "The payment has not completed. Please review your card details and try again.",
      );
      if (result.paymentIntent?.status === "requires_payment_method") {
        setAwaitingOrderStatus(true);
        setPaymentMessage("Payment failed. Checking the order status…");
        onStartPolling();
      }
    } catch (reason) {
      setPaymentError(
        reason instanceof Error ? reason.message : "Your payment could not be started.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
      <div className="checkout-details">
        <section className="checkout-payment">
          <header>
            <Icon name="ecard" size={26} />
            <div>
              <h2>Payment method</h2>
              <p>Pay securely with your credit or debit card.</p>
            </div>
          </header>
          <div className="payment-card-form" aria-label="Credit or debit card details">
            <div className="payment-card-heading">
              <span>
                <i /> Credit / Debit Card
              </span>
              <CardBrands />
            </div>
            {stripeConfigured ? (
              <label className="payment-field payment-card-number">
                <span>Card number</span>
                <div className="payment-stripe-element">
                  <Icon name="ecard" size={14} />
                  <CardElement
                    options={{
                      hidePostalCode: true,
                      style: {
                        base: {
                          color: "#ffffff",
                          fontFamily: "inherit",
                          fontSize: "15px",
                          iconColor: "#d8b8ec",
                          "::placeholder": { color: "#e9dfed" },
                        },
                        invalid: { color: "#ff91b8", iconColor: "#ff91b8" },
                      },
                    }}
                    onChange={(change) => {
                      setCardComplete(change.complete);
                      setCardError(change.error?.message ?? null);
                    }}
                  />
                  {/*<b className="payment-card-brand">VISA</b>*/}
                </div>
              </label>
            ) : (
              <p className="checkout-payment-error" role="alert">
                Card payments are unavailable until a Stripe publishable key is configured.
              </p>
            )}
            {cardError && (
              <p className="checkout-payment-error" role="alert">
                {cardError}
              </p>
            )}
            {paymentError && (
              <p className="checkout-payment-error" role="alert">
                {paymentError}
              </p>
            )}
            <label className="payment-field payment-cardholder-field">
              <span>Cardholder name</span>
              <div>
                <Icon name="user" size={25} />
                <input
                  autoComplete="cc-name"
                  name="cardholder-name"
                  onChange={(change) => setCardholderName(change.target.value)}
                  placeholder="Name on card"
                  type="text"
                  value={cardholderName}
                />
              </div>
            </label>
          </div>
        </section>
      </div>

      <aside className="checkout-order">
        <div className="checkout-order-heading">
          <h2>
            Your order <span>({order.items.reduce((sum, item) => sum + item.quantity, 0)})</span>
          </h2>
        </div>
        <div className="checkout-order-items">
          {order.items.map((item, index) => (
            <article key={item.id}>
              <span className="checkout-order-art" aria-hidden="true">
                <CheckoutProductImage image={productImages[index]} productName={item.productName} />
              </span>
              <div className="checkout-order-copy">
                <h3>{item.productName}</h3>
                <p>
                  <Icon name="monitor" size={14} /> {item.platformName} <i />{" "}
                  <Icon name="globe" size={12} /> {item.regionName}
                </p>
              </div>
              <b className="checkout-order-quantity">×{item.quantity}</b>
              <div className="checkout-order-price">
                <strong>{formatPrice(item.totalPrice)}</strong>
                <small>{formatPrice(item.unitPrice)} each</small>
              </div>
            </article>
          ))}
        </div>
        <div className="checkout-totals">
          <dl>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div>
              <dt>Discount</dt>
              <dd>−{formatPrice(order.discount)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
          <button
            className="checkout-pay"
            type="submit"
            disabled={!stripe || !cardComplete || isSubmitting || paymentLocked || isPaid}
            aria-describedby="checkout-payment-note"
            aria-busy={isSubmitting}
          >
            <Icon name="lock" size={10} />
            {isSubmitting ? "Processing payment…" : `Pay ${formatPrice(order.total)}`}
          </button>
          <div className="checkout-security">
            <strong>
              <Icon name="lock" size={16} /> Secure checkout
            </strong>
            <p id="checkout-payment-note" role={paymentMessage ? "status" : undefined}>
              {paymentMessage ??
                (isPaid
                  ? "Payment confirmed. Your order is paid."
                  : "Your card details are encrypted and processed securely by Stripe.")}
            </p>
          </div>
        </div>
      </aside>
    </form>
  );
}

function CardBrands() {
  return (
    <span className="card-brands" aria-label="Visa, Mastercard and American Express accepted">
      <b>VISA</b>
      <i className="mastercard">
        <em />
        <em />
      </i>
      <b>AMEX</b>
    </span>
  );
}

function CheckoutProductImage({ image, productName }: { image?: string; productName: string }) {
  const [failed, setFailed] = useState(false);

  if (!image || failed) return <Icon name="games" size={23} />;

  return <img src={image} alt={productName} onError={() => setFailed(true)} />;
}
