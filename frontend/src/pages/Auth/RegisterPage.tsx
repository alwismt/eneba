import { type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import AsyncState from "../../components/common/AsyncState";
import { useRegistration } from "../../hooks/useAuthentication";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function RegisterPage() {
  const navigate = useNavigate();
  const registration = useRegistration();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await registration.execute({
        name: `${String(form.get("firstName") ?? "").trim()} ${String(
          form.get("lastName") ?? "",
        ).trim()}`.trim(),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      navigate("/verify-email");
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
            {registration.error && <AsyncState type="error" message={registration.error} />}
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
            <p className="auth-hint">At least 8 characters, including a letter and a number.</p>
            <label className="auth-terms">
              <input type="checkbox" required />
              <i />
              <span>
                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
              </span>
            </label>
            <button className="auth-primary-button" type="submit" disabled={registration.loading}>
              {registration.loading ? "Creating account…" : "Create Account"}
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
