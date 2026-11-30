import { useEffect } from "react";
import { Link, useLocation } from "react-router";

import { getPlaces } from "../api/client";
import type { Place } from "../api/types";
import { PlaceCard } from "../components/PlaceCard";
import { WakingNotice } from "../components/WakingNotice";
import { formatPrice } from "../format";
import { useFetch } from "../hooks/useFetch";

const PLACES_SECTION_ID = "places";

export function HomePage() {
  const { data: places, error, isLoading } = useFetch(getPlaces, "places");
  useScrollToHashOnceLoaded(Boolean(places));

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Puerto Rico stays</p>
          <h1 className="hero__title">Warm light for a few nights.</h1>
          <p className="hero__lead">
            Small places with a kitchen, a desk, and a window that stays bright in the afternoon.
          </p>
          <div className="hero__actions">
            <a href={`#${PLACES_SECTION_ID}`} className="button button--primary">
              See places
            </a>
            <Link to="/register" className="button button--secondary">
              Create an account
            </Link>
          </div>
        </div>
        <HeroArt places={places} />
      </section>

      <section id={PLACES_SECTION_ID} aria-labelledby="places-title">
        <p className="eyebrow">Open listings</p>
        <h2 id="places-title" className="section-title">
          Places
        </h2>
        <WakingNotice isLoading={isLoading} />
        {error ? <p className="error">Couldn't load places. Refresh to try again.</p> : null}
        <div className="place-grid">
          {places?.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>
    </>
  );
}

function HeroArt({ places }: { places?: Place[] }) {
  const cheapest = places?.length ? Math.min(...places.map((place) => place.price_per_night)) : null;
  return (
    <div className="hero__art" aria-hidden={cheapest === null}>
      <div className="hero__art-card" />
      {cheapest !== null && <p className="hero__price">From {formatPrice(cheapest)} a night</p>}
    </div>
  );
}

// The nav's "Places" link points at #places, but the cards only exist after loading.
function useScrollToHashOnceLoaded(isLoaded: boolean) {
  const { hash } = useLocation();
  useEffect(() => {
    if (isLoaded && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [isLoaded, hash]);
}
