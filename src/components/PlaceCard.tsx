import { Link } from "react-router";

import type { Place } from "../api/types";
import { formatPrice } from "../format";
import { PlaceArt } from "./PlaceArt";

export function PlaceCard({ place }: { place: Place }) {
  return (
    <Link to={`/places/${place.id}`} className="place-card">
      <PlaceArt placeId={place.id} />
      <div className="place-card__body">
        <h3 className="place-card__name">{place.name}</h3>
        <p className="muted">
          {place.city.name}, {place.country.name}
        </p>
        <p className="place-card__price">{formatPrice(place.price_per_night)} / night</p>
        <p className="place-card__description">{place.description}</p>
      </div>
    </Link>
  );
}
