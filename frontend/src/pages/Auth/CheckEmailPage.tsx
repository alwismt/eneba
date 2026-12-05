import { Link } from "react-router";
import AuthBackLink from "./AuthBackLink";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function CheckEmailPage() {
  return (
    <AuthLayout>
      <div className="auth-stage">
        <AuthBackLink />
        <section className="auth-card auth-status-card">
          <AuthIllustration type="email" />
          <header>
            <h1>Check your email</h1>
            <p>
              We&apos;ve sent a password reset link to <strong>alvis@example.com</strong>. Click the
              link in the email to reset your password.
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
