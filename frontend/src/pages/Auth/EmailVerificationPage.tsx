import { Link } from "react-router";
import AuthBackLink from "./AuthBackLink";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function EmailVerificationPage() {
  return (
    <AuthLayout>
      <div className="auth-stage">
        <AuthBackLink to="/register" />
        <section className="auth-card auth-status-card auth-verification-card">
          <AuthIllustration type="email" />
          <header>
            <h1>Check your email</h1>
            <p>Email verification is not available in the current backend authentication API.</p>
          </header>
          <div className="auth-resend">
            <span>Registration creates your session immediately.</span>
            <Link to="/">Continue to Eneba</Link>
          </div>
        </section>
      </div>
    </AuthLayout>
  );
}
