import { type FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { getErrorMessage } from "../../api/errors";
import { useLogin } from "../../hooks/useAuthentication";
import { useCartActions } from "../../hooks/useCart";
import { useBuyNow } from "../../hooks/useCheckout";
import type { PendingProductAction } from "../../types/marketplace";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const cart = useCartActions();
  const buyNow = useBuyNow();
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [resumingAction, setResumingAction] = useState(false);
  const pendingAction = (location.state as { resumeProductAction?: PendingProductAction } | null)
    ?.resumeProductAction;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await login.mutateAsync({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      const state = location.state as {
        from?: { pathname?: string; search?: string; hash?: string };
        resumeProductAction?: PendingProductAction;
      } | null;
      if (pendingAction?.type === "add-to-cart") {
        setResumingAction(true);
        try {
          const added = await cart.addProduct(pendingAction.product);
          if (!added) {
            setResumeError(
              cart.actionError ?? "We couldn’t add this product to your cart. Please try again.",
            );
            return;
          }
          navigate("/cart", { replace: true });
          return;
        } finally {
          setResumingAction(false);
        }
      }
      if (pendingAction?.type === "buy-now") {
        const offerId = pendingAction.product.offerId;
        if (!offerId) {
          setResumeError("This product offer is no longer available. Please choose another offer.");
          return;
        }
        setResumingAction(true);
        try {
          const order = await buyNow.execute(
            { offerId, quantity: pendingAction.quantity },
            pendingAction.product,
          );
          if (!order) {
            setResumeError(buyNow.error ?? "We couldn’t start checkout. Please try again.");
            return;
          }
          navigate(`/checkout?order_id=${encodeURIComponent(order.id)}`, { replace: true });
          return;
        } catch (error) {
          setResumeError(getErrorMessage(error));
          return;
        } finally {
          setResumingAction(false);
        }
      }

      const returnTo = state?.from;
      navigate(
        returnTo?.pathname
          ? `${returnTo.pathname}${returnTo.search ?? ""}${returnTo.hash ?? ""}`
          : "/",
        {
          replace: true,
        },
      );
    } catch {
      // The reusable action state renders the request error.
    }
  };

  return (
    <AuthLayout>
      <div className="auth-stage auth-stage-with-side-art">
        <AuthIllustration type="shopping" />
        <section className="auth-card">
          <header>
            <h1>Sign in to Eneba</h1>
            <p>Access your orders and exclusive deals.</p>
            {pendingAction && (
              <p role="status">
                {pendingAction.type === "add-to-cart"
                  ? `Sign in to add ${pendingAction.product.title} to your cart.`
                  : `Sign in to continue to checkout for ${pendingAction.product.title}.`}
              </p>
            )}
          </header>
          <form onSubmit={submit}>
            {login.error && <AsyncState type="error" message={getErrorMessage(login.error)} />}
            {resumeError && <AsyncState type="error" message={resumeError} />}
            <AuthField name="email" icon="mail" label="Email address" type="email" required />
            <AuthField name="password" icon="lock" label="Password" type="password" required />
            <Link className="auth-forgot-link" to="/forgot-password">
              Forgot your password?
            </Link>
            <button
              className="auth-primary-button"
              type="submit"
              disabled={login.isPending || resumingAction}
            >
              {login.isPending ? "Signing in…" : resumingAction ? "Continuing…" : "Sign In"}
            </button>
          </form>
          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create account</Link>
          </p>
        </section>
      </div>
    </AuthLayout>
  );
}
