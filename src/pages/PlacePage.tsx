import { useState } from "react";
import { Link, useParams } from "react-router";

import { ApiError, getPlace, getPlaceReviews } from "../api/client";
import type { Place, Review } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { PlaceArt } from "../components/PlaceArt";
import { ReviewForm } from "../components/ReviewForm";
import { WakingNotice } from "../components/WakingNotice";
import { formatPrice, fullName, pluralize } from "../format";
import { useFetch } from "../hooks/useFetch";

const NOT_FOUND = 404;

export function PlacePage() {
  const { placeId = "" } = useParams();
  const { data, error, isLoading } = useFetch(
    () => Promise.all([getPlace(placeId), getPlaceReviews(placeId)]),
    placeId,
  );

  if (error instanceof ApiError && error.status === NOT_FOUND) return <PlaceNotFound />;
  if (error) return <p className="error">Couldn't load this place. Refresh to try again.</p>;
  if (!data) return <WakingNotice isLoading={isLoading} />;

  const [place, reviews] = data;
  return <PlaceDetails place={place} initialReviews={reviews} />;
}

function PlaceDetails({ place, initialReviews }: { place: Place; initialReviews: Review[] }) {
  const { token } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);

  return (
    <article>
      <Link to="/" className="text-link">
        All places
      </Link>
      <PlaceArt placeId={place.id} className="place-detail__banner" />
      <h1 className="place-detail__title">{place.name}</h1>
      <p className="muted place-detail__facts">
        {place.city.name}, {place.country.name} · {formatPrice(place.price_per_night)} / night · Host{" "}
        {fullName(place.host)}
      </p>
      <p className="place-detail__facts">
        {pluralize(place.number_of_rooms, "room")} · {pluralize(place.max_guests, "guest")}
      </p>
      <p className="place-detail__description">{place.description}</p>
      <ul className="tags" aria-label="Amenities">
        {place.amenities.map((amenity) => (
          <li key={amenity.id} className="tag">
            {amenity.name}
          </li>
        ))}
      </ul>

      <section className="reviews" aria-labelledby="reviews-title">
        <h2 id="reviews-title" className="reviews__title">
          Reviews
        </h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        <ul className="review-list">
          {reviews.map((review) => (
            <li key={review.id} className="review">
              <p className="review__author">
                {fullName(review.author)} · {review.rating}
              </p>
              <p className="review__comment">{review.comment}</p>
            </li>
          ))}
        </ul>
        {token ? (
          <ReviewForm placeId={place.id} onAdded={(review) => setReviews((current) => [...current, review])} />
        ) : (
          <Link to="/login" state={{ from: `/places/${place.id}` }} className="text-link">
            Log in to leave a review.
          </Link>
        )}
      </section>
    </article>
  );
}

function PlaceNotFound() {
  return (
    <section>
      <h1 className="place-detail__title">Place not found</h1>
      <Link to="/" className="text-link">
        See all places
      </Link>
    </section>
  );
}
