import { type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { Icon } from "../../components/common/Icon";
import AsyncState from "../../components/common/AsyncState";
import { getErrorMessage } from "../../api/errors";
import { usePasswordResetRequest } from "../../hooks/useAuthentication";
import AuthBackLink from "./AuthBackLink";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const resetRequest = usePasswordResetRequest();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const email = String(form.get("email") ?? "");
      await resetRequest.mutateAsync({ email });
      navigate("/check-email", { state: { email } });
    } catch {
      // The reusable action state renders the request error.
    }
  };

  return (
    <AuthLayout>
      <div className="auth-stage auth-stage-with-side-art">
        <AuthBackLink />
        <AuthIllustration type="reset-request" />
        <section className="auth-card auth-forgot-card">
          <div className="auth-mobile-illustration">
            <AuthIllustration type="reset-request" />
          </div>
          <header>
            <h1>Forgot your password?</h1>
            <p>No worries. Enter your email and we&apos;ll send you a link to reset it.</p>
          </header>
          <form onSubmit={submit}>
            {resetRequest.error && (
              <AsyncState type="error" message={getErrorMessage(resetRequest.error)} />
            )}
            <AuthField name="email" icon="mail" label="Email address" type="email" required />
            <button className="auth-primary-button" type="submit" disabled={resetRequest.isPending}>
              {resetRequest.isPending ? "Sending…" : "Send Reset Link"}
            </button>
          </form>
          <Link className="auth-back-to-signin" to="/login">
            <Icon name="arrowLeft" size={16} /> Back to <b>Sign in</b>
          </Link>
        </section>
      </div>
    </AuthLayout>
  );
}
