const GRADIENT_VARIANTS = ["a", "b", "c"];

// Each place keeps the same gradient on every visit, and neighbours usually differ.
function variantFor(placeId: string): string {
  const sum = [...placeId].reduce((total, character) => total + character.charCodeAt(0), 0);
  return GRADIENT_VARIANTS[sum % GRADIENT_VARIANTS.length];
}

export function PlaceArt({ placeId, className = "" }: { placeId: string; className?: string }) {
  return <div className={`place-art place-art--${variantFor(placeId)} ${className}`} aria-hidden="true" />;
}
