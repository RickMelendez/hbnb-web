import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { toErrorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { AuthLayout } from "../components/AuthLayout";

export function LoginPage() {
  const { logIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await logIn(email, password);
      navigate(returnPathFrom(location.state), { replace: true });
    } catch (caught) {
      setError(toErrorMessage(caught));
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Log in to leave a review."
      lead="Your note is tied to you, not to a name typed into the form."
      error={error}
      onSubmit={handleSubmit}
    >
      <label className="field">
        Email
        <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="field">
        Password
        <input
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <button type="submit" className="button button--primary" disabled={isSubmitting}>
        Log in
      </button>
      <p className="muted">
        New here?{" "}
        <Link to="/register" className="text-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

// Only in-app paths are honored, so a crafted link can't send you off-site after login.
function returnPathFrom(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/";
}
