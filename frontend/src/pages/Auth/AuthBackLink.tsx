import { Link } from "react-router";
import { Icon } from "../../components/common/Icon";

interface AuthBackLinkProps {
  to?: string;
}

export default function AuthBackLink({ to = "/login" }: AuthBackLinkProps) {
  return (
    <Link className="auth-mobile-back" to={to} aria-label="Go back">
      <Icon name="arrowLeft" size={23} />
    </Link>
  );
}
