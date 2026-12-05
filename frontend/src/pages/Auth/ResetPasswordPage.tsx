import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Icon } from "../../components/common/Icon";
import AsyncState from "../../components/common/AsyncState";
import { usePasswordUpdate } from "../../hooks/useAuthentication";
import AuthBackLink from "./AuthBackLink";
import AuthField from "./AuthField";
import AuthIllustration from "./AuthIllustration";
import AuthLayout from "./AuthLayout";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const passwordUpdate = usePasswordUpdate();
  const hasLength = password.length >= 8;
  const hasLetterAndNumber = /[a-z]/i.test(password) && /\d/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmation;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasLength || !hasLetterAndNumber || !passwordsMatch) return;
    try {
      await passwordUpdate.execute({ password });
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
          <form onSubmit={submit}>
            {passwordUpdate.error && <AsyncState type="error" message={passwordUpdate.error} />}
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
              <ValidationItem valid={hasLetterAndNumber} text="One letter and one number" />
              <ValidationItem valid={passwordsMatch} text="Passwords match" />
            </ul>
            <button className="auth-primary-button" type="submit" disabled={passwordUpdate.loading}>
              {passwordUpdate.loading ? "Resetting…" : "Reset Password"}
            </button>
          </form>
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
