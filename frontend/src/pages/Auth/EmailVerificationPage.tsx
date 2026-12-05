import { useState } from "react";
import { useResendVerification } from "../../hooks/useAuthentication";
import AuthBackLink from "./AuthBackLink";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function EmailVerificationPage() {
  const [sent, setSent] = useState(false);
  const resendVerification = useResendVerification();

  return (
    <AuthLayout>
      <div className="auth-stage">
        <AuthBackLink to="/register" />
        <section className="auth-card auth-status-card auth-verification-card">
          <AuthIllustration type="email" />
          <header>
            <h1>Check your email</h1>
            <p>
              We&apos;ve sent a verification link to <strong>alvis@example.com</strong>. Click the
              link in the email to verify your account.
            </p>
          </header>
          <div className="auth-resend">
            <span>{sent ? "Email sent!" : "Didn't get the email?"}</span>
            <button
              type="button"
              onClick={() => {
                void resendVerification.execute().then(
                  () => setSent(true),
                  () => undefined,
                );
              }}
            >
              {sent ? "Resend again" : "Resend email"}
            </button>
          </div>
        </section>
      </div>
    </AuthLayout>
  );
}
