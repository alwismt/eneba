import { Icon } from "../../components/common/Icon";

interface AuthIllustrationProps {
  type: "shopping" | "reset-request" | "email" | "password";
}

export default function AuthIllustration({ type }: AuthIllustrationProps) {
  if (type === "shopping") {
    return (
      <div className="auth-illustration auth-shopping-art" aria-hidden="true">
        <i className="auth-spark spark-one" />
        <i className="auth-spark spark-two" />
        <div className="auth-shopping-bag">
          <span />
          <Icon name="games" size={54} />
        </div>
        <div className="auth-gamepad">
          <Icon name="games" size={66} />
        </div>
        <div className="auth-sale-tag">%</div>
      </div>
    );
  }

  if (type === "password") {
    return (
      <div className="auth-illustration auth-password-art" aria-hidden="true">
        <i className="auth-reset-arrow" />
        <div className="auth-lock-body">
          <Icon name="lock" size={61} />
          <b>***</b>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`auth-illustration auth-envelope-art ${
        type === "reset-request" ? "has-document" : "has-success"
      }`}
      aria-hidden="true"
    >
      {type === "reset-request" && <i className="auth-document" />}
      <div className="auth-envelope">
        <Icon name="mail" size={83} />
      </div>
      {type === "reset-request" ? (
        <span className="auth-envelope-lock">
          <Icon name="lock" size={34} />
        </span>
      ) : (
        <span className="auth-envelope-check">
          <Icon name="check" size={26} />
        </span>
      )}
      <i className="auth-spark spark-one" />
      <i className="auth-spark spark-two" />
    </div>
  );
}
