import { useState, type FormEvent } from "react";
import { Link } from "react-router";

import { addReview, ApiError, toErrorMessage } from "../api/client";
import type { Review } from "../api/types";
import { useAuth } from "../auth/AuthContext";

const DEFAULT_RATING = "5";
const UNAUTHORIZED = 401;

type ReviewFormProps = { placeId: string; onAdded: (review: Review) => void };

export function ReviewForm({ placeId, onAdded }: ReviewFormProps) {
  const { token } = useAuth();
  const [rating, setRating] = useState(DEFAULT_RATING);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setIsSubmitting(true);
    setError(null);
    setIsSessionExpired(false);
    try {
      onAdded(await addReview(placeId, { rating: Number(rating), comment }, token));
      setComment("");
    } catch (caught) {
      // Tokens last 24 hours; retrying with an expired one can never succeed.
      if (caught instanceof ApiError && caught.status === UNAUTHORIZED) setIsSessionExpired(true);
      else setError(toErrorMessage(caught));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h3 className="form-card__title">Add a review</h3>
      <label className="field">
        Rating
        <input
          type="number"
          min={1}
          max={5}
          required
          value={rating}
          onChange={(event) => setRating(event.target.value)}
        />
      </label>
      <label className="field">
        Comment
        <textarea rows={3} required value={comment} onChange={(event) => setComment(event.target.value)} />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {isSessionExpired && (
        <p className="error" role="alert">
          Your session expired.{" "}
          <Link to="/login" state={{ from: `/places/${placeId}` }} className="text-link">
            Log in again
          </Link>
        </p>
      )}
      <button type="submit" className="button button--primary" disabled={isSubmitting}>
        Add review
      </button>
    </form>
  );
}
