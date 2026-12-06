import { Link, useLocation } from "react-router";
import AuthBackLink from "./AuthBackLink";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function CheckEmailPage() {
  const location = useLocation();
  const email = (location.state as { email?: string } | null)?.email;
  return (
    <AuthLayout>
      <div className="auth-stage">
        <AuthBackLink />
        <section className="auth-card auth-status-card">
          <AuthIllustration type="email" />
          <header>
            <h1>Check your email</h1>
            <p>
              If an account exists for <strong>{email || "your email address"}</strong>, we&apos;ve
              sent a password reset link. Click the link in the email to reset your password.
            </p>
          </header>
          <Link className="auth-secondary-button" to="/login">
            Back to Sign in
          </Link>
        </section>
      </div>
    </AuthLayout>
  );
}
