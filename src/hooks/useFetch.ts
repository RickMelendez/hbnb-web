import { useEffect, useState } from "react";

type FetchState<T> = { data?: T; error?: unknown; isLoading: boolean };

/** Runs `load` when `key` changes and ignores results that arrive after the key moved on. */
export function useFetch<T>(load: () => Promise<T>, key: string): FetchState<T> {
  const [state, setState] = useState<FetchState<T>>({ isLoading: true });

  useEffect(() => {
    let isCurrent = true;
    setState({ isLoading: true });
    load()
      .then((data) => isCurrent && setState({ data, isLoading: false }))
      .catch((error: unknown) => isCurrent && setState({ error, isLoading: false }));
    return () => {
      isCurrent = false;
    };
    // `load` is a new function every render; `key` says when the request really changes.
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return state;
}
