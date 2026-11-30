import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { register, toErrorMessage } from "../api/client";
import type { Registration } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { AuthLayout } from "../components/AuthLayout";

const EMPTY_REGISTRATION: Registration = { first_name: "", last_name: "", email: "", password: "" };

export function RegisterPage() {
  const { logIn } = useAuth();
  const navigate = useNavigate();
  const [registration, setRegistration] = useState(EMPTY_REGISTRATION);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof Registration, value: string) {
    setRegistration((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      await register(registration);
      await logIn(registration.email, registration.password);
      navigate("/", { replace: true });
    } catch (caught) {
      setError(toErrorMessage(caught));
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="New here"
      title="Create an account."
      lead="One account to leave reviews on any place."
      error={error}
      onSubmit={handleSubmit}
    >
      <label className="field">
        First name
        <input
          autoComplete="given-name"
          required
          value={registration.first_name}
          onChange={(event) => updateField("first_name", event.target.value)}
        />
      </label>
      <label className="field">
        Last name
        <input
          autoComplete="family-name"
          required
          value={registration.last_name}
          onChange={(event) => updateField("last_name", event.target.value)}
        />
      </label>
      <label className="field">
        Email
        <input
          type="email"
          autoComplete="email"
          required
          value={registration.email}
          onChange={(event) => updateField("email", event.target.value)}
        />
      </label>
      <label className="field">
        Password
        <input
          type="password"
          autoComplete="new-password"
          required
          value={registration.password}
          onChange={(event) => updateField("password", event.target.value)}
        />
      </label>
      <button type="submit" className="button button--primary" disabled={isSubmitting}>
        Create account
      </button>
      <p className="muted">
        Already have an account?{" "}
        <Link to="/login" className="text-link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
