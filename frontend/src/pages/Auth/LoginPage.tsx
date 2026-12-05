import { type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { useLogin } from "../../hooks/useAuthentication";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await login.execute({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      navigate("/");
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
            {login.error && <AsyncState type="error" message={login.error} />}
            <AuthField name="email" icon="mail" label="Email address" type="email" required />
            <AuthField name="password" icon="lock" label="Password" type="password" required />
            <Link className="auth-forgot-link" to="/forgot-password">
              Forgot your password?
            </Link>
            <button className="auth-primary-button" type="submit" disabled={login.loading}>
              {login.loading ? "Signing in…" : "Sign In"}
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
