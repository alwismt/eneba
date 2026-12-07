import { createBrowserRouter, Navigate, useLocation } from "react-router";
import type { ReactNode } from "react";
import AsyncState from "./components/common/AsyncState";
import { getErrorMessage } from "./api/errors";
import { useAuthenticationSession } from "./hooks/useAuthentication";
import { useAuthStore } from "./stores/authStore";
import CheckEmailPage from "./pages/Auth/CheckEmailPage";
import EmailVerificationPage from "./pages/Auth/EmailVerificationPage";
import ForgotPasswordPage from "./pages/Auth/ForgotPasswordPage";
import LoginPage from "./pages/Auth/LoginPage";
import RegisterPage from "./pages/Auth/RegisterPage";
import ResetPasswordPage from "./pages/Auth/ResetPasswordPage";
import HomePage from "./pages/Home/HomePage";
import OrderConfirmationPage from "./pages/OrderConfirmation/OrderConfirmationPage";
import CartPage from "./pages/Cart/CartPage";
import CheckoutPage from "./pages/Checkout/CheckoutPage";
import ProductDetailsPage from "./pages/Product/ProductDetailsPage";
import StorePage from "./pages/Store/StorePage";
import NotFoundPage from "./pages/NotFound/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
  },
  {
    path: "/store",
    Component: StorePage,
  },
  {
    path: "/store/platform/:platformSlug",
    Component: StorePage,
  },
  {
    path: "/store/type/:typeSlug",
    Component: StorePage,
  },
  {
    path: "/store/:categorySlug",
    Component: StorePage,
  },
  {
    path: "/cart",
    Component: () => (
      <RequireAuthentication>
        <CartPage />
      </RequireAuthentication>
    ),
  },
  {
    path: "/checkout",
    Component: () => (
      <RequireAuthentication>
        <CheckoutPage />
      </RequireAuthentication>
    ),
  },
  {
    path: "/order-confirmation",
    Component: () => (
      <RequireAuthentication>
        <OrderConfirmationPage />
      </RequireAuthentication>
    ),
  },
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/register",
    Component: RegisterPage,
  },
  {
    path: "/forgot-password",
    Component: ForgotPasswordPage,
  },
  {
    path: "/check-email",
    Component: CheckEmailPage,
  },
  {
    path: "/reset-password",
    Component: ResetPasswordPage,
  },
  {
    path: "/verify-email",
    Component: EmailVerificationPage,
  },
  {
    path: "/product/:productSlug",
    Component: ProductDetailsPage,
  },
  {
    path: "*",
    Component: NotFoundPage,
  },
]);

function RequireAuthentication({ children }: { children: ReactNode }) {
  const location = useLocation();
  const status = useAuthStore((state) => state.status);
  const session = useAuthenticationSession();

  if (status === "initializing") {
    return session.error ? (
      <AsyncState
        type="error"
        message={getErrorMessage(session.error)}
        onRetry={() => void session.refetch()}
      />
    ) : (
      <AsyncState type="loading" message="Checking your session…" />
    );
  }

  if (status !== "authenticated") {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
