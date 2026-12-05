import { useState, type InputHTMLAttributes } from "react";
import { Icon, type IconName } from "../../components/common/Icon";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  icon: IconName;
  label: string;
}

export default function AuthField({ icon, label, type = "text", ...props }: AuthFieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="auth-field">
      <Icon name={icon} size={18} />
      <input
        {...props}
        aria-label={label}
        placeholder={label}
        type={isPassword && passwordVisible ? "text" : type}
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setPasswordVisible((visible) => !visible)}
          aria-label={passwordVisible ? "Hide password" : "Show password"}
        >
          <Icon name="eye" size={17} />
          {!passwordVisible && <i />}
        </button>
      )}
    </label>
  );
}
