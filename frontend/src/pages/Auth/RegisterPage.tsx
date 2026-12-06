import { type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { getErrorMessage } from "../../api/errors";
import { useRegistration } from "../../hooks/useAuthentication";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const registration = useRegistration();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await registration.mutateAsync({
        firstName: String(form.get("firstName") ?? "").trim(),
        lastName: String(form.get("lastName") ?? "").trim(),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        confirmPassword: String(form.get("confirmPassword") ?? ""),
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
        <section className="auth-card auth-register-card">
          <header>
            <h1>Create an account</h1>
            <p>Join Eneba and get the best deals on games, gift cards and more.</p>
          </header>
          <form onSubmit={submit}>
            {registration.error && (
              <AsyncState type="error" message={getErrorMessage(registration.error)} />
            )}
            <AuthField
              name="firstName"
              icon="user"
              label="First name"
              autoComplete="given-name"
              required
            />
            <AuthField
              name="lastName"
              icon="user"
              label="Last name"
              autoComplete="family-name"
              required
            />
            <AuthField
              icon="mail"
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              required
            />
            <AuthField
              icon="lock"
              name="password"
              label="Password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            <AuthField
              icon="lock"
              name="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
            <p className="auth-hint">
              At least 8 characters; the backend accepts up to 72 password bytes.
            </p>
            <label className="auth-terms">
              <input type="checkbox" required />
              <i />
              <span>
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
              </span>
            </label>
            <button className="auth-primary-button" type="submit" disabled={registration.isPending}>
              {registration.isPending ? "Creating account…" : "Create Account"}
            </button>
          </form>
          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </div>
    </AuthLayout>
  );
}
