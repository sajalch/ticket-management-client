import { Link } from "react-router-dom";
import "../styles/not-found.css";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found__card">
        <p className="not-found__eyebrow">404 · PAGE NOT FOUND</p>
        <h1>We couldn't find that page</h1>
        <p className="not-found__copy">
          The page may have moved, the link may be incorrect, or the resource
          may no longer exist.
        </p>
        <div className="form-actions">
          <Link className="button primary" to="/">
            Go to dashboard
          </Link>
          <Link className="button secondary" to="/tickets">
            View tickets
          </Link>
        </div>
      </div>
    </main>
  );
}
