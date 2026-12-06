import { type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { getErrorMessage } from "../../api/errors";
import { useLogin } from "../../hooks/useAuthentication";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await login.mutateAsync({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      const returnTo = (
        location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null
      )?.from;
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
            <p>Access your orders, wishlist and exclusive deals.</p>
          </header>
          <form onSubmit={submit}>
            {login.error && <AsyncState type="error" message={getErrorMessage(login.error)} />}
            <AuthField name="email" icon="mail" label="Email address" type="email" required />
            <AuthField name="password" icon="lock" label="Password" type="password" required />
            <Link className="auth-forgot-link" to="/forgot-password">
              Forgot your password?
            </Link>
            <button className="auth-primary-button" type="submit" disabled={login.isPending}>
              {login.isPending ? "Signing in…" : "Sign In"}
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
