import { useEffect, useState } from "react";

const DEFAULT_DELAY_MS = 3000;

export function useIsSlow(isLoading: boolean, delayMs = DEFAULT_DELAY_MS): boolean {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsSlow(false);
      return;
    }
    const timer = setTimeout(() => setIsSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [isLoading, delayMs]);

  return isSlow;
}
