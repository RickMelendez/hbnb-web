import { useEffect } from "react";
import { useLocation } from "react-router";

/** Opens each new page at the top; links to a #section keep their own scrolling. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
