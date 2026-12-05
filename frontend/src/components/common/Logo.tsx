import { Link } from "react-router";

export function Logo() {
  return (
    <Link className="logo" to="/" aria-label="Eneba home">
      <span className="logo-mark">
        <i />
        <i />
        <i />
        <i />
      </span>
      <strong>eneba</strong>
    </Link>
  );
}
