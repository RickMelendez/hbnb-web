import { useIsSlow } from "../hooks/useIsSlow";

// The free API host sleeps when idle; this tells a first-time visitor it's waking, not broken.
export function WakingNotice({ isLoading }: { isLoading: boolean }) {
  const isSlow = useIsSlow(isLoading);
  if (!isSlow) return null;
  return (
    <p className="notice" role="status">
      Waking up the server. This can take up to a minute on the free tier.
    </p>
  );
}
