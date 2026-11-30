import { useState } from "react";

const GRADIENT_VARIANTS = ["a", "b", "c"];

// Free photos under the Unsplash License (unsplash.com/license), served from Unsplash's
// image CDN, which crops and compresses them per request. Exteriors with pools and palm
// trees come first because they draw the eye on a card; rustic tropical interiors follow.
const UNSPLASH_CDN = "https://images.unsplash.com/";
const PHOTO_SIZE_PARAMS = "?w=1200&h=720&fit=crop&auto=format&q=70";
const PLACE_PHOTOS = [
  "photo-1596178067639-5c6e68aea6dc", // wooden house beside a pool
  "photo-1790276319577-6fd4992ada4f", // infinity pool over a beach with palm trees
  "photo-1582610116397-edb318620f90", // house beside a pool
  "photo-1793891703750-e289659d9ff0", // pool terrace over a beach with palm trees
  "photo-1564013799919-ab600027ffc6", // white house with a wooden extension and a pool
  "photo-1760067538022-8ef8739b1b18", // wooden house with palm trees
  "photo-1743624239867-b8d951b8acbb", // Spanish-style building behind palm trees
  "photo-1782197581525-3276aa2c577c", // colourful houses and a fort by the ocean
  "photo-1790276319296-1a47fce989ff", // white villa with a palm tree on the beach
  "photo-1611892440504-42a792e24d32", // wooden bed opening onto a private garden
  "photo-1791444057586-ee2fe9a19571", // wooden walls and wicker chairs
  "photo-1645118036983-2f8a6c3902d2", // bedroom with a hammock
  "photo-1774280954999-9758f11f3d41", // bedroom window onto lush greenery
  "photo-1790276319085-f29666cd008c", // wooden table on a patio under palm trees
  "photo-1788033104437-8f3f7cba0f0b", // rustic wooden cabin on stilts in a garden
  "photo-1665249934445-1de680641f50", // sunlit living room with plants
  "photo-1781249144459-0a9ce5bbf77d", // cozy living room with plants
];

/** A place's photo, chosen from its id so it stays the same; the gradient shows while it loads or if it fails. */
export function PlaceArt({ placeId, className = "" }: { placeId: string; className?: string }) {
  const [hasPhotoFailed, setHasPhotoFailed] = useState(false);
  const seed = seedFrom(placeId);
  const gradient = GRADIENT_VARIANTS[seed % GRADIENT_VARIANTS.length];
  const photo = PLACE_PHOTOS[seed % PLACE_PHOTOS.length];

  return (
    <div className={`place-art place-art--${gradient} ${className}`} aria-hidden="true">
      {!hasPhotoFailed && (
        <img
          className="place-art__photo"
          src={`${UNSPLASH_CDN}${photo}${PHOTO_SIZE_PARAMS}`}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setHasPhotoFailed(true)}
        />
      )}
    </div>
  );
}

// Each place keeps the same art on every visit, and neighbours usually differ.
function seedFrom(placeId: string): number {
  return [...placeId].reduce((total, character) => total + character.charCodeAt(0), 0);
}
