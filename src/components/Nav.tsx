import { Link } from "react-router";

import { useAuth } from "../auth/AuthContext";

export function Nav() {
  const { token, logOut } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="nav__brand">
        HBnB
      </Link>
      <nav className="nav__links" aria-label="Main">
        <Link to={{ pathname: "/", hash: "places" }} className="nav__link">
          Places
        </Link>
        {token ? (
          <button type="button" className="button button--secondary" onClick={logOut}>
            Log out
          </button>
        ) : (
          <>
            <Link to="/login" className="nav__link">
              Log in
            </Link>
            <Link to="/register" className="button button--primary">
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
