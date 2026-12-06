import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Icon } from "../../components/common/Icon";
import AsyncState from "../../components/common/AsyncState";
import { getErrorMessage } from "../../api/errors";
import { usePasswordUpdate, useResetTokenValidation } from "../../hooks/useAuthentication";
import AuthBackLink from "./AuthBackLink";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const passwordUpdate = usePasswordUpdate();
  const tokenValidation = useResetTokenValidation(token);
  const hasLength = [...password].length >= 8;
  const hasValidByteLength = new TextEncoder().encode(password).length <= 72;
  const passwordsMatch = password.length > 0 && password === confirmation;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !hasLength || !hasValidByteLength || !passwordsMatch) return;
    try {
      await passwordUpdate.mutateAsync({ token, password });
      navigate("/login");
    } catch {
      // The reusable action state renders the request error.
    }
  };

  return (
    <AuthLayout>
      <div className="auth-stage">
        <AuthBackLink />
        <section className="auth-card auth-reset-card">
          <AuthIllustration type="password" />
          <header>
            <h1>Reset your password</h1>
            <p>Create a new password for your Eneba account.</p>
          </header>
          {!token && (
            <AsyncState type="error" message="This password reset link is invalid or expired." />
          )}
          {token && tokenValidation.isPending && <AsyncState type="loading" />}
          {token && tokenValidation.error && (
            <AsyncState type="error" message={getErrorMessage(tokenValidation.error)} />
          )}
          {token && tokenValidation.data?.status === "ok" && (
            <form onSubmit={submit}>
              {passwordUpdate.error && (
                <AsyncState type="error" message={getErrorMessage(passwordUpdate.error)} />
              )}
              <AuthField
                icon="lock"
                label="New password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <AuthField
                icon="lock"
                label="Confirm new password"
                type="password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                required
              />
              <ul className="auth-validation">
                <ValidationItem valid={hasLength} text="At least 8 characters" />
                <ValidationItem valid={hasValidByteLength} text="No more than 72 password bytes" />
                <ValidationItem valid={passwordsMatch} text="Passwords match" />
              </ul>
              <button
                className="auth-primary-button"
                type="submit"
                disabled={passwordUpdate.isPending}
              >
                {passwordUpdate.isPending ? "Resetting…" : "Reset Password"}
              </button>
            </form>
          )}
        </section>
      </div>
    </AuthLayout>
  );
}

function ValidationItem({ valid, text }: { valid: boolean; text: string }) {
  return (
    <li className={valid ? "is-valid" : ""}>
      <span>
        <Icon name="check" size={11} />
      </span>
      {text}
    </li>
  );
}
