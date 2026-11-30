import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <section>
      <h1 className="place-detail__title">Page not found</h1>
      <Link to="/" className="text-link">
        Go to the home page
      </Link>
    </section>
  );
}
