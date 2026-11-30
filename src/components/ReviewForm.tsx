import { useState, type FormEvent } from "react";

import { addReview, ApiError } from "../api/client";
import type { Review } from "../api/types";
import { useAuth } from "../auth/AuthContext";

const DEFAULT_RATING = "5";
const UNREACHABLE_MESSAGE = "Couldn't reach the server. Try again.";

type ReviewFormProps = { placeId: string; onAdded: (review: Review) => void };

export function ReviewForm({ placeId, onAdded }: ReviewFormProps) {
  const { token } = useAuth();
  const [rating, setRating] = useState(DEFAULT_RATING);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setIsSubmitting(true);
    setError(null);
    try {
      onAdded(await addReview(placeId, { rating: Number(rating), comment }, token));
      setComment("");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : UNREACHABLE_MESSAGE);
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
      <button type="submit" className="button button--primary" disabled={isSubmitting}>
        Add review
      </button>
    </form>
  );
}
